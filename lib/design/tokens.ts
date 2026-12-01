// Ink design tokens, mirrored from docs/design/tokens.json.
// tailwind.config.ts and app/globals.css (CSS variables) both read these values;
// lib/design/tokens.test.ts keeps all three in sync.

export const inkColors = {
  ink: '#0C0C0D',
  graphite: '#17171A',
  line: '#2A2A2E',
  'line-strong': '#3A3A3F',
  chalk: '#F5F5F2',
  'chalk-muted': '#D4D4CF',
  muted: '#A3A39E',
  faint: '#6E6E6A',
  yellow: '#FFD800',
  'yellow-tint': '#1E1C10',
  live: '#FF4D2E',
  error: '#FF5A4E',
  money: '#3DDC84',
  'money-ink': '#062A14',
  ice: '#7FD6E8',
  'cream-line': '#DCDAD3',
  'cream-muted': '#5F5C55',
  video: '#050506',
} as const

export type InkColor = keyof typeof inkColors

export const inkRadius = { ink: '2px', pill: '999px' } as const

export const inkBreakpoints = { mobile: 390, tablet: 768, desktop: 1440 } as const
