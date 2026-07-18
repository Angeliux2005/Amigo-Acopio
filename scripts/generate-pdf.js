import fs from 'fs'
import path from 'path'
import { marked } from 'marked'
import puppeteer from 'puppeteer'

async function main() {
  const mdPath = path.resolve(process.cwd(), 'docs', 'ACTIVITY_CONTEXT.md')
  const outPath = path.resolve(process.cwd(), 'docs', 'ACTIVITY_CONTEXT.pdf')
  if (!fs.existsSync(mdPath)) {
    console.error('Markdown source not found:', mdPath)
    process.exit(1)
  }
  const md = fs.readFileSync(mdPath, 'utf8')
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Contexto</title><style>body{font-family: Arial,Helvetica,sans-serif;margin:40px;color:#111}h1,h2{color:#0b3}pre{background:#f6f8fa;padding:12px;border-radius:6px}</style></head><body>${marked(md)}</body></html>`

  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: 'networkidle0' })
  await page.pdf({ path: outPath, format: 'A4', printBackground: true })
  await browser.close()
  console.log('PDF generado en', outPath)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
