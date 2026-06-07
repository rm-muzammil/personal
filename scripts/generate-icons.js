#!/usr/bin/env node
// Generates PWA icons with zero dependencies — pure Node.js PNG encoding

const fs = require('fs')
const path = require('path')
const zlib = require('zlib')

const sizes = [72, 96, 128, 144, 152, 192, 384, 512]
const outDir = path.join(__dirname, '../public/icons')
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

function crc32(buf) {
  let crc = 0xffffffff
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[i] = c
  }
  for (const byte of buf) crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBytes = Buffer.from(type)
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const crcData = Buffer.concat([typeBytes, data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(crcData))
  return Buffer.concat([len, typeBytes, data, crc])
}

function makePNG(size) {
  // RGBA pixel data
  const pixels = Buffer.alloc(size * size * 4)

  // Background: #09090b
  const bg = [9, 9, 11]
  // Green: #4ade80
  const green = [74, 222, 128]

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4

      // Rounded rect bounds
      const pad = size * 0.12
      const r = size * 0.2
      const inRect =
        x >= pad && x <= size - pad && y >= pad && y <= size - pad
      const corners = [
        [pad + r, pad + r],
        [size - pad - r, pad + r],
        [pad + r, size - pad - r],
        [size - pad - r, size - pad - r],
      ]
      let inCornerZone = false
      let inCornerCircle = false
      for (const [cx, cy] of corners) {
        if (x < cx + r && x > cx - r && y < cy + r && y > cy - r) {
          inCornerZone = true
          if (Math.hypot(x - cx, y - cy) <= r) inCornerCircle = true
        }
      }
      const inShape = inRect && (!inCornerZone || inCornerCircle)

      // Letter "P" — simple pixel font at center
      const fx = (x - size * 0.5) / (size * 0.28)
      const fy = (y - size * 0.5) / (size * 0.28)
      // Vertical stroke of P
      const inStem = fx >= -0.55 && fx <= -0.1 && fy >= -0.75 && fy <= 0.75
      // Bowl of P (upper half circle)
      const inBowl =
        fy >= -0.75 && fy <= 0.05 &&
        Math.hypot(fx - 0.1, fy + 0.35) <= 0.5 &&
        fx >= -0.1
      const inLetter = inStem || inBowl

      if (!inShape) {
        pixels[i] = bg[0]; pixels[i+1] = bg[1]; pixels[i+2] = bg[2]; pixels[i+3] = 255
      } else if (inLetter) {
        pixels[i] = bg[0]; pixels[i+1] = bg[1]; pixels[i+2] = bg[2]; pixels[i+3] = 255
      } else {
        pixels[i] = green[0]; pixels[i+1] = green[1]; pixels[i+2] = green[2]; pixels[i+3] = 255
      }
    }
  }

  // PNG filter: prepend 0x00 (None) to each row
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
  }
  const compressed = zlib.deflateSync(raw)

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8  // bit depth
  ihdr[9] = 2  // color type: RGB — wait we need RGBA so use 6
  ihdr[9] = 6
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

for (const size of sizes) {
  const png = makePNG(size)
  fs.writeFileSync(path.join(outDir, `icon-${size}.png`), png)
  console.log(`✓ icon-${size}.png (${size}×${size})`)
}
console.log('\n✓ All PWA icons generated in public/icons/')