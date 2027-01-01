// No provider clients, body parsing, cookies, credentials or side effects.
export function retiredLegacyEndpoint(): Response {
  return Response.json({ error: 'This legacy feature is not available.' }, {
    status: 410,
    headers: {
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
    },
  })
}
