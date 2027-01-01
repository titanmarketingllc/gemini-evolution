# Made to Rise release-day handoff

This draft leaves the actual site in pre-save state. It does not claim public availability.

On release day:

1. Record exact public album and original lead track playback, title/artist/cover and 15-track album match in the canonical Titan Notion Release Desk.
2. In `lib/made-to-rise.ts`, explicitly choose `phase: 'find'` if Spotify public playback is not yet verified. The branded landing stays unchanged, and the CTA becomes Find Made to Rise (official HyperFollow). Record any genuinely verified other stores in the map with their album URLs and timestamp. Do not add a delivered or merely mapped store.
3. Only choose `phase: 'live'` with actual exact Spotify album and original lead-track public playback. Enter the direct album link, original lead-track link and UTC verification timestamp in `verifiedPlayback.spotify`. The selector intentionally falls back to neutral if album or track IDs are wrong or verification timestamp is missing. No date-based auto-switch.
4. Additional platforms are individually verified. Apple uses the known mapped album ID; YouTube Music and Amazon accept actual album URLs only after inspecting the release. A playback proof record is an operator attestation, not an automated streaming verification. No browser query or public preview can alter this configuration.
5. Build and inspect signed-out desktop and mobile homepage, About, album, navigation, footer, sticky CTA, site/album metadata, and `/llms.txt`. The two existing social card images show the historical release date, not "pre-save" or "coming soon", so retain them. Preserve stable branded URL and UTM routes. Match live links and verify independent store badges. Promote only the state supported by the evidence.
6. Publish through existing GitHub/Vercel deployment only after review, then recheck exact production routes and record SHA/URL/rollback in the canonical Release Desk. Never modify checkout, catalog, audio, auth or storage in this handoff.

Test all three states (synthetic data, no platform claim) with Node 22.18+ or 24:

```sh
node --experimental-strip-types --test tests/release-state.test.mjs
```
