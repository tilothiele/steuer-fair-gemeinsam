import { TaxPartner, TaxCalculationResult, JointTaxData, User } from '@steuer-fair/shared'
import { getToken } from '../config/keycloak'

class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
  }
}

function errorMessage(status: number, data: { error?: string }) {
  switch (status) {
    case 400:
      return data.error || 'Ungültige Anfrage'
    case 401:
      return 'Nicht autorisiert'
    case 403:
      return 'Zugriff verweigert'
    case 404:
      return 'Ressource nicht gefunden'
    case 429:
      return 'Zu viele Anfragen. Bitte warten Sie einen Moment.'
    case 500:
      return 'Server-Fehler. Bitte versuchen Sie es später erneut.'
    default:
      return data.error || 'Ein unbekannter Fehler ist aufgetreten'
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers)
  if (!headers.has('Content-Type') && init?.body) {
    headers.set('Content-Type', 'application/json')
  }
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(path, { ...init, headers })
  } catch {
    throw new Error('Keine Verbindung zum Server. Bitte überprüfen Sie Ihre Internetverbindung.')
  }

  const data = await response.json().catch(() => ({})) as T & { error?: string, success?: boolean }
  if (!response.ok) {
    throw new ApiError(errorMessage(response.status, data), response.status)
  }
  return data
}

export class TaxApiService {
  static async calculateTax(
    partnerA: TaxPartner,
    partnerB: TaxPartner,
    jointData: JointTaxData,
    year: number,
    userId: string
  ): Promise<TaxCalculationResult> {
    const response = await request<{
      success?: boolean
      data?: TaxCalculationResult
      error?: string
    }>('/api/tax/calculate', {
      method: 'POST',
      body: JSON.stringify({ partnerA, partnerB, jointData, year, userId }),
    })

    if (response.success && response.data) return response.data
    throw new Error(response.error || 'Berechnung fehlgeschlagen')
  }

  static async saveTaxData(
    partnerA: TaxPartner,
    partnerB: TaxPartner,
    jointData: JointTaxData,
    year: number,
    loginId: string
  ): Promise<void> {
    const response = await request<{ success?: boolean, error?: string }>('/api/tax-data/save', {
      method: 'POST',
      body: JSON.stringify({
        userId: loginId,
        partnerA,
        partnerB,
        jointData,
        year,
      }),
    })

    if (!response.success) {
      throw new Error(response.error || 'Speichern fehlgeschlagen')
    }
  }

  static async loadTaxData(loginId: string, year: number): Promise<{
    partnerA: TaxPartner
    partnerB: TaxPartner
    jointData: JointTaxData
  } | null> {
    const response = await request<{
      success?: boolean
      data?: {
        partnerA: TaxPartner
        partnerB: TaxPartner
        jointData: JointTaxData
      } | null
      error?: string
    }>(`/api/tax-data/${encodeURIComponent(loginId)}/${year}`)

    if (response.success) return response.data ?? null
    throw new Error(response.error || 'Laden fehlgeschlagen')
  }

  static async getTaxBrackets() {
    return request('/api/tax/tax-brackets')
  }

  static async healthCheck() {
    return request('/health')
  }
}

export class ProfileApiService {
  static async getProfile(loginId: string): Promise<User | null> {
    try {
      const response = await request<{ success?: boolean, user?: User }>(
        `/api/profile/${encodeURIComponent(loginId)}`
      )
      if (response.success && response.user) return response.user
      return null
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  }

  static async updateProfile(
    loginId: string,
    name?: string,
    steuernummer?: string
  ): Promise<User> {
    const response = await request<{ success?: boolean, user?: User, error?: string }>(
      `/api/profile/${encodeURIComponent(loginId)}`,
      {
        method: 'PUT',
        body: JSON.stringify({ name, steuernummer }),
      }
    )
    if (response.success && response.user) return response.user
    throw new Error(response.error || 'Profil-Update fehlgeschlagen')
  }
}
