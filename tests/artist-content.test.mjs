import { test } from 'node:test'
import assert from 'node:assert/strict'
import { artistProfiles, albumTracks, leadSample, productionDisclosure } from '../lib/artist-content.ts'
test('submit sequence has exact 15 unique songs with approved first and final', () => {
  assert.equal(albumTracks.length, 15)
  assert.equal(new Set(albumTracks).size, 15)
  assert.equal(albumTracks[0], 'I’m Still Standing')
  assert.equal(albumTracks.at(-1), 'Rise Up With the King')
})
test('artist identity links are separate from the release playback links', () => {
  assert.equal(artistProfiles.spotify, 'https://open.spotify.com/artist/0OeVlYRa59RUXZjwVVAkW2')
  assert.equal(artistProfiles.instagram, 'https://www.instagram.com/gemini.evolution/')
  assert.equal(artistProfiles.facebook, 'https://facebook.com/thegeminievolution')
})
test('sample is explicitly limited to 17 seconds and disclosure is complete', () => {
  assert.equal(leadSample.duration, '0:17')
  assert.equal(leadSample.url, '/audio/im-still-standing-original-preview-17s.mp3')
  assert.match(productionDisclosure, /all 15 tracks/)
  assert.match(productionDisclosure, /not live/)
})
