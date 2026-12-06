import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { fillPlaceholders, formatPublished, loadLegal, renderMarkdown, slug } from './legal'
import { RichText, inline } from './markdown'

const header = '**Last updated:** [PUBLISH DATE] · **Draft: pending legal review**\n\nKultVibe is run by [OPERATOR: registered name, RC number] · [REGISTERED ADDRESS, Lagos].'

describe('fillPlaceholders', () => {
  it('fills the date and drops empty operator / address fragments and the draft marker', () => {
    const out = fillPlaceholders(header, { published: '6 December 2026', operator: '', address: '' })
    expect(out).toContain('**Last updated:** 6 December 2026')
    expect(out).not.toMatch(/\[|Draft/)
    expect(out).toContain('KultVibe is run.')
  })

  it('keeps the fragments once the owner supplies them', () => {
    const out = fillPlaceholders(header, { published: '6 December 2026', operator: 'KultVibe Ltd (RC 1)', address: '1 Main St, Lagos' })
    expect(out).toContain('run by KultVibe Ltd (RC 1) · 1 Main St, Lagos.')
  })

  it('formats the publish date in UTC, en-GB', () => {
    expect(formatPublished('2026-12-06')).toBe('6 December 2026')
  })
})

describe('the real documents', () => {
  it.each(['terms', 'privacy'] as const)('%s renders with no placeholders left and a contents list', doc => {
    const rendered = loadLegal(doc)
    expect(rendered.title).toBeTruthy()
    expect(rendered.updated).toBe('6 December 2026')
    expect(rendered.sections.length).toBeGreaterThan(3)
    render(<div>{rendered.body}</div>)
    expect(document.body.textContent).not.toMatch(/\[(PUBLISH DATE|OPERATOR|REGISTERED ADDRESS)/)
  })
})

describe('markdown', () => {
  it('slugs headings without their number', () => {
    expect(slug('3. Your account & safety')).toBe('your-account-safety')
  })

  it('renders headings, lists and tables from the legal subset', () => {
    const r = renderMarkdown('# Title\n\n## 1. First\n\n- one\n- two\n\n| A | B |\n| --- | --- |\n| x | y |')
    expect(r.title).toBe('Title')
    expect(r.sections).toEqual([{ id: 'first', title: '1. First' }])
    render(<div>{r.body}</div>)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('columnheader', { name: 'A' })).toBeTruthy()
  })

  it('only links site paths, https and mailto', () => {
    render(<p>{inline('[ok](/terms) [web](https://example.com) [bad](javascript:alert(1)) me@example.com')}</p>)
    expect(screen.getByRole('link', { name: 'ok' }).getAttribute('href')).toBe('/terms')
    expect(screen.getByRole('link', { name: 'web' }).getAttribute('href')).toBe('https://example.com')
    expect(screen.queryByRole('link', { name: 'bad' })).toBeNull()
    expect(screen.getByRole('link', { name: 'me@example.com' }).getAttribute('href')).toBe('mailto:me@example.com')
  })

  it('RichText renders admin rules as headings, numbered and bulleted lists', () => {
    render(<RichText text={'## Format\n1. Group stage\n2. Final\n\n- **No** subs\n\nBe on time.'} />)
    expect(screen.getByRole('heading', { name: 'Format' })).toBeTruthy()
    expect(screen.getAllByRole('list')).toHaveLength(2)
    expect(screen.getByText('Be on time.')).toBeTruthy()
  })
})
