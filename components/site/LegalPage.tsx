import Link from 'next/link'
import { Gutter } from '@/components/site/Kit'
import { brand } from '@/lib/brand'
import { loadLegal, type LegalDoc } from '@/lib/legal'
import { cn } from '@/lib/cn'

// Reference: LegalDesktop / LegalMobile. Readable measure, Terms/Privacy switch, a table of
// contents beside the text on desktop (above it, collapsed, on mobile). Server component: the
// markdown is read and rendered at build time.

export default function LegalPage({ doc }: { doc: LegalDoc }) {
  const { title, updated, sections, body } = loadLegal(doc)
  const other: LegalDoc = doc === 'terms' ? 'privacy' : 'terms'
  return (
    <Gutter className="pb-16 pt-8 lg:pb-[88px] lg:pt-14">
      <nav aria-label="Legal documents" className="mb-6 flex gap-2">
        {(['terms', 'privacy'] as const).map(d => (
          <Link key={d} href={`/${d}`} aria-current={d === doc ? 'page' : undefined}
            className={cn('ink-focus flex min-h-touch items-center rounded-ink px-4 text-sm', d === doc ? 'bg-chalk font-bold text-ink' : 'border border-line font-semibold')}>
            {d === 'terms' ? 'Terms' : 'Privacy'}
          </Link>
        ))}
      </nav>
      <div className="lg:grid lg:grid-cols-[260px_minmax(0,720px)] lg:gap-16">
        <aside className="hidden lg:block">
          <nav aria-label={brand.legal.contents} className="sticky top-24">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-muted">{brand.legal.contents}</p>
            <ol>
              {sections.map(s => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="ink-focus block min-h-10 border-l-2 border-line px-3 py-2.5 text-sm leading-snug text-chalk-muted hover:border-yellow hover:text-chalk">{s.title}</a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
        <article className="min-w-0">
          <h1 className="ink-display text-[48px] leading-[0.9] xs:text-[56px] lg:text-[88px]">{title.replace(/^KultVibe\s+/, '')}</h1>
          {updated && <p className="mt-3 text-sm text-muted">Last updated: {updated}</p>}
          <details className="mt-6 rounded-ink border border-line lg:hidden">
            <summary className="ink-focus flex min-h-touch cursor-pointer items-center px-4 text-sm font-bold">{brand.legal.contents}</summary>
            <ol className="border-t border-line px-2 py-2">
              {sections.map(s => <li key={s.id}><a href={`#${s.id}`} className="ink-focus block min-h-touch px-2 py-3 text-sm text-chalk-muted">{s.title}</a></li>)}
            </ol>
          </details>
          <div className="mt-8 flex flex-col gap-4 text-[15px] leading-relaxed text-chalk-muted">{body}</div>
          <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-xs text-muted">
            <Link href={`/${other}`} className="ink-focus flex min-h-touch items-center font-semibold text-chalk">
              {other === 'terms' ? brand.legal.termsTitle : brand.legal.privacyTitle}
            </Link>
            <span>{brand.legal.draftLabel}</span>
          </footer>
        </article>
      </div>
    </Gutter>
  )
}
