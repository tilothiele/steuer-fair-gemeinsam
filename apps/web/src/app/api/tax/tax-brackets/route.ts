import { NextResponse } from 'next/server'
import { rateLimit } from '@/server/http'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export function GET(request: Request) {
  const limited = rateLimit(request)
  if (limited) return limited

  return NextResponse.json({
    success: true,
    data: {
      year: 2024,
      brackets: [
        { threshold: 0, rate: 0.14, base: 0, description: 'Grundtarif' },
        { threshold: 10908, rate: 0.239, base: 1527.12, description: 'Linearer Tarif' },
        { threshold: 62809, rate: 0.42, base: 14532.57, description: 'Spitzensteuersatz' },
        { threshold: 277825, rate: 0.45, base: 103643.97, description: 'Reichensteuer' },
      ],
      solidarityRate: 0.055,
      churchTaxRate: 0.09,
    },
  })
}
