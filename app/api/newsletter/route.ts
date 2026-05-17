import fs from 'fs'
import path from 'path'
import { NextResponse } from 'next/server'

const SUBS_PATH = path.join(process.cwd(), 'data', 'newsletter-subs.json')
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: unknown }
    const email = body?.email

    if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Email inválido' }, { status: 400 })
    }

    const existing: string[] = fs.existsSync(SUBS_PATH)
      ? (JSON.parse(fs.readFileSync(SUBS_PATH, 'utf-8')) as string[])
      : []

    if (existing.includes(email)) {
      return NextResponse.json({ success: true, alreadySubscribed: true })
    }

    fs.writeFileSync(SUBS_PATH, JSON.stringify([...existing, email], null, 2), 'utf-8')
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
