import { NextResponse } from 'next/server'
import { TaxCalculationRequestSchema } from '@steuer-fair/shared'
import { isResponse, requireUser } from '@/server/http'
import { logger } from '@/server/logger'
import { TaxRepository } from '@/server/tax-repository'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: Request) {
  const user = await requireUser(request)
  if (isResponse(user)) return user

  try {
    const validationResult = TaxCalculationRequestSchema.safeParse(await request.json())
    if (!validationResult.success) {
      return NextResponse.json({
        success: false,
        error: 'Ungültige Eingabedaten',
        details: validationResult.error.errors,
      }, { status: 400 })
    }

    const taxData = validationResult.data
    if (user.name !== taxData.userId && user.id !== taxData.userId) {
      return NextResponse.json({
        success: false,
        error: 'Sie können nur Ihre eigenen Daten speichern',
      }, { status: 403 })
    }

    const savedData = await TaxRepository.save(taxData)
    logger.info('Steuerdaten erfolgreich gespeichert', {
      userId: taxData.userId,
      year: taxData.year,
    })

    return NextResponse.json({
      success: true,
      data: {
        partnerA: savedData.partnerA,
        partnerB: savedData.partnerB,
        jointData: savedData.jointData,
        year: savedData.taxYear,
      },
      message: 'Daten erfolgreich gespeichert',
    })
  } catch (error) {
    logger.error('Fehler beim Speichern der Steuerdaten', { error })
    return NextResponse.json({
      success: false,
      error: 'Interner Server-Fehler',
    }, { status: 500 })
  }
}
