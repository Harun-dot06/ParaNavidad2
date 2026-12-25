const assert = require('node:assert/strict')
const { createCard, html } = require('./card.cjs')
assert.doesNotMatch(html, /<button|<nav|<dialog|keydown|HAZ CLIC|TOCA EL CORAZÓN/i)
for (const [width, height] of [[390,844],[1366,768], [1920,1080], [2560,1080]]) {
  const card = createCard(width, height)
  card.frame(3)
  assert.equal(card.canvas.width, width)
  card.click(10, 10)
  assert.equal(card.openedAt(), null)
  card.click()
  assert.equal(card.openedAt(), 3000)
  card.frame(13)
  card.click()
  assert.equal(card.openedAt(), 3000)
  console.log(width, height, 'OK')
}
const card = createCard(1920, 1080)
card.frame(3); card.click(); card.frame(40)
assert.equal(card.count(), 1)
for (let i=2; i<=card.total; i++) {
  card.click(10,10)
  card.frame(40+3*i)
  assert.equal(card.count(),i)
}
card.click(); card.frame(41+3*card.total)
assert.equal(card.openedAt(), null)
assert.equal(card.count(),0)
console.log('Un fragmento por clic y reinicio OK')

// Comprueba cada fragmento ya formado, incluso si los anteriores salen de pantalla.
const message = JSON.parse(html.match(/<script id="msg"[^>]*>(.*?)<\/script>/)[1])
const compact = s => s.replace(/[\s\uFE0F]/gu, '')
for (const [width,height] of [[390,844],[1920,1080]]) {
  const reader = createCard(width,height)
  const ctx = reader.canvas.getContext('2d')
  const paint = ctx.fillText.bind(ctx)
  let text = ''
  ctx.fillText = (char,x,y,...rest) => {
    if (ctx.font.includes('36px') && ctx.textAlign === 'left') {
      assert.ok(x>=0 && x<=720 && y>=90 && y<=1080, 'Texto fuera del lienzo')
      text += char
    }
    paint(char,x,y,...rest)
  }
  reader.frame(3)
  for (const [index,part] of [...message.body,message.end].entries()) {
    reader.click()
    text = ''
    reader.frame(8 + 3*index)
    assert.ok(compact(text).endsWith(compact(part)), 'Falta texto en el fragmento '+(index+1))
  }
  console.log(width, reader.total, 'fragmentos completos')
}
