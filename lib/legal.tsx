import { readFileSync } from 'node:fs'
import path from 'node:path'
import { inline } from '@/lib/markdown'
import type { ReactNode } from 'react'
import { brand } from '@/lib/brand'

// Renders docs/legal/*.md at build time (the pages are static). The files are the owner's text,
// kept unchanged in the repo; only the placeholders are filled here:
// - [PUBLISH DATE] becomes brand.legal.publishedAt.
// - "by [OPERATOR: ...]" and "· [REGISTERED ADDRESS ...]" are dropped while the value is empty.
// - The "Draft: pending legal review" marker moves to the page footer (rendered by the page).
// Only the markdown the documents use is supported: #/## headings, paragraphs, - lists,
// | tables |, **bold** and [links](/path). Everything becomes React elements; no raw HTML.

export type LegalDoc = 'terms' | 'privacy'
export type LegalSection = { id: string; title: string }
export type Rendered = { title: string; updated: string; sections: LegalSection[]; body: ReactNode[] }

export function formatPublished(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

/** Placeholder handling, exported for tests. */
export function fillPlaceholders(markdown: string, values: { published: string; operator: string; address: string }): string {
  return markdown
    .replace(/\s*·\s*\*\*Draft: pending legal review\*\*/g, '')
    .replace(/\[PUBLISH DATE\]/g, values.published)
    .replace(/\s+by \[OPERATOR[^\]]*\]/g, values.operator ? ` by ${values.operator}` : '')
    .replace(/\s*·\s*\[REGISTERED ADDRESS[^\]]*\]/g, values.address ? ` · ${values.address}` : '')
}

export function slug(text: string): string {
  return text.toLowerCase().replace(/^\d+\.\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}


const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())

export function renderMarkdown(markdown: string): Rendered {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const body: ReactNode[] = []
  const sections: LegalSection[] = []
  let title = ''
  let updated = ''
  let i = 0
  let k = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }
    if (line.startsWith('# ')) { title = line.slice(2).trim(); i++; continue }
    if (line.startsWith('## ')) {
      const text = line.slice(3).trim()
      const id = slug(text)
      sections.push({ id, title: text })
      body.push(<h2 key={k++} id={id} className="ink-display scroll-mt-24 pt-6 text-[28px] leading-tight text-chalk lg:text-[32px]">{text}</h2>)
      i++
      continue
    }
    if (line.startsWith('### ')) {
      body.push(<h3 key={k++} className="pt-2 text-lg font-bold text-chalk">{inline(line.slice(4).trim(), `h${k}`)}</h3>)
      i++
      continue
    }
    if (line.startsWith('|')) {
      const rows: string[] = []
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++])
      const [head, , ...rest] = rows
      body.push(
        <div key={k++} className="-mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead><tr>{cells(head).map((c, j) => <th key={j} scope="col" className="border-b-2 border-line py-2 pr-4 align-bottom font-bold text-chalk">{inline(c, `th${k}${j}`)}</th>)}</tr></thead>
            <tbody>{rest.map((r, ri) => <tr key={ri}>{cells(r).map((c, j) => <td key={j} className="border-b border-line py-2.5 pr-4 align-top">{inline(c, `td${k}${ri}${j}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      )
      continue
    }
    if (/^\s*- /.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*- /.test(lines[i])) items.push(lines[i++].replace(/^\s*- /, ''))
      body.push(<ul key={k++} className="flex list-disc flex-col gap-2 pl-5 marker:text-yellow">{items.map((item, j) => <li key={j}>{inline(item, `li${k}${j}`)}</li>)}</ul>)
      continue
    }
    const para: string[] = []
    while (i < lines.length && lines[i].trim() && !/^(#|\||\s*- )/.test(lines[i])) para.push(lines[i++].trim())
    const text = para.join(' ')
    const last = text.match(/^\*\*Last updated:\*\*\s*(.+)$/)
    if (last) { updated = last[1]; continue }
    body.push(<p key={k++}>{inline(text, `p${k}`)}</p>)
  }
  return { title, updated, sections, body }
}

export function loadLegal(doc: LegalDoc): Rendered {
  const file = path.join(process.cwd(), 'docs', 'legal', `${doc}.md`)
  const markdown = fillPlaceholders(readFileSync(file, 'utf8'), {
    published: formatPublished(brand.legal.publishedAt),
    operator: brand.legal.operator,
    address: brand.businessAddress,
  })
  return renderMarkdown(markdown)
}
