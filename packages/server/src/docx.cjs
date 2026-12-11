/**
 * 母版路线：docx 母版 + 字段填充 + Word 转 PDF。
 *
 * 与 /api/pdf（Chromium 渲染网页）并行存在：网页适合即时预览，
 * 但客户拿到的正式件应当来自他们自己的 Word 原件，版式才谈得上一致。
 */
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '../../..')
const MASTER_ROOT = process.env.MASTER_ROOT || path.join(ROOT, 'packages', 'masters')
const FILL_SCRIPT = path.join(ROOT, 'tools', 'fill_docx.py')
const CONVERT_SCRIPT = path.join(ROOT, 'tools', 'docx2pdf.ps1')
const PNG_SCRIPT = path.join(ROOT, 'tools', 'pdf2png.py')
const PYTHON = process.env.PYTHON_BIN || 'python'
const POWERSHELL = process.env.POWERSHELL_BIN || 'powershell'

function masterDir(templateId) {
  return path.join(MASTER_ROOT, templateId)
}

function readSpec(templateId) {
  const file = path.join(masterDir(templateId), 'fields.json')
  if (!fs.existsSync(file)) throw new Error(`没有这个模板：${templateId}`)
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

/**
 * 生成一份 PDF。
 * @returns {{ pdf: Buffer, pages: number }}
 */
function generatePdf(templateId, values) {
  const dir = masterDir(templateId)
  const spec = readSpec(templateId)
  const master = path.join(dir, spec.master || 'master.docx')
  if (!fs.existsSync(master)) {
    throw new Error(`母版缺失：${master}（含客户真实信息，不进仓库，需本机放置）`)
  }

  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'imok-contract-'))
  const valuesFile = path.join(work, 'values.json')
  const filled = path.join(work, 'filled.docx')
  const pdf = path.join(work, 'out.pdf')

  fs.writeFileSync(valuesFile, JSON.stringify(values || {}), 'utf8')

  try {
    const fillLog = execFileSync(
      PYTHON,
      [FILL_SCRIPT, master, path.join(dir, 'fields.json'), valuesFile, filled],
      { encoding: 'utf8', timeout: 60000 },
    )

    const pageOut = execFileSync(
      POWERSHELL,
      ['-NoProfile', '-NonInteractive', '-File', CONVERT_SCRIPT, '-In', filled, '-Out', pdf],
      { encoding: 'utf8', timeout: 120000 },
    )

    return {
      pdf: fs.readFileSync(pdf),
      pages: Number(String(pageOut).trim().split(/\r?\n/).pop()) || 0,
      log: fillLog.trim(),
    }
  } finally {
    fs.rmSync(work, { recursive: true, force: true })
  }
}

/**
 * 生成一张预览图：把填好的 PDF 每页竖着拼起来。
 * 小程序跑不动 PDF 预览，网页这边也不需要重新排一遍版。
 * @returns {{ png: Buffer, pages: number }}
 */
function previewPng(templateId, values) {
  const out = generatePdf(templateId, values)
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'imok-preview-'))
  const pdfFile = path.join(work, 'out.pdf')
  const pngFile = path.join(work, 'out.png')
  try {
    fs.writeFileSync(pdfFile, out.pdf)
    const pagesOut = execFileSync(PYTHON, [PNG_SCRIPT, pdfFile, pngFile, '2'], {
      encoding: 'utf8',
      timeout: 120000,
    })
    return {
      png: fs.readFileSync(pngFile),
      pages: Number(String(pagesOut).trim()) || out.pages,
    }
  } finally {
    fs.rmSync(work, { recursive: true, force: true })
  }
}

module.exports = { generatePdf, previewPng, readSpec }