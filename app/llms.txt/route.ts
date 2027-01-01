import { renderReleaseLlms } from '@/lib/made-to-rise'

export const dynamic = 'force-static'

export function GET() {
  return new Response(renderReleaseLlms(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
