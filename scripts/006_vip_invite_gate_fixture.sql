-- Isolated synthetic-only access-control upgrade. Apply after migrations 003–005.
BEGIN;
CREATE TABLE public.vip_gate_grants (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 code_id uuid NOT NULL REFERENCES public.vip_codes(id),
 expires_at timestamptz NOT NULL,
 granted_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.vip_code_admins (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 active boolean NOT NULL DEFAULT false
);
CREATE TABLE public.vip_code_audit (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 code_id uuid NOT NULL REFERENCES public.vip_codes(id),
 actor_id uuid NOT NULL REFERENCES auth.users(id),
 action text NOT NULL CHECK(action IN ('create','revoke')),
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.vip_gate_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_code_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_code_audit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.vip_gate_grants,public.vip_code_admins,public.vip_code_audit FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON TABLE public.vip_gate_grants,public.vip_code_admins,public.vip_code_audit TO service_role;
-- No gate code plaintext, no code returned from read paths. A gate is a short per-user authorization
-- and does not consume invite capacity; actual redemption is still atomic.
CREATE FUNCTION public.vip_open_gate_fixture(p_user uuid,p_hash text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v public.vip_codes%ROWTYPE; n integer;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 SELECT count(*) INTO n FROM public.vip_attempts WHERE user_id=p_user AND attempted_at>now()-interval '10 minutes';
 IF n>=10 THEN RETURN jsonb_build_object('ok',false,'limited',true); END IF;
 INSERT INTO public.vip_attempts(user_id) VALUES(p_user);
 SELECT * INTO v FROM public.vip_codes WHERE code_hash=p_hash FOR UPDATE;
 IF NOT FOUND OR NOT v.active OR v.expires_at<=now() THEN RETURN jsonb_build_object('ok',false); END IF;
 IF NOT EXISTS(SELECT 1 FROM public.vip_orders WHERE user_id=p_user AND code_id=v.id AND state NOT IN ('expired','failed'))
   AND (SELECT count(*) FROM public.vip_orders WHERE code_id=v.id AND state NOT IN ('expired','failed'))>=v.max_uses
 THEN RETURN jsonb_build_object('ok',false); END IF;
 INSERT INTO public.vip_gate_grants(user_id,code_id,expires_at) VALUES(p_user,v.id,least(v.expires_at,now()+interval '30 minutes'))
 ON CONFLICT(user_id) DO UPDATE SET code_id=excluded.code_id,expires_at=excluded.expires_at,granted_at=now();
 RETURN jsonb_build_object('ok',true);
END;
$$;
CREATE FUNCTION public.vip_gate_kind_fixture(p_user uuid)
RETURNS text LANGUAGE sql STABLE SECURITY INVOKER SET search_path=pg_catalog,public AS $$
 SELECT c.kind FROM public.vip_gate_grants g JOIN public.vip_codes c ON c.id=g.code_id
 WHERE g.user_id=p_user AND g.expires_at>now() AND c.active AND c.expires_at>now()
 AND (EXISTS(SELECT 1 FROM public.vip_orders o WHERE o.code_id=c.id AND o.user_id=p_user AND o.state NOT IN ('expired','failed'))
 OR (SELECT count(*) FROM public.vip_orders o WHERE o.code_id=c.id AND o.state NOT IN ('expired','failed'))<c.max_uses)
$$;
CREATE FUNCTION public.vip_reserve_gated_fixture(p_user uuid,p_amount integer,p_price text,p_offer text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v public.vip_codes%ROWTYPE;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 SELECT c.* INTO v FROM public.vip_gate_grants g JOIN public.vip_codes c ON c.id=g.code_id
 WHERE g.user_id=p_user AND g.expires_at>now() AND c.active AND c.expires_at>now() FOR UPDATE OF c;
 IF NOT FOUND OR (v.kind='comp' AND p_offer<>'standard') THEN RETURN jsonb_build_object('ok',false); END IF;
 RETURN public.vip_reserve_fixture(p_user,v.code_hash,p_amount,p_price,p_offer);
END;
$$;
CREATE FUNCTION public.vip_create_code_fixture(p_actor uuid,p_hash text,p_source text,p_kind text,p_expiry timestamptz,p_cap integer)
RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v_id uuid;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.vip_code_admins WHERE user_id=p_actor AND active) THEN RETURN NULL; END IF;
 IF p_hash IS NULL OR p_hash !~ '^[a-f0-9]{64}$' OR p_source IS NULL OR p_source !~ '^fixture-[A-Za-z0-9 ._-]{1,56}$' OR p_kind NOT IN ('paid','comp') OR p_expiry IS NULL OR p_expiry<=now() OR p_expiry>now()+interval '30 days' OR p_cap NOT BETWEEN 1 AND 1000 THEN RETURN NULL; END IF;
 INSERT INTO public.vip_codes(code_hash,source_label,kind,active,expires_at,max_uses) VALUES(p_hash,p_source,p_kind,true,p_expiry,p_cap) RETURNING id INTO v_id;
 INSERT INTO public.vip_code_audit(code_id,actor_id,action) VALUES(v_id,p_actor,'create'); RETURN v_id;
END;
$$;
CREATE FUNCTION public.vip_revoke_code_fixture(p_actor uuid,p_code uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.vip_code_admins WHERE user_id=p_actor AND active) THEN RETURN false; END IF;
 UPDATE public.vip_codes SET active=false WHERE id=p_code AND active;
 IF NOT FOUND THEN RETURN false; END IF;
 INSERT INTO public.vip_code_audit(code_id,actor_id,action) VALUES(p_code,p_actor,'revoke'); RETURN true;
END;
$$;
CREATE FUNCTION public.vip_list_codes_fixture(p_actor uuid)
RETURNS TABLE(id uuid,source_label text,kind text,active boolean,expires_at timestamptz,max_uses integer,claimed bigint,paid bigint,comped bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path=pg_catalog,public AS $$
 SELECT c.id,c.source_label,c.kind,c.active,c.expires_at,c.max_uses,
 count(o.id) FILTER(WHERE o.state NOT IN ('expired','failed')),count(o.id) FILTER(WHERE o.state='paid'),count(o.id) FILTER(WHERE o.state='comped')
 FROM public.vip_codes c LEFT JOIN public.vip_orders o ON c.id=o.code_id
 WHERE EXISTS(SELECT 1 FROM public.vip_code_admins WHERE user_id=p_actor AND active)
 GROUP BY c.id ORDER BY c.created_at DESC LIMIT 100
$$;
REVOKE EXECUTE ON FUNCTION public.vip_open_gate_fixture(uuid,text),public.vip_gate_kind_fixture(uuid),public.vip_reserve_gated_fixture(uuid,integer,text,text),
public.vip_create_code_fixture(uuid,text,text,text,timestamptz,integer),public.vip_revoke_code_fixture(uuid,uuid),public.vip_list_codes_fixture(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vip_open_gate_fixture(uuid,text),public.vip_gate_kind_fixture(uuid),public.vip_reserve_gated_fixture(uuid,integer,text,text),
public.vip_create_code_fixture(uuid,text,text,text,timestamptz,integer),public.vip_revoke_code_fixture(uuid,uuid),public.vip_list_codes_fixture(uuid) TO service_role;
COMMIT;
