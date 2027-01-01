-- Isolated synthetic-only receipt/consent/analytics ledger. No dispatcher or external send.
BEGIN;
CREATE TABLE public.vip_receipt_outbox (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 order_id uuid NOT NULL REFERENCES public.vip_orders(id),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 kind text NOT NULL CHECK(kind IN ('paid_album_delivery','complimentary_album_delivery','refund_notice')),
 offer text NOT NULL CHECK(offer IN ('standard','founders')),
 amount_cents integer NOT NULL CHECK(amount_cents IN (0,999,2999)),
 currency text NOT NULL CHECK(currency='usd'),
 idempotency_key text UNIQUE NOT NULL,
 status text NOT NULL DEFAULT 'fixture_queued' CHECK(status='fixture_queued'),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(order_id,kind)
);
CREATE TABLE public.vip_conversion_ledger (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 transaction_id uuid NOT NULL REFERENCES public.vip_orders(id),
 event_name text NOT NULL CHECK(event_name IN ('purchase','refund','comp_redemption')),
 offer text NOT NULL CHECK(offer IN ('standard','founders')),
 value_cents integer NOT NULL CHECK(value_cents IN (0,999,2999)),
 currency text NOT NULL CHECK(currency='usd'),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(transaction_id,event_name),
 CHECK((event_name='comp_redemption' AND value_cents=0 AND offer='standard') OR
       (event_name IN ('purchase','refund') AND ((offer='standard' AND value_cents=999) OR (offer='founders' AND value_cents=2999))))
);
CREATE TABLE public.vip_newsletter_preferences (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 subscribed boolean NOT NULL DEFAULT false,
 changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.vip_newsletter_consent_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 action text NOT NULL CHECK(action IN ('subscribe','unsubscribe')),
 consent_version text NOT NULL CHECK(consent_version='fixture-newsletter-v1'),
 source text NOT NULL CHECK(source='fixture-vip-preferences'),
 occurred_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.vip_receipt_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_conversion_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_newsletter_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_newsletter_consent_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.vip_receipt_outbox,public.vip_conversion_ledger,public.vip_newsletter_preferences,public.vip_newsletter_consent_events FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT ON TABLE public.vip_receipt_outbox,public.vip_conversion_ledger,public.vip_newsletter_consent_events TO service_role;
GRANT SELECT,INSERT,UPDATE ON TABLE public.vip_newsletter_preferences TO service_role;
-- Trigger and the order transition execute in the same database transaction.
-- No emails, raw download URL, buyer address, campaign code or checkout keys in conversion record.
CREATE FUNCTION public.vip_queue_receipt_fixture()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE message_kind text; conversion_kind text;
BEGIN
 IF TG_OP='UPDATE' THEN
  IF OLD.state=NEW.state THEN RETURN NEW; END IF;
 END IF;
 IF NEW.state='comped' AND NEW.kind='comp' AND NEW.offer='standard' AND NEW.amount_cents=0 THEN
  message_kind:='complimentary_album_delivery'; conversion_kind:='comp_redemption';
 ELSIF NEW.state='paid' AND NEW.kind='paid' THEN
  message_kind:='paid_album_delivery'; conversion_kind:='purchase';
 ELSIF NEW.state='refunded' AND NEW.kind='paid' THEN
  message_kind:='refund_notice'; conversion_kind:='refund';
 ELSE RETURN NEW;
 END IF;
 INSERT INTO public.vip_receipt_outbox(order_id,user_id,kind,offer,amount_cents,currency,idempotency_key)
 VALUES(NEW.id,NEW.user_id,message_kind,NEW.offer,NEW.amount_cents,NEW.currency,'fixture-receipt/'||NEW.id::text||'/'||message_kind)
 ON CONFLICT(order_id,kind) DO NOTHING;
 INSERT INTO public.vip_conversion_ledger(transaction_id,event_name,offer,value_cents,currency)
 VALUES(NEW.id,conversion_kind,NEW.offer,NEW.amount_cents,NEW.currency)
 ON CONFLICT(transaction_id,event_name) DO NOTHING;
 RETURN NEW;
END;
$$;
CREATE TRIGGER vip_order_receipt_insert AFTER INSERT ON public.vip_orders
 FOR EACH ROW EXECUTE FUNCTION public.vip_queue_receipt_fixture();
CREATE TRIGGER vip_order_receipt_update AFTER UPDATE OF state ON public.vip_orders
 FOR EACH ROW EXECUTE FUNCTION public.vip_queue_receipt_fixture();
CREATE FUNCTION public.vip_record_newsletter_fixture(p_user uuid,p_subscribe boolean,p_affirmative boolean,p_version text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE old_state boolean;
BEGIN
 IF p_user IS NULL OR p_subscribe IS NULL OR p_version IS DISTINCT FROM 'fixture-newsletter-v1' OR (p_subscribe AND p_affirmative IS DISTINCT FROM true) THEN RETURN false; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 SELECT subscribed INTO old_state FROM public.vip_newsletter_preferences WHERE user_id=p_user FOR UPDATE;
 IF NOT FOUND THEN old_state:=false; END IF;
 IF old_state=p_subscribe THEN RETURN true; END IF;
 INSERT INTO public.vip_newsletter_preferences(user_id,subscribed) VALUES(p_user,p_subscribe)
 ON CONFLICT(user_id) DO UPDATE SET subscribed=excluded.subscribed,changed_at=now();
 INSERT INTO public.vip_newsletter_consent_events(user_id,action,consent_version,source)
 VALUES(p_user,CASE WHEN p_subscribe THEN 'subscribe' ELSE 'unsubscribe' END,p_version,'fixture-vip-preferences');
 RETURN true;
END;
$$;
CREATE FUNCTION public.vip_newsletter_state_fixture(p_user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path=pg_catalog,public AS $$
 SELECT coalesce((SELECT subscribed FROM public.vip_newsletter_preferences WHERE user_id=p_user),false)
$$;
CREATE FUNCTION public.vip_receipt_state_fixture(p_user uuid)
RETURNS TABLE(kind text,offer text,amount_cents integer,currency text,status text,created_at timestamptz)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path=pg_catalog,public AS $$
 SELECT r.kind,r.offer,r.amount_cents,r.currency,r.status,r.created_at FROM public.vip_receipt_outbox r
 WHERE r.user_id=p_user ORDER BY r.created_at ASC LIMIT 20
$$;
REVOKE EXECUTE ON FUNCTION public.vip_queue_receipt_fixture(),public.vip_record_newsletter_fixture(uuid,boolean,boolean,text),
public.vip_newsletter_state_fixture(uuid),public.vip_receipt_state_fixture(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vip_queue_receipt_fixture(),public.vip_record_newsletter_fixture(uuid,boolean,boolean,text),
public.vip_newsletter_state_fixture(uuid),public.vip_receipt_state_fixture(uuid) TO service_role;
COMMIT;
