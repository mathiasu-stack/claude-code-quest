// Writes play/assets/portraits/index.json: every portrait and its size in pixels.
// The game shows only portraits listed there, so run this after each change:
//
//   node scripts/portraits/build-index.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'play', 'assets', 'portraits');

function webpSize(file) {
  const b = fs.readFileSync(file);
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') throw new Error(`${file} is not a WebP picture`);
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >>> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.webp')).sort();
const lines = files.map((f) => `  ${JSON.stringify(f.slice(0, -5))}: ${JSON.stringify(webpSize(path.join(DIR, f)))}`);
fs.writeFileSync(path.join(DIR, 'index.json'), lines.length ? `{\n${lines.join(',\n')}\n}\n` : '{}\n');
console.log(`index.json: ${files.length} portrait(s)`);
