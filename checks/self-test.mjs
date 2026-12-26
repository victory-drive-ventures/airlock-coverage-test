// SPDX-License-Identifier: Apache-2.0
// Runs `airlock commit verify` on every example branch and compares the answer with expected.json.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const cli = 'node_modules/@victorydriveventures/airlock-mcp/dist/index.js'
const expected = JSON.parse(readFileSync(new URL('expected.json', import.meta.url), 'utf8'))
const has = (ref) => spawnSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]).status === 0
let wrong = 0
for (const [branch, want] of Object.entries(expected)) {
  const ref = [`refs/remotes/origin/${branch}`, `refs/heads/${branch}`].find(has)
  const r = ref && spawnSync(process.execPath, [cli, 'commit', 'verify', '--commit', ref, '--base', 'HEAD', '--allowed-signers', '.github/airlock-signers', '--require-covered'], { encoding: 'utf8' })
  const text = r ? r.stdout + r.stderr : `there is no branch ${branch}`
  const files = Object.fromEntries([...text.matchAll(/^ {2}(partly covered|unknown) +(.+)$/gm)].map((m) => [m[2].trim(), m[1]]))
  const ok = r && (r.status === 0) === want.passes && JSON.stringify(files) === JSON.stringify(want.flagged) && (!want.says || text.includes(want.says))
  console.log(`${ok ? 'as expected ' : 'WRONG       '} ${branch}: ${r?.status === 0 ? 'passes' : 'fails'}${Object.keys(files).length ? `, flagged ${Object.entries(files).map(([f, l]) => `${f} (${l})`).join(', ')}` : ''}`)
  if (!ok) {
    wrong++
    console.log(text)
  }
}
console.log(wrong ? `${wrong} wrong` : `All ${Object.keys(expected).length} examples gave the expected answer.`)
process.exit(wrong ? 1 : 0)
