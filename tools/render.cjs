const { createCard } = require('./card.cjs')
const { spawn } = require('node:child_process')
const { pipeline } = require('node:stream/promises')
const fs = require('node:fs')
const path = require('node:path')
const dir = path.join(__dirname, '../media')
fs.mkdirSync(dir, { recursive: true })

async function* frames() {
  const card = createCard(1920, 1080)
  for (let i = 0; i < 510; i++) {
    card.frame(i / 30)
    if (i === 90 || (i >= 216 && (i - 216) % 60 === 0 && card.count() < card.total)) card.click()
    if ([82, 190, 495].includes(i)) {
      const name = {82: 'sobre', 190: 'apertura', 495: 'carta'}[i]
      fs.writeFileSync(path.join(dir, name + '.png'), card.canvas.toBuffer('image/png'))
    }
    yield Buffer.from(card.canvas.data())
  }
}

async function render() {
  const encoder = spawn('ffmpeg', [
    '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba',
    '-s', '1920x1080', '-r', '30', '-i', '-', '-c:v', 'libx264',
    '-preset', 'veryfast', '-crf', '15', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', path.join(dir, 'ParaNavidad2.mp4')
  ], { stdio: ['pipe', 'inherit', 'inherit'] })
  const done = new Promise((resolve, reject) => {
    encoder.on('error', reject)
    encoder.on('close', code => code === 0 ? resolve() : reject(Error('FFmpeg ' + code)))
  })
  await Promise.all([done, pipeline(frames(), encoder.stdin)])
}
render().catch(error => { console.error(error); process.exitCode = 1 })
