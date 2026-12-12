import { NextResponse } from 'next/server'
import { TaxCalculationRequestSchema, TaxCalculationService } from '@steuer-fair/shared'
import type { TaxCalculationResponse } from '@steuer-fair/shared'
import { isResponse, requireUser } from '@/server/http'
import { logger } from '@/server/logger'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: Request) {
  const user = await requireUser(request)
  if (isResponse(user)) return user

  try {
    const validatedData = TaxCalculationRequestSchema.parse(await request.json())
    const { partnerA, partnerB, jointData, year } = validatedData

    const validationErrors = TaxCalculationService.validatePartners(partnerA, partnerB, jointData)
    if (validationErrors.length > 0) {
      return NextResponse.json({
        success: false,
        error: 'Validierungsfehler',
        details: validationErrors,
      }, { status: 400 })
    }

    let updatedPartnerA = partnerA
    let updatedPartnerB = partnerB
    let updatedJointData = jointData

    if (jointData.calculationMode !== 'manual') {
      const partnerATaxes = TaxCalculationService.calculateIndividualTax(partnerA)
      const partnerBTaxes = TaxCalculationService.calculateIndividualTax(partnerB)
      const jointTaxes = TaxCalculationService.calculateJointTax(jointData)
      updatedPartnerA = { ...partnerA, fee: partnerATaxes.fee, fse: partnerATaxes.fse }
      updatedPartnerB = { ...partnerB, fee: partnerBTaxes.fee, fse: partnerBTaxes.fse }
      updatedJointData = { ...jointData, gfe: jointTaxes.gfe, gfs: jointTaxes.gfs }
    }

    const result = TaxCalculationService.calculateFairSplit(
      updatedPartnerA,
      updatedPartnerB,
      updatedJointData
    )

    logger.info('Steuerberechnung erfolgreich', {
      partnerA: { id: partnerA.id, sek: partnerA.sek },
      partnerB: { id: partnerB.id, sek: partnerB.sek },
      plausibilityCheck: result.plausibilityCheck,
      year,
      user: user.id,
    })

    const response: TaxCalculationResponse = {
      success: true,
      data: result,
    }
    return NextResponse.json(response)
  } catch (error) {
    logger.error('Fehler bei Steuerberechnung', {
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
    return NextResponse.json({
      success: false,
      error: 'Fehler bei der Steuerberechnung',
    }, { status: 500 })
  }
}
