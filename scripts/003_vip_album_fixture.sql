-- ISOLATED SYNTHETIC FIXTURE MIGRATION ONLY. Never apply to a live or shared database.
BEGIN;
CREATE TABLE public.vip_codes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 code_hash text UNIQUE NOT NULL CHECK (code_hash ~ '^[a-f0-9]{64}$'),
 source_label text NOT NULL CHECK (length(source_label) BETWEEN 1 AND 80),
 kind text NOT NULL CHECK(kind IN ('paid','comp')),
 active boolean NOT NULL DEFAULT false,
 expires_at timestamptz NOT NULL,
 max_uses integer NOT NULL CHECK(max_uses BETWEEN 1 AND 1000),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.vip_orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 code_id uuid NOT NULL REFERENCES public.vip_codes(id),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 kind text NOT NULL CHECK(kind IN ('paid','comp')),
 offer text NOT NULL DEFAULT 'standard' CHECK(offer IN ('standard','founders')),
 state text NOT NULL CHECK(state IN ('reserved','checkout_pending','awaiting_payment','paid','comped','failed','expired','refunded')),
 amount_cents integer NOT NULL CHECK(amount_cents BETWEEN 0 AND 999999),
 currency text NOT NULL DEFAULT 'usd' CHECK(currency='usd'),
 sku text NOT NULL CHECK(sku='made-to-rise-fixture'),
 manifest_id text NOT NULL CHECK(manifest_id='synthetic-fixture-v1'),
 price_id text CHECK(price_id IS NULL OR price_id ~ '^price_[A-Za-z0-9_]+$'),
 stripe_session_id text UNIQUE CHECK(stripe_session_id IS NULL OR left(stripe_session_id,8)='cs_test_'),
 payment_intent_id text UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK((kind='paid' AND price_id IS NOT NULL AND ((offer='standard' AND amount_cents=999) OR (offer='founders' AND amount_cents=2999))) OR (kind='comp' AND offer='standard' AND amount_cents=0 AND price_id IS NULL))
);
CREATE UNIQUE INDEX vip_one_open_album_order_per_user ON public.vip_orders(user_id, sku)
 WHERE state IN ('reserved','checkout_pending','awaiting_payment','paid','comped','refunded');
CREATE INDEX vip_order_code_capacity ON public.vip_orders(code_id,state);
CREATE TABLE public.vip_entitlements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 order_id uuid UNIQUE NOT NULL REFERENCES public.vip_orders(id),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 sku text NOT NULL CHECK(sku='made-to-rise-fixture'),
 manifest_id text NOT NULL CHECK(manifest_id='synthetic-fixture-v1'),
 active boolean NOT NULL DEFAULT true,
 issued_at timestamptz NOT NULL DEFAULT now(),
 revoked_at timestamptz,
 UNIQUE(user_id,sku)
);
CREATE TABLE public.vip_webhook_events (
 event_id text PRIMARY KEY,
 order_id uuid NOT NULL REFERENCES public.vip_orders(id),
 event_type text NOT NULL,
 received_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.vip_attempts (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 attempted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vip_attempt_window ON public.vip_attempts(user_id,attempted_at DESC);
CREATE TABLE public.vip_download_grants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 entitlement_id uuid NOT NULL REFERENCES public.vip_entitlements(id),
 issued_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vip_download_grant_window ON public.vip_download_grants(entitlement_id,issued_at DESC);
ALTER TABLE public.vip_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_download_grants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.vip_codes,public.vip_orders,public.vip_entitlements,public.vip_webhook_events,public.vip_attempts,public.vip_download_grants FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON TABLE public.vip_codes,public.vip_orders,public.vip_entitlements,public.vip_webhook_events,public.vip_attempts,public.vip_download_grants TO service_role;
REVOKE ALL ON SEQUENCE public.vip_attempts_id_seq FROM PUBLIC,anon,authenticated;
GRANT USAGE ON SEQUENCE public.vip_attempts_id_seq TO service_role;

-- Atomic capacity with one non-failed order per verified listener. Rate-limited invalid attempts persist.
CREATE FUNCTION public.vip_reserve_fixture(p_user uuid,p_code_hash text,p_amount integer,p_price text,p_offer text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v_code public.vip_codes%ROWTYPE; v_order public.vip_orders%ROWTYPE; v_count integer;
BEGIN
 IF p_user IS NULL OR p_amount IS NULL OR p_offer IS NULL OR p_offer NOT IN ('standard','founders') OR
 (p_offer='standard' AND p_amount<>999) OR (p_offer='founders' AND p_amount<>2999) OR p_price IS NULL OR p_price !~ '^price_[A-Za-z0-9_]+$' THEN RETURN jsonb_build_object('ok',false); END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 SELECT count(*) INTO v_count FROM public.vip_attempts WHERE user_id=p_user AND attempted_at>now()-interval '10 minutes';
 IF v_count>=10 THEN RETURN jsonb_build_object('ok',false,'limited',true); END IF;
 INSERT INTO public.vip_attempts(user_id) VALUES(p_user);
 SELECT * INTO v_code FROM public.vip_codes WHERE code_hash=p_code_hash FOR UPDATE;
 IF NOT FOUND OR NOT v_code.active OR v_code.expires_at<=now() OR (v_code.kind='comp' AND p_offer='founders') THEN RETURN jsonb_build_object('ok',false); END IF;
 SELECT * INTO v_order FROM public.vip_orders WHERE user_id=p_user AND sku='made-to-rise-fixture' AND state IN ('reserved','checkout_pending','awaiting_payment','paid','comped','refunded');
 IF FOUND THEN
   IF v_order.code_id<>v_code.id OR v_order.offer<>p_offer THEN RETURN jsonb_build_object('ok',false); END IF;
   RETURN jsonb_build_object('ok',true,'order_id',v_order.id,'state',v_order.state);
 END IF;
 -- Reservations count until verified failure or expiry; never release based solely
 -- on a clock, because a payment can be delayed or session attachment can fail.
 SELECT count(*) INTO v_count FROM public.vip_orders WHERE code_id=v_code.id AND state NOT IN ('expired','failed');
 IF v_count>=v_code.max_uses THEN RETURN jsonb_build_object('ok',false); END IF;
 INSERT INTO public.vip_orders(code_id,user_id,kind,offer,state,amount_cents,sku,manifest_id,price_id)
 VALUES(v_code.id,p_user,v_code.kind,p_offer,CASE WHEN v_code.kind='comp' THEN 'comped' ELSE 'reserved' END,
 CASE WHEN v_code.kind='comp' THEN 0 ELSE p_amount END,'made-to-rise-fixture','synthetic-fixture-v1',CASE WHEN v_code.kind='paid' THEN p_price ELSE NULL END)
 RETURNING * INTO v_order;
 IF v_code.kind='comp' THEN
   INSERT INTO public.vip_entitlements(order_id,user_id,sku,manifest_id) VALUES(v_order.id,p_user,v_order.sku,v_order.manifest_id);
 END IF;
 RETURN jsonb_build_object('ok',true,'order_id',v_order.id,'state',v_order.state);
END;
$$;

CREATE FUNCTION public.vip_attach_fixture_checkout(p_order uuid,p_user uuid,p_session text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v_order public.vip_orders%ROWTYPE;
BEGIN
 SELECT * INTO v_order FROM public.vip_orders WHERE id=p_order AND user_id=p_user FOR UPDATE;
 IF NOT FOUND OR v_order.kind<>'paid' OR p_session IS NULL OR left(p_session,8)<>'cs_test_' THEN RETURN false; END IF;
 IF v_order.stripe_session_id IS NOT NULL THEN RETURN v_order.stripe_session_id=p_session; END IF;
 IF v_order.state<>'reserved' THEN RETURN false; END IF;
 UPDATE public.vip_orders SET stripe_session_id=p_session,state='checkout_pending',updated_at=now() WHERE id=p_order;
 RETURN true;
END;
$$;

-- Verified Stripe session facts are retrieved and checked before invoking this function.
-- Event receipt and fulfillment commit together; failure rolls back event for retry.
CREATE FUNCTION public.vip_apply_fixture_session(p_order uuid,p_session text,p_event text,p_type text,p_outcome text,p_intent text,p_amount integer,p_currency text)
RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v_order public.vip_orders%ROWTYPE; v_rows integer;
BEGIN
 SELECT * INTO v_order FROM public.vip_orders WHERE id=p_order FOR UPDATE;
 IF NOT FOUND OR v_order.kind<>'paid' OR p_session IS NULL OR left(p_session,8)<>'cs_test_'
  OR (v_order.stripe_session_id IS NOT NULL AND v_order.stripe_session_id<>p_session)
  OR p_amount IS DISTINCT FROM v_order.amount_cents OR p_currency IS DISTINCT FROM v_order.currency
  OR p_outcome NOT IN ('paid','awaiting_payment','expired','failed') THEN RAISE EXCEPTION 'vip session mismatch'; END IF;
 IF p_outcome='paid' AND (p_intent IS NULL OR left(p_intent,3)<>'pi_') THEN RAISE EXCEPTION 'vip payment missing'; END IF;
 IF p_outcome='paid' AND v_order.state IN ('failed','expired') THEN RAISE EXCEPTION 'terminal order requires operator reconciliation'; END IF;
 INSERT INTO public.vip_webhook_events(event_id,order_id,event_type) VALUES(p_event,p_order,p_type) ON CONFLICT(event_id) DO NOTHING;
 GET DIAGNOSTICS v_rows=ROW_COUNT;
 IF v_rows=0 THEN RETURN 'duplicate'; END IF;
 IF v_order.state IN ('paid','refunded','comped','failed','expired') THEN RETURN 'terminal'; END IF;
 UPDATE public.vip_orders SET stripe_session_id=p_session,state=p_outcome,
 payment_intent_id=CASE WHEN p_outcome='paid' THEN p_intent ELSE payment_intent_id END,updated_at=now() WHERE id=p_order;
 IF p_outcome='paid' THEN
   INSERT INTO public.vip_entitlements(order_id,user_id,sku,manifest_id) VALUES(v_order.id,v_order.user_id,v_order.sku,v_order.manifest_id);
 END IF;
 RETURN p_outcome;
END;
$$;

-- Full refund only. Partial refund is a manual-policy decision.
CREATE FUNCTION public.vip_apply_fixture_refund(p_order uuid,p_event text,p_intent text,p_amount integer,p_currency text)
RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v_order public.vip_orders%ROWTYPE; v_rows integer;
BEGIN
 SELECT * INTO v_order FROM public.vip_orders WHERE id=p_order FOR UPDATE;
 IF NOT FOUND OR v_order.kind<>'paid' OR p_intent IS DISTINCT FROM v_order.payment_intent_id
  OR p_amount IS DISTINCT FROM v_order.amount_cents OR p_currency IS DISTINCT FROM v_order.currency
  OR v_order.state NOT IN ('paid','refunded') THEN RAISE EXCEPTION 'vip refund mismatch'; END IF;
 INSERT INTO public.vip_webhook_events(event_id,order_id,event_type) VALUES(p_event,p_order,'charge.refunded') ON CONFLICT(event_id) DO NOTHING;
 GET DIAGNOSTICS v_rows=ROW_COUNT;
 IF v_rows=0 THEN RETURN 'duplicate'; END IF;
 IF v_order.state='refunded' THEN RETURN 'terminal'; END IF;
 UPDATE public.vip_orders SET state='refunded',updated_at=now() WHERE id=p_order;
 UPDATE public.vip_entitlements SET active=false,revoked_at=now() WHERE order_id=p_order;
 RETURN 'refunded';
END;
$$;

-- Order/entitlement rechecked under lock. Grant log tracks issuance, not completed download.
CREATE FUNCTION public.vip_grant_fixture_download(p_order uuid,p_user uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v_order public.vip_orders%ROWTYPE; v_ent public.vip_entitlements%ROWTYPE; v_count integer;
BEGIN
 SELECT * INTO v_order FROM public.vip_orders WHERE id=p_order AND user_id=p_user FOR UPDATE;
 IF NOT FOUND OR v_order.state NOT IN ('paid','comped') THEN RETURN NULL; END IF;
 SELECT * INTO v_ent FROM public.vip_entitlements WHERE order_id=p_order AND user_id=p_user AND active FOR UPDATE;
 IF NOT FOUND THEN RETURN NULL; END IF;
 SELECT count(*) INTO v_count FROM public.vip_download_grants WHERE entitlement_id=v_ent.id AND issued_at>now()-interval '10 minutes';
 IF v_count>=5 THEN RETURN NULL; END IF;
 INSERT INTO public.vip_download_grants(entitlement_id) VALUES(v_ent.id);
 RETURN v_ent.id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.vip_reserve_fixture(uuid,text,integer,text,text),public.vip_attach_fixture_checkout(uuid,uuid,text),public.vip_apply_fixture_session(uuid,text,text,text,text,text,integer,text),public.vip_apply_fixture_refund(uuid,text,text,integer,text),public.vip_grant_fixture_download(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vip_reserve_fixture(uuid,text,integer,text,text),public.vip_attach_fixture_checkout(uuid,uuid,text),public.vip_apply_fixture_session(uuid,text,text,text,text,text,integer,text),public.vip_apply_fixture_refund(uuid,text,text,integer,text),public.vip_grant_fixture_download(uuid,uuid) TO service_role;
INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types) VALUES('vip-album-fixtures','vip-album-fixtures',false,1048576,ARRAY['application/zip']);
CREATE POLICY vip_fixture_no_direct_access ON storage.objects AS RESTRICTIVE FOR ALL TO anon,authenticated USING(bucket_id<>'vip-album-fixtures') WITH CHECK(bucket_id<>'vip-album-fixtures');
COMMIT;
