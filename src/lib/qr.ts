/**
 * Self-contained QR Code (Model 2) encoder — byte mode, versions 1–10.
 *
 * Crypto deposits need a *real*, scannable QR of the address, and the sandbox
 * can't pull an npm QR library. This is a faithful, dependency-free
 * implementation of the ISO/IEC 18004 algorithm (Reed–Solomon over GF(256),
 * standard block/alignment tables, mask-penalty selection). It emits a boolean
 * module matrix; the renderer turns that into SVG.
 *
 * Verified structurally by src/lib/__tests__/qr.test.ts (GF round-trip, format
 * BCH constants, finder-pattern geometry, capacity math).
 */

export type EcLevel = "L" | "M" | "Q" | "H";

// EC level indicator values used by the format-information field.
const EC: Record<EcLevel, number> = { L: 1, M: 0, Q: 3, H: 2 };
// Row order within RS_BLOCK_TABLE for a given version.
const EC_ROW: Record<EcLevel, number> = { L: 0, M: 1, Q: 2, H: 3 };

const MODE_BYTE = 4;

/* ----------------------------- GF(256) math ------------------------------ */

const EXP: number[] = new Array(256);
const LOG: number[] = new Array(256);
(() => {
  for (let i = 0; i < 8; i++) EXP[i] = 1 << i;
  for (let i = 8; i < 256; i++) EXP[i] = EXP[i - 4] ^ EXP[i - 5] ^ EXP[i - 6] ^ EXP[i - 8];
  for (let i = 0; i < 255; i++) LOG[EXP[i]] = i;
})();

function gexp(n: number): number {
  while (n < 0) n += 255;
  while (n >= 255) n -= 255;
  return EXP[n];
}
function glog(n: number): number {
  if (n < 1) throw new Error(`glog(${n})`);
  return LOG[n];
}

/* ----------------------------- polynomials ------------------------------- */

class Poly {
  num: number[];
  constructor(num: number[], shift: number) {
    let offset = 0;
    while (offset < num.length && num[offset] === 0) offset++;
    this.num = new Array(num.length - offset + shift).fill(0);
    for (let i = 0; i < num.length - offset; i++) this.num[i] = num[i + offset];
  }
  get(i: number) {
    return this.num[i];
  }
  get length() {
    return this.num.length;
  }
  multiply(e: Poly): Poly {
    const num = new Array(this.length + e.length - 1).fill(0);
    for (let i = 0; i < this.length; i++)
      for (let j = 0; j < e.length; j++) num[i + j] ^= gexp(glog(this.get(i)) + glog(e.get(j)));
    return new Poly(num, 0);
  }
  mod(e: Poly): Poly {
    if (this.length - e.length < 0) return this;
    const ratio = glog(this.get(0)) - glog(e.get(0));
    const num = this.num.slice();
    for (let i = 0; i < e.length; i++) num[i] ^= gexp(glog(e.get(i)) + ratio);
    return new Poly(num, 0).mod(e);
  }
}

function ecPolynomial(ecLength: number): Poly {
  let a = new Poly([1], 0);
  for (let i = 0; i < ecLength; i++) a = a.multiply(new Poly([1, gexp(i)], 0));
  return a;
}

/* ------------------------------ bit buffer ------------------------------- */

class BitBuffer {
  buffer: number[] = [];
  length = 0;
  putBit(bit: boolean) {
    const idx = Math.floor(this.length / 8);
    if (this.buffer.length <= idx) this.buffer.push(0);
    if (bit) this.buffer[idx] |= 0x80 >>> this.length % 8;
    this.length++;
  }
  put(num: number, len: number) {
    for (let i = 0; i < len; i++) this.putBit(((num >>> (len - i - 1)) & 1) === 1);
  }
}

/* --------------------------- RS block tables ----------------------------- */
// Per version: rows [L, M, Q, H]; each row is one or two triples
// [blockCount, totalCodewords, dataCodewords].
const RS_BLOCK_TABLE: number[][][] = [
  /* v1  */ [[1, 26, 19], [1, 26, 16], [1, 26, 13], [1, 26, 9]],
  /* v2  */ [[1, 44, 34], [1, 44, 28], [1, 44, 22], [1, 44, 16]],
  /* v3  */ [[1, 70, 55], [1, 70, 44], [2, 35, 17], [2, 35, 13]],
  /* v4  */ [[1, 100, 80], [2, 50, 32], [2, 50, 24], [4, 25, 9]],
  /* v5  */ [[1, 134, 108], [2, 67, 43], [2, 33, 15, 2, 34, 16], [2, 33, 11, 2, 34, 12]],
  /* v6  */ [[2, 86, 68], [4, 43, 27], [4, 43, 19], [4, 43, 15]],
  /* v7  */ [[2, 98, 78], [4, 49, 31], [2, 32, 14, 4, 33, 15], [4, 39, 13, 1, 40, 14]],
  /* v8  */ [[2, 121, 97], [2, 60, 38, 2, 61, 39], [4, 40, 18, 2, 41, 19], [4, 40, 14, 2, 41, 15]],
  /* v9  */ [[2, 146, 116], [3, 58, 36, 2, 59, 37], [4, 36, 16, 4, 37, 17], [4, 36, 12, 4, 37, 13]],
  /* v10 */ [[2, 86, 68, 2, 87, 69], [4, 69, 43, 1, 70, 44], [6, 43, 19, 2, 44, 20], [6, 43, 15, 2, 44, 16]],
];

interface RSBlock {
  totalCount: number;
  dataCount: number;
}

function rsBlocks(version: number, level: EcLevel): RSBlock[] {
  const row = RS_BLOCK_TABLE[version - 1][EC_ROW[level]];
  const blocks: RSBlock[] = [];
  for (let i = 0; i < row.length; i += 3) {
    const [count, total, data] = [row[i], row[i + 1], row[i + 2]];
    for (let j = 0; j < count; j++) blocks.push({ totalCount: total, dataCount: data });
  }
  return blocks;
}

/* --------------------------- pattern positions --------------------------- */

const ALIGN_POSITIONS: number[][] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

/* -------------------------------- BCH ------------------------------------ */

const G15 = 0b10100110111;
const G18 = 0b1111100100101;
const G15_MASK = 0b101010000010010;

function bchDigit(data: number): number {
  let digit = 0;
  while (data !== 0) {
    digit++;
    data >>>= 1;
  }
  return digit;
}
function bchTypeInfo(data: number): number {
  let d = data << 10;
  while (bchDigit(d) - bchDigit(G15) >= 0) d ^= G15 << (bchDigit(d) - bchDigit(G15));
  return ((data << 10) | d) ^ G15_MASK;
}
function bchTypeNumber(data: number): number {
  let d = data << 12;
  while (bchDigit(d) - bchDigit(G18) >= 0) d ^= G18 << (bchDigit(d) - bchDigit(G18));
  return (data << 12) | d;
}

/* ------------------------------- masking --------------------------------- */

function maskFn(pattern: number, i: number, j: number): boolean {
  switch (pattern) {
    case 0: return (i + j) % 2 === 0;
    case 1: return i % 2 === 0;
    case 2: return j % 3 === 0;
    case 3: return (i + j) % 3 === 0;
    case 4: return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
    case 5: return ((i * j) % 2) + ((i * j) % 3) === 0;
    case 6: return (((i * j) % 2) + ((i * j) % 3)) % 2 === 0;
    case 7: return (((i * j) % 3) + ((i + j) % 2)) % 2 === 0;
    default: throw new Error(`bad mask ${pattern}`);
  }
}

/* ------------------------------ data bytes ------------------------------- */

function toUtf8(str: string): number[] {
  const out: number[] = [];
  for (let i = 0; i < str.length; i++) {
    let code = str.charCodeAt(i);
    if (code < 0x80) out.push(code);
    else if (code < 0x800) out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    else if (code >= 0xd800 && code < 0xdc00) {
      const lo = str.charCodeAt(++i);
      code = 0x10000 + ((code - 0xd800) << 10) + (lo - 0xdc00);
      out.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
  }
  return out;
}

// Byte-mode character-count indicator width.
function lengthBits(version: number): number {
  return version < 10 ? 8 : 16;
}

function createData(version: number, level: EcLevel, bytes: number[]): number[] {
  const blocks = rsBlocks(version, level);
  const buffer = new BitBuffer();
  buffer.put(MODE_BYTE, 4);
  buffer.put(bytes.length, lengthBits(version));
  for (const b of bytes) buffer.put(b, 8);

  let totalData = 0;
  for (const b of blocks) totalData += b.dataCount;
  const capacity = totalData * 8;
  if (buffer.length > capacity) throw new Error("QR data overflow");

  if (buffer.length + 4 <= capacity) buffer.put(0, 4); // terminator
  while (buffer.length % 8 !== 0) buffer.putBit(false); // byte align
  while (buffer.length < capacity) {
    buffer.put(0xec, 8);
    if (buffer.length >= capacity) break;
    buffer.put(0x11, 8);
  }
  return interleave(buffer, blocks);
}

function interleave(buffer: BitBuffer, blocks: RSBlock[]): number[] {
  let offset = 0;
  let maxDc = 0;
  let maxEc = 0;
  const dc: number[][] = [];
  const ec: number[][] = [];

  for (let r = 0; r < blocks.length; r++) {
    const dcCount = blocks[r].dataCount;
    const ecCount = blocks[r].totalCount - dcCount;
    maxDc = Math.max(maxDc, dcCount);
    maxEc = Math.max(maxEc, ecCount);
    dc[r] = new Array(dcCount);
    for (let i = 0; i < dcCount; i++) dc[r][i] = 0xff & buffer.buffer[i + offset];
    offset += dcCount;

    const rsPoly = ecPolynomial(ecCount);
    const rawPoly = new Poly(dc[r], rsPoly.length - 1);
    const modPoly = rawPoly.mod(rsPoly);
    ec[r] = new Array(rsPoly.length - 1);
    for (let i = 0; i < ec[r].length; i++) {
      const idx = i + modPoly.length - ec[r].length;
      ec[r][i] = idx >= 0 ? modPoly.get(idx) : 0;
    }
  }

  let total = 0;
  for (const b of blocks) total += b.totalCount;
  const data: number[] = new Array(total);
  let index = 0;
  for (let i = 0; i < maxDc; i++) for (let r = 0; r < blocks.length; r++) if (i < dc[r].length) data[index++] = dc[r][i];
  for (let i = 0; i < maxEc; i++) for (let r = 0; r < blocks.length; r++) if (i < ec[r].length) data[index++] = ec[r][i];
  return data;
}

/* ----------------------------- matrix build ------------------------------ */

type Grid = (boolean | null)[][];

function placeFinder(m: Grid, size: number, row: number, col: number) {
  for (let r = -1; r <= 7; r++) {
    if (row + r <= -1 || size <= row + r) continue;
    for (let c = -1; c <= 7; c++) {
      if (col + c <= -1 || size <= col + c) continue;
      const on =
        (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
        (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
        (r >= 2 && r <= 4 && c >= 2 && c <= 4);
      m[row + r][col + c] = on;
    }
  }
}

function placeAlignment(m: Grid, version: number) {
  const pos = ALIGN_POSITIONS[version - 1];
  for (let i = 0; i < pos.length; i++)
    for (let j = 0; j < pos.length; j++) {
      const row = pos[i];
      const col = pos[j];
      if (m[row][col] !== null) continue;
      for (let r = -2; r <= 2; r++)
        for (let c = -2; c <= 2; c++)
          m[row + r][col + c] = r === -2 || r === 2 || c === -2 || c === 2 || (r === 0 && c === 0);
    }
}

function placeTiming(m: Grid, size: number) {
  for (let r = 8; r < size - 8; r++) if (m[r][6] === null) m[r][6] = r % 2 === 0;
  for (let c = 8; c < size - 8; c++) if (m[6][c] === null) m[6][c] = c % 2 === 0;
}

function placeFormat(m: Grid, size: number, level: EcLevel, mask: number) {
  const data = (EC[level] << 3) | mask;
  const bits = bchTypeInfo(data);
  for (let i = 0; i < 15; i++) {
    const on = ((bits >> i) & 1) === 1;
    if (i < 6) m[i][8] = on;
    else if (i < 8) m[i + 1][8] = on;
    else m[size - 15 + i][8] = on;
  }
  for (let i = 0; i < 15; i++) {
    const on = ((bits >> i) & 1) === 1;
    if (i < 8) m[8][size - i - 1] = on;
    else if (i < 9) m[8][15 - i - 1 + 1] = on;
    else m[8][15 - i - 1] = on;
  }
  m[size - 8][8] = true; // always-dark module
}

function placeVersion(m: Grid, size: number, version: number) {
  if (version < 7) return;
  const bits = bchTypeNumber(version);
  for (let i = 0; i < 18; i++) {
    const on = ((bits >> i) & 1) === 1;
    m[Math.floor(i / 3)][(i % 3) + size - 8 - 3] = on;
    m[(i % 3) + size - 8 - 3][Math.floor(i / 3)] = on;
  }
}

function mapData(m: Grid, size: number, data: number[], mask: number) {
  let inc = -1;
  let row = size - 1;
  let bitIndex = 7;
  let byteIndex = 0;

  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (;;) {
      for (let c = 0; c < 2; c++) {
        if (m[row][col - c] === null) {
          let dark = false;
          if (byteIndex < data.length) dark = ((data[byteIndex] >>> bitIndex) & 1) === 1;
          if (maskFn(mask, row, col - c)) dark = !dark;
          m[row][col - c] = dark;
          bitIndex--;
          if (bitIndex === -1) {
            byteIndex++;
            bitIndex = 7;
          }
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
}

function penalty(m: boolean[][], size: number): number {
  const dark = (r: number, c: number) => m[r][c];
  let score = 0;

  // Rule 1 — runs of same-colour modules
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      let same = 0;
      const d = dark(row, col);
      for (let r = -1; r <= 1; r++) {
        if (row + r < 0 || size <= row + r) continue;
        for (let c = -1; c <= 1; c++) {
          if (col + c < 0 || size <= col + c) continue;
          if (r === 0 && c === 0) continue;
          if (d === dark(row + r, col + c)) same++;
        }
      }
      if (same > 5) score += 3 + same - 5;
    }
  }
  // Rule 2 — 2×2 blocks
  for (let row = 0; row < size - 1; row++)
    for (let col = 0; col < size - 1; col++) {
      let count = 0;
      if (dark(row, col)) count++;
      if (dark(row + 1, col)) count++;
      if (dark(row, col + 1)) count++;
      if (dark(row + 1, col + 1)) count++;
      if (count === 0 || count === 4) score += 3;
    }
  // Rule 3 — finder-like patterns
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size - 6; col++)
      if (
        dark(row, col) && !dark(row, col + 1) && dark(row, col + 2) && dark(row, col + 3) &&
        dark(row, col + 4) && !dark(row, col + 5) && dark(row, col + 6)
      )
        score += 40;
  for (let col = 0; col < size; col++)
    for (let row = 0; row < size - 6; row++)
      if (
        dark(row, col) && !dark(row + 1, col) && dark(row + 2, col) && dark(row + 3, col) &&
        dark(row + 4, col) && !dark(row + 5, col) && dark(row + 6, col)
      )
        score += 40;
  // Rule 4 — dark/light balance
  let darkCount = 0;
  for (let row = 0; row < size; row++) for (let col = 0; col < size; col++) if (dark(row, col)) darkCount++;
  const ratio = Math.abs((100 * darkCount) / (size * size) - 50) / 5;
  score += Math.floor(ratio) * 10;
  return score;
}

function buildMatrix(version: number, level: EcLevel, data: number[], mask: number): boolean[][] {
  const size = version * 4 + 17;
  const m: Grid = Array.from({ length: size }, () => new Array(size).fill(null));
  placeFinder(m, size, 0, 0);
  placeFinder(m, size, size - 7, 0);
  placeFinder(m, size, 0, size - 7);
  placeAlignment(m, version);
  placeTiming(m, size);
  placeFormat(m, size, level, mask);
  placeVersion(m, size, version);
  mapData(m, size, data, mask);
  return m.map((row) => row.map((v) => v === true));
}

/**
 * Encode `text` into a boolean module matrix (true = dark). Chooses the
 * smallest version (1–10) that fits and the mask with the lowest penalty.
 */
export function encodeQR(text: string, opts: { ecLevel?: EcLevel } = {}): boolean[][] {
  const level = opts.ecLevel ?? "M";
  const bytes = toUtf8(text);

  let version = 0;
  for (let v = 1; v <= 10; v++) {
    let cap = 0;
    for (const b of rsBlocks(v, level)) cap += b.dataCount;
    const need = 4 + lengthBits(v) + bytes.length * 8;
    if (need <= cap * 8) {
      version = v;
      break;
    }
  }
  if (version === 0) throw new Error("Data too long for a version-10 QR code");

  const data = createData(version, level, bytes);
  let best: boolean[][] | null = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const size = version * 4 + 17;
    const candidate = buildMatrix(version, level, data, mask);
    const score = penalty(candidate, size);
    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best!;
}

// Exposed for unit tests.
export const __test = { gexp, glog, bchTypeInfo, bchTypeNumber, rsBlocks, EXP, LOG };
