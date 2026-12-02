// Draws the parachute logo (same as public/favicon.svg) into PNG icons for the manifest.
// No image libraries: every pixel is tested against the shapes, 4x4 samples per pixel.

import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const ORANGE = [13, 148, 136] // the teal brand color
const WHITE = [255, 255, 255]
const DARK = [28, 25, 23]

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

// color of a point in the 64x64 logo, or null for transparent
function logoColor(x, y, rounded) {
  const r = 14
  if (rounded) {
    const cx = Math.min(Math.max(x, r), 64 - r)
    const cy = Math.min(Math.max(y, r), 64 - r)
    if (Math.hypot(x - cx, y - cy) > r) return null
  }
  if (x < 0 || y < 0 || x > 64 || y > 64) return null

  if (x >= 26 && x <= 38 && y >= 45 && y <= 55) return DARK

  const inCanopy = y <= 30 && ((x - 32) / 20) ** 2 + ((y - 30) / 18) ** 2 <= 1
  const inScallop = [17, 27, 37, 47].some((sx) => Math.hypot(x - sx, y - 31.5) < 4.2)
  if (inCanopy && !inScallop) return WHITE

  const lines = [[13, 31, 29, 47], [51, 31, 35, 47], [32, 30, 32, 47]]
  if (lines.some(([ax, ay, bx, by]) => distToSegment(x, y, ax, ay, bx, by) < 1.2)) return WHITE

  return ORANGE
}

function draw(size, { maskable = false, rounded = true } = {}) {
  const pixels = Buffer.alloc(size * size * 4)
  const samples = 4
  // maskable icons get cropped to a circle by Android: keep the logo in the middle 80%
  const scale = maskable ? 0.8 : 1
  const offset = (64 - 64 / scale) / 2

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let rSum = 0, gSum = 0, bSum = 0, aSum = 0
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const x = ((px + (sx + 0.5) / samples) / size) * 64
          const y = ((py + (sy + 0.5) / samples) / size) * 64
          let color
          if (maskable) {
            color = logoColor(offset + x / scale, offset + y / scale, false) || ORANGE
          } else {
            color = logoColor(x, y, rounded)
          }
          if (color) {
            rSum += color[0]; gSum += color[1]; bSum += color[2]; aSum += 1
          }
        }
      }
      const i = (py * size + px) * 4
      const n = samples * samples
      pixels[i] = aSum ? rSum / aSum : 0
      pixels[i + 1] = aSum ? gSum / aSum : 0
      pixels[i + 2] = aSum ? bSum / aSum : 0
      pixels[i + 3] = (aSum / n) * 255
    }
  }
  return encodePng(size, pixels)
}

// ---------- minimal PNG encoder ----------
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
function crc32(buffer) {
  let c = 0xffffffff
  for (const byte of buffer) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}
function encodePng(size, pixels) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8 // bit depth
  header[9] = 6 // RGBA
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

mkdirSync('public/icons', { recursive: true })
writeFileSync('public/icons/icon-192.png', draw(192))
writeFileSync('public/icons/icon-512.png', draw(512))
writeFileSync('public/icons/maskable-192.png', draw(192, { maskable: true }))
writeFileSync('public/icons/maskable-512.png', draw(512, { maskable: true }))
writeFileSync('public/icons/apple-touch-icon.png', draw(180, { maskable: true }))
console.log('icons done')
