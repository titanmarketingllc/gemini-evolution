-- SYNTHETIC-ONLY: apply only to the isolated VIP fixture DB after migration 003.
-- No actual founder identity, donor, photograph, payment, or church remittance.
BEGIN;
CREATE TABLE public.vip_founder_memberships(
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 origin text NOT NULL DEFAULT 'synthetic_founder_fixture' CHECK(origin IN ('synthetic_founder_fixture','synthetic_founders_paid')),
 order_id uuid UNIQUE REFERENCES public.vip_orders(id),
 active boolean NOT NULL DEFAULT true,
 granted_at timestamptz NOT NULL DEFAULT now(),
 CHECK((origin='synthetic_founder_fixture' AND order_id IS NULL) OR (origin='synthetic_founders_paid' AND order_id IS NOT NULL))
);
-- Membership is seeded by an independent fixture operator or a settled, verified Founder purchase.
-- Ordinary album, comp, and donation never confer founding eligibility.
CREATE TABLE public.vip_founder_profiles(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid UNIQUE NOT NULL REFERENCES public.vip_founder_memberships(user_id) ON DELETE CASCADE,
 state text NOT NULL CHECK(state IN ('pending','approved','withdrawn')),
 display_name text CHECK(display_name IS NULL OR display_name ~ '^Fixture Founder [0-9]{2}$'),
 photo_style text CHECK(photo_style IS NULL OR photo_style IN ('none','sunrise','mountains','rose')),
 photo_rights boolean NOT NULL DEFAULT false,
 link_kind text CHECK(link_kind IS NULL OR link_kind IN ('social','charity')),
 link_url text CHECK(link_url IS NULL OR link_url ~ '^https://example[.]invalid/[a-z0-9-]+(/[a-z0-9-]+)*/?$'),
 consent_at timestamptz,
 approved_at timestamptz,
 withdrawn_at timestamptz,
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK((link_kind IS NULL)=(link_url IS NULL)),
 CHECK((state='withdrawn' AND display_name IS NULL AND photo_style IS NULL AND link_url IS NULL AND consent_at IS NULL AND NOT photo_rights)
   OR (state IN ('pending','approved') AND display_name IS NOT NULL AND photo_style IS NOT NULL AND consent_at IS NOT NULL
   AND (photo_style='none' OR photo_rights))),
 CHECK((state='approved')=(approved_at IS NOT NULL))
);
CREATE TABLE public.vip_founder_moderators(
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 active boolean NOT NULL DEFAULT true
);

-- Ledger ONLY, not a payment or transfer. For possible FUTURE separate integrated giving.
-- A reconciled record states what would be owed, never proof a gift was actually remitted.
CREATE TABLE public.vip_donation_fixture_ledger(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 simulated_event_id text UNIQUE NOT NULL CHECK(simulated_event_id ~ '^fixture-[a-z0-9-]{8,64}$'),
 gross_cents integer NOT NULL CHECK(gross_cents BETWEEN 1 AND 1000000),
 processor_fee_cents integer CHECK(processor_fee_cents BETWEEN 0 AND 1000000),
 refunded_cents integer NOT NULL DEFAULT 0 CHECK(refunded_cents BETWEEN 0 AND gross_cents),
 net_receipt_cents integer GENERATED ALWAYS AS (gross_cents-refunded_cents-processor_fee_cents) STORED,
 studio_top_up_cents integer GENERATED ALWAYS AS (processor_fee_cents) STORED,
 remittance_target_cents integer GENERATED ALWAYS AS (gross_cents-refunded_cents) STORED,
 beneficiary_label text NOT NULL DEFAULT 'synthetic-beneficiary-only' CHECK(beneficiary_label='synthetic-beneficiary-only'),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(processor_fee_cents IS NULL OR (gross_cents-refunded_cents-processor_fee_cents+processor_fee_cents)=gross_cents-refunded_cents)
);
ALTER TABLE public.vip_founder_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_founder_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_founder_moderators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_donation_fixture_ledger ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.vip_founder_memberships,public.vip_founder_profiles,public.vip_founder_moderators,public.vip_donation_fixture_ledger FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON TABLE public.vip_founder_memberships,public.vip_founder_profiles,public.vip_founder_moderators,public.vip_donation_fixture_ledger TO service_role;

-- Verified Stripe fulfillment transaction creates eligibility, not public opt-in.
CREATE FUNCTION public.vip_founders_paid_sync_fixture()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
BEGIN
 IF NEW.offer='founders' AND NEW.kind='paid' AND NEW.amount_cents=2999 THEN
  IF NEW.state='paid' AND OLD.state<>'paid' THEN
   INSERT INTO public.vip_founder_memberships(user_id,origin,order_id,active)
   VALUES(NEW.user_id,'synthetic_founders_paid',NEW.id,true)
   ON CONFLICT(user_id) DO UPDATE SET origin=excluded.origin,order_id=excluded.order_id,active=true;
  ELSIF NEW.state='refunded' AND OLD.state='paid' THEN
   UPDATE public.vip_founder_memberships SET active=false WHERE user_id=NEW.user_id AND order_id=NEW.id;
  END IF;
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER vip_order_founder_membership_sync AFTER UPDATE OF state ON public.vip_orders
FOR EACH ROW WHEN (OLD.state IS DISTINCT FROM NEW.state) EXECUTE FUNCTION public.vip_founders_paid_sync_fixture();
REVOKE EXECUTE ON FUNCTION public.vip_founders_paid_sync_fixture() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vip_founders_paid_sync_fixture() TO service_role;

-- Owner edit always removes previous listing from public wall pending new moderation.
CREATE FUNCTION public.vip_founder_save_fixture(p_user uuid,p_name text,p_photo text,p_photo_rights boolean,p_link_kind text,p_link_url text,p_consent boolean)
RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.vip_founder_memberships WHERE user_id=p_user AND active) THEN RETURN 'unavailable'; END IF;
 IF p_consent IS DISTINCT FROM true OR p_name IS NULL OR p_name !~ '^Fixture Founder [0-9]{2}$'
  OR p_photo IS NULL OR p_photo NOT IN ('none','sunrise','mountains','rose') OR (p_photo<>'none' AND p_photo_rights IS DISTINCT FROM true)
  OR (p_link_kind IS NULL)<>(p_link_url IS NULL)
  OR (p_link_kind IS NOT NULL AND (p_link_kind NOT IN ('social','charity') OR p_link_url !~ '^https://example[.]invalid/[a-z0-9-]+(/[a-z0-9-]+)*/?$')) THEN
  RETURN 'invalid';
 END IF;
 INSERT INTO public.vip_founder_profiles(user_id,state,display_name,photo_style,photo_rights,link_kind,link_url,consent_at)
 VALUES(p_user,'pending',p_name,p_photo,CASE WHEN p_photo='none' THEN false ELSE true END,p_link_kind,p_link_url,now())
 ON CONFLICT(user_id) DO UPDATE SET state='pending',display_name=excluded.display_name,photo_style=excluded.photo_style,
 photo_rights=excluded.photo_rights,link_kind=excluded.link_kind,link_url=excluded.link_url,consent_at=now(),approved_at=NULL,withdrawn_at=NULL,updated_at=now();
 RETURN 'pending';
END;
$$;
-- Withdrawal is not conditioned on current membership; a former founder can remove their entry.
CREATE FUNCTION public.vip_founder_withdraw_fixture(p_user uuid)
RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
BEGIN
 UPDATE public.vip_founder_profiles SET state='withdrawn',display_name=NULL,photo_style=NULL,photo_rights=false,
 link_kind=NULL,link_url=NULL,consent_at=NULL,approved_at=NULL,withdrawn_at=now(),updated_at=now() WHERE user_id=p_user;
 RETURN 'withdrawn';
END;
$$;
-- Moderator must be an independently granted fixture moderator; never approve one's own profile.
-- Revision timestamp prevents stale moderation after an intervening owner edit or withdrawal.
CREATE FUNCTION public.vip_founder_moderate_fixture(p_moderator uuid,p_profile uuid,p_revision timestamptz,p_approve boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v public.vip_founder_profiles%ROWTYPE;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.vip_founder_moderators WHERE user_id=p_moderator AND active) THEN RETURN false; END IF;
 SELECT * INTO v FROM public.vip_founder_profiles WHERE id=p_profile FOR UPDATE;
 IF NOT FOUND OR v.user_id=p_moderator OR v.state<>'pending' OR v.updated_at IS DISTINCT FROM p_revision
 OR v.consent_at IS NULL OR NOT EXISTS(SELECT 1 FROM public.vip_founder_memberships WHERE user_id=v.user_id AND active) THEN RETURN false; END IF;
 IF p_approve THEN
   UPDATE public.vip_founder_profiles SET state='approved',approved_at=now(),updated_at=now() WHERE id=p_profile;
 ELSE
   UPDATE public.vip_founder_profiles SET state='withdrawn',display_name=NULL,photo_style=NULL,photo_rights=false,
    link_kind=NULL,link_url=NULL,consent_at=NULL,approved_at=NULL,withdrawn_at=now(),updated_at=now() WHERE id=p_profile;
 END IF;
 RETURN true;
END;
$$;
CREATE FUNCTION public.vip_founder_wall_fixture()
RETURNS TABLE(display_name text,photo_style text,link_kind text,link_url text)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path=pg_catalog,public AS $$
 SELECT p.display_name,p.photo_style,p.link_kind,p.link_url
 FROM public.vip_founder_profiles p JOIN public.vip_founder_memberships m ON m.user_id=p.user_id
 WHERE m.active AND p.state='approved' AND p.consent_at IS NOT NULL AND (p.photo_style='none' OR p.photo_rights)
 ORDER BY p.approved_at,p.id LIMIT 100
$$;
REVOKE EXECUTE ON FUNCTION public.vip_founder_save_fixture(uuid,text,text,boolean,text,text,boolean),
public.vip_founder_withdraw_fixture(uuid),public.vip_founder_moderate_fixture(uuid,uuid,timestamptz,boolean),
public.vip_founder_wall_fixture() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vip_founder_save_fixture(uuid,text,text,boolean,text,text,boolean),
public.vip_founder_withdraw_fixture(uuid),public.vip_founder_moderate_fixture(uuid,uuid,timestamptz,boolean),
public.vip_founder_wall_fixture() TO service_role;
COMMIT;
