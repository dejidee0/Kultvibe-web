// Prompt 5 (D5): after `npm run build`, scan everything shipped to the browser for secrets.
//   node scripts/check-bundle.mjs            (exit 1 on any finding)
// Fails on: secret-shaped strings (private keys, provider tokens), references to non-NEXT_PUBLIC_
// environment variables, and the value of any secret-named variable present while building.
// Findings name the file, the rule and the variable, never the value.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

export const SECRET_PATTERNS = [
  ['private key', /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/],
  ['AWS access key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['GitHub token', /\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}\b/],
  ['Vercel token', /\bvercel_[A-Za-z0-9]{24,}\b/i],
  ['Brevo key', /\bxkeysib-[a-f0-9]{32,}/],
  ['Sentry auth token', /\bsntry[su]_[A-Za-z0-9+/=_-]{20,}/],
  ['Stripe/Paystack secret', /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b/],
  ['Turnstile secret', /\b0x4AAAAAAA[A-Za-z0-9_-]{20,}\b(?=[^]{0,40}secret)/i],
  ['Cloudinary URL with secret', /cloudinary:\/\/\d+:[A-Za-z0-9_-]+@/],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['connection string', /\b(?:Server|Data Source)=[^;"']+;[^"']*(?:Password|Pwd)=/i],
]

// Next.js inlines NEXT_PUBLIC_* and NODE_ENV; anything else left as process.env.X is a server variable leaking its name.
const ENV_REF = /process\.env\.([A-Z_][A-Z0-9_]*)|process\.env\[["']([A-Z_][A-Z0-9_]*)["']\]/g
const ALLOWED_ENV = /^(NEXT_PUBLIC_[A-Z0-9_]+|NODE_ENV|NEXT_RUNTIME|__NEXT_[A-Z0-9_]+|NEXT_DEPLOYMENT_ID|TURBOPACK|JEST_WORKER_ID|VITEST|IS_REACT_ACT_ENVIRONMENT)$/
const SECRET_NAME = /(SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE|API_?KEY|ACCESS_?KEY|DSN_AUTH|CREDENTIAL|CONNECTION)/i

export function scanText(text, env = {}) {
  const findings = []
  for (const [rule, re] of SECRET_PATTERNS) if (re.test(text)) findings.push({ rule })
  for (const m of text.matchAll(ENV_REF)) {
    const name = m[1] ?? m[2]
    if (!ALLOWED_ENV.test(name)) findings.push({ rule: 'server env var referenced', name })
  }
  for (const [name, value] of Object.entries(env)) {
    if (name.startsWith('NEXT_PUBLIC_') || !SECRET_NAME.test(name) || typeof value !== 'string' || value.length < 12) continue
    if (text.includes(value)) findings.push({ rule: 'secret env value in bundle', name })
  }
  return findings
}

function* files(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) yield* files(full)
    else if (/\.(js|mjs|css|html|json|txt|map)$/.test(entry)) yield full
  }
}

export function scanBuild(root, env = process.env) {
  // Browser-facing output: client chunks and prerendered pages. Server chunks never reach a browser,
  // but prerendered HTML/RSC payloads in server/app do.
  const dirs = [join(root, '.next', 'static'), join(root, '.next', 'server', 'app'), join(root, 'public')]
  const out = []
  let count = 0
  for (const dir of dirs) {
    try { statSync(dir) } catch { continue }
    for (const file of files(dir)) {
      if (dir.endsWith(join('server', 'app')) && /\.(js|mjs)$/.test(file)) continue
      count++
      for (const f of scanText(readFileSync(file, 'utf8'), env)) out.push({ ...f, file: relative(root, file) })
    }
  }
  return { count, findings: out }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = process.cwd()
  try { statSync(join(root, '.next', 'static')) } catch { console.error('No .next/static: run `npm run build` first.'); process.exit(2) }
  const { count, findings } = scanBuild(root)
  if (findings.length === 0) { console.log(`Bundle check: ${count} files, no secrets.`); process.exit(0) }
  for (const f of findings) console.error(`Bundle check: ${f.rule}${f.name ? ` (${f.name})` : ''} in ${f.file}`)
  process.exit(1)
}
