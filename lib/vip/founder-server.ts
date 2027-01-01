import 'server-only'
import { db } from './server'
import { moderatorAllowed } from './founder-core'
import type { VipConfig } from './core'

export async function isFixtureModerator(cfg:VipConfig,user:{id:string;email?:string|null}):Promise<boolean>{
 if(!moderatorAllowed(user.email,cfg,process.env.VIP_FIXTURE_MODERATOR_IDENTITIES))return false
 const {data,error}=await db(cfg).from('vip_founder_moderators').select('active').eq('user_id',user.id).maybeSingle()
 if(error)throw new Error('Fixture moderation unavailable')
 return data?.active===true
}
export async function founderProfile(cfg:VipConfig,uid:string){
 const admin=db(cfg)
 const [membership,profile]=await Promise.all([
  admin.from('vip_founder_memberships').select('active').eq('user_id',uid).maybeSingle(),
  admin.from('vip_founder_profiles').select('state,display_name,photo_style,photo_rights,link_kind,link_url,updated_at').eq('user_id',uid).maybeSingle(),
 ])
 if(membership.error||profile.error)throw new Error('Fixture profile unavailable')
 return {eligible:membership.data?.active===true,profile:profile.data??null}
}
export async function founderWall(cfg:VipConfig){
 const {data,error}=await db(cfg).rpc('vip_founder_wall_fixture')
 if(error)throw new Error('Fixture wall unavailable')
 return Array.isArray(data)?data:[]
}
