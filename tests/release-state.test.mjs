import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getReleasePresentation, madeToRise, release, renderReleaseLlms } from '../lib/made-to-rise.ts'

// Fixtures are synthetic proof records for exercising logic, not verification.
const spotify = {
  albumUrl: 'https://open.spotify.com/album/7nrco3awTTqzckXQETfgdb',
  leadTrackUrl: 'https://open.spotify.com/track/4hZ4AgOfKDyOyUyXzHiuVX',
  verifiedAt: '2027-01-08T14:00:00Z',
}
const apple = {
  albumUrl: 'https://music.apple.com/us/album/made-to-rise/6846402965',
  verifiedAt: '2027-01-08T14:00:00Z',
}

test('default remains pre-save, with stable HyperFollow destination and no verified stores', () => {
  assert.equal(release.phase, 'presave')
  assert.equal(release.href, madeToRise.smartLink)
  assert.equal(release.cta, 'Pre-save on Spotify')
  assert.deepEqual(release.verifiedStores, [])
  assert.equal(getReleasePresentation({phase: 'presave', verifiedPlayback: { spotify, apple }}).phase, 'presave')
  assert.match(renderReleaseLlms(), /Spotify pre-save/)
})

test('neutral fallback carries no live or pre-save claim and lists only verified stores', () => {
  const state = getReleasePresentation({phase:'find', verifiedPlayback:{ apple }})
  assert.equal(state.phase,'find')
  assert.equal(state.href,madeToRise.smartLink)
  assert.equal(state.cta,'Find Made to Rise')
  assert.deepEqual(state.verifiedStores.map(s => s.id), ['apple'])
  const raw = renderReleaseLlms(state)
  assert.doesNotMatch(raw,/pre-save|out now|Listen on Spotify/i)
  assert.match(raw,/Listen on Apple Music/)
  assert.doesNotMatch(raw,/YouTube Music|Amazon Music/)
})

test('live fails closed without exact Spotify album plus lead-track evidence', () => {
  for (const proof of [
    undefined,
    { ...spotify, verifiedAt: '' },
    { ...spotify, albumUrl: 'https://open.spotify.com/album/wrong' },
    { ...spotify, albumUrl: 'http://open.spotify.com/album/7nrco3awTTqzckXQETfgdb' },
    { ...spotify, albumUrl: 'https://open.spotify.com.evil.example/album/7nrco3awTTqzckXQETfgdb' },
    { ...spotify, leadTrackUrl: undefined },
    { ...spotify, leadTrackUrl: 'https://open.spotify.com/track/incorrect' },
  ]) {
    const state = getReleasePresentation({ phase: 'live', verifiedPlayback: { spotify: proof } })
    assert.equal(state.phase, 'find')
    assert.equal(state.href, madeToRise.smartLink)
    assert.doesNotMatch(state.homeDescription, /out now|Listen on Spotify/i)
  }
})

test('selected live state prioritizes Spotify and retains HyperFollow in llms', () => {
  const state = getReleasePresentation({phase:'live', verifiedPlayback:{ spotify, apple }})
  assert.equal(state.phase, 'live')
  assert.equal(state.href, spotify.albumUrl)
  assert.equal(state.cta, 'Listen on Spotify')
  assert.deepEqual(state.verifiedStores.map(s => s.id), ['spotify','apple'])
  const raw = renderReleaseLlms(state)
  assert.match(raw,/Listen on Spotify/)
  assert.match(raw,/All release destinations/)
  assert.doesNotMatch(raw,/pre-save|scheduled|25 destinations/i)
})

test('invalid additional platform records cannot add listening links', () => {
  const state = getReleasePresentation({phase:'live', verifiedPlayback:{
    spotify,
    apple: {...apple, albumUrl:'https://music.apple.com/us/album/unrelated/123'},
    youtube: {...apple, albumUrl:'https://youtube.com/playlist?list=unrelated'},
    amazon: {...apple, albumUrl:'https://music.amazon.com/'},
  }})
  assert.deepEqual(state.verifiedStores.map(s=>s.id), ['spotify'])
})

test('neutral remains neutral even with Spotify proof until explicit live selection', () => {
  const state = getReleasePresentation({phase:'find', verifiedPlayback:{spotify}})
  assert.equal(state.phase,'find')
  assert.equal(state.href,madeToRise.smartLink)
  assert.equal(state.cta,'Find Made to Rise')
})
