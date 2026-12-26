// Minimalist Collage Grid icon: rounded warm-paper 3-cell bento layout on sage ground.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}
function sdRoundRect(px, py, x, y, w, h, r) {
  const cx = x + w / 2, cy = y + h / 2;
  const dx = Math.abs(px - cx) - (w / 2 - r);
  const dy = Math.abs(py - cy) - (h / 2 - r);
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}
function lerpColor(a, b, t) {
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}

mkdirSync('icons', { recursive: true });
const bg = 0x345747;
const cellColors = [0xf5f3ec, 0xdce3dc, 0xe8e4db];

for (const n of [180, 192, 512]) {
  const pad = n * 0.19;
  const gap = n * 0.055;
  const inner = n - pad * 2;
  const leftW = inner * 0.56 - gap / 2;
  const rightX = pad + leftW + gap;
  const rightW = inner - leftW - gap;
  const topH = (inner - gap) / 2;
  const rad = n * 0.048;

  const rects = [
    [pad, pad, leftW, inner, cellColors[0]],
    [rightX, pad, rightW, topH, cellColors[1]],
    [rightX, pad + topH + gap, rightW, topH, cellColors[2]]
  ];

  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let color = bg;
      const px = x + 0.5, py = y + 0.5;
      for (const [rx, ry, rw, rh, rc] of rects) {
        const d = sdRoundRect(px, py, rx, ry, rw, rh, rad);
        if (d < 0.75) {
          const cov = Math.max(0, Math.min(1, 0.5 - d));
          color = lerpColor(color, rc, cov);
          break;
        }
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated Collage Grid icons (180, 192, 512).');
