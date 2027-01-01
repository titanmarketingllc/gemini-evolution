-- Synthetic only: separate bonus entitlement and rate-limited signed access.
BEGIN;
CREATE TABLE public.vip_bonus_entitlements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 order_id uuid UNIQUE NOT NULL REFERENCES public.vip_orders(id),
 user_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 manifest_id text NOT NULL DEFAULT 'synthetic-founder-extras-v1' CHECK(manifest_id='synthetic-founder-extras-v1'),
 active boolean NOT NULL DEFAULT true,
 issued_at timestamptz NOT NULL DEFAULT now(),
 revoked_at timestamptz,
 CHECK(active=(revoked_at IS NULL))
);
CREATE TABLE public.vip_bonus_download_grants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 entitlement_id uuid NOT NULL REFERENCES public.vip_bonus_entitlements(id),
 issued_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vip_bonus_download_grant_window ON public.vip_bonus_download_grants(entitlement_id,issued_at DESC);
ALTER TABLE public.vip_bonus_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_bonus_download_grants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.vip_bonus_entitlements,public.vip_bonus_download_grants FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON TABLE public.vip_bonus_entitlements,public.vip_bonus_download_grants TO service_role;
-- No backfill: pre-change orders are not silently granted new rights.
CREATE FUNCTION public.vip_bonus_sync_fixture() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
BEGIN
 IF NEW.offer='founders' AND NEW.kind='paid' AND NEW.amount_cents=2999 THEN
  IF NEW.state='paid' AND OLD.state<>'paid' THEN
   INSERT INTO public.vip_bonus_entitlements(order_id,user_id) VALUES(NEW.id,NEW.user_id);
  ELSIF NEW.state='refunded' AND OLD.state='paid' THEN
   UPDATE public.vip_bonus_entitlements SET active=false,revoked_at=now() WHERE order_id=NEW.id;
  END IF;
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER vip_order_bonus_sync AFTER UPDATE OF state ON public.vip_orders
FOR EACH ROW WHEN (OLD.state IS DISTINCT FROM NEW.state) EXECUTE FUNCTION public.vip_bonus_sync_fixture();
CREATE FUNCTION public.vip_grant_fixture_bonus_download(p_order uuid,p_user uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v_order public.vip_orders%ROWTYPE; v_ent public.vip_bonus_entitlements%ROWTYPE; v_count integer;
BEGIN
 SELECT * INTO v_order FROM public.vip_orders WHERE id=p_order AND user_id=p_user FOR UPDATE;
 IF NOT FOUND OR v_order.state<>'paid' OR v_order.offer<>'founders' OR v_order.kind<>'paid' OR v_order.amount_cents<>2999 THEN RETURN NULL; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.vip_entitlements WHERE order_id=p_order AND user_id=p_user AND active) THEN RETURN NULL; END IF;
 SELECT * INTO v_ent FROM public.vip_bonus_entitlements WHERE order_id=p_order AND user_id=p_user AND active FOR UPDATE;
 IF NOT FOUND THEN RETURN NULL; END IF;
 SELECT count(*) INTO v_count FROM public.vip_bonus_download_grants WHERE entitlement_id=v_ent.id AND issued_at>now()-interval '10 minutes';
 IF v_count>=5 THEN RETURN NULL; END IF;
 INSERT INTO public.vip_bonus_download_grants(entitlement_id) VALUES(v_ent.id);
 RETURN v_ent.id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.vip_bonus_sync_fixture(),public.vip_grant_fixture_bonus_download(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vip_bonus_sync_fixture(),public.vip_grant_fixture_bonus_download(uuid,uuid) TO service_role;
COMMIT;
