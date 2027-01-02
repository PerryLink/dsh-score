// Eleven-language README sync gate: every README must carry the same number of
// `## ` sections as the Chinese source, state the install command, and contain
// every configuration-table key. Section headings may be translated; the
// Chinese file (README.md) is the source of truth.
import { readFileSync, existsSync } from 'node:fs'
import { readFileSync as readJson } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const FILES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]
const INSTALL_COMMAND = 'dsh plugin --profile web add dsh-score'

const failures = []
const read = (file) => {
  const filePath = path.join(root, file)
  if (!existsSync(filePath)) {
    failures.push(`${file} is missing`)
    return ''
  }
  return readFileSync(filePath, 'utf8')
}

const sectionCount = (text) => (text.match(/^## /gmu) ?? []).length

// Configuration-table keys: every backtick-quoted token in the first cell of
// each row under the "## 配置" / "## Configuration" section (until the next
// `## ` heading), skipping Markdown table header and separator rows.
const configKeysOf = (text) => {
  const lines = text.split(/\r?\n/u)
  const start = lines.findIndex(line => /^##\s+(?:配置|Configuration)\s*$/u.test(line))
  if (start === -1) return []
  const end = lines.findIndex((line, index) => index > start && /^##\s+/u.test(line))
  const section = lines.slice(start, end === -1 ? undefined : end)
  const keys = []
  const HEADER_CELLS = new Set(['Key', 'Option', 'Name', 'Setting', 'Field', '键', '配置键', '配置项', '参数', '选项', '字段'])
  for (let i = 0; i < section.length; i++) {
    const line = section[i]
    if (!line.startsWith('|')) continue
    const nextLine = section[i + 1] ?? ''
    if (/^\|\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/u.test(nextLine)) continue
    const cells = line.split('|').map(cell => cell.trim())
    const key = cells[1]
    if (key === undefined || key === '' || HEADER_CELLS.has(key) || /^[\s:-]+$/u.test(key)) continue
    const tokens = [...key.matchAll(/`([^`]+)`/gu)].map(match => match[1])
    if (tokens.length > 0) keys.push(...tokens)
    else keys.push(key)
  }
  return keys
}

const contents = FILES.map(read)
const source = contents[0]
if (source === undefined) process.exit(1)
const expectedSections = sectionCount(source)
const expectedKeys = configKeysOf(source)
const enginesDsh = JSON.parse(readJson(path.join(root, 'package.json'), 'utf8')).engines?.dsh
if (typeof enginesDsh !== 'string' || enginesDsh.length === 0) {
  failures.push('package.json engines.dsh is missing')
}
const escapedRange = enginesDsh?.replaceAll('|', '\\|')
for (const [index, text] of contents.entries()) {
  if (text === '' || escapedRange === undefined) continue
  const harness = text.split(/\r?\n/u).find(line => line.startsWith('| DeepSeek Harness |'))
  if (harness === undefined) {
    failures.push(`${FILES[index]}: missing the DeepSeek Harness row`)
  } else if (!harness.includes(escapedRange)) {
    failures.push(`${FILES[index]}: Harness row does not contain engines.dsh ${enginesDsh}`)
  }
}

for (let index = 0; index < FILES.length; index++) {
  const file = FILES[index]
  const text = contents[index]
  if (text === undefined || text === '') continue
  if (sectionCount(text) !== expectedSections) {
    failures.push(`${file}: ${sectionCount(text)} '## ' sections, expected ${expectedSections}`)
  }
  if (!text.includes(INSTALL_COMMAND)) {
    failures.push(`${file}: missing the install command`)
  }
  for (const key of expectedKeys) {
    if (!text.includes(`\`${key}\``)) failures.push(`${file}: missing the config key \`${key}\``)
  }
}

if (failures.length > 0) {
  console.error('readme-sync failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log(`readme-sync: all ${FILES.length} READMEs share ${expectedSections} sections, the install command, and ${expectedKeys.length} config keys`)
