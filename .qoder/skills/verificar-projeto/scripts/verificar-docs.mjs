#!/usr/bin/env node
// Verificação mecânica dos docs ativos do App ENEM.
// Não altera arquivos: lista tamanhos, índice canônico, caminhos citados,
// duplicatas exatas e marcadores que merecem revisão semântica.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(scriptDir, '../../../..')
const docsDir = path.join(root, 'docs')

const errors = []
const warnings = []

const addError = (message) => errors.push(message)
const addWarning = (message) => warnings.push(message)

const budgets = new Map([
  ['docs/estado-atual.md', { maxBytes: 12 * 1024, label: '12 KB' }],
  ['docs/registro-telas.md', { maxBytes: 20 * 1024, label: '20 KB' }],
])

const rootDocs = ['AGENTS.md', 'PRODUCT.md', 'DESIGN.md', 'documentacao.md']
const activeDocs = fs.existsSync(docsDir)
  ? fs
      .readdirSync(docsDir)
      .filter((name) => name.endsWith('.md'))
      .sort()
      .map((name) => `docs/${name}`)
  : []

if (!fs.existsSync(docsDir)) {
  addError('diretório docs/ não encontrado')
}

function readUtf8(relPath) {
  const absPath = path.join(root, relPath)
  const buffer = fs.readFileSync(absPath)
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(buffer)
    if (text.includes('\uFFFD')) {
      addWarning(`${relPath}: contém caractere de substituição U+FFFD`)
    }
    return text
  } catch {
    addError(`${relPath}: não é UTF-8 válido`)
    return buffer.toString('utf8')
  }
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length
}

function fileExists(relPath) {
  return fs.existsSync(path.join(root, relPath))
}

const texts = new Map()
for (const relPath of [...rootDocs, ...activeDocs]) {
  if (fileExists(relPath)) {
    texts.set(relPath, readUtf8(relPath))
  } else if (rootDocs.includes(relPath)) {
    addError(`${relPath}: arquivo não encontrado`)
  }
}

console.log('Auditoria mecânica da documentação — App ENEM')
console.log(`Raiz: ${root}`)
console.log('')

console.log('Tamanhos dos docs ativos:')
const sizes = activeDocs
  .map((relPath) => ({
    relPath,
    bytes: fs.statSync(path.join(root, relPath)).size,
  }))
  .sort((a, b) => b.bytes - a.bytes)

for (const { relPath, bytes } of sizes) {
  const budget = budgets.get(relPath)
  if (!budget) {
    console.log(`  ${relPath}: ${bytes} bytes`)
    continue
  }
  if (bytes > budget.maxBytes) {
    addError(`${relPath}: ${bytes} bytes excede o alvo de ${budget.label} (${budget.maxBytes})`)
    console.log(`  [ERRO] ${relPath}: ${bytes}/${budget.maxBytes} bytes`)
  } else {
    if (bytes > budget.maxBytes * 0.9) {
      addWarning(`${relPath}: ${bytes} bytes perto do alvo de ${budget.label} (${budget.maxBytes})`)
    }
    console.log(`  [OK]   ${relPath}: ${bytes}/${budget.maxBytes} bytes`)
  }
}
const totalBytes = sizes.reduce((sum, item) => sum + item.bytes, 0)
console.log(`  Total: ${sizes.length} arquivos, ${totalBytes} bytes`)
console.log('')

// Índice oficial em documentacao.md
const indexText = texts.get('documentacao.md') ?? ''
const indexedDocs = new Set(
  [...indexText.matchAll(/`(docs\/[A-Za-z0-9._-]+\.md)`/g)].map((match) => match[1]),
)

for (const relPath of activeDocs) {
  if (!indexedDocs.has(relPath)) {
    addError(`documentacao.md: ${relPath} não está no índice oficial`)
  }
}
for (const relPath of indexedDocs) {
  if (!fileExists(relPath)) {
    addError(`documentacao.md: índice aponta para caminho ausente: ${relPath}`)
  }
}
if (!indexText.includes('`docs/historico/`')) {
  addWarning('documentacao.md: índice não menciona docs/historico/')
}
console.log(`Índice: ${indexedDocs.size} docs indexados; ${activeDocs.length} docs ativos.`)
console.log('')

// Caminhos citados em blocos inline entre crases.
const pathRoots = /^(?:app|docs|supabase|tools|\.github|\.qoder)\//
const exactRootFiles = new Set([
  'AGENTS.md',
  'PRODUCT.md',
  'DESIGN.md',
  'documentacao.md',
  'skills-lock.json',
  '.gitignore',
  '.gitattributes',
])
const missingPaths = new Map()

function checkInlinePath(rawToken, relPath, text, index) {
  let token = rawToken.trim()
  if (!token || /\s/.test(token)) return
  if (token.includes('`') || token.includes('*') || token.includes('...')) return
  if (/[{}<>|]/.test(token)) return
  if (/^(?:https?:|mailto:)/i.test(token)) return
  if (!pathRoots.test(token) && !exactRootFiles.has(token)) return

  token = token.replace(/[.,;:)\]]+$/, '')
  if (!token || token.includes('://')) return
  if ([...token].some((char) => char.charCodeAt(0) > 127)) return

  const key = token
  if (fileExists(token)) return
  if (!missingPaths.has(key)) missingPaths.set(key, [])
  missingPaths.get(key).push(`${relPath}:${lineOf(text, index)}`)
}

for (const relPath of ['AGENTS.md', 'PRODUCT.md', 'DESIGN.md', 'documentacao.md', ...activeDocs]) {
  const text = texts.get(relPath)
  if (!text) continue
  for (const match of text.matchAll(/`([^`\n]+)`/g)) {
    checkInlinePath(match[1], relPath, text, match.index ?? 0)
  }
}

if (missingPaths.size > 0) {
  for (const [token, locations] of [...missingPaths.entries()].sort()) {
    addWarning(`caminho citado não existe: ${token} (${locations.join(', ')})`)
  }
} else {
  console.log('Caminhos citados: nenhum caminho ausente encontrado.')
}
console.log('')

// Duplicatas exatas de linhas longas entre docs ativos diferentes.
const normalizedLines = new Map()
for (const relPath of activeDocs) {
  const text = texts.get(relPath) ?? ''
  const lines = text.split('\n')
  for (let i = 0; i < lines.length; i += 1) {
    const normalized = lines[i].trim().replace(/\s+/g, ' ')
    if (normalized.length < 70) continue
    if (/^[|:\-\s]+$/.test(normalized)) continue
    if (normalized.startsWith('```')) continue
    if (!normalizedLines.has(normalized)) normalizedLines.set(normalized, [])
    normalizedLines.get(normalized).push(`${relPath}:${i + 1}`)
  }
}

const duplicateGroups = [...normalizedLines.entries()].filter(([, locations]) => {
  const distinctFiles = new Set(locations.map((location) => location.split(':')[0]))
  return distinctFiles.size > 1
})
if (duplicateGroups.length > 0) {
  addWarning(`${duplicateGroups.length} linha(s) longa(s) repetida(s) entre docs ativos`)
  for (const [line, locations] of duplicateGroups.slice(0, 25)) {
    const preview = line.length > 110 ? `${line.slice(0, 107)}...` : line
    console.log(`  [REPETIDA] ${locations.join(' | ')}`)
    console.log(`             ${preview}`)
  }
  if (duplicateGroups.length > 25) {
    console.log(`  ... mais ${duplicateGroups.length - 25} grupo(s); revisar duplicatas semânticas também.`)
  }
} else {
  console.log('Duplicatas exatas entre docs: nenhuma linha longa repetida.')
}
console.log('')

// Marcadores e referências que pedem leitura semântica.
const markers = []
const historyReferences = []
for (const relPath of activeDocs) {
  const text = texts.get(relPath) ?? ''
  const lines = text.split('\n')
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    if (/\b(?:TODO|FIXME|XXX)\b/.test(line)) {
      markers.push(`${relPath}:${i + 1}: ${line.trim()}`)
    }
    if (relPath !== 'docs/estado-atual.md' && /docs\/historico\//.test(line)) {
      historyReferences.push(`${relPath}:${i + 1}: ${line.trim()}`)
    }
  }
}

if (markers.length > 0) {
  addWarning(`${markers.length} marcador(es) TODO/FIXME/XXX em docs ativos`)
  for (const marker of markers.slice(0, 20)) console.log(`  [MARCADOR] ${marker}`)
} else {
  console.log('Marcadores TODO/FIXME/XXX: nenhum em docs ativos.')
}

if (historyReferences.length > 0) {
  console.log(
    `Referências ao histórico (${historyReferences.length}) — conferir se não são usadas como fonte de verdade:`,
  )
  for (const reference of historyReferences.slice(0, 15)) {
    const preview = reference.length > 150 ? `${reference.slice(0, 147)}...` : reference
    console.log(`  [HISTÓRICO] ${preview}`)
  }
  if (historyReferences.length > 15) {
    console.log(`  ... mais ${historyReferences.length - 15} referência(s).`)
  }
  console.log('')
}

if (warnings.length > 0) {
  console.log('Avisos para revisão:')
  for (const warning of warnings) console.log(`  [AVISO] ${warning}`)
  console.log('')
}
if (errors.length > 0) {
  console.log('Erros:')
  for (const error of errors) console.log(`  [ERRO] ${error}`)
  console.log('')
}

console.log(`Resumo: ${errors.length} erro(s), ${warnings.length} aviso(s).`)
if (errors.length > 0) process.exitCode = 1
