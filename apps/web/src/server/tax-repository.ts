import type { JointTaxData, TaxCalculationRequest, TaxPartner } from '@steuer-fair/shared'
import { pool } from './db'
import { logger } from './logger'
import { UserRepository } from './user-repository'

export interface TaxDataRecord {
  id: number
  userId: string
  taxYear: number
  partnerA: TaxPartner
  partnerB: TaxPartner
  jointData: JointTaxData
  createdAt: Date
  updatedAt: Date
}

function partner(row: Record<string, unknown>, side: 'a' | 'b'): TaxPartner {
  const prefix = `partner_${side}`
  return {
    id: side === 'a' ? 'A' : 'B',
    name: (row[`${prefix}_name`] as string) || '',
    steuerId: (row[`${prefix}_steuer_id`] as string) || '',
    sek: parseFloat(String(row[`${prefix}_sek`] ?? 0)) || 0,
    taxClass: (row[`${prefix}_tax_class`] as number) || 1,
    fee: parseFloat(String(row[`${prefix}_fee`] ?? 0)) || 0,
    fse: parseFloat(String(row[`${prefix}_fse`] ?? 0)) || 0,
    gl: parseFloat(String(row[`${prefix}_gl`] ?? 0)) || 0,
    gve: parseFloat(String(row[`${prefix}_gve`] ?? 0)) || 0,
    gs: parseFloat(String(row[`${prefix}_gs`] ?? 0)) || 0,
  }
}

function mapRow(row: Record<string, unknown>): TaxDataRecord {
  return {
    id: row.id as number,
    userId: String(row.user_id),
    taxYear: row.tax_year as number,
    partnerA: partner(row, 'a'),
    partnerB: partner(row, 'b'),
    jointData: {
      gsek: parseFloat(String(row.joint_gsek ?? 0)) || 0,
      gfe: parseFloat(String(row.joint_gfe ?? 0)) || 0,
      gfs: parseFloat(String(row.joint_gfs ?? 0)) || 0,
      calculationMode: (row.calculation_mode as JointTaxData['calculationMode']) || 'manual',
    },
    createdAt: row.created_at as Date,
    updatedAt: row.updated_at as Date,
  }
}

export class TaxRepository {
  static async findByUserAndYear(loginId: string, taxYear: number): Promise<TaxDataRecord | null> {
    try {
      const user = await UserRepository.findByLoginId(loginId)
      if (!user) return null

      const result = await pool.query(
        'SELECT * FROM tax_data WHERE user_id = $1 AND tax_year = $2',
        [user.id, taxYear]
      )
      if (result.rows.length === 0) return null
      return mapRow(result.rows[0])
    } catch (error) {
      logger.error('Error finding tax data', { error })
      throw error
    }
  }

  static async save(taxData: TaxCalculationRequest): Promise<TaxDataRecord> {
    try {
      let user = await UserRepository.findByLoginId(taxData.userId)
      if (!user) {
        user = await UserRepository.create({
          loginId: taxData.userId,
          name: undefined,
          steuernummer: undefined,
        })
      }

      const result = await pool.query(
        `INSERT INTO tax_data (
          user_id, tax_year,
          partner_a_name, partner_a_steuer_id, partner_a_sek, partner_a_tax_class,
          partner_a_fee, partner_a_fse, partner_a_gl, partner_a_gve, partner_a_gs,
          partner_b_name, partner_b_steuer_id, partner_b_sek, partner_b_tax_class,
          partner_b_fee, partner_b_fse, partner_b_gl, partner_b_gve, partner_b_gs,
          joint_gsek, joint_gfe, joint_gfs, calculation_mode
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11,
          $12, $13, $14, $15, $16, $17, $18, $19, $20,
          $21, $22, $23, $24
        )
        ON CONFLICT (user_id, tax_year)
        DO UPDATE SET
          partner_a_name = EXCLUDED.partner_a_name,
          partner_a_steuer_id = EXCLUDED.partner_a_steuer_id,
          partner_a_sek = EXCLUDED.partner_a_sek,
          partner_a_tax_class = EXCLUDED.partner_a_tax_class,
          partner_a_fee = EXCLUDED.partner_a_fee,
          partner_a_fse = EXCLUDED.partner_a_fse,
          partner_a_gl = EXCLUDED.partner_a_gl,
          partner_a_gve = EXCLUDED.partner_a_gve,
          partner_a_gs = EXCLUDED.partner_a_gs,
          partner_b_name = EXCLUDED.partner_b_name,
          partner_b_steuer_id = EXCLUDED.partner_b_steuer_id,
          partner_b_sek = EXCLUDED.partner_b_sek,
          partner_b_tax_class = EXCLUDED.partner_b_tax_class,
          partner_b_fee = EXCLUDED.partner_b_fee,
          partner_b_fse = EXCLUDED.partner_b_fse,
          partner_b_gl = EXCLUDED.partner_b_gl,
          partner_b_gve = EXCLUDED.partner_b_gve,
          partner_b_gs = EXCLUDED.partner_b_gs,
          joint_gsek = EXCLUDED.joint_gsek,
          joint_gfe = EXCLUDED.joint_gfe,
          joint_gfs = EXCLUDED.joint_gfs,
          calculation_mode = EXCLUDED.calculation_mode,
          updated_at = CURRENT_TIMESTAMP
        RETURNING *`,
        [
          user.id, taxData.year,
          taxData.partnerA.name, taxData.partnerA.steuerId, taxData.partnerA.sek, taxData.partnerA.taxClass,
          taxData.partnerA.fee, taxData.partnerA.fse, taxData.partnerA.gl, taxData.partnerA.gve, taxData.partnerA.gs,
          taxData.partnerB.name, taxData.partnerB.steuerId, taxData.partnerB.sek, taxData.partnerB.taxClass,
          taxData.partnerB.fee, taxData.partnerB.fse, taxData.partnerB.gl, taxData.partnerB.gve, taxData.partnerB.gs,
          taxData.jointData.gsek, taxData.jointData.gfe, taxData.jointData.gfs, taxData.jointData.calculationMode,
        ]
      )
      return mapRow(result.rows[0])
    } catch (error) {
      logger.error('Error saving tax data', { error })
      throw error
    }
  }
}
