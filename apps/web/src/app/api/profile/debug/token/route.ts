import { NextResponse } from 'next/server'
import { isResponse, requireUser } from '@/server/http'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(request: Request) {
  const user = await requireUser(request)
  if (isResponse(user)) return user

  return NextResponse.json({
    success: true,
    user,
    message: 'Token ist gültig',
  })
}
