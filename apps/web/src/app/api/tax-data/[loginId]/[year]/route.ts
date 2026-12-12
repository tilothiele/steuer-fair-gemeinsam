import { NextResponse } from 'next/server'
import { isResponse, requireUser } from '@/server/http'
import { logger } from '@/server/logger'
import { ownsLogin } from '@/server/auth'
import { TaxRepository } from '@/server/tax-repository'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(
  request: Request,
  context: { params: Promise<{ loginId: string, year: string }> }
) {
  const user = await requireUser(request)
  if (isResponse(user)) return user

  try {
    const { loginId, year } = await context.params
    const taxYear = parseInt(year, 10)

    if (!ownsLogin(user, loginId)) {
      return NextResponse.json({
        success: false,
        error: 'Sie können nur Ihre eigenen Daten abrufen',
      }, { status: 403 })
    }

    if (Number.isNaN(taxYear)) {
      return NextResponse.json({
        success: false,
        error: 'Ungültiges Steuerjahr',
      }, { status: 400 })
    }

    const taxData = await TaxRepository.findByUserAndYear(loginId, taxYear)
    if (!taxData) {
      return NextResponse.json({
        success: true,
        data: null,
        message: 'Keine Daten für dieses Jahr gefunden',
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        partnerA: taxData.partnerA,
        partnerB: taxData.partnerB,
        jointData: taxData.jointData,
        year: taxData.taxYear,
      },
    })
  } catch (error) {
    logger.error('Fehler beim Laden der Steuerdaten', { error })
    return NextResponse.json({
      success: false,
      error: 'Interner Server-Fehler',
    }, { status: 500 })
  }
}
