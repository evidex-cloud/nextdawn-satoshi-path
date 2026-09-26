// Main demo · descriptors — build real output descriptors from Alice's teaching keys.
// Implements the BIP380 descriptor checksum (verified: raw(deadbeef) → 89f8spxm, the BIP380 test vector),
// derives Alice's account xpubs for BIP44/49/84/86 plus a 2-of-3 BIP48 savings multisig, prints the descriptor with
// its checksum, and derives the first addresses — which match _cast.js for the wpkh() wallet.
// Also exports the checksum helpers and the savings key set so the psbt / multisig demos can reuse them.
import * as B from "./_btc.js";
import { seg, onSeg, esc } from "./_viz.js";
import { ALICE } from "./_cast.js";

/* ---------------- BIP380 checksum ---------------- */
export const INPUT_CHARSET = "0123456789()[],'/*abcdefgh@:$%{}IJKLMNOPQRSTUVWXYZ&+-.;<=>?!^_|~ijklmnopqrstuvwxyzABCDEFGH`#\"\\ ";
export const CHECKSUM_CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const GEN = [0xf5dee51989n, 0xa9fdca3312n, 0x1bab10e32dn, 0x3706b1677an, 0x644d626ffdn];
export function descPolymod(symbols) {
  let c = 1n;
  for (const v of symbols) {
    const top = c >> 35n;
    c = ((c & 0x7ffffffffn) << 5n) ^ BigInt(v);
    for (let i = 0; i < 5; i++) if ((top >> BigInt(i)) & 1n) c ^= GEN[i];
  }
  return c;
}
// → symbols array (5-bit values) or null if a character is not allowed
export function descExpand(s) {
  const sy = [], g = [];
  for (const ch of s) {
    const v = INPUT_CHARSET.indexOf(ch);
    if (v < 0) return null;
    sy.push(v & 31); g.push(v >> 5);
    if (g.length === 3) { sy.push(g[0] * 9 + g[1] * 3 + g[2]); g.length = 0; }
  }
  if (g.length === 1) sy.push(g[0]);
  else if (g.length === 2) sy.push(g[0] * 3 + g[1]);
  return sy;
}
export function descChecksum(s) {
  const sy = descExpand(s);
  if (!sy) return null;
  const c = descPolymod([...sy, 0, 0, 0, 0, 0, 0, 0, 0]) ^ 1n;
  let out = "";
  for (let i = 0; i < 8; i++) out += CHECKSUM_CHARSET[Number((c >> (5n * BigInt(7 - i))) & 31n)];
  return out;
}
export const addChecksum = (s) => s + "#" + descChecksum(s);
export function verifyDescriptor(full) {
  const s = full.trim(), i = s.lastIndexOf("#");
  const body = i < 0 ? s : s.slice(0, i), given = i < 0 ? "" : s.slice(i + 1);
  const expected = descChecksum(body);
  return { body, given, expected, ok: expected !== null && given === expected };
}

/* ---------------- teaching keys ---------------- */
let _alice = null;
export const aliceMaster = () => (_alice ||= B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic)));
// Two extra PUBLIC teaching seeds for Alice's 2-of-3 savings design (never send coins to them)
export const SAVINGS_LABELS = [
  { zh: "Alice 的硬件钱包（家中）", en: "Alice's hardware wallet (home)" },
  { zh: "备用硬件钱包（银行保险箱）", en: "Backup hardware wallet (bank box)" },
  { zh: "Alice 哥哥保管的钥匙", en: "Key held by Alice's brother" },
];
let _sav = null;
export function savingsMasters() {
  if (_sav) return _sav;
  const seed = (t) => B.sha256(B.utf8("Satoshi Path teaching seed · " + t + " · public, never use"));
  _sav = [aliceMaster(), B.masterFromSeed(seed("backup hardware wallet")), B.masterFromSeed(seed("brother's key"))];
  return _sav;
}
export const SAVINGS_PATH = "m/48'/0'/0'/2'"; // BIP48, script type 2' = native P2WSH
export function savingsAccounts() {
  return savingsMasters().map((m) => ({ master: m, fp: B.hex(m.fingerprint), acct: B.neuter(B.derivePath(m, SAVINGS_PATH)) }));
}
const cmpHex = (a, b) => (B.hex(a) < B.hex(b) ? -1 : B.hex(a) > B.hex(b) ? 1 : 0);
// 2-of-3 sortedmulti witness script at /branch/index
export function savingsScript(branch, index, accts = savingsAccounts()) {
  const pubs = accts.map((a) => B.derivePath(a.acct, `m/${branch}/${index}`).pub).sort(cmpHex);
  return B.multisigScript(2, pubs);
}
const originStr = (fp, path) => "[" + fp + path.slice(1).replace(/'/g, "h") + "]";

/* ---------------- templates ---------------- */
const TPL = {
  pkh: { purpose: 44, wrap: (k) => `pkh(${k})`, addr: (n) => B.p2pkhAddress(n.pub) },
  shwpkh: { purpose: 49, wrap: (k) => `sh(wpkh(${k}))`, addr: (n) => B.p2shP2wpkhAddress(n.pub) },
  wpkh: { purpose: 84, wrap: (k) => `wpkh(${k})`, addr: (n) => B.p2wpkhAddress(n.pub) },
  tr: { purpose: 86, wrap: (k) => `tr(${k})`, addr: (n) => B.p2trAddress(B.taprootTweak(B.xonly(n.pubPt)).output32) },
};
const STORY = {
  [ALICE.receive[0]]: { zh: "收到过 80,000 聪（交易所提币）", en: "received 80,000 sat (exchange withdrawal)" },
  [ALICE.receive[1]]: { zh: "收到过 45,000 聪（哥哥还钱）", en: "received 45,000 sat (repaid by Alice's brother)" },
  [ALICE.change[0]]: { zh: "付款给 Bob 后的找零 23,955 聪", en: "23,955 sat change after paying Bob" },
};

export default async function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧾 ${T("描述符工作台", "Descriptor workbench")} <small>${T("用 Alice 的真实教学密钥", "built from Alice's real teaching keys")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("脚本模板", "Script template")}</div>
      ${seg("tpl", [["pkh", "pkh · BIP44"], ["shwpkh", "sh(wpkh) · BIP49"], ["wpkh", T("wpkh · BIP84（Alice 的钱包）", "wpkh · BIP84 (Alice's wallet)")], ["tr", "tr · BIP86"], ["multi", T("wsh(sortedmulti) · 2-of-3 储蓄", "wsh(sortedmulti) · 2-of-3 savings")]], "wpkh")}
    </div>
    <div class="demo-grid">
      <div class="demo-block">
        <div class="demo-label">${T("分支", "Branch")}</div>
        ${seg("br", [["0", T("收款 /0/*", "receive /0/*")], ["1", T("找零 /1/*", "change /1/*")]], "0")}
      </div>
      <div class="demo-block">
        <label class="demo-check"><input type="checkbox" id="ds-wrong"> ${T("常见恢复错误：不管选哪个模板，都塞进 Alice 的 BIP84 xpub", "Common restore mistake: put Alice's BIP84 xpub into whichever template is chosen")}</label>
      </div>
    </div>
    <div id="ds-desc" class="demo-out">${T("正在从 Alice 的教学助记词派生密钥…", "Deriving keys from Alice's teaching mnemonic…")}</div>
    <div class="kv" id="ds-kv"></div>
    <div id="ds-addrs"></div>
    <div class="demo-block">
      <div class="demo-label">${T("校验和检查器：改一个字符，再点“检查”", "Checksum checker: change one character, then press Check")}</div>
      <textarea class="demo-ta mono" id="ds-ta" rows="4" spellcheck="false"></textarea>
      <div class="demo-btns"><button class="demo-btn" id="ds-check">✔️ ${T("检查", "Check")}</button><button class="demo-btn" id="ds-reset">↺ ${T("恢复", "Reset")}</button></div>
      <div class="demo-log" id="ds-log"></div>
    </div>
    <p class="demo-tip">${T("先看 wpkh 模板：派生出的前两个收款地址正是 Alice 收过钱的地址。再勾上“常见恢复错误”并切到 pkh 或 tr：同一把公钥换了模板，地址全变，钱包显示余额为 0。最后在检查器里改掉任何一个字符，校验和立刻报错。", "Start with wpkh: the first two receive addresses are exactly the ones where Alice received coins. Then tick the restore mistake and switch to pkh or tr: the same public keys in a different template give entirely different addresses, and the wallet shows a zero balance. Finally, change any single character in the checker and the checksum fails at once.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let tpl = "wpkh", br = "0", accts = null, current = "";
  await new Promise((r) => setTimeout(r));
  const m = aliceMaster();
  accts = {};
  for (const k of Object.keys(TPL)) accts[k] = B.neuter(B.derivePath(m, `m/${TPL[k].purpose}'/0'/0'`));
  const sav = savingsAccounts();

  function build() {
    const wrong = $("#ds-wrong").checked && tpl !== "multi";
    let desc, rows = [], kv;
    if (tpl === "multi") {
      const keys = sav.map((a) => originStr(a.fp, SAVINGS_PATH) + B.serializeNode(a.acct, "xpub") + `/${br}/*`);
      desc = `wsh(sortedmulti(2,${keys.join(",")}))`;
      for (let i = 0; i < 3; i++) { const ws = savingsScript(br, i, sav); rows.push({ path: `${br}/${i}`, addr: B.p2wshAddress(ws), note: T(`见证脚本 ${ws.length} 字节`, `witness script ${ws.length} bytes`) }); }
      kv = [[T("输出类型", "Output type"), "P2WSH · 2-of-3 (bc1q…, 62 " + T("字符", "chars") + ")"], [T("三把钥匙的指纹", "Key fingerprints"), sav.map((a) => a.fp).join(" · ")], [T("路径", "Path"), "m/48'/0'/0'/2' (BIP48)"]];
    } else {
      const src = wrong ? "wpkh" : tpl, node = accts[src], purpose = TPL[src].purpose;
      const key = originStr(ALICE.fingerprint, `m/${purpose}'/0'/0'`) + B.serializeNode(node, "xpub") + `/${br}/*`;
      desc = TPL[tpl].wrap(key);
      for (let i = 0; i < 3; i++) { const n = B.derivePath(node, `m/${br}/${i}`); const a = TPL[tpl].addr(n); rows.push({ path: `${br}/${i}`, addr: a, story: STORY[a] }); }
      kv = [[T("主指纹", "Master fingerprint"), ALICE.fingerprint + T("（= Alice 的钱包）", " (= Alice's wallet)")], [T("账户路径", "Account path"), `m/${purpose}'/0'/0'`], [T("地址格式", "Address format"), { pkh: "P2PKH · 1…", shwpkh: "P2SH-P2WPKH · 3…", wpkh: "P2WPKH · bc1q…", tr: "P2TR · bc1p…" }[tpl]]];
    }
    const cs = descChecksum(desc);
    current = desc + "#" + cs;
    const color = (s) => esc(s)
      .replace(/^(\w+\()(\w+\()?(\w+\()?/, (x) => `<span style="color:var(--orange)">${x}</span>`)
      .replace(/\[([0-9a-f]{8})([^\]]*)\]/g, `<span style="color:var(--blue)">[$1$2]</span>`)
      .replace(/(xpub\w{107})/g, (x) => `<span style="color:var(--muted)">${x}</span>`)
      .replace(/(\/[01]\/\*)/g, `<span style="color:var(--purple)">$1</span>`);
    $("#ds-desc").innerHTML = color(desc) + `<span style="color:var(--green);font-weight:700">#${cs}</span>`;
    $("#ds-kv").innerHTML = kv.map(([k, v]) => `<span class="k">${k}</span><span class="v">${esc(v)}</span>`).join("") +
      `<span class="k">${T("描述符长度", "Descriptor length")}</span><span class="v">${desc.length} ${T("字符 → 校验和 8 字符", "chars → 8-char checksum")}</span>`;
    const anyHit = rows.some((r) => r.story);
    $("#ds-addrs").innerHTML = `<div class="table-wrap"><table><tr><th>${T("路径", "Path")}</th><th>${T("地址", "Address")}</th><th>${T("链上历史（课程故事）", "On-chain history (course story)")}</th></tr>` +
      rows.map((r) => `<tr><td><code>…/${r.path}</code></td><td><code style="word-break:break-all">${r.addr}</code></td><td>${r.story ? `<span class="tag ok">✓ ${r.story[en ? "en" : "zh"]}</span>` : r.note ? `<span class="tag">${r.note}</span>` : `<span class="tag">${T("从未收到过币", "never received coins")}</span>`}</td></tr>`).join("") + `</table></div>` +
      (wrong && tpl !== "wpkh" ? `<div class="demo-warn">${T("同一把公钥、同一条路径，只是模板错了：地址完全不同，Alice 的钱包在这里“空空如也”。币并没有丢，换回 wpkh() 就回来了。", "Same public keys, same path, wrong template: the addresses are completely different and Alice's wallet looks empty here. The coins are not lost — switch back to wpkh() and they reappear.")}</div>` : "") +
      (!anyHit && tpl !== "multi" && !wrong ? `<div class="demo-meta">${T("这些地址在课程故事里没有收过币：Alice 实际用的是 BIP84（wpkh）账户。", "These addresses never received coins in the course story: Alice actually uses a BIP84 (wpkh) account.")}</div>` : "");
    $("#ds-ta").value = current;
    check();
  }
  function check() {
    const v = verifyDescriptor($("#ds-ta").value);
    const log = $("#ds-log");
    if (v.expected === null) { log.innerHTML = `<div class="bad">✗ ${T("含有描述符不允许的字符", "contains a character descriptors do not allow")}</div>`; return; }
    log.innerHTML = v.ok
      ? `<div class="ok">✓ ${T("校验和正确", "checksum valid")}: #${v.given}</div>`
      : `<div class="bad">✗ ${T("校验和不符", "checksum mismatch")}: ${T("写的是", "written")} #${esc(v.given || "—")} · ${T("按内容算出", "computed from the text")} #${v.expected}</div><div class="warn">${T("钱包会拒绝导入这一行：哪怕只抄错一个字符。", "A wallet refuses to import this line — even if only one character was mistyped.")}</div>`;
    log.innerHTML += `<div class="demo-meta">${T("算法自检：", "Self-test: ")}<code>raw(deadbeef)</code> → #${descChecksum("raw(deadbeef)")} ${descChecksum("raw(deadbeef)") === "89f8spxm" ? T("✓ 与 BIP380 测试向量一致", "✓ matches the BIP380 test vector") : "✗"}</div>`;
  }
  onSeg(root, "tpl", (v) => { tpl = v; build(); });
  onSeg(root, "br", (v) => { br = v; build(); });
  $("#ds-wrong").addEventListener("change", build);
  $("#ds-check").addEventListener("click", check);
  $("#ds-reset").addEventListener("click", () => { $("#ds-ta").value = current; check(); });
  build();
}
