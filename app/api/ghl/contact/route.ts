import { NextRequest, NextResponse } from 'next/server'

// Adds an email signup to GoHighLevel. Needs GHL_API_KEY and GHL_LOCATION_ID in Vercel.
interface GHLContactRequest {
  email: string
  firstName?: string
  tags?: string[]
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: NextRequest) {
  let body: GHLContactRequest
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const email = (body.email || '').trim().toLowerCase()
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
  }
  const firstName = (body.firstName || '').trim().slice(0, 80) || undefined
  const tags = (body.tags || []).filter((t) => typeof t === 'string').slice(0, 5).map((t) => t.slice(0, 60))

  const { GHL_API_KEY, GHL_LOCATION_ID } = process.env
  if (!GHL_API_KEY || !GHL_LOCATION_ID) {
    console.warn('GHL not configured; signup not stored:', email.replace(/(.).*@/, '$1***@'))
    return NextResponse.json({ success: true })
  }

  try {
    const response = await fetch('https://rest.gohighlevel.com/v1/contacts/', {
      method: 'POST',
      headers: { Authorization: `Bearer ${GHL_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ locationId: GHL_LOCATION_ID, email, firstName, tags }),
    })
    if (!response.ok) console.error('GHL API error:', response.status, await response.text())
  } catch (error) {
    console.error('GHL contact error:', error)
  }
  // Never block the fan on a CRM failure.
  return NextResponse.json({ success: true })
}
