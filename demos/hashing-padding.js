// Inline demo · hashing-padding — SHA-256 opened up: padding, 512-bit blocks and the chain of states.
// The compression function is re-implemented here (constants derived from square/cube roots of primes)
// so every intermediate state H₀…H_m can be shown; the final state is checked against _btc.js sha256.
import { sha256, hex, utf8, serializeHeader, parseTx, serializeTx } from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";
import { ALICE_TX, GENESIS } from "./_cast.js";

const PRIMES = []; for (let n = 2; PRIMES.length < 64; n++) if (PRIMES.every((p) => n % p)) PRIMES.push(n);
const frac32 = (x) => Math.floor((x - Math.floor(x)) * 2 ** 32) >>> 0;
const IV = PRIMES.slice(0, 8).map((p) => frac32(Math.sqrt(p)));   // 6a09e667 bb67ae85 …
const K = PRIMES.map((p) => frac32(Math.cbrt(p)));                  // 428a2f98 71374491 …
const rotr = (x, n) => (x >>> n) | (x << (32 - n));

function compress(state, block) { // one SHA-256 compression: 64 rounds
  const w = new Uint32Array(64), dv = new DataView(block.buffer, block.byteOffset, 64);
  for (let i = 0; i < 16; i++) w[i] = dv.getUint32(i * 4);
  for (let i = 16; i < 64; i++) {
    const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
    w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
  }
  let [a, b, c, d, e, f, g, h] = state;
  for (let i = 0; i < 64; i++) {
    const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
    const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
    h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
  }
  return [a, b, c, d, e, f, g, h].map((x, i) => (x + state[i]) >>> 0);
}
const stateHex = (s) => s.map((x) => x.toString(16).padStart(8, "0")).join("");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const { tx } = parseTx(ALICE_TX.hex);
  const samples = {
    abc: { bytes: utf8("abc"), label: '"abc"' },
    tx: { bytes: serializeTx(tx, false), label: T("Alice 的交易（去掉见证，154 字节）", "Alice's transaction (no witness, 154 bytes)") },
    hdr: { bytes: serializeHeader(GENESIS.header), label: T("创世区块头（80 字节）", "Genesis block header (80 bytes)") },
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧩 ${T("拆开 SHA-256：填充、分块、链式压缩", "SHA-256 opened up: padding, blocks, chained compression")}</div>
    <div class="demo-block">${seg("hp", [["abc", '"abc"'], ["tx", T("Alice 的交易", "Alice's tx")], ["hdr", T("创世区块头", "Genesis header")], ["txt", T("自己输入", "Your own text")]], "hdr")}
      <textarea class="demo-ta mono" id="hp-in" rows="2" style="display:none;margin-top:8px" spellcheck="false">Alice pays Bob 100000 sat</textarea></div>
    <div class="demo-meta" id="hp-sum"></div>
    <div class="demo-meta">${T("颜色：", "Colors: ")}<span class="tag" style="color:var(--blue)">${T("消息字节", "message bytes")}</span> <span class="tag hl">0x80</span> <span class="tag">${T("补 0", "zero padding")}</span> <span class="tag ok">${T("64 比特长度", "64-bit length")}</span></div>
    <div id="hp-blocks"></div>
    <p class="demo-tip">${T("看什么：选“创世区块头”，80 字节正好分成两块。第一块只含版本号、前一个哈希和默克尔根的前 28 字节，挖矿时改 nonce 不会改变它，所以 H₁ 可以只算一次反复使用。最后一个状态和标准 SHA-256 的输出逐位相同。", "What to notice: pick “Genesis header” — its 80 bytes split into exactly two blocks. The first holds only the version, previous hash and 28 bytes of the Merkle root; changing the nonce never touches it, so miners compute H₁ once and reuse it. The final state matches the standard SHA-256 output bit for bit.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let which = "hdr";

  function run() {
    $("#hp-in").style.display = which === "txt" ? "" : "none";
    const msg = which === "txt" ? utf8($("#hp-in").value) : samples[which].bytes;
    const L = msg.length, nBlocks = Math.ceil((L * 8 + 65) / 512);
    const padded = new Uint8Array(nBlocks * 64);
    padded.set(msg); padded[L] = 0x80;
    const bitLen = L * 8;
    new DataView(padded.buffer).setUint32(padded.length - 4, bitLen >>> 0);
    new DataView(padded.buffer).setUint32(padded.length - 8, Math.floor(bitLen / 2 ** 32));
    $("#hp-sum").innerHTML = T(`消息 ${L} 字节 = ${bitLen} 比特 → 块数 ⌈(${bitLen} + 65) / 512⌉ = <b>${nBlocks}</b>，填充后共 ${nBlocks * 64} 字节。`, `Message: ${L} bytes = ${bitLen} bits → blocks = ⌈(${bitLen} + 65) / 512⌉ = <b>${nBlocks}</b>, ${nBlocks * 64} bytes after padding.`);
    let state = IV.slice();
    let html = `<div class="kv"><span class="k">H₀ (IV)</span><span class="v">${stateHex(state)}</span></div>`;
    for (let bi = 0; bi < nBlocks; bi++) {
      const blk = padded.slice(bi * 64, bi * 64 + 64);
      const cells = [];
      for (let j = 0; j < 64; j++) {
        const g = bi * 64 + j;
        const cls = g < L ? "c1" : g === L ? "c0" : g >= padded.length - 8 ? "c2" : "";
        cells.push(`<span class="hx ${cls}" ${cls ? "" : 'style="color:var(--muted)"'}>${blk[j].toString(16).padStart(2, "0")}</span>`);
      }
      state = compress(state, blk);
      html += `<div class="demo-label" style="margin-top:10px">${T(`块 M${bi + 1}（64 字节）`, `Block M${bi + 1} (64 bytes)`)}</div>
        <div class="hexview">${cells.join(" ")}</div>
        <div class="kv"><span class="k">H${bi + 1} = f(H${bi}, M${bi + 1})</span><span class="v ${bi === nBlocks - 1 ? "hl" : ""}">${stateHex(state)}</span></div>`;
    }
    const ref = hex(sha256(msg));
    html += `<div class="demo-meta">${T("标准 SHA-256：", "Standard SHA-256: ")}<code>${ref}</code> ${stateHex(state) === ref ? `<span class="tag ok">${T("一致", "match")}</span>` : `<span class="tag bad">≠</span>`}</div>`;
    if (which === "hdr") html += `<div class="demo-meta">${T("比特币会把这个结果再做一次 SHA-256（32 字节，只需 1 块），再按字节倒序显示，就得到创世区块哈希 ", "Bitcoin hashes this result once more (32 bytes, one block) and shows it byte-reversed, giving the genesis block hash ")}<code>${esc(GENESIS.hash.slice(0, 20))}…</code></div>`;
    $("#hp-blocks").innerHTML = html;
  }
  onSeg(root, "hp", (v) => { which = v; run(); });
  $("#hp-in").addEventListener("input", run);
  run();
}
