import { NextResponse } from 'next/server'
import { rateLimit } from '@/server/http'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export function GET(request: Request) {
  const limited = rateLimit(request)
  if (limited) return limited

  return NextResponse.json({
    success: true,
    service: 'tax-calculator',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  })
}
