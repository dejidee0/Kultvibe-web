import Link from 'next/link'
import type { ReactNode } from 'react'

// Client-safe markdown subset for admin-written text (tournament rules) and the legal pages.
// Output is React elements only (no raw HTML). Links: site paths, https and mailto; anything
// else stays plain text.

const linkClass = 'ink-focus font-semibold text-yellow underline'

/** **bold**, [text](href) and bare emails. */
export function inline(text: string, keyBase = 'i'): ReactNode[] {
  const out: ReactNode[] = []
  const pattern = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|([a-z0-9.+-]+@[a-z0-9-]+\.[a-z.]+)/gi
  let last = 0
  let match: RegExpExecArray | null
  let n = 0
  while ((match = pattern.exec(text))) {
    if (match.index > last) out.push(text.slice(last, match.index))
    const key = `${keyBase}-${n++}`
    if (match[1]) out.push(<strong key={key} className="font-bold text-chalk">{match[1]}</strong>)
    else if (match[2]) {
      const href = match[3]
      if (href.startsWith('/') && !href.startsWith('//')) out.push(<Link key={key} href={href} className={linkClass}>{match[2]}</Link>)
      else if (/^(https:|mailto:)/i.test(href)) out.push(<a key={key} href={href} rel="noopener noreferrer" className={linkClass}>{match[2]}</a>)
      else out.push(match[2])
    } else if (match[4]) out.push(<a key={key} href={`mailto:${match[4]}`} className={linkClass}>{match[4]}</a>)
    last = match.index + match[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** Headings (#, ##, ###), "- " and "1. " lists, paragraphs. For short admin-written text. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  let k = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }
    const heading = line.match(/^#{1,3}\s+(.+)$/)
    if (heading) { blocks.push(<h3 key={k++} className="pt-2 text-lg font-bold text-chalk">{inline(heading[1], `h${k}`)}</h3>); i++; continue }
    if (/^\s*[-*] /.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*[-*] /.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*] /, ''))
      blocks.push(<ul key={k++} className="flex list-disc flex-col gap-1.5 pl-5 marker:text-yellow">{items.map((item, j) => <li key={j}>{inline(item, `u${k}${j}`)}</li>)}</ul>)
      continue
    }
    if (/^\s*\d+[.)] /.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*\d+[.)] /.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)] /, ''))
      blocks.push(<ol key={k++} className="flex list-decimal flex-col gap-1.5 pl-5 marker:text-yellow">{items.map((item, j) => <li key={j}>{inline(item, `o${k}${j}`)}</li>)}</ol>)
      continue
    }
    const para: string[] = []
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|\s*[-*] |\s*\d+[.)] )/.test(lines[i])) para.push(lines[i++].trim())
    blocks.push(<p key={k++}>{inline(para.join(' '), `p${k}`)}</p>)
  }
  return <div className={className ?? 'flex max-w-2xl flex-col gap-3 break-words text-[15px] leading-relaxed text-chalk-muted'}>{blocks}</div>
}
