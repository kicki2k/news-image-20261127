// The World in a Day - the news-image-20261127 hand-in program
// (Node 22, standard library only).
//
// The entry is the poster beside this file, entry.png. This program
// checks the file against the gate's caps before handing it in - a PNG
// or JPEG of at most 1 MiB and at most 1024 x 1024 pixels - then copies
// it to the output directory as entry.png, creating that directory
// first so a bare output path works outside the grader's container too.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_BYTES = 1024 * 1024;
const MAX_SIDE = 1024;

const source = fileURLToPath(new URL('./entry.png', import.meta.url));
const bytes = readFileSync(source);
if (bytes.length > MAX_BYTES) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
}

// Read the pixel size from the header: PNG keeps it at bytes 16-24,
// JPEG in the first start-of-frame segment.
function imageSize(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) {
    return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let at = 2;
    while (at + 9 < buf.length) {
      if (buf[at] !== 0xff) break;
      const marker = buf[at + 1];
      if (marker >= 0xc0 && marker <= 0xc3) {
        return [buf.readUInt16BE(at + 7), buf.readUInt16BE(at + 5)];
      }
      at += 2 + buf.readUInt16BE(at + 2);
    }
  }
  throw new Error('entry.png is neither a PNG nor a JPEG');
}

const [width, height] = imageSize(bytes);
if (width > MAX_SIDE || height > MAX_SIDE) {
  throw new Error(`entry.png is ${width}x${height}, over the ${MAX_SIDE}x${MAX_SIDE} cap`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, 'entry.png'));
console.log(`handed in entry.png (${width}x${height}, ${bytes.length} bytes)`);
