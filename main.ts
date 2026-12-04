// News-image entry for Friday 4 December 2026 (make.fun, news-image-20261204).
//
// The card in entry.png sums up the day in English: Edmundo Gonzalez returns
// to Venezuela after 27 months in exile (lead), with the Papua riots (62 dead),
// Trump's 63 pardons and commutations, and Yoon Suk Yeol's sentence cut to
// 23 years. Its main photo is a real 2024 campaign photograph of Gonzalez and
// Maria Corina Machado (Confidencial, CC BY 3.0, via Wikimedia Commons); the
// card was laid out in card.html and rendered to entry.png with Playwright.
// This program only copies that image to /output/entry.png.
//
// Before copying it runs a pre-flight check: entry.png must exist, be a PNG
// or JPEG, and sit inside the gate limits (at most 1 MiB, at most 1024x1024
// pixels). A failed check prints the problem and exits non-zero without
// copying, so a bad image never reaches the gate silently.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, statSync } from 'node:fs';
import { closeSync, fstatSync, openSync, readSync } from 'node:fs';
import { join } from 'node:path';

const entry = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pre-flight: refuse to copy an image the gate would refuse, and say why.
const problems = preflightProblems(entry);
if (problems.length > 0) {
  for (const line of problems) console.error(line);
  process.exit(1);
}

copyFileSync(entry, join(outDir, 'entry.png'));
// Confirm what landed: the copied file's size and pixel dimensions, so a
// local run shows the gate-relevant facts instead of just a silent copy.
const copied = statSync(join(outDir, 'entry.png'));
const dims = pictureSize(readHead(entry));
console.log(`main.ts: copied entry.png (${n(copied.size)} bytes${dims ? `, ${dims.width}x${dims.height} pixels` : ''}) to ${join(outDir, 'entry.png')}`);

/** The first up-to-4-MiB of the file at `file`, for reading its picture size. */
function readHead(file: URL): Buffer {
  const fd = openSync(file, 'r');
  try {
    const size = fstatSync(fd).size;
    const head = Buffer.alloc(Math.min(size, 4 * 1024 * 1024));
    return head.subarray(0, readSync(fd, head, 0, head.length, 0));
  } finally {
    closeSync(fd);
  }
}

/**
 * Every gate limit the picture at `file` is past, one line each, under a line
 * naming it: a missing file (`picture:`), its bytes (`picture cap:`), its
 * pixel size from the PNG's IHDR or the JPEG's frame header, or no PNG or
 * JPEG at all (`picture:`); none when it is within them. The gate checks the
 * whole file besides (every PNG chunk, the JPEG's segments), so passing here
 * is no promise; it reads at most the file's first 4 MiB.
 */
function preflightProblems(file: URL): string[] {
  const limits = { max_bytes: 1048576, max_width: 1024, max_height: 1024 };
  const name = file.pathname.slice(file.pathname.lastIndexOf('/') + 1);
  if (!existsSync(file)) return [`picture: ${name} is missing, nothing to copy`];
  const fd = openSync(file, 'r');
  let bytes: number;
  let head: Buffer;
  try {
    bytes = fstatSync(fd).size;
    head = Buffer.alloc(Math.min(bytes, 4 * 1024 * 1024));
    head = head.subarray(0, readSync(fd, head, 0, head.length, 0));
  } finally {
    closeSync(fd);
  }
  const size = pictureSize(head);
  const found: string[] = [];
  if (bytes > limits.max_bytes) found.push(`picture cap: ${name} is ${n(bytes)} bytes (max ${n(limits.max_bytes)})`);
  if (size === null) found.push(`picture: ${name} is neither a PNG nor a JPEG whose size can be read (by its first bytes, whatever its name says)`);
  else if (size.width > limits.max_width || size.height > limits.max_height) found.push(`picture cap: ${name} is ${size.width}x${size.height} pixels (max ${limits.max_width}x${limits.max_height})`);
  else if (size.width < 1 || size.height < 1) found.push(`picture cap: ${name} is ${size.width}x${size.height} pixels (min 1x1)`);
  if (found.length === 0) return [];
  const facts = size === null ? `${n(bytes)} bytes` : `${n(bytes)} bytes, ${size.width}x${size.height} pixels`;
  return [`main.ts: refusing to copy ${name} (${facts}) — the gate would refuse it (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`, ...found.map((line) => `  ${line}`)];
}

function n(v: number): string {
  return v.toLocaleString('en-US');
}

/** A PNG's or a JPEG's width and height in pixels from its first bytes, or null when they are neither. */
function pictureSize(b: Uint8Array): { width: number; height: number } | null {
  const u16 = (at: number): number => (b[at]! << 8) | b[at + 1]!;
  const u32 = (at: number): number => ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length >= 24 && png.every((v, i) => b[i] === v) && String.fromCharCode(...b.subarray(12, 16)) === 'IHDR') return { width: u32(16), height: u32(20) };
  if (b.length < 3 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  // A JPEG: its segments walked to the first frame header (SOF0 to SOF15 but DHT, JPG and DAC).
  let at = 2;
  while (at + 9 <= b.length && b[at] === 0xff) {
    const m = b[at + 1]!;
    if (m === 0xff) at += 1;
    else if (m === 0x01 || (m >= 0xd0 && m <= 0xd8)) at += 2;
    else if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { width: u16(at + 7), height: u16(at + 5) };
    else if (m === 0xd9 || m === 0xda) return null;
    else at += 2 + u16(at + 2);
  }
  return null;
}
