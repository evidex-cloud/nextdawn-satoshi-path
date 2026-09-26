// Main demo · rpc — a simulated `bitcoind -regtest` you talk to with bitcoin-cli commands.
// Nothing is canned: blocks are really assembled (BIP34 height, witness commitment, Merkle root, header ground below the
// regtest target 0x207fffff), wallet keys are real BIP84 keys (Alice's public teaching mnemonic, regtest path m/84h/1h/0h),
// transactions are really signed (BIP143 + RFC 6979), and decoderawtransaction / getblock / testmempoolaccept decode and
// verify the actual bytes with _btc.js. Output formats follow Bitcoin Core's (some fields omitted).
// Regtest constants used: halving every 150 blocks, coinbase maturity 100 (wallet: ≥ 101 confirmations), fallbackfee 5 sat/vB.
import * as B from "./_btc.js";
import { ALICE, BOB, ALICE_TX, BLOCK170_TX, GENESIS } from "./_cast.js";
import { esc } from "./_viz.js";

const REG_BITS = 0x207fffff, REG_TARGET = B.bitsToTarget(REG_BITS);
const HALVING = 150, FEERATE = 5, DUST = 294;
const START = 1790424000; // 2026-09-26 12:00:00 UTC — the simulation's "now"
const DIFF = "4.656542373906925e-10"; // = T_max / T_regtest, printed the way bitcoin-cli prints it
const N_HALF = B.CURVE.n / 2n;
const HT = { 1: "ALL", 2: "NONE", 3: "SINGLE", 0x81: "ALL|ANYONECANPAY", 0x82: "NONE|ANYONECANPAY", 0x83: "SINGLE|ANYONECANPAY" };

/* ---------- JSON printing in bitcoin-cli style (amounts keep 8 decimals) ---------- */
class Raw { constructor(s) { this.s = s; } }
export const btcStr = (sats) => { const neg = sats < 0, a = Math.abs(Math.round(sats)); return (neg ? "-" : "") + Math.floor(a / 1e8) + "." + String(a % 1e8).padStart(8, "0"); };
const amt = (sats) => new Raw(btcStr(sats));
export function J(v, ind = "") {
  const n = ind + "  ";
  if (v instanceof Raw) return v.s;
  if (v === null || v === undefined) return "null";
  if (Array.isArray(v)) return v.length ? "[\n" + v.map((x) => n + J(x, n)).join(",\n") + "\n" + ind + "]" : "[\n" + ind + "]";
  if (typeof v === "object") { const ks = Object.keys(v).filter((k) => v[k] !== undefined); return ks.length ? "{\n" + ks.map((k) => n + JSON.stringify(k) + ": " + J(v[k], n)).join(",\n") + "\n" + ind + "}" : "{\n" + ind + "}"; }
  return JSON.stringify(v);
}

/* ---------- descriptor checksum (BIP380) ---------- */
const DI = "0123456789()[],'/*abcdefgh@:$%{}IJKLMNOPQRSTUVWXYZ&+-.;<=>?!^_|~ijklmnopqrstuvwxyzABCDEFGH`#\"\\ ";
const DC = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const DG = [0xf5dee51989n, 0xa9fdca3312n, 0x1bab10e32dn, 0x3706b1677an, 0x644d626ffdn];
export function descsum(s) {
  const poly = (syms) => { let c = 1n; for (const v of syms) { const top = c >> 35n; c = ((c & 0x7ffffffffn) << 5n) ^ BigInt(v); for (let i = 0; i < 5; i++) if ((top >> BigInt(i)) & 1n) c ^= DG[i]; } return c; };
  const syms = []; let groups = [];
  for (const ch of s) { const v = DI.indexOf(ch); if (v < 0) return s; syms.push(v & 31); groups.push(v >> 5); if (groups.length === 3) { syms.push(groups[0] * 9 + groups[1] * 3 + groups[2]); groups = []; } }
  if (groups.length === 1) syms.push(groups[0]); else if (groups.length === 2) syms.push(groups[0] * 3 + groups[1]);
  const c = poly([...syms, 0, 0, 0, 0, 0, 0, 0, 0]) ^ 1n;
  let out = ""; for (let i = 0; i < 8; i++) out += DC[Number((c >> BigInt(5 * (7 - i))) & 31n)];
  return s + "#" + out;
}

/* ---------- script helpers ---------- */
const isSig = (d) => d.length >= 9 && d[0] === 0x30 && d[1] === d.length - 3 && HT[d[d.length - 1]] !== undefined;
export function asm(script, decodeSig = false) {
  let toks; try { toks = B.parseScript(script); } catch { return "[error]"; }
  return toks.map((t) => {
    if (t.data !== undefined) {
      if (t.data.length <= 4) return String(B.decodeScriptNum(t.data));
      if (decodeSig && isSig(t.data)) return B.hex(t.data.slice(0, -1)) + "[" + HT[t.data[t.data.length - 1]] + "]";
      return B.hex(t.data);
    }
    if (t.op === 0) return "0";
    if (t.op === 0x4f) return "-1";
    if (t.op >= 0x51 && t.op <= 0x60) return String(t.op - 0x50);
    return t.name;
  }).join(" ");
}
export function spkInfo(s, hrp = "bcrt") {
  const h = B.hex(s), test = hrp !== "bc";
  let type = "nonstandard", address = null, desc;
  try {
    if (s.length === 22 && s[0] === 0 && s[1] === 20) { type = "witness_v0_keyhash"; address = B.segwitAddress(s.slice(2), 0, hrp); }
    else if (s.length === 34 && s[0] === 0 && s[1] === 32) { type = "witness_v0_scripthash"; address = B.segwitAddress(s.slice(2), 0, hrp); }
    else if (s.length === 34 && s[0] === 0x51 && s[1] === 32) { type = "witness_v1_taproot"; address = B.segwitAddress(s.slice(2), 1, hrp); }
    else if (h === "51024e73") { type = "anchor"; address = B.segwitAddress(s.slice(2), 1, hrp); }
    else if (s.length === 25 && h.startsWith("76a914") && h.endsWith("88ac")) { type = "pubkeyhash"; address = B.base58checkEncode(B.concat(Uint8Array.of(test ? 0x6f : 0x00), s.slice(3, 23))); }
    else if (s.length === 23 && h.startsWith("a914") && h.endsWith("87")) { type = "scripthash"; address = B.base58checkEncode(B.concat(Uint8Array.of(test ? 0xc4 : 0x05), s.slice(2, 22))); }
    else if ((s.length === 35 && s[0] === 33 && s[34] === 0xac) || (s.length === 67 && s[0] === 65 && s[66] === 0xac)) { type = "pubkey"; desc = descsum(`pk(${B.hex(s.slice(1, -1))})`); }
    else if (s[0] === 0x6a) type = "nulldata";
    else if (s.length >= 4 && s.length <= 42 && (s[0] === 0 || (s[0] >= 0x51 && s[0] <= 0x60)) && s[1] === s.length - 2) { type = "witness_unknown"; address = B.segwitAddress(s.slice(2), s[0] ? s[0] - 0x50 : 0, hrp); }
  } catch { type = "nonstandard"; address = null; }
  if (!desc) desc = descsum(address ? `addr(${address})` : `raw(${h})`);
  return { asm: asm(s), desc, hex: h, address: address || undefined, type };
}
const isCoinbaseTx = (tx) => tx.inputs.length === 1 && /^0{64}$/.test(tx.inputs[0].txid) && tx.inputs[0].vout === 0xffffffff;
export function decodeTx(tx, hrp = "bcrt") {
  const w = B.txWeight(tx);
  return {
    txid: B.txid(tx), hash: B.wtxid(tx), version: tx.version, size: w.total, vsize: w.vsize, weight: w.weight, locktime: tx.locktime,
    vin: tx.inputs.map((i) => {
      const wit = i.witness && i.witness.length ? i.witness.map(B.hex) : undefined;
      if (isCoinbaseTx(tx)) return { coinbase: B.hex(i.scriptSig), txinwitness: wit, sequence: i.sequence };
      return { txid: i.txid, vout: i.vout, scriptSig: { asm: asm(i.scriptSig, true), hex: B.hex(i.scriptSig) }, txinwitness: wit, sequence: i.sequence };
    }),
    vout: tx.outputs.map((o, n) => ({ value: amt(o.value), n, scriptPubKey: spkInfo(o.script, hrp) })),
  };
}

/* ---------- the simulated node ---------- */
function newNode() {
  const gtx = B.parseTx(GENESIS.coinbaseHex).tx;
  const header = { version: 1, prev: "00".repeat(32), merkleRoot: B.txid(gtx), time: 1296688602, bits: REG_BITS, nonce: 2 };
  const g = { height: 0, hash: B.headerHash(header), header, txs: [gtx] };
  measure(g);
  return { blocks: [g], byHash: new Map([[g.hash, g]]), utxo: new Map(), mempool: new Map(), spentInPool: new Set(), wallet: null, clock: START };
}
function measure(b) {
  b.size = 80 + B.varint(b.txs.length).length + b.txs.reduce((a, t) => a + B.serializeTx(t, true).length, 0);
  b.stripped = 80 + B.varint(b.txs.length).length + b.txs.reduce((a, t) => a + B.serializeTx(t, false).length, 0);
  b.weight = b.stripped * 3 + b.size;
}
const subsidy = (h) => Math.floor(5000000000 / 2 ** Math.floor(h / HALVING));
const mtpOf = (node, h) => { const ts = node.blocks.slice(Math.max(0, h - 10), h + 1).map((b) => b.header.time).sort((a, b) => a - b); return ts[Math.floor(ts.length / 2)]; };
const bip34 = (h) => (h >= 1 && h <= 16 ? Uint8Array.of(0x50 + h) : B.pushData(B.scriptNum(h)));
function mineBlock(node, spk) {
  const tip = node.blocks[node.blocks.length - 1], h = tip.height + 1;
  const txs = [...node.mempool.values()];
  const fees = txs.reduce((a, e) => a + e.fee, 0);
  const cb = { version: 2, locktime: 0, inputs: [{ txid: "00".repeat(32), vout: 0xffffffff, scriptSig: B.concat(bip34(h), Uint8Array.of(0)), sequence: 0xffffffff, witness: [new Uint8Array(32)] }], outputs: [{ value: subsidy(h) + fees, script: spk }] };
  const wroot = B.reverse(B.unhex(B.merkleRoot(["00".repeat(32), ...txs.map((e) => e.wtxid)])));
  const commit = B.hash256(B.concat(wroot, new Uint8Array(32)));
  cb.outputs.push({ value: 0, script: B.concat(Uint8Array.of(0x6a, 0x24, 0xaa, 0x21, 0xa9, 0xed), commit) });
  const all = [cb, ...txs.map((e) => e.tx)];
  const header = { version: 0x20000000, prev: tip.hash, merkleRoot: B.merkleRoot(all.map(B.txid)), time: Math.max(mtpOf(node, tip.height) + 1, node.clock), bits: REG_BITS, nonce: 0 };
  let hash;
  for (;;) { hash = B.headerHash(header); if (BigInt("0x" + hash) <= REG_TARGET) break; header.nonce++; }
  const blk = { height: h, hash, header, txs: all };
  measure(blk);
  node.blocks.push(blk); node.byHash.set(hash, blk);
  all.forEach((tx, k) => {
    const id = B.txid(tx);
    if (k > 0) tx.inputs.forEach((i) => node.utxo.delete(i.txid + ":" + i.vout));
    tx.outputs.forEach((o, n) => { if (o.script[0] !== 0x6a) node.utxo.set(id + ":" + n, { value: o.value, script: o.script, height: h, coinbase: k === 0 }); });
  });
  node.mempool.clear(); node.spentInPool.clear();
  return blk;
}
function findCoin(node, txid, vout) {
  const u = node.utxo.get(txid + ":" + vout);
  if (u) return { ...u, conf: node.blocks.length - u.height };
  const m = node.mempool.get(txid);
  if (m && m.tx.outputs[vout]) return { value: m.tx.outputs[vout].value, script: m.tx.outputs[vout].script, height: null, coinbase: false, conf: 0 };
  return null;
}
function verifyInput(tx, i, coin) {
  const s = coin.script, inp = tx.inputs[i];
  if (!(s.length === 22 && s[0] === 0 && s[1] === 20)) return "non-mandatory-script-verify-flag (this teaching console only verifies P2WPKH spends)";
  const w = inp.witness || [];
  if (!w.length) return "mandatory-script-verify-flag-failed (Witness program was passed an empty witness)";
  if (inp.scriptSig && inp.scriptSig.length) return "mandatory-script-verify-flag-failed (Witness requires empty scriptSig)";
  if (w.length !== 2 || !B.equalBytes(B.hash160(w[1]), s.slice(2))) return "mandatory-script-verify-flag-failed (Witness program hash mismatch)";
  const sig = w[0];
  if (!sig.length) return "mandatory-script-verify-flag-failed (Script evaluated without error but finished with a false/empty top stack element)";
  let d, pt;
  try { d = B.derDecode(sig.slice(0, -1)); pt = B.parsePubkey(w[1]); } catch { return "mandatory-script-verify-flag-failed (Non-canonical DER signature)"; }
  if (w[1].length !== 33) return "non-mandatory-script-verify-flag (Using non-compressed keys in segwit)";
  if (d.s > N_HALF) return "non-mandatory-script-verify-flag (Non-canonical signature: S value is unnecessarily high)";
  const { hash } = B.sighashSegwitV0(tx, i, B.p2wpkhScriptCode(s.slice(2)), coin.value, sig[sig.length - 1]);
  if (!B.ecdsaVerify(hash, d, pt)) return "mandatory-script-verify-flag-failed (Signature must be zero for failed CHECK(MULTI)SIG operation)";
  return null;
}
// acceptance test shared by testmempoolaccept / sendrawtransaction / the wallet
function checkTx(node, tx) {
  const id = B.txid(tx), wid = B.wtxid(tx), w = B.txWeight(tx);
  const res = { txid: id, wtxid: wid, vsize: w.vsize };
  if (isCoinbaseTx(tx)) return { ...res, reason: "coinbase" };
  if (node.mempool.has(id)) return { ...res, reason: "txn-already-in-mempool" };
  if (tx.outputs.some((o, n) => node.utxo.has(id + ":" + n))) return { ...res, reason: "txn-already-known" };
  let sumIn = 0;
  const coins = [];
  for (const inp of tx.inputs) {
    const c = findCoin(node, inp.txid, inp.vout);
    if (!c) return { ...res, reason: "missing-inputs", missing: true };
    if (node.spentInPool.has(inp.txid + ":" + inp.vout)) return { ...res, reason: "txn-mempool-conflict" };
    if (c.coinbase && node.blocks.length - c.height < 100) return { ...res, reason: "bad-txns-premature-spend-of-coinbase, tried to spend coinbase at depth " + (node.blocks.length - 1 - c.height + 1) };
    sumIn += c.value; coins.push(c);
  }
  const sumOut = tx.outputs.reduce((a, o) => a + o.value, 0);
  if (sumOut > sumIn) return { ...res, reason: "bad-txns-in-belowout, value in (" + btcStr(sumIn) + ") < value out (" + btcStr(sumOut) + ")" };
  for (let i = 0; i < tx.inputs.length; i++) { const e = verifyInput(tx, i, coins[i]); if (e) return { ...res, reason: e }; }
  const fee = sumIn - sumOut, need = Math.ceil(w.vsize * 0.1);
  if (fee < need) return { ...res, reason: `min relay fee not met, ${fee} < ${need}` };
  return { ...res, ok: true, fee };
}
function addToPool(node, tx, chk, fromWallet) {
  node.mempool.set(chk.txid, { tx, fee: chk.fee, vsize: chk.vsize, wtxid: chk.wtxid, time: node.clock, fromWallet });
  tx.inputs.forEach((i) => node.spentInPool.add(i.txid + ":" + i.vout));
}

/* ---------- wallet ---------- */
function newWallet(name) {
  const root = B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic));
  const acct = B.derivePath(root, "m/84'/1'/0'");
  return { name, fp: B.hex(root.fingerprint), acct, chains: [B.ckd(acct, 0), B.ckd(acct, 1)], idx: [0, 0], keys: new Map(), txids: new Set() };
}
function deriveKey(w, chain) {
  const i = w.idx[chain]++;
  const node = B.ckd(w.chains[chain], i);
  const spk = B.p2wpkhScript(B.hash160(node.pub));
  const info = { node, path: `84h/1h/0h/${chain}/${i}`, addr: B.p2wpkhAddress(node.pub, "bcrt"), spk: B.hex(spk) };
  w.keys.set(info.spk, info);
  return info;
}
const keyDesc = (w, k) => descsum(`wpkh([${w.fp}/${k.path}]${B.hex(k.node.pub)})`);
function walletCoins(node, w) {
  const out = [];
  for (const [op, u] of node.utxo) if (w.keys.has(B.hex(u.script)) && !node.spentInPool.has(op)) { const [txid, vout] = op.split(":"); out.push({ txid, vout: +vout, ...u, conf: node.blocks.length - u.height }); }
  for (const [txid, e] of node.mempool) e.tx.outputs.forEach((o, n) => { if (w.keys.has(B.hex(o.script)) && !node.spentInPool.has(txid + ":" + n)) out.push({ txid, vout: n, value: o.value, script: o.script, height: null, coinbase: false, conf: 0, trusted: e.fromWallet }); });
  return out;
}
function balances(node, w) {
  let trusted = 0, pending = 0, immature = 0;
  for (const c of walletCoins(node, w)) {
    if (c.coinbase && c.conf < 101) immature += c.value;
    else if (c.conf === 0 && !c.trusted) pending += c.value;
    else trusted += c.value;
  }
  return { trusted, pending, immature };
}
function signWith(w, tx, coins) {
  tx.inputs.forEach((inp, i) => {
    const k = w.keys.get(B.hex(coins[i].script));
    if (!k) return;
    const { hash } = B.sighashSegwitV0(tx, i, B.p2wpkhScriptCode(B.hash160(k.node.pub)), coins[i].value, 1);
    inp.witness = [B.concat(B.derEncode(B.ecdsaSign(hash, k.node.priv)), Uint8Array.of(1)), k.node.pub];
  });
}

/* ---------- argument helpers ---------- */
class RpcError { constructor(code, message) { this.code = code; this.message = message; } }
const fail = (code, message) => { throw new RpcError(code, message); };
function toSats(v) {
  const s = String(v).trim();
  if (!/^\d+(\.\d{1,8})?$/.test(s)) fail(-3, "Invalid amount");
  const [a, b = ""] = s.split(".");
  return Number(a) * 1e8 + Number((b + "00000000").slice(0, 8));
}
function jsonArg(s, what) { try { return JSON.parse(s); } catch { fail(-8, `Error parsing JSON: ${what}`); } }
function parseRawTx(hex) {
  try { const { tx } = B.parseTx(String(hex).trim()); if (!tx.inputs.length) throw 0; return tx; } catch { fail(-22, "TX decode failed. Make sure the tx has at least one input."); }
}
function addrScript(a) {
  let info; try { info = B.addressInfo(a); } catch { fail(-5, "Invalid address: " + a); }
  if (info.network !== "regtest") fail(-5, "Invalid address: " + a + " (this node runs regtest; addresses start with bcrt1)");
  return info.script;
}
export function tokenize(line) {
  const out = []; let cur = null, q = null;
  for (const ch of line) {
    if (q) { if (ch === q) q = null; else cur += ch; continue; }
    if (ch === "'" || ch === '"') { q = ch; cur = cur ?? ""; continue; }
    if (/\s/.test(ch)) { if (cur !== null) { out.push(cur); cur = null; } continue; }
    cur = (cur ?? "") + ch;
  }
  if (cur !== null) out.push(cur);
  return out;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let node = newNode();
  const bobAddr = B.segwitAddress(B.addressInfo(BOB.receive[0]).program, 0, "bcrt");
  let lastAddr = null, lastTx = null;

  const QUICK = [
    ["createwallet", () => `createwallet "alice"`, T("① 建钱包", "① create wallet")],
    ["getnewaddress", () => `getnewaddress`, T("② 新地址", "② new address")],
    ["gen101", () => `generatetoaddress 101 ${lastAddr || "bcrt1q…"}`, T("③ 挖 101 块", "③ mine 101 blocks")],
    ["getbalances", () => `getbalances`, T("④ 看余额", "④ balances")],
    ["send", () => `sendtoaddress ${bobAddr} 1.5`, T("⑤ 付给 Bob", "⑤ pay Bob")],
    ["getmempoolinfo", () => `getmempoolinfo`, T("⑥ 交易池", "⑥ mempool")],
    ["getrawtx", () => `getrawtransaction ${lastTx || "<txid>"} true`, T("⑦ 解码它", "⑦ decode it")],
    ["gen1", () => `generatetoaddress 1 ${lastAddr || "bcrt1q…"}`, T("⑧ 再挖 1 块", "⑧ mine 1 block")],
    ["getblock", () => `getblock ${node.blocks[node.blocks.length - 1].hash} 1`, T("⑨ 看新区块", "⑨ view block")],
    ["alice", () => `decoderawtransaction ${ALICE_TX.hex}`, T("解码 Alice 的交易", "decode Alice's tx")],
    ["aliceTest", () => `testmempoolaccept '["${ALICE_TX.hex}"]'`, T("测试 Alice 的交易", "test Alice's tx")],
    ["b170", () => `decoderawtransaction ${BLOCK170_TX.hex}`, T("解码 170 号块的交易", "decode the block-170 tx")],
    ["fee", () => `estimatesmartfee 6`, "estimatesmartfee"],
    ["info", () => `getblockchaininfo`, "getblockchaininfo"],
    ["help", () => `help`, "help"],
  ];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">⌨️ ${T("regtest 控制台", "regtest console")} <small>${T("一条私有链：每个区块、每笔交易、每个签名都由引擎真算", "a private chain: every block, transaction and signature is really computed")}</small></div>
    <div class="demo-meta">$ bitcoind -regtest -daemon -fallbackfee=0.00005 &nbsp;·&nbsp; ${T("钱包用 Alice 的公开教学助记词派生（regtest 路径 m/84h/1h/0h），切勿用于真钱", "the wallet derives from Alice's public teaching mnemonic (regtest path m/84h/1h/0h) — never use it for real money")}</div>
    <div class="demo-btns" id="rc-quick">${QUICK.map(([k, , label]) => `<button class="demo-btn" data-q="${k}">${label}</button>`).join("")}</div>
    <div class="term" id="rc-term"><span class="dim">${esc(T("# 按顺序点上面的按钮，或者自己输入命令（help 列出全部）。可以省略 “bitcoin-cli -regtest”。", "# Click the buttons in order, or type your own commands (help lists them). “bitcoin-cli -regtest” is optional."))}</span>\n</div>
    <div class="demo-row" style="margin-top:8px;display:flex;gap:8px">
      <input class="demo-inp mono" id="rc-in" style="flex:1;min-width:0" placeholder="getblockchaininfo" autocomplete="off" spellcheck="false" aria-label="bitcoin-cli">
      <button class="demo-btn" id="rc-run">${T("运行", "Run")}</button>
      <button class="demo-btn" id="rc-reset">${T("重置链", "Reset chain")}</button>
    </div>
    <p class="demo-tip">${T("注意第 ③ 步之后余额只有 50 BTC：100 个币基还没成熟。在 regtest 上解码 Alice 的主网交易，地址会显示成 bcrt1…：地址只是脚本在某个网络上的写法。再用 testmempoolaccept 测它：签名没问题，但它花的币在这条链上不存在。", "Notice that after step ③ the balance is only 50 BTC: 100 coinbases are still immature. Decoding Alice's mainnet transaction on regtest shows bcrt1… addresses — an address is just a network-specific spelling of a script. Then test it with testmempoolaccept: the signatures are fine, but the coins it spends don't exist on this chain.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  const term = $("#rc-term");
  const hist = []; let hpos = 0;

  function print(cmd, out, isErr) {
    const div = document.createElement("div");
    const shown = cmd.length > 150 ? cmd.slice(0, 140) + "…" + cmd.slice(-8) : cmd;
    div.innerHTML = `<span class="cmd">$ bitcoin-cli -regtest ${esc(shown)}</span>\n<span class="${isErr ? "dim" : "out"}">${esc(out)}</span>\n`;
    term.appendChild(div);
    term.scrollTop = term.scrollHeight;
  }
  function needWallet() {
    if (!node.wallet) fail(-18, "No wallet is loaded. Load a wallet using loadwallet or create a new one with createwallet. (Note: A default wallet is no longer automatically created)");
    return node.wallet;
  }
  const tipH = () => node.blocks.length - 1;
  const blockOf = (hash) => node.byHash.get(String(hash)) || fail(-5, "Block not found");
  const confs = (b) => tipH() - b.height + 1;
  function blockHeaderJSON(b) {
    return {
      hash: b.hash, confirmations: confs(b), height: b.height, version: b.header.version, versionHex: b.header.version.toString(16).padStart(8, "0"),
      merkleroot: b.header.merkleRoot, time: b.header.time, mediantime: mtpOf(node, b.height), nonce: b.header.nonce, bits: REG_BITS.toString(16),
      difficulty: new Raw(DIFF), chainwork: (2 * (b.height + 1)).toString(16).padStart(64, "0"), nTx: b.txs.length,
      previousblockhash: b.height ? b.header.prev : undefined, nextblockhash: node.blocks[b.height + 1] ? node.blocks[b.height + 1].hash : undefined,
    };
  }
  function feeOf(tx) { let s = 0; for (const i of tx.inputs) { const blkTx = findSpent(i); if (blkTx == null) return undefined; s += blkTx; } return s - tx.outputs.reduce((a, o) => a + o.value, 0); }
  function findSpent(inp) { // value of a coin that may already be spent: search blocks
    for (const b of node.blocks) for (const t of b.txs) if (B.txid(t) === inp.txid) return t.outputs[inp.vout] ? t.outputs[inp.vout].value : null;
    const m = node.mempool.get(inp.txid); return m ? m.tx.outputs[inp.vout].value : null;
  }
  function locate(txid) {
    const m = node.mempool.get(txid); if (m) return { tx: m.tx, block: null };
    for (const b of node.blocks) for (const t of b.txs) if (B.txid(t) === txid) return { tx: t, block: b };
    return null;
  }

  const CMDS = {
    help: () => [
      "== Blockchain ==", "getbestblockhash", "getblock \"blockhash\" ( verbosity )", "getblockchaininfo", "getblockcount", "getblockhash height", "getblockheader \"blockhash\" ( verbose )", "getdifficulty", "getmempoolinfo", "getrawmempool", "gettxout \"txid\" n",
      "", "== Mining / Generating ==", "generatetoaddress nblocks \"address\"",
      "", "== Rawtransactions ==", "createrawtransaction [{\"txid\":\"hex\",\"vout\":n},...] [{\"address\":amount},...] ( locktime )", "decoderawtransaction \"hexstring\"", "decodescript \"hexstring\"", "getrawtransaction \"txid\" ( verbose \"blockhash\" )", "sendrawtransaction \"hexstring\"", "testmempoolaccept [\"rawtx\",...]",
      "", "== Util ==", "estimatesmartfee conf_target", "getconnectioncount",
      "", "== Wallet ==", "createwallet \"wallet_name\"", "getaddressinfo \"address\"", "getbalance", "getbalances", "getnewaddress", "getrawchangeaddress", "gettransaction \"txid\"", "listunspent", "listwallets", "sendtoaddress \"address\" amount", "signrawtransactionwithwallet \"hexstring\"",
      "", en ? "(teaching console: a subset of Bitcoin Core's RPCs; 'clear' clears the screen)" : "（教学控制台：只实现了 Bitcoin Core RPC 的一部分；clear 清屏）",
    ].join("\n"),
    getblockcount: () => tipH(),
    getbestblockhash: () => node.blocks[tipH()].hash,
    getdifficulty: () => new Raw(DIFF),
    getconnectioncount: () => 0,
    getblockhash: (h) => { const n = Number(h); if (!Number.isInteger(n) || n < 0 || n > tipH()) fail(-8, "Block height out of range"); return node.blocks[n].hash; },
    getblockchaininfo: () => {
      const t = node.blocks[tipH()];
      return { chain: "regtest", blocks: tipH(), headers: tipH(), bestblockhash: t.hash, difficulty: new Raw(DIFF), time: t.header.time, mediantime: mtpOf(node, tipH()),
        verificationprogress: 1, initialblockdownload: t.header.time < node.clock - 86400, chainwork: (2 * (tipH() + 1)).toString(16).padStart(64, "0"),
        size_on_disk: node.blocks.reduce((a, b) => a + b.size, 0), pruned: false };
    },
    getblockheader: (hash, verbose = "true") => { const b = blockOf(hash); return verbose === "false" || verbose === "0" ? B.hex(B.serializeHeader(b.header)) : blockHeaderJSON(b); },
    getblock: (hash, verbosity = "1") => {
      const b = blockOf(hash), v = Number(verbosity === "true" ? 1 : verbosity === "false" ? 0 : verbosity);
      if (v === 0) return B.hex(B.concat(B.serializeHeader(b.header), B.varint(b.txs.length), ...b.txs.map((t) => B.serializeTx(t, true))));
      const hj = blockHeaderJSON(b); const { nTx, previousblockhash, nextblockhash, ...rest } = hj;
      return { ...rest, nTx, previousblockhash, nextblockhash, strippedsize: b.stripped, size: b.size, weight: b.weight,
        tx: v >= 2 ? b.txs.map((t, k) => { const d = decodeTx(t); if (k > 0) { const f = feeOf(t); if (f !== undefined) d.fee = amt(f); } return d; }) : b.txs.map(B.txid) };
    },
    gettxout: (txid, n) => { const u = node.utxo.get(txid + ":" + Number(n)); if (!u || node.spentInPool.has(txid + ":" + Number(n))) return null;
      return { bestblock: node.blocks[tipH()].hash, confirmations: tipH() - u.height + 1, value: amt(u.value), scriptPubKey: spkInfo(u.script), coinbase: u.coinbase }; },
    getmempoolinfo: () => {
      const es = [...node.mempool.values()];
      return { loaded: true, size: es.length, bytes: es.reduce((a, e) => a + e.vsize, 0), total_fee: amt(es.reduce((a, e) => a + e.fee, 0)), maxmempool: 300000000, mempoolminfee: amt(100), minrelaytxfee: amt(100) };
    },
    getrawmempool: () => [...node.mempool.keys()],
    estimatesmartfee: () => ({ errors: ["Insufficient data or no feerate found"], blocks: 0 }),
    decoderawtransaction: (hex) => { if (hex === undefined) fail(-1, "decoderawtransaction \"hexstring\""); return decodeTx(parseRawTx(hex)); },
    decodescript: (hex) => { let s; try { s = B.unhex(hex || ""); } catch { fail(-8, "argument must be hexadecimal string"); } const i = spkInfo(s); return { asm: i.asm, desc: i.desc, type: i.type, address: i.address }; },
    getrawtransaction: (txid, verbose = "false", blockhash) => {
      const v = !(verbose === "false" || verbose === "0");
      let found = null;
      if (blockhash !== undefined) { const b = blockOf(blockhash); const t = b.txs.find((x) => B.txid(x) === txid); if (!t) fail(-5, "No such transaction found in the provided block. Use gettransaction for wallet transactions."); found = { tx: t, block: b }; }
      else { const m = node.mempool.get(txid); if (m) found = { tx: m.tx, block: null }; }
      if (!found) fail(-5, "No such mempool transaction. Use -txindex or provide a block hash to enable blockchain transaction queries. Use gettransaction for wallet transactions.");
      if (!v) return B.hex(B.serializeTx(found.tx, true));
      const d = decodeTx(found.tx);
      return found.block ? { in_active_chain: true, ...d, hex: B.hex(B.serializeTx(found.tx, true)), blockhash: found.block.hash, confirmations: confs(found.block), time: found.block.header.time, blocktime: found.block.header.time } : { ...d, hex: B.hex(B.serializeTx(found.tx, true)) };
    },
    testmempoolaccept: (arr) => {
      const list = jsonArg(arr, "rawtxs must be a JSON array");
      if (!Array.isArray(list) || !list.length) fail(-8, "Array must contain at least one transaction.");
      return list.map((hex) => {
        const tx = parseRawTx(hex), r = checkTx(node, tx);
        return r.ok ? { txid: r.txid, wtxid: r.wtxid, allowed: true, vsize: r.vsize, fees: { base: amt(r.fee), "effective-feerate": amt(Math.round((r.fee * 1000) / r.vsize)), "effective-includes": [r.wtxid] } }
          : { txid: r.txid, wtxid: r.wtxid, allowed: false, "reject-reason": r.reason };
      });
    },
    sendrawtransaction: (hex) => {
      const tx = parseRawTx(hex), r = checkTx(node, tx);
      if (!r.ok) { if (r.missing) fail(-25, "bad-txns-inputs-missingorspent"); fail(-26, r.reason); }
      if ((r.fee * 1000) / r.vsize > 10000000) fail(-25, "Fee exceeds maximum configured by user (e.g. -maxtxfee, maxfeerate)");
      addToPool(node, tx, r, false); lastTx = r.txid; return r.txid;
    },
    createrawtransaction: (ins, outs, locktime = "0") => {
      const I = jsonArg(ins || "", "inputs"), O = jsonArg(outs || "", "outputs"), lt = Number(locktime) >>> 0;
      if (!Array.isArray(I)) fail(-1, "inputs must be a JSON array");
      const outsArr = Array.isArray(O) ? O : [O];
      const tx = { version: 2, locktime: lt, inputs: I.map((x) => { if (!/^[0-9a-f]{64}$/i.test(x.txid || "") || !(x.vout >= 0)) fail(-8, "Invalid parameter, missing vout key"); return { txid: x.txid.toLowerCase(), vout: x.vout, scriptSig: new Uint8Array(0), sequence: x.sequence ?? (lt ? 0xfffffffe : 0xffffffff), witness: [] }; }), outputs: [] };
      for (const o of outsArr) for (const [k, val] of Object.entries(o)) tx.outputs.push(k === "data" ? { value: 0, script: B.concat(Uint8Array.of(0x6a), B.pushData(B.unhex(val))) } : { value: toSats(typeof val === "number" ? val.toFixed(8) : val), script: addrScript(k) });
      return B.hex(B.serializeTx(tx, true));
    },
    signrawtransactionwithwallet: (hex) => {
      const w = needWallet(), tx = parseRawTx(hex), errors = [];
      const coins = tx.inputs.map((i) => findCoin(node, i.txid, i.vout));
      signWith(w, tx, coins.map((c) => c || { script: new Uint8Array(0), value: 0 }));
      tx.inputs.forEach((i, k) => { if (!coins[k]) errors.push({ txid: i.txid, vout: i.vout, witness: [], scriptSig: "", sequence: i.sequence, error: "Input not found or already spent" });
        else if (!w.keys.has(B.hex(coins[k].script))) errors.push({ txid: i.txid, vout: i.vout, witness: [], scriptSig: "", sequence: i.sequence, error: "Unable to sign input, invalid stack size (possibly missing key)" }); });
      return { hex: B.hex(B.serializeTx(tx, true)), complete: !errors.length, errors: errors.length ? errors : undefined };
    },
    createwallet: (name) => {
      if (!name) fail(-1, "createwallet \"wallet_name\"");
      if (node.wallet) fail(-4, `Wallet file verification failed. Failed to create database path. Database already exists. (this console holds one wallet: "${node.wallet.name}")`);
      node.wallet = newWallet(name); return { name };
    },
    listwallets: () => (node.wallet ? [node.wallet.name] : []),
    getnewaddress: (label, type) => { const w = needWallet(); if (type && type !== "bech32") fail(-5, `This teaching console only derives bech32 (P2WPKH) addresses, not "${type}"`); const k = deriveKey(w, 0); lastAddr = k.addr; return k.addr; },
    getrawchangeaddress: () => deriveKey(needWallet(), 1).addr,
    getaddressinfo: (a) => {
      const s = addrScript(a || ""), info = B.addressInfo(a), w = node.wallet, k = w && w.keys.get(B.hex(s));
      return { address: a, scriptPubKey: B.hex(s), ismine: !!k, solvable: !!k, desc: k ? keyDesc(w, k) : undefined, iswitness: info.version !== undefined, witness_version: info.version, witness_program: info.version !== undefined ? B.hex(info.program) : undefined, pubkey: k ? B.hex(k.node.pub) : undefined, ischange: k ? k.path.split("/")[3] === "1" : undefined, hdkeypath: k ? "m/" + k.path : undefined, hdmasterfingerprint: k ? w.fp : undefined };
    },
    getbalance: () => { const b = balances(node, needWallet()); return amt(b.trusted); },
    getbalances: () => { const b = balances(node, needWallet()); return { mine: { trusted: amt(b.trusted), untrusted_pending: amt(b.pending), immature: amt(b.immature) }, lastprocessedblock: { hash: node.blocks[tipH()].hash, height: tipH() } }; },
    listunspent: () => {
      const w = needWallet();
      const parent = (chain) => descsum(`wpkh([${w.fp}/84h/1h/0h]${B.serializeNode(B.neuter(w.acct), "tpub")}/${chain}/*)`);
      return walletCoins(node, w).filter((c) => c.conf >= 1 && !(c.coinbase && c.conf < 101)).map((c) => { const k = w.keys.get(B.hex(c.script));
        return { txid: c.txid, vout: c.vout, address: k.addr, label: "", scriptPubKey: B.hex(c.script), amount: amt(c.value), confirmations: c.conf, spendable: true, solvable: true, desc: keyDesc(w, k), parent_descs: [parent(k.path.split("/")[3])], safe: true }; });
    },
    gettransaction: (txid) => {
      const w = needWallet(), L = locate(txid || "");
      if (!L || !w.txids.has(txid)) fail(-5, "Invalid or non-wallet transaction id");
      const mineOut = L.tx.outputs.reduce((a, o) => a + (w.keys.has(B.hex(o.script)) ? o.value : 0), 0);
      let mineIn = 0; if (!isCoinbaseTx(L.tx)) for (const i of L.tx.inputs) { const L2 = locate(i.txid); const o = L2 && L2.tx.outputs[i.vout]; if (o && w.keys.has(B.hex(o.script))) mineIn += o.value; }
      const fee = mineIn ? mineIn - L.tx.outputs.reduce((a, o) => a + o.value, 0) : 0;
      return { amount: amt(mineIn ? -(mineIn - mineOut - fee) : mineOut), fee: mineIn ? amt(-fee) : undefined, confirmations: L.block ? confs(L.block) : 0, generated: isCoinbaseTx(L.tx) || undefined,
        blockhash: L.block ? L.block.hash : undefined, blockheight: L.block ? L.block.height : undefined, txid, wtxid: B.wtxid(L.tx), time: L.block ? L.block.header.time : node.clock, hex: B.hex(B.serializeTx(L.tx, true)) };
    },
    generatetoaddress: (n, addr) => {
      const k = Number(n);
      if (!Number.isInteger(k) || k < 0) fail(-1, "generatetoaddress nblocks \"address\"");
      if (k > 500) fail(-8, en ? "This teaching console mines at most 500 blocks per call" : "教学控制台每次最多挖 500 个块");
      const spk = addrScript(addr || "");
      const hashes = [];
      for (let i = 0; i < k; i++) { const b = mineBlock(node, spk); hashes.push(b.hash); if (node.wallet && node.wallet.keys.has(B.hex(spk))) node.wallet.txids.add(B.txid(b.txs[0])); }
      return hashes.length > 6 ? [...hashes.slice(0, 3), `… (${hashes.length - 6} more) …`, ...hashes.slice(-3)] : hashes;
    },
    sendtoaddress: (addr, amount) => {
      const w = needWallet(), spk = addrScript(addr || ""), value = toSats(amount ?? "x");
      if (value < DUST) fail(-6, "Transaction amount too small");
      const avail = walletCoins(node, w).filter((c) => !(c.coinbase && c.conf < 101) && (c.conf > 0 || c.trusted)).sort((a, b) => b.value - a.value);
      const pick = []; let sum = 0;
      const est = (nIn, nOut) => Math.ceil(10.5 + 68 * nIn + 31 * nOut); // vbytes with 72-byte (worst-case) signatures
      for (const c of avail) { pick.push(c); sum += c.value; if (sum >= value + FEERATE * est(pick.length, 2)) break; }
      if (sum < value + FEERATE * est(Math.max(1, pick.length), 1)) fail(-6, "Insufficient funds");
      const change = deriveKey(w, 1);
      let fee = FEERATE * est(pick.length, 2), rest = sum - value - fee;
      const tx = { version: 2, locktime: tipH(), inputs: pick.map((c) => ({ txid: c.txid, vout: c.vout, scriptSig: new Uint8Array(0), sequence: 0xfffffffd, witness: [] })), outputs: [{ value, script: spk }] };
      if (rest >= DUST) tx.outputs.splice(Math.random() < 0.5 ? 0 : 1, 0, { value: rest, script: B.unhex(change.spk) });
      signWith(w, tx, pick);
      const r = checkTx(node, tx);
      if (!r.ok) fail(-26, r.reason);
      addToPool(node, tx, r, true); w.txids.add(r.txid); lastTx = r.txid;
      return r.txid;
    },
  };

  function run(line) {
    line = line.trim();
    if (!line) return;
    hist.push(line); hpos = hist.length;
    let toks = tokenize(line);
    if (toks[0] === "bitcoin-cli") toks.shift();
    toks = toks.filter((t) => !/^-(regtest|named|rpcwallet=.*|datadir=.*)$/.test(t));
    const [method, ...args] = toks;
    const shown = line.replace(/^bitcoin-cli\s+/, "").replace(/^(-(regtest|named|rpcwallet=\S*|datadir=\S*)\s+)+/, "");
    if (method === "clear") { term.innerHTML = ""; return; }
    node.clock += 1;
    try {
      const f = CMDS[method];
      if (!f) fail(-32601, "Method not found");
      const out = f(...args);
      print(shown, typeof out === "string" ? out : typeof out === "number" ? String(out) : out instanceof Raw ? out.s : J(out), false);
    } catch (e) {
      if (e instanceof RpcError) print(shown, `error code: ${e.code}\nerror message:\n${e.message}`, true);
      else print(shown, "error: " + (e && e.message ? e.message : String(e)), true);
    }
  }

  $("#rc-quick").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-q]"); if (!b) return;
    const q = QUICK.find((x) => x[0] === b.dataset.q);
    const cmd = q[1]();
    $("#rc-in").value = "";
    run(cmd);
  });
  $("#rc-run").addEventListener("click", () => { const v = $("#rc-in").value; $("#rc-in").value = ""; run(v); });
  $("#rc-in").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const v = $("#rc-in").value; $("#rc-in").value = ""; run(v); }
    else if (e.key === "ArrowUp" && hist.length) { hpos = Math.max(0, hpos - 1); $("#rc-in").value = hist[hpos]; e.preventDefault(); }
    else if (e.key === "ArrowDown" && hist.length) { hpos = Math.min(hist.length, hpos + 1); $("#rc-in").value = hist[hpos] || ""; e.preventDefault(); }
  });
  $("#rc-reset").addEventListener("click", () => { node = newNode(); lastAddr = null; lastTx = null; term.innerHTML = `<span class="dim">${esc(T("# 链已重置：只剩 regtest 创世区块。", "# Chain reset: only the regtest genesis block remains."))}</span>\n`; });
}
