import { NextResponse } from 'next/server'
import { ownsLogin } from '@/server/auth'
import { isResponse, requireUser } from '@/server/http'
import { logger } from '@/server/logger'
import { UserRepository } from '@/server/user-repository'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(
  request: Request,
  context: { params: Promise<{ loginId: string }> }
) {
  const user = await requireUser(request)
  if (isResponse(user)) return user

  try {
    const { loginId } = await context.params
    if (!ownsLogin(user, loginId)) {
      return NextResponse.json({
        success: false,
        error: 'Sie können nur Ihr eigenes Profil laden',
      }, { status: 403 })
    }

    const profile = await UserRepository.findByLoginId(loginId)
    if (!profile) {
      return NextResponse.json({
        success: false,
        error: 'Profil nicht gefunden',
      }, { status: 404 })
    }

    return NextResponse.json({ success: true, user: profile })
  } catch (error) {
    logger.error('Fehler beim Laden des Profils', { error })
    return NextResponse.json({
      success: false,
      error: 'Interner Server-Fehler',
      details: error instanceof Error ? error.message : 'Unbekannter Fehler',
    }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ loginId: string }> }
) {
  const user = await requireUser(request)
  if (isResponse(user)) return user

  try {
    const { loginId } = await context.params
    const body = await request.json() as { name?: string, steuernummer?: string }
    const { name, steuernummer } = body

    if (!name && !steuernummer) {
      return NextResponse.json({
        success: false,
        error: 'Name oder Steuernummer muss angegeben werden',
      }, { status: 400 })
    }

    if (!ownsLogin(user, loginId)) {
      return NextResponse.json({
        success: false,
        error: 'Sie können nur Ihr eigenes Profil bearbeiten',
      }, { status: 403 })
    }

    const existingUser = await UserRepository.findByLoginId(loginId)
    const currentUser = existingUser
      ? await UserRepository.update({
        ...existingUser,
        name: name || existingUser.name,
        steuernummer: steuernummer || existingUser.steuernummer,
      })
      : await UserRepository.create({
        loginId,
        name: name || '',
        steuernummer: steuernummer || '',
      })

    logger.info('Profil erfolgreich aktualisiert', { loginId, name, steuernummer })
    return NextResponse.json({ success: true, user: currentUser })
  } catch (error) {
    logger.error('Fehler beim Aktualisieren des Profils', { error })
    return NextResponse.json({
      success: false,
      error: 'Interner Server-Fehler',
      details: error instanceof Error ? error.message : 'Unbekannter Fehler',
    }, { status: 500 })
  }
}
