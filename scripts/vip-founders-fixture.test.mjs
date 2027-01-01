import test from 'node:test'
import assert from 'node:assert/strict'
import {showFoundersConcept,parseFixtureFounder,fixtureLink,moderatorAllowed,canDisplayFounder,donationAccounting,APPROVED_ALBUM_PRICE_CENTS,APPROVED_FOUNDERS_PRICE_CENTS,BLOOM_GIVING_URL} from '../lib/vip/founder-core.ts'

import {STANDARD_PRICE_CENTS,FOUNDERS_PRICE_CENTS} from '../lib/vip/core.ts'
const draft={displayName:'Fixture Founder 01',photoStyle:'sunrise',photoRights:true,linkKind:'charity',linkUrl:'https://example.invalid/charity',consent:true}
test('ordinary album direction is 999 cents, not a live checkout or premium price',()=>{
 assert.equal(APPROVED_ALBUM_PRICE_CENTS,999)
 assert.equal(APPROVED_FOUNDERS_PRICE_CENTS,2999)
 assert.equal(APPROVED_ALBUM_PRICE_CENTS,STANDARD_PRICE_CENTS)
 assert.equal(APPROVED_FOUNDERS_PRICE_CENTS,FOUNDERS_PRICE_CENTS)
 assert.equal(BLOOM_GIVING_URL,'https://bloomhere.churchcenter.com/giving')
})
test('only explicit synthetic recognition consent, photo permission, and optional safe link',()=>{
 assert.deepEqual(parseFixtureFounder(draft),draft)
 assert.equal(parseFixtureFounder({...draft,consent:false}),null)
 assert.equal(parseFixtureFounder({...draft,photoRights:false}),null)
 assert.equal(parseFixtureFounder({...draft,displayName:'Actual Private Name'}),null)
 const x=parseFixtureFounder({...draft,photoStyle:'none',photoRights:false,linkKind:null,linkUrl:null})
 assert.ok(x);assert.equal(x.photoStyle,'none');assert.equal(x.linkUrl,null)
 for(const url of ['javascript:alert(1)','http://example.invalid/social','https://example.invalid@bad.invalid/social',
 'https://example.invalid.bad.invalid/social','https://example.invalid:444/social','https://example.invalid/social?q=private',
 'https://example.invalid/social#private','https://example.com/some-profile']){
  assert.equal(fixtureLink(url),null);assert.equal(parseFixtureFounder({...draft,linkUrl:url}),null)
 }
})
test('moderation requires fixture identity in explicit additional allowlist',()=>{
 const cfg={fixtureIdentities:new Set(['moderator@example.invalid','founder@example.invalid'])}
 assert.equal(moderatorAllowed('MODERATOR@example.invalid',cfg,'moderator@example.invalid'),true)
 assert.equal(moderatorAllowed('founder@example.invalid',cfg,'moderator@example.invalid'),false)
 assert.equal(moderatorAllowed('other@example.invalid',cfg,'other@example.invalid'),false)
})
test('wall display requires active membership, approved state, and still-valid permission',()=>{
 const p={...draft,active:true,state:'approved',consentAt:'2026-01-01'}
 assert.equal(canDisplayFounder(p),true)
 assert.equal(canDisplayFounder({...p,state:'pending'}),false)
 assert.equal(canDisplayFounder({...p,state:'withdrawn'}),false)
 assert.equal(canDisplayFounder({...p,active:false}),false)
 assert.equal(canDisplayFounder({...p,consentAt:null}),false)
 assert.equal(canDisplayFounder({...p,photoRights:false}),false)
})
test('donation accounting reconciles donor gross independently of fees/refunds; no remittance claim',()=>{
 assert.deepEqual(donationAccounting(1000,null),{grossCents:1000,feeCents:null,refundedCents:0,netReceiptCents:null,studioTopUpCents:null,remittanceTargetCents:1000,settled:false})
 let x=donationAccounting(1000,59)
 assert.equal(x.netReceiptCents,941);assert.equal(x.studioTopUpCents,59);assert.equal(x.netReceiptCents+x.studioTopUpCents,1000);assert.equal(x.settled,true)
 x=donationAccounting(1000,59,400)
 assert.equal(x.netReceiptCents,541);assert.equal(x.remittanceTargetCents,600);assert.equal(x.netReceiptCents+x.studioTopUpCents,600)
 x=donationAccounting(1000,59,1000)
 assert.equal(x.netReceiptCents,-59);assert.equal(x.remittanceTargetCents,0);assert.equal(x.netReceiptCents+x.studioTopUpCents,0)
 for(const bad of [donationAccounting(0,30),donationAccounting(1000,-1),donationAccounting(1000,30,1100),donationAccounting(3.14,1)])assert.equal(bad,null)
})

test('fictional concept examples never render in production or other branches',()=>{assert.equal(showFoundersConcept({VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'launch/vip-album-fixture-dec31'}),true);for(const e of [{},{VERCEL_ENV:'production',VERCEL_GIT_COMMIT_REF:'launch/vip-album-fixture-dec31'},{VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'main'},{VERCEL_ENV:'preview'}])assert.equal(showFoundersConcept(e),false)})
