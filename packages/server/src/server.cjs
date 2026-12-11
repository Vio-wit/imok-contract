/**
 * 合同 PDF 生成服务。
 *
 * 不重复实现版式：直接让 Chromium 打开 H5 工作台的「纯净纸张态」，
 * 再执行 page.pdf()。这样服务端产物与网页预览的排版是同一份 CSS。
 *
 * 依赖本机已有的 Chromium（playwright-core 不自带浏览器）。
 */
const http = require('node:http')
const { chromium } = require('playwright-core')
const { generatePdf, previewPng, readSpec } = require('./docx.cjs')

const PORT = Number(process.env.PORT || 5181)
const WEB_BASE = process.env.WEB_BASE || 'http://127.0.0.1:5180/'
const CHROME_PATH =
  process.env.CHROME_PATH ||
  'C:/Users/32640/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'

let browserPromise = null

function getBrowser() {
  if (!browserPromise) {
    browserPromise = chromium.launch({
      executablePath: CHROME_PATH,
      args: ['--font-render-hinting=none', '--disable-lcd-text'],
    })
  }
  return browserPromise
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  // 跨端口时浏览器默认读不到自定义响应头，页数就没法显示
  res.setHeader('Access-Control-Expose-Headers', 'X-Master-Pages, X-Sheet-Pages')
}

async function readBody(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  return Buffer.concat(chunks).toString('utf8')
}

const server = http.createServer(async (req, res) => {
  setCors(res)

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true }))
    return
  }

  if (req.method === 'POST' && req.url === '/api/pdf') {
    let payload
    try {
      payload = JSON.parse(await readBody(req))
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('invalid json')
      return
    }

    const values = payload.values || {}
    const templateId = payload.templateId || ''
    const url =
      `${WEB_BASE}?print=1&t=${encodeURIComponent(templateId)}` +
      `&d=${encodeURIComponent(JSON.stringify(values))}`

    let page
    try {
      const browser = await getBrowser()
      page = await browser.newPage({ viewport: { width: 1200, height: 1600 } })
      await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 })
      await page.waitForTimeout(600)

      const overflow = await page.evaluate(() => {
        const sheet = document.querySelector('.sheet')
        if (!sheet) return null
        const h = sheet.getBoundingClientRect().height
        return { heightPx: h, pages: h / (297 * 96 / 25.4) }
      })

      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '0', right: '0', bottom: '0', left: '0' },
      })

      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Length': pdf.length,
        'X-Sheet-Pages': overflow ? overflow.pages.toFixed(2) : 'unknown',
      })
      res.end(pdf)
      console.log(`[pdf] ${pdf.length} bytes, sheet=${overflow ? overflow.pages.toFixed(2) : '?'} page(s)`)
    } catch (err) {
      console.error('[pdf] failed:', err)
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('pdf failed: ' + String((err && err.message) || err))
    } finally {
      if (page) await page.close().catch(() => {})
    }
    return
  }

  // 字段表：小程序端拿到它就能渲染表单，不用在前端再抄一份
  const specMatch = req.method === 'GET' && req.url.match(/^\/api\/masters\/([a-zA-Z0-9_-]+)$/)
  if (specMatch) {
    try {
      const spec = readSpec(specMatch[1])
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(spec))
    } catch (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end(String((err && err.message) || err))
    }
    return
  }

  // 母版路线：把成品渲染成图给网页预览，四页竖着拼一张
  if (req.method === 'GET' && req.url.startsWith('/api/preview')) {
    const query = new URL(req.url, 'http://127.0.0.1')
    const templateId = query.searchParams.get('t') || 'busan'
    let values = {}
    try {
      values = JSON.parse(query.searchParams.get('d') || '{}')
    } catch {
      values = {}
    }

    try {
      const out = previewPng(templateId, values)
      res.writeHead(200, {
        'Content-Type': 'image/png',
        'Content-Length': out.png.length,
        'Cache-Control': 'no-store',
        'X-Master-Pages': String(out.pages),
      })
      res.end(out.png)
      console.log(`[preview] ${templateId} ${out.png.length} bytes, ${out.pages} page(s)`)
    } catch (err) {
      console.error('[preview] failed:', err)
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('preview failed: ' + String((err && err.message) || err))
    }
    return
  }

  // 母版路线：填进客户原件，再交给 Word 转 PDF
  if (req.method === 'POST' && req.url === '/api/docx') {
    let payload
    try {
      payload = JSON.parse(await readBody(req))
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('invalid json')
      return
    }

    try {
      const out = generatePdf(payload.templateId || 'busan', payload.values || {})
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Length': out.pdf.length,
        'X-Master-Pages': String(out.pages),
      })
      res.end(out.pdf)
      console.log(`[docx] ${payload.templateId} ${out.pdf.length} bytes, ${out.pages} page(s)`)
    } catch (err) {
      console.error('[docx] failed:', err)
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('docx failed: ' + String((err && err.message) || err))
    }
    return
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end('not found')
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`contract pdf server: http://127.0.0.1:${PORT}`)
  console.log(`renders from: ${WEB_BASE}`)
  console.log(`chromium: ${CHROME_PATH}`)
})