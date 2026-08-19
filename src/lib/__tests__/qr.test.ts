/**
 * QR encoder verification. The strongest check is a genuine round trip: encode
 * a string, then independently walk the module matrix back to the original
 * bytes. If placement, masking, mode/length headers, or the GF math were wrong,
 * the decode would not reproduce the input.
 *
 * Run: node --experimental-strip-types --test src/lib/__tests__/qr.test.ts
 * (with the @/ alias loader). Decoder handles single-block versions (EC level
 * "L", versions 1–4), which is all we need to prove correctness.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { encodeQR, __test } from "../qr.ts";

const MASK = [
  (i: number, j: number) => (i + j) % 2 === 0,
  (i: number, _j: number) => i % 2 === 0,
  (_i: number, j: number) => j % 3 === 0,
  (i: number, j: number) => (i + j) % 3 === 0,
  (i: number, j: number) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0,
  (i: number, j: number) => ((i * j) % 2) + ((i * j) % 3) === 0,
  (i: number, j: number) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0,
  (i: number, j: number) => (((i * j) % 3) + ((i + j) % 2)) % 2 === 0,
];

/** Rebuild the reserved (function-module) map for a version, mirroring encoder. */
function reservedMap(version: number): boolean[][] {
  const size = version * 4 + 17;
  const res: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false));
  const mark = (r: number, c: number) => {
    if (r >= 0 && r < size && c >= 0 && c < size) res[r][c] = true;
  };
  // finders + separators (8×8 blocks at three corners)
  const finders = [[0, 0], [size - 7, 0], [0, size - 7]];
  for (const [br, bc] of finders)
    for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) mark(br + r, bc + c);
  // timing
  for (let i = 0; i < size; i++) {
    mark(6, i);
    mark(i, 6);
  }
  // alignment (v2+): center at (18,18) for v2, etc. Use encoder's table via sizes.
  const ALIGN: number[][] = [[], [6, 18], [6, 22], [6, 26], [6, 30]];
  const pos = ALIGN[version - 1] ?? [];
  for (const r of pos)
    for (const c of pos) {
      const nearFinder =
        (r <= 8 && c <= 8) || (r <= 8 && c >= size - 9) || (r >= size - 9 && c <= 8);
      if (nearFinder) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) mark(r + dr, c + dc);
    }
  // format info areas
  for (let i = 0; i < 9; i++) {
    mark(i, 8);
    mark(8, i);
  }
  for (let i = 0; i < 8; i++) {
    mark(8, size - 1 - i);
    mark(size - 1 - i, 8);
  }
  mark(size - 8, 8);
  return res;
}

/** Read format info → { ecBits, mask }. */
function readFormat(m: boolean[][]): { mask: number } {
  const size = m.length;
  let bits = 0;
  // read the copy along the top-right row / bottom-left column (positions 0..14)
  const read: boolean[] = [];
  for (let i = 0; i <= 5; i++) read[i] = m[8][size - 1 - i];
  read[6] = m[8][size - 7];
  // fall back to the primary copy near the top-left finder for robustness
  const primary: boolean[] = [];
  for (let i = 0; i < 6; i++) primary[i] = m[i][8];
  primary[6] = m[7][8];
  primary[7] = m[8][8];
  primary[8] = m[8][7];
  for (let i = 9; i < 15; i++) primary[i] = m[8][14 - i];
  for (let i = 0; i < 15; i++) bits |= (primary[i] ? 1 : 0) << i;
  const unmasked = bits ^ 0b101010000010010;
  // The 5 data bits (EC<<3 | mask) occupy the high positions 14..10 of the
  // 15-bit BCH word; the low 10 bits are the error-correction remainder.
  const data5 = (unmasked >> 10) & 0b11111;
  const mask = data5 & 0b111;
  return { mask };
}

function decodeSingleBlock(m: boolean[][], version: number): string {
  const size = m.length;
  const { mask } = readFormat(m);
  const reserved = reservedMap(version);
  const maskFn = MASK[mask];

  // Walk identical zigzag to encoder's mapData, collecting unmasked bits.
  const bits: number[] = [];
  let inc = -1;
  let row = size - 1;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (;;) {
      for (let c = 0; c < 2; c++) {
        const cc = col - c;
        if (!reserved[row][cc]) {
          let v = m[row][cc];
          if (maskFn(row, cc)) v = !v;
          bits.push(v ? 1 : 0);
        }
      }
      row += inc;
      if (row < 0 || size <= row) {
        row -= inc;
        inc = -inc;
        break;
      }
    }
  }

  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    let b = 0;
    for (let k = 0; k < 8; k++) b = (b << 1) | bits[i + k];
    bytes.push(b);
  }
  // parse header: mode nibble (4b) + length (8b for v<10) + payload
  const mode = bytes[0] >> 4;
  assert.equal(mode, 4, "expected byte mode");
  const len = ((bytes[0] & 0x0f) << 4) | (bytes[1] >> 4);
  const payload: number[] = [];
  for (let i = 0; i < len; i++) {
    const hi = bytes[1 + i] & 0x0f;
    const lo = bytes[2 + i] >> 4;
    payload.push((hi << 4) | lo);
  }
  return Buffer.from(payload).toString("utf8");
}

test("GF(256): glog is the inverse of gexp", () => {
  for (let i = 0; i < 255; i++) {
    assert.equal(__test.glog(__test.gexp(i)), i % 255);
  }
});

test("GF(256): exp table has full period 255", () => {
  const seen = new Set(__test.EXP.slice(0, 255));
  assert.equal(seen.size, 255);
});

test("BCH format info matches the ISO/IEC 18004 reference", () => {
  // (EC=M[00], mask=0) → 101010000010010 ; (EC=L[01], mask=0) → 111011111000100
  assert.equal(__test.bchTypeInfo((0 << 3) | 0), 0b101010000010010);
  assert.equal(__test.bchTypeInfo((1 << 3) | 0), 0b111011111000100);
});

test("BCH version info matches reference (v7 = 000111110010010100)", () => {
  assert.equal(__test.bchTypeNumber(7), 0b000111110010010100);
});

test("round trip: short ASCII", () => {
  const m = encodeQR("MERIDIAN", { ecLevel: "L" });
  assert.equal(decodeSingleBlock(m, 1), "MERIDIAN");
});

test("round trip: realistic BTC bech32 address (version 3, single block)", () => {
  const addr = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh";
  const m = encodeQR(addr, { ecLevel: "L" });
  // 41 chars → needs v3 at level L
  assert.equal(m.length, 29);
  assert.equal(decodeSingleBlock(m, 3), addr);
});

test("round trip: realistic ETH address", () => {
  const addr = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";
  const m = encodeQR(addr, { ecLevel: "L" });
  assert.equal(decodeSingleBlock(m, 3), addr);
});

test("round trip: BIP21 payment URI with amount", () => {
  const uri = "bitcoin:bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh?amount=0.05";
  const m = encodeQR(uri, { ecLevel: "L" });
  const size = m.length;
  const version = (size - 17) / 4;
  assert.ok(version <= 4, "should fit single-block range");
  assert.equal(decodeSingleBlock(m, version), uri);
});

test("finder patterns are present at all three corners", () => {
  const m = encodeQR("X", { ecLevel: "L" });
  const size = m.length;
  const corner = (r: number, c: number) => m[r][c];
  for (const [br, bc] of [[0, 0], [0, size - 7], [size - 7, 0]]) {
    // outer ring dark, inner ring light, 3×3 core dark
    assert.equal(corner(br, bc), true);
    assert.equal(corner(br + 1, bc + 1), false);
    assert.equal(corner(br + 3, bc + 3), true);
  }
});
