// Pure fixture controls. Never accept or display genuine founder personal data.
import type { VipConfig } from './core'
export const APPROVED_ALBUM_PRICE_CENTS = 999
export const APPROVED_FOUNDERS_PRICE_CENTS = 2999
export const BLOOM_GIVING_URL = 'https://bloomhere.churchcenter.com/giving'
export const PHOTO_STYLES = ['none','sunrise','mountains','rose'] as const
export type PhotoStyle = typeof PHOTO_STYLES[number]
export type LinkKind = 'social'|'charity'
export type FounderDraft = {displayName:string;photoStyle:PhotoStyle;photoRights:boolean;linkKind:LinkKind|null;linkUrl:string|null;consent:true}
const NAME = /^Fixture Founder [0-9]{2}$/
export function fixtureLink(value:unknown):string|null{
 if(typeof value!=='string'||value.length>220)return null
 try{
  const u=new URL(value)
  if(u.protocol!=='https:'||u.hostname!=='example.invalid'||u.username||u.password||u.port||u.hash||u.search)return null
  if(!/^\/[a-z0-9-]+(\/[a-z0-9-]+)*\/?$/.test(u.pathname))return null
  return u.href
 }catch{return null}
}
export function parseFixtureFounder(input:Record<string,unknown>):FounderDraft|null{
 const displayName=typeof input.displayName==='string'?input.displayName.trim():''
 const photoStyle=input.photoStyle as PhotoStyle
 if(!NAME.test(displayName)||!PHOTO_STYLES.includes(photoStyle)||input.consent!==true)return null
 if(photoStyle!=='none'&&input.photoRights!==true)return null
 const linkKind=input.linkKind===''||input.linkKind===null||input.linkKind===undefined?null:input.linkKind
 if(linkKind!==null&&linkKind!=='social'&&linkKind!=='charity')return null
 const linkUrl=linkKind===null?null:fixtureLink(input.linkUrl)
 if(linkKind!==null&&!linkUrl)return null
 if(linkKind===null&&input.linkUrl!==''&&input.linkUrl!==undefined&&input.linkUrl!==null)return null
 return {displayName,photoStyle,photoRights:photoStyle==='none'?false:true,linkKind,linkUrl,consent:true}
}
export function moderatorAllowed(email:unknown,cfg:Pick<VipConfig,'fixtureIdentities'>,allowlist:string|undefined):boolean{
 if(typeof email!=='string')return false
 const canonical=email.toLowerCase()
 const allowed=new Set((allowlist??'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean))
 return cfg.fixtureIdentities.has(canonical)&&allowed.has(canonical)
}
export function canDisplayFounder(profile:{
  active:boolean;state:string;consentAt:string|null;displayName:string|null;photoStyle:string|null;photoRights:boolean;linkKind:string|null;linkUrl:string|null
}):boolean{
 if(!profile.active||profile.state!=='approved'||!profile.consentAt||!profile.displayName)return false
 return !!parseFixtureFounder({displayName:profile.displayName,photoStyle:profile.photoStyle,photoRights:profile.photoRights,linkKind:profile.linkKind,linkUrl:profile.linkUrl,consent:true})
}
export type DonationAccounting = {
 grossCents:number;feeCents:number|null;refundedCents:number;netReceiptCents:number|null;studioTopUpCents:number|null;remittanceTargetCents:number;settled:boolean
}
// For a future integrated donation ONLY, not the proposed church-owned link.
// Fee must be actual processor fee net of refunds, not an estimate.
export function donationAccounting(grossCents:number,feeCents:number|null,refundedCents=0):DonationAccounting|null{
 if(!Number.isSafeInteger(grossCents)||grossCents<=0||grossCents>1000000||
 !Number.isSafeInteger(refundedCents)||refundedCents<0||refundedCents>grossCents||
 (feeCents!==null&&(!Number.isSafeInteger(feeCents)||feeCents<0||feeCents>1000000)))return null
 const target=grossCents-refundedCents
 return {grossCents,feeCents,refundedCents,remittanceTargetCents:target,
 netReceiptCents:feeCents===null?null:target-feeCents,studioTopUpCents:feeCents,settled:feeCents!==null}
}

// Visual examples are static, fictional, and available ONLY on the protected draft branch's preview deployment.
export function showFoundersConcept(e:Record<string,string|undefined>):boolean {return e.VERCEL_ENV==='preview'&&e.VERCEL_GIT_COMMIT_REF==='launch/vip-album-fixture-dec31'}
