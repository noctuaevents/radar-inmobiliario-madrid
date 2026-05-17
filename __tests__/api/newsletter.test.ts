import { describe, it, expect, vi, beforeEach } from 'vitest'
import fs from 'fs'

vi.mock('fs', () => ({
  default: {
    existsSync: vi.fn(),
    readFileSync: vi.fn(),
    writeFileSync: vi.fn(),
  },
}))

const mockFs = vi.mocked(fs)

beforeEach(() => {
  vi.clearAllMocks()
})

async function callRoute(body: unknown) {
  const { POST } = await import('@/app/api/newsletter/route')
  const request = new Request('http://localhost/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return POST(request)
}

describe('POST /api/newsletter', () => {
  it('returns 400 for invalid email', async () => {
    const res = await callRoute({ email: 'not-an-email' })
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it('saves a new valid email', async () => {
    mockFs.existsSync.mockReturnValue(false)
    mockFs.readFileSync.mockReturnValue('[]')

    const res = await callRoute({ email: 'test@example.com' })
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.success).toBe(true)
    expect(mockFs.writeFileSync).toHaveBeenCalledOnce()
  })

  it('returns success without writing for duplicate email', async () => {
    mockFs.existsSync.mockReturnValue(true)
    mockFs.readFileSync.mockReturnValue(JSON.stringify(['test@example.com']))

    const res = await callRoute({ email: 'test@example.com' })
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.alreadySubscribed).toBe(true)
    expect(mockFs.writeFileSync).not.toHaveBeenCalled()
  })
})
