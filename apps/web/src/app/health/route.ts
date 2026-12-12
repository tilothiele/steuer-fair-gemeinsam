import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export function GET() {
  return NextResponse.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  })
}
