import { describe, it, expect } from 'vitest'
import { filterCandidates, parseRssXml, slugify } from '../../scripts/noticias-ingest.mjs'

describe('slugify', () => {
  it('produces a date-prefixed kebab-case slug', () => {
    expect(slugify('El INE confirma una subida del 5,1% en Madrid', '2026-05-20')).toBe(
      '2026-05-20-el-ine-confirma-una-subida-del-5-1-en-madrid'
    )
  })

  it('truncates very long titles', () => {
    const long = 'palabra '.repeat(40).trim()
    const out = slugify(long, '2026-05-20')
    expect(out.length).toBeLessThanOrEqual(90)
    expect(out.startsWith('2026-05-20-')).toBe(true)
  })
})

describe('parseRssXml', () => {
  it('extracts item { title, link, pubDate, summary }', async () => {
    const xml = `<?xml version="1.0"?>
      <rss><channel>
        <item>
          <title>Subida del IPV en Madrid</title>
          <link>https://example.com/x</link>
          <pubDate>Mon, 18 May 2026 09:00:00 +0000</pubDate>
          <description>El IPV sube en Madrid.</description>
        </item>
      </channel></rss>`
    const items = await parseRssXml(xml)
    expect(items).toHaveLength(1)
    expect(items[0].title).toBe('Subida del IPV en Madrid')
    expect(items[0].link).toBe('https://example.com/x')
    expect(items[0].summary).toContain('IPV')
  })
})

describe('filterCandidates', () => {
  const distritoSlugs = ['salamanca', 'chamberi', 'centro']

  it('keeps items mentioning Madrid', () => {
    const items = [
      { title: 'Subida del IPV en Madrid', summary: '', link: 'a' },
      { title: 'IPV en Barcelona', summary: '', link: 'b' },
    ]
    const out = filterCandidates(items, distritoSlugs)
    expect(out.map((x) => x.link)).toEqual(['a'])
  })

  it('keeps items mentioning a Madrid distrito', () => {
    const items = [
      { title: 'Precios en Salamanca al alza', summary: '', link: 'a' },
      { title: 'Precios en Sevilla al alza', summary: '', link: 'b' },
    ]
    const out = filterCandidates(items, distritoSlugs)
    expect(out.map((x) => x.link)).toEqual(['a'])
  })

  it('is case-insensitive', () => {
    const items = [{ title: 'MADRID y CHAMBERÍ', summary: '', link: 'a' }]
    expect(filterCandidates(items, distritoSlugs)).toHaveLength(1)
  })
})
