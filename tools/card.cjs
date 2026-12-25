// Ejecuta el mismo guion que usa el navegador con un reloj controlado.
const { createCanvas, Path2D, GlobalFonts } = require('@napi-rs/canvas')
const fs = require('node:fs')
const path = require('node:path')
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8')
const source = html.match(/<script>([\s\S]*?)<\/script>/)[1]
// Registra las fuentes incrustadas para que el render se vea igual en cualquier equipo
for (const [, family, data] of html.matchAll(/font-family:"([^"]+)"[^}]*?base64,([A-Za-z0-9+/=]+)/g))
  GlobalFonts.register(Buffer.from(data, 'base64'), family)
const textContent = html.match(/<script id="msg"[^>]*>(.*?)<\/script>/)[1]

function createCard(width, height) {
  const canvas = createCanvas(width, height)
  Object.assign(canvas, { clientWidth: width, clientHeight: height, style: {} })
  const document = {
    querySelector: () => canvas,
    createElement: () => createCanvas(420, 420),
    getElementById: () => ({ textContent })
  }
  let time = 0, next
  const context = {
    document, Path2D, innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    window: { addEventListener() {} }, performance: { now: () => time },
    requestAnimationFrame: callback => { next = callback }
  }
  const run = new Function(...Object.keys(context), source + '\nreturn [() => opened, () => steps.length, fragments.length]')
  const [openedAt, count, total] = run(...Object.values(context))
  return {
    canvas, openedAt, count, total,
    frame(seconds) { time = seconds * 1000; next(time) },
    click(offsetX = width / 2, offsetY = height / 2) {
      canvas.onclick({ offsetX, offsetY })
    }
  }
}
module.exports = { createCard, html }
