# Gemini Evolution website

Official site for Gemini Evolution, the Christian/Gospel artist on Table Rock Studios. Next.js on Vercel.

## Updating content

Everything public lives in `lib/site.ts`: artist bio, AI disclosure, profile links, and releases.

- **Profile links:** fill in a `url` in `profiles`. Empty ones stay hidden.
- **Pre-save:** paste the DistroKid HyperFollow link into the release's `presaveUrl`.
- **Launch date:** set `LAUNCH_DATE` (and `LAUNCH_DATE_CONFIRMED`) once; the album and its songs all follow it.
- **Release day:** add `buyLinks` (iTunes, Amazon, Bandcamp) and `streamLinks` to the album. Album songs use the album links unless they have their own. Pages switch from pre-save to "Listen now" automatically after the release date (rechecked hourly).
- **Artwork:** put the image in `public/images/releases/` and set `cover` (e.g. `/images/releases/im-still-standing.jpg`). Until then a storm-and-light placeholder is shown.
- **Lyrics / story / ISRC:** fill in the matching fields.

## Email signups

`/api/ghl/contact` adds signups to GoHighLevel with tags `gemini-evolution`, `website-signup`, `source-<page>`. Needs `GHL_API_KEY` and `GHL_LOCATION_ID` in Vercel; without them signups are accepted but not stored.

## SEO / AI discoverability

`/robots.txt`, `/sitemap.xml`, `/llms.txt`, and schema.org `MusicGroup` / `MusicRecording` / `MusicAlbum` JSON-LD are generated from `lib/site.ts`.
