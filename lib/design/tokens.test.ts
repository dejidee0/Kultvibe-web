import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import tailwindConfig from '../../tailwind.config'
import { inkColors, inkRadius } from './tokens'

const root = join(__dirname, '..', '..')
const tokensJson = JSON.parse(readFileSync(join(root, 'docs/design/tokens.json'), 'utf8')) as { color: Record<string, string> }
const css = readFileSync(join(root, 'app/globals.css'), 'utf8')

function cssVar(name: string) {
  const match = css.match(new RegExp(`--kv-${name}:\\s*([^;]+);`))
  return match?.[1].trim()
}

describe('Ink tokens', () => {
  it('tokens.ts has exactly the colours in docs/design/tokens.json', () => {
    expect(Object.keys(inkColors).sort()).toEqual(Object.keys(tokensJson.color).sort())
    for (const [name, hex] of Object.entries(tokensJson.color)) {
      expect(inkColors[name as keyof typeof inkColors].toUpperCase(), name).toBe(hex.toUpperCase())
    }
  })

  it('globals.css exposes every colour as a matching --kv-* variable', () => {
    for (const [name, hex] of Object.entries(inkColors)) {
      expect(cssVar(name)?.toUpperCase(), `--kv-${name}`).toBe(hex.toUpperCase())
    }
    expect(cssVar('radius')).toBe(inkRadius.ink)
  })

  it('tailwind.config maps the Ink colours and keeps the legacy kv-* palette', () => {
    const colors = tailwindConfig.theme?.extend?.colors as Record<string, string | Record<string, string>>
    const flat: Record<string, string> = {}
    for (const [key, value] of Object.entries(colors)) {
      if (typeof value === 'string') flat[key] = value
      else for (const [shade, v] of Object.entries(value)) flat[shade === 'DEFAULT' ? key : `${key}-${shade}`] = v
    }
    for (const [name, hex] of Object.entries(inkColors)) expect(flat[name], name).toBe(hex)
    expect(flat['kv-base']).toBe('#08080D')
    expect(flat['kv-gold']).toBe('#F0B429')
  })
})
