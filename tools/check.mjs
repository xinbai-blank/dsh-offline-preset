// Dependency-free guard for this DSH preset bundle.
//
// Run from the repository root:  node tools/check.mjs
//
// It verifies the package declares the bundle patch, the patch defines the
// expected preset row, and neither removed capability (web tools, subagent
// delegation) has crept back into the plugin list. Comment lines are ignored,
// because cordis.patch.yml documents the removals in comments on purpose.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const failures = []
const check = (ok, message) => { if (!ok) failures.push(message) }

let pkg
try {
  pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
} catch (error) {
  console.error(`check: cannot read package.json: ${error.message}`)
  process.exit(1)
}

check(typeof pkg.name === 'string' && pkg.name.length > 0, 'package.json: missing name')
check(typeof pkg.version === 'string' && pkg.version.length > 0, 'package.json: missing version')
check(typeof pkg.engines?.dsh === 'string', 'package.json: missing engines.dsh (the verified DSH version)')

const patchRel = pkg.dsh?.bundle?.patch
check(typeof patchRel === 'string' && patchRel.length > 0, 'package.json: missing dsh.bundle.patch')

if (typeof patchRel === 'string') {
  const patchPath = join(root, patchRel)
  check(existsSync(patchPath), `dsh.bundle.patch does not exist: ${patchRel}`)

  if (existsSync(patchPath)) {
    const raw = readFileSync(patchPath, 'utf8').replace(/^\uFEFF/, '')
    const code = raw.split(/\r?\n/).filter(line => !/^\s*#/.test(line)).join('\n')

    // The preset row itself.
    check(/-\s+id:\s*preset-standard-offline\b/.test(code), 'preset row id preset-standard-offline is missing')
    check(/^\s+name:\s*['"]?@deepseek-ai\/dsh-agent-preset['"]?\s*$/m.test(code),
      'preset row does not declare @deepseek-ai/dsh-agent-preset')
    check(/^\s+id:\s*standard-offline\s*$/m.test(code), 'preset config.id standard-offline is missing')
    check(/^\s+order:\s*\d+\s*$/m.test(code), 'preset config.order is missing')
    check(/^\s+plugins:\s*$/m.test(code), 'preset config.plugins is missing')

    // Capabilities this mode must not have.
    const bannedNames = [
      '@deepseek-ai/dsh-tool-web',
      '@deepseek-ai/dsh-tool-subagent',
      '@deepseek-ai/dsh-tool-subagent-control',
      '@deepseek-ai/dsh-workflow-ptc',
      '@deepseek-ai/dsh-tool-workflow',
    ]
    for (const name of bannedNames) {
      check(!code.includes(name), `banned plugin is still present: ${name}`)
    }
    check(!/\bworkflowEngine\b/.test(code), 'banned isolate key workflowEngine is still present')
    check(!/-\s+id:\s*delegation\b/.test(code), 'banned delegation group is still present')

    // The list must not be empty or trimmed down to nothing.
    const pluginRows = code.split('\n').filter(line => /^\s*-\s+id:/.test(line)).length
    check(pluginRows >= 20, `suspiciously few plugin rows: ${pluginRows}`)
  }
}

if (failures.length > 0) {
  for (const failure of failures) console.error(`check: ${failure}`)
  process.exit(1)
}
console.log('check: pass')
