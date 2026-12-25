const { createCard, html } = require('./card.cjs')
const { spawn } = require('node:child_process')
const { pipeline } = require('node:stream/promises')
const fs = require('node:fs')
const path = require('node:path')
const dir = path.join(__dirname, '../media')
fs.mkdirSync(dir, { recursive: true })

async function* frames() {
  const card = createCard(1920, 1080)
  const msg = JSON.parse(html.match(/<script id="msg"[^>]*>(.*?)<\/script>/)[1])
  const fps = 24
  const clicks = new Set([3 * fps])
  let end = 5 * fps
  for (const [i, text] of [...msg.body, msg.end].entries()) {
    if (i) clicks.add(end)
    end += Math.max(5, 2 + Math.ceil(text.split(/\s+/).length / 3.5)) * fps
  }
  const captures = new Map([[65, 'sobre'], [143, 'apertura'], [end - fps, 'carta']])
  for (let i = 0; i < end; i++) {
    card.frame(i / fps)
    if (clicks.has(i)) card.click()
    if (captures.has(i)) {
      const name = captures.get(i)
      fs.writeFileSync(path.join(dir, name + '.png'), card.canvas.toBuffer('image/png'))
    }
    yield Buffer.from(card.canvas.data())
  }
}

async function render() {
  const encoder = spawn('ffmpeg', [
    '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba',
    '-s', '1920x1080', '-r', '24', '-i', '-', '-c:v', 'libx264',
    '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', path.join(dir, 'ParaNavidad2.mp4')
  ], { stdio: ['pipe', 'inherit', 'inherit'] })
  const done = new Promise((resolve, reject) => {
    encoder.on('error', reject)
    encoder.on('close', code => code === 0 ? resolve() : reject(Error('FFmpeg ' + code)))
  })
  await Promise.all([done, pipeline(frames(), encoder.stdin)])
}
render().catch(error => { console.error(error); process.exitCode = 1 })
