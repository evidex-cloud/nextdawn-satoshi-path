// _btc.js — Satoshi Path shared Bitcoin engine (pure JS, zero dependencies, synchronous).
// Everything here computes FOR REAL and is checked against official test vectors in tools/test_btc.mjs:
// SHA-256/512, RIPEMD-160, HMAC, PBKDF2, secp256k1 (ECDSA + RFC6979, BIP340 Schnorr), Taproot tweak,
// Base58Check, Bech32/Bech32m, addresses, BIP32/39, transaction (de)serialization, BIP143/BIP341 sighash,
// Script disassembly + a small traced interpreter, block headers, bits/target/difficulty, subsidy, Merkle trees,
// and the whitepaper's attacker-success probability.
//
// Conventions: bytes are Uint8Array; hashes shown to humans (txid, block hash) are "display hex" = byte-reversed;
// amounts are integer satoshis (Number is fine below 2^53); big integers are BigInt.

/* ============================== bytes ============================== */
export const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
export function unhex(s) {
  s = String(s).replace(/\s+/g, "").replace(/^0x/i, "");
  if (s.length % 2) throw new Error("odd-length hex");
  if (!/^[0-9a-f]*$/i.test(s)) throw new Error("invalid hex");
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(s.substr(i * 2, 2), 16);
  return out;
}
export const utf8 = (s) => new TextEncoder().encode(s);
export const fromUtf8 = (b) => new TextDecoder().decode(b);
export function concat(...arrs) {
  const n = arrs.reduce((a, b) => a + b.length, 0);
  const out = new Uint8Array(n);
  let o = 0;
  for (const a of arrs) { out.set(a, o); o += a.length; }
  return out;
}
export const reverse = (b) => Uint8Array.from(b).reverse();
export const equalBytes = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
export function u32le(n) { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n >>> 0, true); return b; }
export function u32be(n) { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n >>> 0, false); return b; }
export function u64le(n) { const b = new Uint8Array(8); new DataView(b.buffer).setBigUint64(0, BigInt(n), true); return b; }
export function varint(n) {
  n = Number(n);
  if (n < 0xfd) return Uint8Array.of(n);
  if (n <= 0xffff) return Uint8Array.of(0xfd, n & 0xff, n >> 8);
  if (n <= 0xffffffff) return concat(Uint8Array.of(0xfe), u32le(n));
  return concat(Uint8Array.of(0xff), u64le(n));
}
export const bytesToBig = (b) => (b.length ? BigInt("0x" + hex(b)) : 0n);
export function bigToBytes(n, len = 32) {
  let s = BigInt(n).toString(16);
  if (s.length > len * 2) throw new Error("number too large");
  return unhex(s.padStart(len * 2, "0"));
}
export function randomBytes(n) {
  const b = new Uint8Array(n);
  (globalThis.crypto || {}).getRandomValues ? crypto.getRandomValues(b) : b.forEach((_, i) => (b[i] = (Math.random() * 256) | 0));
  return b;
}

/* ============================== SHA-256 ============================== */
const K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const W256 = new Uint32Array(64);
export function sha256(msg) {
  if (typeof msg === "string") msg = utf8(msg);
  const len = msg.length, bitLenHi = Math.floor(len / 0x20000000), bitLenLo = (len << 3) >>> 0;
  const padLen = ((len + 9 + 63) >> 6) << 6;
  const m = new Uint8Array(padLen);
  m.set(msg); m[len] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(padLen - 8, bitLenHi); dv.setUint32(padLen - 4, bitLenLo);
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a, h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = W256;
  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], b = w[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const t1 = (h + S1 + ((e & f) ^ (~e & g)) + K256[i] + w[i]) | 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
  }
  const out = new Uint8Array(32), odv = new DataView(out.buffer);
  [h0, h1, h2, h3, h4, h5, h6, h7].forEach((v, i) => odv.setUint32(i * 4, v));
  return out;
}
export const hash256 = (b) => sha256(sha256(b)); // "SHA256d", used for txids, block hashes, checksums

/* ============================== SHA-512 (32-bit halves) ============================== */
const K512 = [
  "428a2f98d728ae22", "7137449123ef65cd", "b5c0fbcfec4d3b2f", "e9b5dba58189dbbc", "3956c25bf348b538", "59f111f1b605d019", "923f82a4af194f9b", "ab1c5ed5da6d8118",
  "d807aa98a3030242", "12835b0145706fbe", "243185be4ee4b28c", "550c7dc3d5ffb4e2", "72be5d74f27b896f", "80deb1fe3b1696b1", "9bdc06a725c71235", "c19bf174cf692694",
  "e49b69c19ef14ad2", "efbe4786384f25e3", "0fc19dc68b8cd5b5", "240ca1cc77ac9c65", "2de92c6f592b0275", "4a7484aa6ea6e483", "5cb0a9dcbd41fbd4", "76f988da831153b5",
  "983e5152ee66dfab", "a831c66d2db43210", "b00327c898fb213f", "bf597fc7beef0ee4", "c6e00bf33da88fc2", "d5a79147930aa725", "06ca6351e003826f", "142929670a0e6e70",
  "27b70a8546d22ffc", "2e1b21385c26c926", "4d2c6dfc5ac42aed", "53380d139d95b3df", "650a73548baf63de", "766a0abb3c77b2a8", "81c2c92e47edaee6", "92722c851482353b",
  "a2bfe8a14cf10364", "a81a664bbc423001", "c24b8b70d0f89791", "c76c51a30654be30", "d192e819d6ef5218", "d69906245565a910", "f40e35855771202a", "106aa07032bbd1b8",
  "19a4c116b8d2d0c8", "1e376c085141ab53", "2748774cdf8eeb99", "34b0bcb5e19b48a8", "391c0cb3c5c95a63", "4ed8aa4ae3418acb", "5b9cca4f7763e373", "682e6ff3d6b2b8a3",
  "748f82ee5defb2fc", "78a5636f43172f60", "84c87814a1f0ab72", "8cc702081a6439ec", "90befffa23631e28", "a4506cebde82bde9", "bef9a3f7b2c67915", "c67178f2e372532b",
  "ca273eceea26619c", "d186b8c721c0c207", "eada7dd6cde0eb1e", "f57d4f7fee6ed178", "06f067aa72176fba", "0a637dc5a2c898a6", "113f9804bef90dae", "1b710b35131c471b",
  "28db77f523047d84", "32caab7b40c72493", "3c9ebe0a15c9bebc", "431d67c49c100d4c", "4cc5d4becb3e42b6", "597f299cfc657e2a", "5fcb6fab3ad6faec", "6c44198c4a475817",
].flatMap((s) => [parseInt(s.slice(0, 8), 16) | 0, parseInt(s.slice(8), 16) | 0]);
const Wh = new Int32Array(80), Wl = new Int32Array(80);
export function sha512(msg) {
  if (typeof msg === "string") msg = utf8(msg);
  const len = msg.length;
  const padLen = ((len + 17 + 127) >> 7) << 7;
  const m = new Uint8Array(padLen);
  m.set(msg); m[len] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(padLen - 8, Math.floor(len / 0x20000000)); dv.setUint32(padLen - 4, (len << 3) >>> 0);
  const H = [0x6a09e667, 0xf3bcc908, 0xbb67ae85, 0x84caa73b, 0x3c6ef372, 0xfe94f82b, 0xa54ff53a, 0x5f1d36f1, 0x510e527f, 0xade682d1, 0x9b05688c, 0x2b3e6c1f, 0x1f83d9ab, 0xfb41bd6b, 0x5be0cd19, 0x137e2179].map((x) => x | 0);
  const add = (ah, al, bh, bl) => { const lo = (al >>> 0) + (bl >>> 0); return [(ah + bh + Math.floor(lo / 0x100000000)) | 0, lo | 0]; };
  const rotr = (h, l, n) => (n < 32 ? [(h >>> n) | (l << (32 - n)), (l >>> n) | (h << (32 - n))] : [(l >>> (n - 32)) | (h << (64 - n)), (h >>> (n - 32)) | (l << (64 - n))]);
  const shr = (h, l, n) => [h >>> n, (l >>> n) | (h << (32 - n))];
  for (let off = 0; off < padLen; off += 128) {
    for (let i = 0; i < 16; i++) { Wh[i] = dv.getInt32(off + i * 8); Wl[i] = dv.getInt32(off + i * 8 + 4); }
    for (let i = 16; i < 80; i++) {
      const [a1h, a1l] = rotr(Wh[i - 15], Wl[i - 15], 1), [a2h, a2l] = rotr(Wh[i - 15], Wl[i - 15], 8), [a3h, a3l] = shr(Wh[i - 15], Wl[i - 15], 7);
      const s0h = a1h ^ a2h ^ a3h, s0l = a1l ^ a2l ^ a3l;
      const [b1h, b1l] = rotr(Wh[i - 2], Wl[i - 2], 19), [b2h, b2l] = rotr(Wh[i - 2], Wl[i - 2], 61), [b3h, b3l] = shr(Wh[i - 2], Wl[i - 2], 6);
      const s1h = b1h ^ b2h ^ b3h, s1l = b1l ^ b2l ^ b3l;
      let [th, tl] = add(Wh[i - 16], Wl[i - 16], s0h, s0l);
      [th, tl] = add(th, tl, Wh[i - 7], Wl[i - 7]);
      [th, tl] = add(th, tl, s1h, s1l);
      Wh[i] = th; Wl[i] = tl;
    }
    let [ah, al, bh, bl, ch, cl, dh, dl, eh, el, fh, fl, gh, gl, hh, hl] = H;
    for (let i = 0; i < 80; i++) {
      const [x1h, x1l] = rotr(eh, el, 14), [x2h, x2l] = rotr(eh, el, 18), [x3h, x3l] = rotr(eh, el, 41);
      const S1h = x1h ^ x2h ^ x3h, S1l = x1l ^ x2l ^ x3l;
      const chh = (eh & fh) ^ (~eh & gh), chl = (el & fl) ^ (~el & gl);
      let [t1h, t1l] = add(hh, hl, S1h, S1l);
      [t1h, t1l] = add(t1h, t1l, chh, chl);
      [t1h, t1l] = add(t1h, t1l, K512[i * 2], K512[i * 2 + 1]);
      [t1h, t1l] = add(t1h, t1l, Wh[i], Wl[i]);
      const [y1h, y1l] = rotr(ah, al, 28), [y2h, y2l] = rotr(ah, al, 34), [y3h, y3l] = rotr(ah, al, 39);
      const S0h = y1h ^ y2h ^ y3h, S0l = y1l ^ y2l ^ y3l;
      const mjh = (ah & bh) ^ (ah & ch) ^ (bh & ch), mjl = (al & bl) ^ (al & cl) ^ (bl & cl);
      const [t2h, t2l] = add(S0h, S0l, mjh, mjl);
      hh = gh; hl = gl; gh = fh; gl = fl; fh = eh; fl = el;
      [eh, el] = add(dh, dl, t1h, t1l);
      dh = ch; dl = cl; ch = bh; cl = bl; bh = ah; bl = al;
      [ah, al] = add(t1h, t1l, t2h, t2l);
    }
    const v = [ah, al, bh, bl, ch, cl, dh, dl, eh, el, fh, fl, gh, gl, hh, hl];
    for (let i = 0; i < 16; i += 2) [H[i], H[i + 1]] = add(H[i], H[i + 1], v[i], v[i + 1]);
  }
  const out = new Uint8Array(64), odv = new DataView(out.buffer);
  H.forEach((x, i) => odv.setInt32(i * 4, x));
  return out;
}

/* ============================== RIPEMD-160 ============================== */
const RL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 7, 4, 13, 1, 10, 6, 15, 3, 12, 0, 9, 5, 2, 14, 11, 8, 3, 10, 14, 4, 9, 15, 8, 1, 2, 7, 0, 6, 13, 11, 5, 12, 1, 9, 11, 10, 0, 8, 12, 4, 13, 3, 7, 15, 14, 5, 6, 2, 4, 0, 5, 9, 7, 12, 2, 10, 14, 1, 3, 8, 11, 6, 15, 13];
const RR = [5, 14, 7, 0, 9, 2, 11, 4, 13, 6, 15, 8, 1, 10, 3, 12, 6, 11, 3, 7, 0, 13, 5, 10, 14, 15, 8, 12, 4, 9, 1, 2, 15, 5, 1, 3, 7, 14, 6, 9, 11, 8, 12, 2, 10, 0, 4, 13, 8, 6, 4, 1, 3, 11, 15, 0, 5, 12, 2, 13, 9, 7, 10, 14, 12, 15, 10, 4, 1, 5, 8, 7, 6, 2, 13, 14, 0, 3, 9, 11];
const SL = [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8, 7, 6, 8, 13, 11, 9, 7, 15, 7, 12, 15, 9, 11, 7, 13, 12, 11, 13, 6, 7, 14, 9, 13, 15, 14, 8, 13, 6, 5, 12, 7, 5, 11, 12, 14, 15, 14, 15, 9, 8, 9, 14, 5, 6, 8, 6, 5, 12, 9, 15, 5, 11, 6, 8, 13, 12, 5, 12, 13, 14, 11, 8, 5, 6];
const SR = [8, 9, 9, 11, 13, 15, 15, 5, 7, 7, 8, 11, 14, 14, 12, 6, 9, 13, 15, 7, 12, 8, 9, 11, 7, 7, 12, 7, 6, 15, 13, 11, 9, 7, 15, 11, 8, 6, 6, 14, 12, 13, 5, 14, 13, 13, 7, 5, 15, 5, 8, 11, 14, 14, 6, 14, 6, 9, 12, 9, 12, 5, 15, 8, 8, 5, 12, 9, 12, 5, 14, 6, 8, 13, 6, 5, 15, 13, 11, 11];
const KL = [0x00000000, 0x5a827999, 0x6ed9eba1, 0x8f1bbcdc, 0xa953fd4e], KR = [0x50a28be6, 0x5c4dd124, 0x6d703ef3, 0x7a6d76e9, 0x00000000];
function rf(j, x, y, z) {
  if (j < 16) return x ^ y ^ z;
  if (j < 32) return (x & y) | (~x & z);
  if (j < 48) return (x | ~y) ^ z;
  if (j < 64) return (x & z) | (y & ~z);
  return x ^ (y | ~z);
}
const rotl = (x, n) => (x << n) | (x >>> (32 - n));
export function ripemd160(msg) {
  if (typeof msg === "string") msg = utf8(msg);
  const len = msg.length, padLen = ((len + 9 + 63) >> 6) << 6;
  const m = new Uint8Array(padLen);
  m.set(msg); m[len] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(padLen - 8, (len << 3) >>> 0, true); dv.setUint32(padLen - 4, Math.floor(len / 0x20000000), true);
  let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
  const X = new Int32Array(16);
  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) X[i] = dv.getInt32(off + i * 4, true);
    let al = h0, bl = h1, cl = h2, dl = h3, el = h4, ar = h0, br = h1, cr = h2, dr = h3, er = h4;
    for (let j = 0; j < 80; j++) {
      const r = j >> 4;
      let t = (rotl((al + rf(j, bl, cl, dl) + X[RL[j]] + KL[r]) | 0, SL[j]) + el) | 0;
      al = el; el = dl; dl = rotl(cl, 10); cl = bl; bl = t;
      t = (rotl((ar + rf(79 - j, br, cr, dr) + X[RR[j]] + KR[r]) | 0, SR[j]) + er) | 0;
      ar = er; er = dr; dr = rotl(cr, 10); cr = br; br = t;
    }
    const t = (h1 + cl + dr) | 0;
    h1 = (h2 + dl + er) | 0; h2 = (h3 + el + ar) | 0; h3 = (h4 + al + br) | 0; h4 = (h0 + bl + cr) | 0; h0 = t;
  }
  const out = new Uint8Array(20), odv = new DataView(out.buffer);
  [h0, h1, h2, h3, h4].forEach((v, i) => odv.setInt32(i * 4, v, true));
  return out;
}
export const hash160 = (b) => ripemd160(sha256(b)); // used for P2PKH / P2WPKH / P2SH

/* ============================== HMAC / PBKDF2 / tagged hash ============================== */
export function hmac(hashFn, blockSize, key, msg) {
  if (typeof key === "string") key = utf8(key);
  if (typeof msg === "string") msg = utf8(msg);
  if (key.length > blockSize) key = hashFn(key);
  const k = new Uint8Array(blockSize); k.set(key);
  const ipad = k.map((x) => x ^ 0x36), opad = k.map((x) => x ^ 0x5c);
  return hashFn(concat(opad, hashFn(concat(ipad, msg))));
}
export const hmacSha256 = (key, msg) => hmac(sha256, 64, key, msg);
export const hmacSha512 = (key, msg) => hmac(sha512, 128, key, msg);
export function pbkdf2Sha512(password, salt, iterations, dkLen = 64) {
  if (typeof password === "string") password = utf8(password);
  if (typeof salt === "string") salt = utf8(salt);
  const blocks = Math.ceil(dkLen / 64), out = new Uint8Array(blocks * 64);
  for (let b = 1; b <= blocks; b++) {
    let u = hmacSha512(password, concat(salt, u32be(b)));
    const t = Uint8Array.from(u);
    for (let i = 1; i < iterations; i++) { u = hmacSha512(password, u); for (let j = 0; j < 64; j++) t[j] ^= u[j]; }
    out.set(t, (b - 1) * 64);
  }
  return out.slice(0, dkLen);
}
const tagCache = new Map();
export function taggedHash(tag, ...msgs) { // BIP340: SHA256(SHA256(tag) || SHA256(tag) || msg)
  let th = tagCache.get(tag);
  if (!th) { th = sha256(utf8(tag)); tagCache.set(tag, th); }
  return sha256(concat(th, th, ...msgs));
}

/* ============================== modular arithmetic ============================== */
export const mod = (a, m) => { const r = a % m; return r >= 0n ? r : r + m; };
export function modInv(a, m) {
  a = mod(a, m);
  if (a === 0n) throw new Error("no inverse of 0");
  let [lm, hm, low, high] = [1n, 0n, a, m];
  while (low > 1n) { const r = high / low; [lm, hm] = [hm - lm * r, lm]; [low, high] = [high - low * r, low]; }
  return mod(lm, m);
}
export function modPow(b, e, m) {
  let r = 1n; b = mod(b, m);
  while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; }
  return r;
}

/* ============================== secp256k1 ============================== */
// Curve: y^2 = x^3 + 7 over the prime field F_p. G generates a group of prime order n.
export const CURVE = {
  p: 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2fn,
  n: 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n,
  a: 0n, b: 7n,
  Gx: 0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798n,
  Gy: 0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8n,
};
const { p: P, n: N } = CURVE;
export const G = { x: CURVE.Gx, y: CURVE.Gy };
export const INF = null; // the point at infinity (group identity)

export function isOnCurve(pt) { return pt === INF || mod(pt.y * pt.y - pt.x * pt.x * pt.x - 7n, P) === 0n; }
export const pointNeg = (pt) => (pt === INF ? INF : { x: pt.x, y: mod(-pt.y, P) });
export function pointAdd(A, B) { // affine, readable version (used for teaching)
  if (A === INF) return B;
  if (B === INF) return A;
  if (A.x === B.x && mod(A.y + B.y, P) === 0n) return INF;
  const lam = A.x === B.x && A.y === B.y
    ? mod(3n * A.x * A.x * modInv(2n * A.y, P), P)
    : mod((B.y - A.y) * modInv(B.x - A.x, P), P);
  const x = mod(lam * lam - A.x - B.x, P);
  return { x, y: mod(lam * (A.x - x) - A.y, P) };
}
// fast path: Jacobian coordinates (X, Y, Z) represent x = X/Z^2, y = Y/Z^3
function jDouble([X, Y, Z]) {
  if (Y === 0n || Z === 0n) return [0n, 1n, 0n];
  const YY = (Y * Y) % P, S = (4n * X * YY) % P, M = (3n * X * X) % P;
  const X3 = mod(M * M - 2n * S, P);
  return [X3, mod(M * (S - X3) - 8n * YY * YY, P), (2n * Y * Z) % P];
}
function jAdd(A, B) {
  if (A[2] === 0n) return B;
  if (B[2] === 0n) return A;
  const [X1, Y1, Z1] = A, [X2, Y2, Z2] = B;
  const Z1Z1 = (Z1 * Z1) % P, Z2Z2 = (Z2 * Z2) % P;
  const U1 = (X1 * Z2Z2) % P, U2 = (X2 * Z1Z1) % P;
  const S1 = (Y1 * Z2 * Z2Z2) % P, S2 = (Y2 * Z1 * Z1Z1) % P;
  if (U1 === U2) return S1 === S2 ? jDouble(A) : [0n, 1n, 0n];
  const H = mod(U2 - U1, P), R = mod(S2 - S1, P), HH = (H * H) % P, HHH = (H * HH) % P, V = (U1 * HH) % P;
  const X3 = mod(R * R - HHH - 2n * V, P);
  return [X3, mod(R * (V - X3) - S1 * HHH, P), (H * Z1 * Z2) % P];
}
const toJ = (pt) => (pt === INF ? [0n, 1n, 0n] : [pt.x, pt.y, 1n]);
function fromJ([X, Y, Z]) {
  if (Z === 0n) return INF;
  const zi = modInv(Z, P), zi2 = (zi * zi) % P;
  return { x: (X * zi2) % P, y: (Y * zi2 * zi) % P };
}
export function pointMul(k, pt = G) { // k·pt by double-and-add
  k = mod(BigInt(k), N);
  let R = [0n, 1n, 0n], Q = toJ(pt);
  while (k > 0n) { if (k & 1n) R = jAdd(R, Q); Q = jDouble(Q); k >>= 1n; }
  return fromJ(R);
}
export const pointAddFast = (A, B) => fromJ(jAdd(toJ(A), toJ(B)));
export const hasEvenY = (pt) => (pt.y & 1n) === 0n;
export function liftX(x) { // BIP340 lift_x: the point with this x and even y
  x = BigInt(x);
  if (x >= P) return null;
  const c = mod(x * x * x + 7n, P), y = modPow(c, (P + 1n) / 4n, P);
  if ((y * y) % P !== c) return null;
  return { x, y: (y & 1n) === 0n ? y : P - y };
}
export function pubkeyBytes(pt, compressed = true) {
  if (!compressed) return concat(Uint8Array.of(4), bigToBytes(pt.x), bigToBytes(pt.y));
  return concat(Uint8Array.of(hasEvenY(pt) ? 2 : 3), bigToBytes(pt.x));
}
export const xonly = (pt) => bigToBytes(pt.x);
export function parsePubkey(b) {
  if (typeof b === "string") b = unhex(b);
  if (b.length === 65 && b[0] === 4) {
    const pt = { x: bytesToBig(b.slice(1, 33)), y: bytesToBig(b.slice(33)) };
    if (!isOnCurve(pt)) throw new Error("point not on curve");
    return pt;
  }
  if (b.length === 33 && (b[0] === 2 || b[0] === 3)) {
    const pt = liftX(bytesToBig(b.slice(1)));
    if (!pt) throw new Error("x not on curve");
    return b[0] === 2 ? pt : pointNeg(pt);
  }
  if (b.length === 32) { const pt = liftX(bytesToBig(b)); if (!pt) throw new Error("x not on curve"); return pt; }
  throw new Error("bad public key encoding");
}
export const isValidPrivkey = (d) => { d = BigInt(d); return d > 0n && d < N; };
export function randomPrivkey() {
  for (;;) { const d = bytesToBig(randomBytes(32)); if (isValidPrivkey(d)) return d; }
}

/* ---------- ECDSA (RFC 6979 deterministic nonce, low-S) ---------- */
export function rfc6979(d, h32, extra = new Uint8Array(0)) {
  const x = bigToBytes(d), h = bigToBytes(mod(bytesToBig(h32), N));
  let V = new Uint8Array(32).fill(1), K = new Uint8Array(32);
  K = hmacSha256(K, concat(V, Uint8Array.of(0), x, h, extra)); V = hmacSha256(K, V);
  K = hmacSha256(K, concat(V, Uint8Array.of(1), x, h, extra)); V = hmacSha256(K, V);
  for (;;) {
    V = hmacSha256(K, V);
    const k = bytesToBig(V);
    if (k > 0n && k < N) return k;
    K = hmacSha256(K, concat(V, Uint8Array.of(0))); V = hmacSha256(K, V);
  }
}
// z = message hash (32 bytes). Returns {r, s, k, R} — k and R exposed ONLY for teaching demos.
export function ecdsaSign(z32, d, { k = null, lowS = true } = {}) {
  d = BigInt(d);
  const z = bytesToBig(z32);
  k = k == null ? rfc6979(d, z32) : mod(BigInt(k), N);
  const R = pointMul(k);
  const r = mod(R.x, N);
  if (r === 0n) throw new Error("bad nonce");
  let s = mod(modInv(k, N) * (z + r * d), N);
  if (s === 0n) throw new Error("bad nonce");
  if (lowS && s > N / 2n) s = N - s;
  return { r, s, k, R };
}
export function ecdsaVerify(z32, sig, Q) {
  const { r, s } = sig;
  if (r <= 0n || r >= N || s <= 0n || s >= N) return false;
  const z = bytesToBig(z32), w = modInv(s, N);
  const X = pointAddFast(pointMul(mod(z * w, N)), pointMul(mod(r * w, N), Q));
  return X !== INF && mod(X.x, N) === r;
}
export function derEncode({ r, s }) {
  const enc = (v) => { let b = bigToBytes(v); let i = 0; while (i < 31 && b[i] === 0 && !(b[i + 1] & 0x80)) i++; b = b.slice(i); if (b[0] & 0x80) b = concat(Uint8Array.of(0), b); return concat(Uint8Array.of(2, b.length), b); };
  const body = concat(enc(r), enc(s));
  return concat(Uint8Array.of(0x30, body.length), body);
}
export function derDecode(b) {
  if (typeof b === "string") b = unhex(b);
  if (b[0] !== 0x30) throw new Error("not DER");
  let i = 2;
  const read = () => { if (b[i] !== 2) throw new Error("bad DER int"); const l = b[i + 1]; const v = bytesToBig(b.slice(i + 2, i + 2 + l)); i += 2 + l; return v; };
  return { r: read(), s: read() };
}

/* ---------- BIP340 Schnorr ---------- */
export function schnorrSign(msg, d0, aux = new Uint8Array(32)) {
  d0 = BigInt(d0);
  const Pp = pointMul(d0);
  const d = hasEvenY(Pp) ? d0 : N - d0;
  const t = bigToBytes(d).map((x, i) => x ^ taggedHash("BIP0340/aux", aux)[i]);
  const k0 = mod(bytesToBig(taggedHash("BIP0340/nonce", t, xonly(Pp), msg)), N);
  if (k0 === 0n) throw new Error("bad nonce");
  const R = pointMul(k0);
  const k = hasEvenY(R) ? k0 : N - k0;
  const e = mod(bytesToBig(taggedHash("BIP0340/challenge", xonly(R), xonly(Pp), msg)), N);
  return concat(xonly(R), bigToBytes(mod(k + e * d, N)));
}
export function schnorrVerify(msg, pk32, sig) {
  const Pt = liftX(bytesToBig(pk32));
  if (!Pt || sig.length !== 64) return false;
  const r = bytesToBig(sig.slice(0, 32)), s = bytesToBig(sig.slice(32));
  if (r >= P || s >= N) return false;
  const e = mod(bytesToBig(taggedHash("BIP0340/challenge", sig.slice(0, 32), pk32, msg)), N);
  const R = pointAddFast(pointMul(s), pointNeg(pointMul(e, Pt)));
  return R !== INF && hasEvenY(R) && R.x === r;
}

/* ---------- Taproot (BIP341) ---------- */
export const tapLeafHash = (script, leafVersion = 0xc0) => taggedHash("TapLeaf", Uint8Array.of(leafVersion), varint(script.length), script);
export function tapBranchHash(a, b) {
  const [x, y] = hex(a) < hex(b) ? [a, b] : [b, a];
  return taggedHash("TapBranch", x, y);
}
// internal x-only key (32 bytes) + optional merkle root → output key Q and the tweak t
export function taprootTweak(internal32, merkleRoot = null) {
  const Pt = liftX(bytesToBig(internal32));
  if (!Pt) throw new Error("bad internal key");
  const t = bytesToBig(taggedHash("TapTweak", merkleRoot ? concat(internal32, merkleRoot) : internal32));
  if (t >= N) throw new Error("tweak out of range");
  const Q = pointAddFast(Pt, pointMul(t));
  return { Q, t, parity: hasEvenY(Q) ? 0 : 1, output32: xonly(Q) };
}
export function taprootTweakPrivkey(d, merkleRoot = null) {
  d = BigInt(d);
  const Pt = pointMul(d);
  const d1 = hasEvenY(Pt) ? d : N - d;
  const { t } = taprootTweak(xonly(Pt), merkleRoot);
  return mod(d1 + t, N);
}

/* ============================== Base58 / Bech32 ============================== */
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
export function base58Encode(b) {
  let n = bytesToBig(b), s = "";
  while (n > 0n) { s = B58[Number(n % 58n)] + s; n /= 58n; }
  for (const x of b) { if (x !== 0) break; s = "1" + s; }
  return s;
}
export function base58Decode(s) {
  let n = 0n;
  for (const c of s) { const i = B58.indexOf(c); if (i < 0) throw new Error("invalid base58 character: " + c); n = n * 58n + BigInt(i); }
  let body = n === 0n ? new Uint8Array(0) : unhex(n.toString(16).padStart(Math.ceil(n.toString(16).length / 2) * 2, "0"));
  let zeros = 0; for (const c of s) { if (c !== "1") break; zeros++; }
  return concat(new Uint8Array(zeros), body);
}
export const base58checkEncode = (payload) => base58Encode(concat(payload, hash256(payload).slice(0, 4)));
export function base58checkDecode(s) {
  const b = base58Decode(s), payload = b.slice(0, -4);
  if (!equalBytes(hash256(payload).slice(0, 4), b.slice(-4))) throw new Error("bad checksum");
  return payload;
}
const B32 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const BECH32M_CONST = 0x2bc830a3;
function polymod(values) {
  const GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
  let chk = 1;
  for (const v of values) { const b = chk >>> 25; chk = ((chk & 0x1ffffff) << 5) ^ v; for (let i = 0; i < 5; i++) if ((b >>> i) & 1) chk ^= GEN[i]; }
  return chk >>> 0;
}
const hrpExpand = (hrp) => [...[...hrp].map((c) => c.charCodeAt(0) >> 5), 0, ...[...hrp].map((c) => c.charCodeAt(0) & 31)];
export function convertBits(data, from, to, pad = true) {
  let acc = 0, bits = 0; const out = [], maxv = (1 << to) - 1;
  for (const v of data) { acc = (acc << from) | v; bits += from; while (bits >= to) { bits -= to; out.push((acc >> bits) & maxv); } }
  if (pad) { if (bits) out.push((acc << (to - bits)) & maxv); } else if (bits >= from || ((acc << (to - bits)) & maxv)) throw new Error("invalid padding");
  return out;
}
export function bech32Encode(hrp, data5, variant = "bech32") {
  const c = variant === "bech32m" ? BECH32M_CONST : 1;
  const pm = polymod([...hrpExpand(hrp), ...data5, 0, 0, 0, 0, 0, 0]) ^ c;
  const chk = [0, 1, 2, 3, 4, 5].map((i) => (pm >>> (5 * (5 - i))) & 31);
  return hrp + "1" + [...data5, ...chk].map((v) => B32[v]).join("");
}
export function bech32Decode(s) {
  if (s !== s.toLowerCase() && s !== s.toUpperCase()) throw new Error("mixed case");
  s = s.toLowerCase();
  const pos = s.lastIndexOf("1");
  if (pos < 1 || pos + 7 > s.length) throw new Error("bad separator position");
  const hrp = s.slice(0, pos), data = [...s.slice(pos + 1)].map((c) => { const i = B32.indexOf(c); if (i < 0) throw new Error("invalid bech32 character: " + c); return i; });
  const pm = polymod([...hrpExpand(hrp), ...data]);
  const variant = pm === 1 ? "bech32" : pm === BECH32M_CONST ? "bech32m" : null;
  if (!variant) throw new Error("bad checksum");
  return { hrp, data: data.slice(0, -6), variant };
}
export function segwitAddress(program, version = 0, hrp = "bc") {
  return bech32Encode(hrp, [version, ...convertBits(program, 8, 5)], version === 0 ? "bech32" : "bech32m");
}
export function decodeSegwitAddress(addr) {
  const { hrp, data, variant } = bech32Decode(addr);
  const version = data[0], program = Uint8Array.from(convertBits(data.slice(1), 5, 8, false));
  if ((version === 0) !== (variant === "bech32")) throw new Error("wrong checksum variant for this witness version");
  return { hrp, version, program };
}

/* ============================== addresses & scripts ============================== */
export const OP = {
  OP_0: 0x00, OP_PUSHDATA1: 0x4c, OP_PUSHDATA2: 0x4d, OP_PUSHDATA4: 0x4e, OP_1NEGATE: 0x4f, OP_1: 0x51, OP_2: 0x52, OP_3: 0x53, OP_16: 0x60,
  OP_NOP: 0x61, OP_IF: 0x63, OP_NOTIF: 0x64, OP_ELSE: 0x67, OP_ENDIF: 0x68, OP_VERIFY: 0x69, OP_RETURN: 0x6a,
  OP_TOALTSTACK: 0x6b, OP_FROMALTSTACK: 0x6c, OP_IFDUP: 0x73, OP_DEPTH: 0x74, OP_DROP: 0x75, OP_DUP: 0x76, OP_NIP: 0x77, OP_OVER: 0x78, OP_PICK: 0x79, OP_ROLL: 0x7a, OP_ROT: 0x7b, OP_SWAP: 0x7c, OP_TUCK: 0x7d, OP_2DROP: 0x6d, OP_2DUP: 0x6e,
  OP_CAT: 0x7e, OP_SIZE: 0x82, OP_EQUAL: 0x87, OP_EQUALVERIFY: 0x88,
  OP_1ADD: 0x8b, OP_1SUB: 0x8c, OP_NEGATE: 0x8f, OP_ABS: 0x90, OP_NOT: 0x91, OP_0NOTEQUAL: 0x92, OP_ADD: 0x93, OP_SUB: 0x94,
  OP_BOOLAND: 0x9a, OP_BOOLOR: 0x9b, OP_NUMEQUAL: 0x9c, OP_NUMEQUALVERIFY: 0x9d, OP_NUMNOTEQUAL: 0x9e, OP_LESSTHAN: 0x9f, OP_GREATERTHAN: 0xa0, OP_LESSTHANOREQUAL: 0xa1, OP_GREATERTHANOREQUAL: 0xa2, OP_MIN: 0xa3, OP_MAX: 0xa4, OP_WITHIN: 0xa5,
  OP_RIPEMD160: 0xa6, OP_SHA1: 0xa7, OP_SHA256: 0xa8, OP_HASH160: 0xa9, OP_HASH256: 0xaa, OP_CODESEPARATOR: 0xab,
  OP_CHECKSIG: 0xac, OP_CHECKSIGVERIFY: 0xad, OP_CHECKMULTISIG: 0xae, OP_CHECKMULTISIGVERIFY: 0xaf,
  OP_CHECKLOCKTIMEVERIFY: 0xb1, OP_CHECKSEQUENCEVERIFY: 0xb2, OP_CHECKSIGADD: 0xba,
};
const OPNAME = Object.fromEntries(Object.entries(OP).map(([k, v]) => [v, k]));
for (let i = 2; i <= 16; i++) OPNAME[0x50 + i] = "OP_" + i;
OPNAME[0] = "OP_0";
export function pushData(d) {
  if (d.length === 0) return Uint8Array.of(0);
  if (d.length < 0x4c) return concat(Uint8Array.of(d.length), d);
  if (d.length <= 0xff) return concat(Uint8Array.of(0x4c, d.length), d);
  return concat(Uint8Array.of(0x4d, d.length & 0xff, d.length >> 8), d);
}
export function scriptNum(n) { // minimal CScriptNum encoding
  n = BigInt(n);
  if (n === 0n) return new Uint8Array(0);
  const neg = n < 0n; let a = neg ? -n : n; const out = [];
  while (a > 0n) { out.push(Number(a & 0xffn)); a >>= 8n; }
  if (out[out.length - 1] & 0x80) out.push(neg ? 0x80 : 0); else if (neg) out[out.length - 1] |= 0x80;
  return Uint8Array.from(out);
}
export function decodeScriptNum(b) {
  if (!b.length) return 0n;
  let n = 0n;
  for (let i = b.length - 1; i >= 0; i--) n = (n << 8n) | BigInt(i === b.length - 1 ? b[i] & 0x7f : b[i]);
  return b[b.length - 1] & 0x80 ? -n : n;
}
// parse script bytes → [{op, name, data?}]
export function parseScript(s) {
  if (typeof s === "string") s = unhex(s);
  const out = []; let i = 0;
  while (i < s.length) {
    const op = s[i++];
    if (op >= 1 && op <= 0x4e) {
      let len = op;
      if (op === 0x4c) len = s[i++];
      else if (op === 0x4d) { len = s[i] | (s[i + 1] << 8); i += 2; }
      else if (op === 0x4e) { len = new DataView(s.buffer, s.byteOffset + i, 4).getUint32(0, true); i += 4; }
      out.push({ op, name: "PUSH", data: s.slice(i, i + len) }); i += len;
    } else out.push({ op, name: OPNAME[op] || "OP_UNKNOWN_0x" + op.toString(16) });
  }
  return out;
}
export const disasm = (s) => parseScript(s).map((t) => (t.data ? hex(t.data) : t.name)).join(" ");
export function assemble(asm) { // "OP_DUP OP_HASH160 <hex> OP_EQUALVERIFY OP_CHECKSIG"
  const parts = asm.trim().split(/\s+/).filter(Boolean), out = [];
  for (let t of parts) {
    t = t.replace(/^<|>$/g, "");
    const name = t.startsWith("OP_") ? t : "OP_" + t;
    if (/^OP_([2-9]|1[0-6])$/.test(name)) out.push(Uint8Array.of(0x50 + +name.slice(3)));
    else if (name in OP) out.push(Uint8Array.of(OP[name]));
    else if (/^-?\d{1,10}$/.test(t) && Math.abs(+t) < 2 ** 39) out.push(+t >= 1 && +t <= 16 ? Uint8Array.of(0x50 + +t) : +t === -1 ? Uint8Array.of(0x4f) : pushData(scriptNum(+t)));
    else out.push(pushData(unhex(t)));
  }
  return concat(...out);
}
export const p2pkhScript = (h20) => concat(Uint8Array.of(0x76, 0xa9, 0x14), h20, Uint8Array.of(0x88, 0xac));
export const p2shScript = (h20) => concat(Uint8Array.of(0xa9, 0x14), h20, Uint8Array.of(0x87));
export const p2wpkhScript = (h20) => concat(Uint8Array.of(0x00, 0x14), h20);
export const p2wshScript = (h32) => concat(Uint8Array.of(0x00, 0x20), h32);
export const p2trScript = (x32) => concat(Uint8Array.of(0x51, 0x20), x32);
export function multisigScript(m, pubkeys) {
  return concat(Uint8Array.of(0x50 + m), ...pubkeys.map(pushData), Uint8Array.of(0x50 + pubkeys.length, OP.OP_CHECKMULTISIG));
}
export const p2pkhAddress = (pub, net = "main") => base58checkEncode(concat(Uint8Array.of(net === "main" ? 0x00 : 0x6f), hash160(pub)));
export const p2shAddress = (redeem, net = "main") => base58checkEncode(concat(Uint8Array.of(net === "main" ? 0x05 : 0xc4), hash160(redeem)));
export const p2shP2wpkhAddress = (pub, net = "main") => p2shAddress(p2wpkhScript(hash160(pub)), net);
export const p2wpkhAddress = (pub, hrp = "bc") => segwitAddress(hash160(pub), 0, hrp);
export const p2wshAddress = (script, hrp = "bc") => segwitAddress(sha256(script), 0, hrp);
export const p2trAddress = (output32, hrp = "bc") => segwitAddress(output32, 1, hrp);
export function wif(d, compressed = true, net = "main") {
  return base58checkEncode(concat(Uint8Array.of(net === "main" ? 0x80 : 0xef), bigToBytes(d), compressed ? Uint8Array.of(1) : new Uint8Array(0)));
}
// identify an address → {type, script}
export function addressInfo(addr) {
  addr = addr.trim();
  if (/^(bc|tb|bcrt)1/i.test(addr)) {
    const { hrp, version, program } = decodeSegwitAddress(addr);
    const type = version === 0 ? (program.length === 20 ? "P2WPKH" : program.length === 32 ? "P2WSH" : "invalid") : version === 1 && program.length === 32 ? "P2TR" : version === 1 && hex(program) === "4e73" ? "P2A" : "future segwit v" + version;
    return { type, network: hrp === "bc" ? "mainnet" : hrp === "tb" ? "testnet/signet" : "regtest", version, program, script: concat(Uint8Array.of(version ? 0x50 + version : 0, program.length), program) };
  }
  const b = base58checkDecode(addr);
  const v = b[0], h = b.slice(1);
  if (h.length !== 20) throw new Error("bad payload length");
  if (v === 0x00 || v === 0x6f) return { type: "P2PKH", network: v ? "testnet" : "mainnet", program: h, script: p2pkhScript(h) };
  if (v === 0x05 || v === 0xc4) return { type: "P2SH", network: v === 5 ? "mainnet" : "testnet", program: h, script: p2shScript(h) };
  throw new Error("unknown version byte 0x" + v.toString(16));
}

/* ============================== BIP32 / BIP39 ============================== */
export const HARDENED = 0x80000000;
const VERSIONS = { xprv: 0x0488ade4, xpub: 0x0488b21e, yprv: 0x049d7878, ypub: 0x049d7cb2, zprv: 0x04b2430c, zpub: 0x04b24746, tprv: 0x04358394, tpub: 0x043587cf };
export function masterFromSeed(seed) {
  const I = hmacSha512("Bitcoin seed", seed);
  const k = bytesToBig(I.slice(0, 32));
  if (!isValidPrivkey(k)) throw new Error("invalid master key");
  return makeNode({ priv: k, chainCode: I.slice(32), depth: 0, index: 0, parentFingerprint: new Uint8Array(4) });
}
function makeNode(n) {
  const pubPt = n.pubPt || pointMul(n.priv);
  return { ...n, pubPt, pub: pubkeyBytes(pubPt), fingerprint: hash160(pubkeyBytes(pubPt)).slice(0, 4) };
}
export function ckd(node, i) {
  const hardened = i >= HARDENED;
  let data;
  if (hardened) {
    if (node.priv == null) throw new Error("cannot derive a hardened child from a public key");
    data = concat(Uint8Array.of(0), bigToBytes(node.priv), u32be(i));
  } else data = concat(node.pub, u32be(i));
  const I = hmacSha512(node.chainCode, data), IL = bytesToBig(I.slice(0, 32));
  if (IL >= N) throw new Error("invalid child (IL ≥ n), skip to next index");
  const base = { chainCode: I.slice(32), depth: node.depth + 1, index: i, parentFingerprint: node.fingerprint, IL };
  if (node.priv != null) return makeNode({ ...base, priv: mod(IL + node.priv, N) });
  return makeNode({ ...base, priv: null, pubPt: pointAddFast(pointMul(IL), node.pubPt) });
}
export const neuter = (node) => makeNode({ ...node, priv: null });
export function parsePath(path) {
  const parts = path.trim().split("/");
  if (parts[0] !== "m") throw new Error("path must start with m");
  return parts.slice(1).filter(Boolean).map((p) => {
    const h = /['hH]$/.test(p), v = parseInt(p, 10);
    if (!(v >= 0 && v < HARDENED)) throw new Error("bad index: " + p);
    return h ? v + HARDENED : v;
  });
}
export const derivePath = (node, path) => parsePath(path).reduce((n, i) => ckd(n, i), node);
export function serializeNode(node, kind = null) {
  kind = kind || (node.priv != null ? "xprv" : "xpub");
  const isPriv = kind.endsWith("prv");
  if (isPriv && node.priv == null) throw new Error("no private key");
  const key = isPriv ? concat(Uint8Array.of(0), bigToBytes(node.priv)) : node.pub;
  return base58checkEncode(concat(u32be(VERSIONS[kind]), Uint8Array.of(node.depth), node.parentFingerprint, u32be(node.index), node.chainCode, key));
}
export function parseExtendedKey(s) {
  const b = base58checkDecode(s);
  const ver = new DataView(b.buffer, b.byteOffset).getUint32(0);
  const kind = Object.keys(VERSIONS).find((k) => VERSIONS[k] === ver);
  if (!kind) throw new Error("unknown version");
  const base = { depth: b[4], parentFingerprint: b.slice(5, 9), index: new DataView(b.buffer, b.byteOffset).getUint32(9), chainCode: b.slice(13, 45) };
  const key = b.slice(45);
  return kind.endsWith("prv") ? makeNode({ ...base, priv: bytesToBig(key.slice(1)) }) : makeNode({ ...base, priv: null, pubPt: parsePubkey(key) });
}
export function entropyToMnemonic(entropy, words) {
  const ENT = entropy.length * 8;
  if (![128, 160, 192, 224, 256].includes(ENT)) throw new Error("entropy must be 128–256 bits in steps of 32");
  const bits = [...entropy].map((x) => x.toString(2).padStart(8, "0")).join("") +
    [...sha256(entropy)].map((x) => x.toString(2).padStart(8, "0")).join("").slice(0, ENT / 32);
  return bits.match(/.{11}/g).map((b) => words[parseInt(b, 2)]).join(" ");
}
// → {entropy, checksumOk, bits, checksumBits, expectedChecksumBits}
export function mnemonicToEntropy(mnemonic, words) {
  const ws = mnemonic.trim().toLowerCase().split(/\s+/);
  if (![12, 15, 18, 21, 24].includes(ws.length)) throw new Error("mnemonic must have 12/15/18/21/24 words");
  const bits = ws.map((w) => { const i = words.indexOf(w); if (i < 0) throw new Error("not a BIP39 word: " + w); return i.toString(2).padStart(11, "0"); }).join("");
  const CS = ws.length / 3, ENT = bits.length - CS;
  const entropy = Uint8Array.from(bits.slice(0, ENT).match(/.{8}/g).map((b) => parseInt(b, 2)));
  const expected = [...sha256(entropy)].map((x) => x.toString(2).padStart(8, "0")).join("").slice(0, CS);
  return { entropy, bits, checksumBits: bits.slice(ENT), expectedChecksumBits: expected, checksumOk: expected === bits.slice(ENT) };
}
export const mnemonicToSeed = (mnemonic, passphrase = "") =>
  pbkdf2Sha512(mnemonic.normalize("NFKD"), ("mnemonic" + passphrase).normalize("NFKD"), 2048, 64);

/* ============================== transactions ============================== */
// tx = {version, inputs:[{txid, vout, scriptSig, sequence, witness:[bytes]}], outputs:[{value, script}], locktime}
// txid is display hex (big-endian as shown in explorers); serialized little-endian.
export function serializeTx(tx, withWitness = true) {
  const hasWit = withWitness && tx.inputs.some((i) => i.witness && i.witness.length);
  const parts = [u32le(tx.version ?? 2)];
  if (hasWit) parts.push(Uint8Array.of(0, 1));
  parts.push(varint(tx.inputs.length));
  for (const i of tx.inputs) {
    const ss = i.scriptSig || new Uint8Array(0);
    parts.push(reverse(unhex(i.txid)), u32le(i.vout), varint(ss.length), ss, u32le(i.sequence ?? 0xfffffffd));
  }
  parts.push(varint(tx.outputs.length));
  for (const o of tx.outputs) parts.push(u64le(o.value), varint(o.script.length), o.script);
  if (hasWit) for (const i of tx.inputs) { const w = i.witness || []; parts.push(varint(w.length)); for (const it of w) parts.push(varint(it.length), it); }
  parts.push(u32le(tx.locktime ?? 0));
  return concat(...parts);
}
// Parse with a field map for byte-by-byte teaching: returns {tx, fields:[{start,end,name,value}]}
export function parseTx(b) {
  if (typeof b === "string") b = unhex(b);
  let i = 0; const fields = [];
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const need = (n) => { if (i + n > b.length) throw new Error("unexpected end of data at byte " + i); };
  const take = (n, name, fmt) => { need(n); const s = b.slice(i, i + n); fields.push({ start: i, end: i + n, name, value: fmt ? fmt(s) : hex(s) }); i += n; return s; };
  const readVar = (name) => {
    need(1);
    const f = b[i]; const n = f < 0xfd ? 1 : f === 0xfd ? 3 : f === 0xfe ? 5 : 9;
    need(n);
    const v = n === 1 ? f : n === 3 ? dv.getUint16(i + 1, true) : n === 5 ? dv.getUint32(i + 1, true) : Number(dv.getBigUint64(i + 1, true));
    fields.push({ start: i, end: i + n, name, value: String(v) }); i += n; return v;
  };
  const tx = { inputs: [], outputs: [] };
  need(4); tx.version = dv.getInt32(0, true); take(4, "version", () => String(tx.version));
  let segwit = false;
  if (b[i] === 0 && b[i + 1] === 1) { segwit = true; take(2, "marker+flag"); }
  const nin = readVar("input count");
  for (let k = 0; k < nin; k++) {
    const txid = hex(reverse(take(32, `in[${k}] prev txid`, (s) => hex(reverse(s)))));
    need(4); const vout = dv.getUint32(i, true); take(4, `in[${k}] prev vout`, () => String(vout));
    const sl = readVar(`in[${k}] scriptSig length`);
    const scriptSig = take(sl, `in[${k}] scriptSig`);
    need(4); const sequence = dv.getUint32(i, true); take(4, `in[${k}] sequence`, () => "0x" + sequence.toString(16));
    tx.inputs.push({ txid, vout, scriptSig, sequence, witness: [] });
  }
  const nout = readVar("output count");
  for (let k = 0; k < nout; k++) {
    need(8); const value = Number(dv.getBigUint64(i, true)); take(8, `out[${k}] value`, () => value + " sat");
    const sl = readVar(`out[${k}] script length`);
    const script = take(sl, `out[${k}] scriptPubKey`);
    tx.outputs.push({ value, script });
  }
  if (segwit) for (let k = 0; k < nin; k++) {
    const n = readVar(`in[${k}] witness item count`);
    for (let j = 0; j < n; j++) { const l = readVar(`in[${k}] witness[${j}] length`); tx.inputs[k].witness.push(take(l, `in[${k}] witness[${j}]`)); }
  }
  need(4); tx.locktime = dv.getUint32(i, true); take(4, "locktime", () => String(tx.locktime));
  if (i !== b.length) throw new Error("trailing bytes after locktime");
  tx.segwit = segwit;
  return { tx, fields };
}
export const txid = (tx) => hex(reverse(hash256(serializeTx(tx, false))));
export const wtxid = (tx) => hex(reverse(hash256(serializeTx(tx, true))));
export function txWeight(tx) {
  const base = serializeTx(tx, false).length, total = serializeTx(tx, true).length;
  return { base, total, weight: base * 3 + total, vsize: Math.ceil((base * 3 + total) / 4) };
}
export const SIGHASH = { DEFAULT: 0x00, ALL: 0x01, NONE: 0x02, SINGLE: 0x03, ANYONECANPAY: 0x80 };
// Legacy (pre-SegWit) sighash, SIGHASH_ALL only — enough for teaching P2PKH.
export function sighashLegacy(tx, idx, scriptCode, hashType = 1) {
  const copy = { ...tx, inputs: tx.inputs.map((inp, k) => ({ ...inp, witness: [], scriptSig: k === idx ? scriptCode : new Uint8Array(0) })) };
  return hash256(concat(serializeTx(copy, false), u32le(hashType)));
}
// BIP143 (SegWit v0) sighash. amount = value of the coin being spent (sats).
export function sighashSegwitV0(tx, idx, scriptCode, amount, hashType = 1) {
  const base = hashType & 0x1f, acp = hashType & 0x80;
  const zero = new Uint8Array(32);
  const outpoint = (i) => concat(reverse(unhex(i.txid)), u32le(i.vout));
  const hashPrevouts = acp ? zero : hash256(concat(...tx.inputs.map(outpoint)));
  const hashSequence = acp || base !== 1 ? zero : hash256(concat(...tx.inputs.map((i) => u32le(i.sequence ?? 0xfffffffd))));
  const ser = (o) => concat(u64le(o.value), varint(o.script.length), o.script);
  const hashOutputs = base !== 2 && base !== 3 ? hash256(concat(...tx.outputs.map(ser))) : base === 3 && idx < tx.outputs.length ? hash256(ser(tx.outputs[idx])) : zero;
  const inp = tx.inputs[idx];
  const preimage = concat(u32le(tx.version ?? 2), hashPrevouts, hashSequence, outpoint(inp), varint(scriptCode.length), scriptCode,
    u64le(amount), u32le(inp.sequence ?? 0xfffffffd), hashOutputs, u32le(tx.locktime ?? 0), u32le(hashType));
  return { preimage, hash: hash256(preimage) };
}
export const p2wpkhScriptCode = (h20) => p2pkhScript(h20); // BIP143: scriptCode for P2WPKH is the P2PKH script
// BIP341 key-path sighash (SIGHASH_DEFAULT / ALL, no annex). prevouts = [{value, script}] for EVERY input.
export function sighashTaprootKeyPath(tx, idx, prevouts, hashType = 0) {
  const sha = (arr) => sha256(concat(...arr));
  const msg = concat(Uint8Array.of(0x00, hashType), u32le(tx.version ?? 2), u32le(tx.locktime ?? 0),
    sha(tx.inputs.map((i) => concat(reverse(unhex(i.txid)), u32le(i.vout)))),
    sha(prevouts.map((p) => u64le(p.value))),
    sha(prevouts.map((p) => concat(varint(p.script.length), p.script))),
    sha(tx.inputs.map((i) => u32le(i.sequence ?? 0xfffffffd))),
    sha(tx.outputs.map((o) => concat(u64le(o.value), varint(o.script.length), o.script))),
    Uint8Array.of(0x00), u32le(idx));
  return taggedHash("TapSighash", msg);
}
// Typical vsize estimates (vbytes) for fee teaching
export const VSIZE = {
  overhead: { P2PKH: 10, P2WPKH: 10.5, P2TR: 10.5 },
  input: { P2PKH: 148, "P2SH-P2WPKH": 91, P2WPKH: 68, P2TR: 57.5 },
  output: { P2PKH: 34, P2SH: 32, P2WPKH: 31, P2WSH: 43, P2TR: 43 },
};

/* ============================== a small traced Script interpreter ============================== */
// For teaching only. checker(sigBytes, pubkeyBytes) → boolean decides OP_CHECKSIG.
// ctx: {locktime, sequence (the input's nSequence), txVersion, checkSig} for CLTV/CSV. Returns {ok, error, steps:[{op, stack, alt, note}]}
export function runScript(tokens, { stack = [], checkSig = () => true, locktime = 0, sequence = 0xffffffff, txVersion = 2 } = {}) {
  if (!Array.isArray(tokens)) tokens = parseScript(tokens);
  const st = stack.map((x) => Uint8Array.from(x)), alt = [], exec = [], steps = [];
  const truthy = (b) => b.some((x, i) => x !== 0 && !(i === b.length - 1 && x === 0x80));
  const num = (b) => { if (b.length > 4) throw new Error("number too long"); return decodeScriptNum(b); };
  const pop = () => { if (!st.length) throw new Error("stack underflow"); return st.pop(); };
  const push = (b) => st.push(b);
  const bool = (v) => push(v ? Uint8Array.of(1) : new Uint8Array(0));
  const snap = (op, note = "") => steps.push({ op, stack: st.map(hex), alt: alt.map(hex), note });
  try {
    for (const t of tokens) {
      const running = exec.every(Boolean);
      const label = t.data ? "<" + (t.data.length > 12 ? hex(t.data).slice(0, 12) + "…" : hex(t.data)) + ">" : t.name;
      if (!running && !["OP_IF", "OP_NOTIF", "OP_ELSE", "OP_ENDIF"].includes(t.name)) { snap(label, "skipped (inside false branch)"); continue; }
      if (t.data || t.op === 0) { push(t.data || new Uint8Array(0)); snap(label); continue; }
      const op = t.op;
      if (op === 0x4f || (op >= 0x51 && op <= 0x60)) { push(scriptNum(op === 0x4f ? -1 : op - 0x50)); snap(label); continue; }
      let note = "";
      switch (t.name) {
        case "OP_NOP": break;
        case "OP_IF": case "OP_NOTIF": { let v = false; if (running) { v = truthy(pop()); if (t.name === "OP_NOTIF") v = !v; } exec.push(running ? v : false); note = running ? (v ? "branch taken" : "branch skipped") : ""; break; }
        case "OP_ELSE": if (!exec.length) throw new Error("ELSE without IF"); exec[exec.length - 1] = !exec[exec.length - 1]; break;
        case "OP_ENDIF": if (!exec.length) throw new Error("ENDIF without IF"); exec.pop(); break;
        case "OP_VERIFY": if (!truthy(pop())) throw new Error("OP_VERIFY failed"); break;
        case "OP_RETURN": throw new Error("OP_RETURN: output is provably unspendable");
        case "OP_TOALTSTACK": alt.push(pop()); break;
        case "OP_FROMALTSTACK": if (!alt.length) throw new Error("alt stack empty"); push(alt.pop()); break;
        case "OP_DROP": pop(); break;
        case "OP_2DROP": pop(); pop(); break;
        case "OP_DUP": { const a = pop(); push(a); push(Uint8Array.from(a)); break; }
        case "OP_2DUP": { const b2 = pop(), a = pop(); push(a); push(b2); push(Uint8Array.from(a)); push(Uint8Array.from(b2)); break; }
        case "OP_IFDUP": { const a = pop(); push(a); if (truthy(a)) push(Uint8Array.from(a)); break; }
        case "OP_DEPTH": push(scriptNum(st.length)); break;
        case "OP_NIP": { const a = pop(); pop(); push(a); break; }
        case "OP_OVER": { if (st.length < 2) throw new Error("stack underflow"); push(Uint8Array.from(st[st.length - 2])); break; }
        case "OP_SWAP": { const b2 = pop(), a = pop(); push(b2); push(a); break; }
        case "OP_ROT": { const c = pop(), b2 = pop(), a = pop(); push(b2); push(c); push(a); break; }
        case "OP_TUCK": { const b2 = pop(), a = pop(); push(Uint8Array.from(b2)); push(a); push(b2); break; }
        case "OP_PICK": case "OP_ROLL": { const n = Number(num(pop())); if (n < 0 || n >= st.length) throw new Error("bad index"); const it = st[st.length - 1 - n]; if (t.name === "OP_ROLL") st.splice(st.length - 1 - n, 1); push(Uint8Array.from(it)); break; }
        case "OP_CAT": { const b2 = pop(), a = pop(); push(concat(a, b2)); note = "OP_CAT is disabled on Bitcoin mainnet today (proposed for re-enabling in Tapscript, BIP347)"; break; }
        case "OP_SIZE": { const a = pop(); push(a); push(scriptNum(a.length)); break; }
        case "OP_EQUAL": case "OP_EQUALVERIFY": { const b2 = pop(), a = pop(); const eq = equalBytes(a, b2); if (t.name === "OP_EQUALVERIFY") { if (!eq) throw new Error("OP_EQUALVERIFY failed: the two top items differ"); note = "equal ✓"; } else bool(eq); break; }
        case "OP_1ADD": push(scriptNum(num(pop()) + 1n)); break;
        case "OP_1SUB": push(scriptNum(num(pop()) - 1n)); break;
        case "OP_NEGATE": push(scriptNum(-num(pop()))); break;
        case "OP_ABS": { const v = num(pop()); push(scriptNum(v < 0n ? -v : v)); break; }
        case "OP_NOT": bool(num(pop()) === 0n); break;
        case "OP_0NOTEQUAL": bool(num(pop()) !== 0n); break;
        case "OP_ADD": { const b2 = num(pop()), a = num(pop()); push(scriptNum(a + b2)); break; }
        case "OP_SUB": { const b2 = num(pop()), a = num(pop()); push(scriptNum(a - b2)); break; }
        case "OP_BOOLAND": { const b2 = num(pop()), a = num(pop()); bool(a !== 0n && b2 !== 0n); break; }
        case "OP_BOOLOR": { const b2 = num(pop()), a = num(pop()); bool(a !== 0n || b2 !== 0n); break; }
        case "OP_NUMEQUAL": case "OP_NUMEQUALVERIFY": { const b2 = num(pop()), a = num(pop()); if (t.name.endsWith("VERIFY")) { if (a !== b2) throw new Error("OP_NUMEQUALVERIFY failed"); } else bool(a === b2); break; }
        case "OP_NUMNOTEQUAL": { const b2 = num(pop()), a = num(pop()); bool(a !== b2); break; }
        case "OP_LESSTHAN": { const b2 = num(pop()), a = num(pop()); bool(a < b2); break; }
        case "OP_GREATERTHAN": { const b2 = num(pop()), a = num(pop()); bool(a > b2); break; }
        case "OP_LESSTHANOREQUAL": { const b2 = num(pop()), a = num(pop()); bool(a <= b2); break; }
        case "OP_GREATERTHANOREQUAL": { const b2 = num(pop()), a = num(pop()); bool(a >= b2); break; }
        case "OP_MIN": { const b2 = num(pop()), a = num(pop()); push(scriptNum(a < b2 ? a : b2)); break; }
        case "OP_MAX": { const b2 = num(pop()), a = num(pop()); push(scriptNum(a > b2 ? a : b2)); break; }
        case "OP_WITHIN": { const mx = num(pop()), mn = num(pop()), x = num(pop()); bool(x >= mn && x < mx); break; }
        case "OP_RIPEMD160": push(ripemd160(pop())); break;
        case "OP_SHA256": push(sha256(pop())); break;
        case "OP_HASH160": push(hash160(pop())); break;
        case "OP_HASH256": push(hash256(pop())); break;
        case "OP_CHECKSIG": case "OP_CHECKSIGVERIFY": {
          const pk = pop(), sig = pop(); const ok = sig.length > 0 && !!checkSig(sig, pk);
          if (t.name === "OP_CHECKSIGVERIFY") { if (!ok) throw new Error("OP_CHECKSIGVERIFY failed"); } else bool(ok);
          note = ok ? "signature valid ✓" : "signature invalid ✗"; break;
        }
        case "OP_CHECKMULTISIG": case "OP_CHECKMULTISIGVERIFY": {
          const n = Number(num(pop())); const pks = []; for (let k = 0; k < n; k++) pks.unshift(pop());
          const m = Number(num(pop())); const sigs = []; for (let k = 0; k < m; k++) sigs.unshift(pop());
          pop(); // the famous off-by-one dummy element
          let ki = 0, good = 0;
          for (const s of sigs) { while (ki < pks.length && !checkSig(s, pks[ki])) ki++; if (ki < pks.length) { good++; ki++; } }
          const ok = good === m;
          if (t.name.endsWith("VERIFY")) { if (!ok) throw new Error("OP_CHECKMULTISIGVERIFY failed"); } else bool(ok);
          note = `${good}/${m} signatures matched (plus one dummy item popped: the off-by-one bug)`; break;
        }
        case "OP_CHECKLOCKTIMEVERIFY": { // BIP65 (5-byte argument allowed; height-vs-time types must match)
          if (!st.length) throw new Error("stack underflow");
          const v = decodeScriptNum(st[st.length - 1].slice(0, 5));
          if (v < 0n) throw new Error("CLTV failed: negative locktime");
          const LT = 500000000n, lt = BigInt(locktime);
          if ((v < LT) !== (lt < LT)) throw new Error(`CLTV failed: locktime type mismatch (${v < LT ? "block height" : "time"} required, tx uses ${lt < LT ? "block height" : "time"})`);
          if (lt < v) throw new Error(`CLTV failed: tx locktime ${locktime} < required ${v}`);
          note = `locktime ${locktime} ≥ ${v} ✓`; break;
        }
        case "OP_CHECKSEQUENCEVERIFY": { // BIP112: compares the input's nSequence (the relative lock it declares) with the argument
          if (!st.length) throw new Error("stack underflow");
          const v = Number(decodeScriptNum(st[st.length - 1].slice(0, 5)));
          if (v < 0) throw new Error("CSV failed: negative argument");
          if (v & 0x80000000) { note = "argument has the disable flag → acts as NOP"; break; }
          if ((txVersion ?? 2) < 2) throw new Error("CSV failed: transaction version < 2");
          if (sequence & 0x80000000) throw new Error("CSV failed: the input's nSequence has the disable flag set");
          const TYPE = 1 << 22;
          if ((v & TYPE) !== (sequence & TYPE)) throw new Error("CSV failed: relative-lock type mismatch (blocks vs 512-second units)");
          if ((sequence & 0xffff) < (v & 0xffff)) throw new Error(`CSV failed: input age ${sequence & 0xffff} < required ${v & 0xffff}`);
          note = `relative age ${sequence & 0xffff} ≥ ${v & 0xffff}${v & TYPE ? " × 512 s" : " blocks"} ✓`; break;
        }
        default: throw new Error(t.name + " is not supported in this teaching interpreter");
      }
      snap(label, note);
    }
    if (exec.length) throw new Error("unbalanced IF/ENDIF");
    const ok = st.length > 0 && truthy(st[st.length - 1]);
    return { ok, error: ok ? null : "script finished but the top of the stack is false/empty", steps, stack: st.map(hex) };
  } catch (e) {
    return { ok: false, error: e.message, steps, stack: st.map(hex) };
  }
}

/* ============================== blocks & mining ============================== */
export function serializeHeader(h) { // {version, prev, merkleRoot (display hex), time, bits, nonce}
  return concat(u32le(h.version), reverse(unhex(h.prev)), reverse(unhex(h.merkleRoot)), u32le(h.time), u32le(h.bits), u32le(h.nonce));
}
export const headerHash = (h) => hex(reverse(hash256(serializeHeader(h))));
export function bitsToTarget(bits) {
  const e = bits >>> 24, m = BigInt(bits & 0x007fffff);
  return e <= 3 ? m >> BigInt(8 * (3 - e)) : m << BigInt(8 * (e - 3));
}
export function targetToBits(target) {
  target = BigInt(target);
  let size = Math.ceil(target.toString(16).length / 2);
  let m = size <= 3 ? Number(target << BigInt(8 * (3 - size))) : Number(target >> BigInt(8 * (size - 3)));
  if (m & 0x00800000) { m >>= 8; size++; }
  return ((size << 24) | m) >>> 0;
}
export const MAX_TARGET = bitsToTarget(0x1d00ffff); // difficulty-1 target
export const difficultyFromTarget = (t) => Number(MAX_TARGET) / Number(BigInt(t));
export const difficultyFromBits = (bits) => difficultyFromTarget(bitsToTarget(bits));
export const expectedHashes = (difficulty) => difficulty * 2 ** 32; // E[hashes per block] ≈ D·2^32
// retarget: new target = old × actual / (2016·600), clamped to [¼, 4]×, capped at MAX_TARGET
export function retarget(oldTarget, actualSeconds) {
  const T = 2016 * 600;
  const a = Math.min(Math.max(actualSeconds, T / 4), T * 4);
  let t = (BigInt(oldTarget) * BigInt(Math.round(a))) / BigInt(T);
  if (t > MAX_TARGET) t = MAX_TARGET;
  return t;
}
export const HALVING_INTERVAL = 210000;
export function subsidy(height) { // sats; identical to Bitcoin Core's GetBlockSubsidy
  const halvings = Math.floor(height / HALVING_INTERVAL);
  if (halvings >= 64) return 0;
  return Number(5000000000n >> BigInt(halvings));
}
export function supplyAtHeight(height) { // total sats issued in blocks 0..height (inclusive, ignoring unspendable genesis/lost coins)
  let total = 0n, h = 0;
  while (h <= height) {
    const era = Math.floor(h / HALVING_INTERVAL), end = Math.min((era + 1) * HALVING_INTERVAL - 1, height);
    total += BigInt(subsidy(h)) * BigInt(end - h + 1);
    h = end + 1;
    if (era >= 64) break;
  }
  return total;
}
export const MAX_SUPPLY_SATS = 2099999997690000n; // Σ subsidies; slightly below 21M BTC because of integer rounding
// Merkle root over display-hex txids (Bitcoin's duplicate-last-if-odd rule)
export function merkleRoot(txids) {
  let level = txids.map((t) => reverse(unhex(t)));
  if (!level.length) throw new Error("no transactions");
  while (level.length > 1) {
    if (level.length % 2) level.push(level[level.length - 1]);
    const next = [];
    for (let i = 0; i < level.length; i += 2) next.push(hash256(concat(level[i], level[i + 1])));
    level = next;
  }
  return hex(reverse(level[0]));
}
export function merkleLevels(txids) { // all levels (display hex), bottom first
  let level = txids.map((t) => reverse(unhex(t))); const levels = [level.map((x) => hex(reverse(x)))];
  while (level.length > 1) {
    if (level.length % 2) level = [...level, level[level.length - 1]];
    const next = [];
    for (let i = 0; i < level.length; i += 2) next.push(hash256(concat(level[i], level[i + 1])));
    level = next; levels.push(level.map((x) => hex(reverse(x))));
  }
  return levels;
}
export function merkleProof(txids, index) { // → [{hash (display hex), side: "left"|"right"}]
  const levels = merkleLevels(txids), proof = [];
  let i = index;
  for (let l = 0; l < levels.length - 1; l++) {
    const lv = levels[l].length % 2 ? [...levels[l], levels[l][levels[l].length - 1]] : levels[l];
    const sib = i ^ 1;
    proof.push({ hash: lv[sib], side: sib < i ? "left" : "right" });
    i >>= 1;
  }
  return proof;
}
export function verifyMerkleProof(txidHex, proof, rootHex) {
  let h = reverse(unhex(txidHex));
  for (const { hash, side } of proof) { const s = reverse(unhex(hash)); h = side === "left" ? hash256(concat(s, h)) : hash256(concat(h, s)); }
  return hex(reverse(h)) === rootHex;
}

/* ============================== probability ============================== */
// Whitepaper §11: probability an attacker with share q ever catches up from z blocks behind.
export function attackerSuccess(q, z) {
  const p = 1 - q;
  if (q >= p) return 1;
  const lambda = z * (q / p);
  let sum = 1, pois = Math.exp(-lambda);
  for (let k = 0; k <= z; k++) {
    if (k > 0) pois *= lambda / k;
    sum -= pois * (1 - Math.pow(q / p, z - k));
  }
  return Math.max(0, sum);
}
export const catchUpProb = (q, z) => (q >= 0.5 ? 1 : Math.pow(q / (1 - q), z)); // gambler's-ruin part alone
export function poissonPmf(k, lambda) { let p = Math.exp(-lambda); for (let i = 1; i <= k; i++) p *= lambda / i; return p; }
export const probBlockWithin = (minutes, mean = 10) => 1 - Math.exp(-minutes / mean); // exponential inter-block times

/* ============================== formatting ============================== */
export const SATS_PER_BTC = 100000000;
export const fmtSats = (s) => Number(s).toLocaleString("en-US") + " sat";
export const fmtBTC = (s, dp = 8) => (Number(s) / SATS_PER_BTC).toFixed(dp) + " BTC";
export const short = (h, n = 8) => (h.length > 2 * n + 1 ? h.slice(0, n) + "…" + h.slice(-n) : h);
// deterministic PRNG for reproducible simulations (mulberry32)
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const expSample = (r, mean) => -Math.log(1 - r()) * mean;
