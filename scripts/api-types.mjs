// Generates lib/api/types.ts from the API's Swagger contract (never hand-edit that file).
// Defaults to production; set API_SWAGGER_URL to generate from a local API, e.g.
//   API_SWAGGER_URL=http://localhost:5080/swagger/v1/swagger.json npm run api:types
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const url = process.env.API_SWAGGER_URL || 'https://api.kultvibe.com/swagger/v1/swagger.json'
const require = createRequire(import.meta.url)
const pkg = require.resolve('openapi-typescript/package.json')
const cli = join(dirname(pkg), require(pkg).bin['openapi-typescript'])
console.log(`Generating lib/api/types.ts from ${url}`)
execFileSync(process.execPath, [cli, url, '-o', 'lib/api/types.ts'], { stdio: 'inherit' })
