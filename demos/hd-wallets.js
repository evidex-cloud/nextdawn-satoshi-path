// Main demo · hd-wallets — Alice's real BIP32 key tree, derived from the public teaching mnemonic with _btc.js.
// Left: the private side (seed → master → m/84'/0'/0' → receive/change keys); click a node to inspect every field.
// Right: the watch-only side, starting from nothing but Alice's zpub; it derives the same addresses and cannot do hardened steps.
import * as B from "./_btc.js";
import { seg, onSeg, slider } from "./_viz.js";
import { ALICE, ALICE_UTXOS } from "./_cast.js";

let masterCache = null;
const master = () => (masterCache ||= B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic)));

const TREE = [
  { p: "m", d: 0, zh: "主密钥（根）", en: "master key (root)" },
  { p: "m/84'", d: 1, zh: "用途 84'：原生 SegWit", en: "purpose 84': native SegWit" },
  { p: "m/84'/0'", d: 2, zh: "币种 0'：比特币主网", en: "coin 0': bitcoin mainnet" },
  { p: "m/84'/0'/0'", d: 3, zh: "账户 0' ← zpub 在这里", en: "account 0' ← the zpub lives here" },
  { p: "m/84'/0'/0'/0", d: 4, zh: "收款链", en: "receive chain" },
  { p: "m/84'/0'/0'/0/0", d: 5, leaf: true },
  { p: "m/84'/0'/0'/0/1", d: 5, leaf: true },
  { p: "m/84'/0'/0'/0/2", d: 5, leaf: true },
  { p: "m/84'/0'/0'/1", d: 4, zh: "找零链", en: "change chain" },
  { p: "m/84'/0'/0'/1/0", d: 5, leaf: true },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const nodes = new Map();
  let sel = "m/84'/0'/0'", chain = 0;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🌳 ${T("Alice 的钥匙树（BIP32，真实派生）", "Alice's key tree (BIP32, derived for real)")} <small>${T("来自公开的教学助记词", "from the public teaching mnemonic")}</small></div>
    <div class="demo-grid">
      <div class="demo-block">
        <div class="demo-label">🔑 ${T("私钥一侧：从 12 个词长出来（点一个节点）", "Private side: grown from the 12 words (click a node)")}</div>
        <div class="dtree" id="hd-tree">${T("正在计算种子（PBKDF2 × 2048）…", "computing the seed (PBKDF2 × 2048)…")}</div>
      </div>
      <div class="demo-block">
        <div class="demo-label">👀 ${T("公钥一侧：只拿到 zpub 的观察钱包", "Public side: a watch-only wallet that has only the zpub")}</div>
        <div class="demo-meta" style="word-break:break-all"><code>${ALICE.zpub}</code></div>
        ${seg("hdchain", [["0", T("收款链 /0", "receive /0")], ["1", T("找零链 /1", "change /1")]], "0")}
        <div style="margin-top:8px">${slider("hd-idx", T("地址序号 i", "Address index i"), 0, 19, 1, 0)}</div>
        <div class="kv" id="hd-pub"></div>
        <div class="demo-btns"><button class="demo-btn" type="button" id="hd-hard">🧪 ${T("试试只用 zpub 派生硬化子钥 0'", "Try a hardened child 0' from the zpub alone")}</button></div>
        <div class="demo-meta" id="hd-hardout"></div>
      </div>
    </div>
    <div class="demo-block"><div class="demo-label" id="hd-dlabel"></div><div class="kv" id="hd-detail"></div></div>
    <p class="demo-tip">${T("在私钥一侧点一片叶子，再在公钥一侧把序号拖到同一个位置：两边算出同一个地址。可是公钥一侧永远算不出任何私钥，也算不出带 ' 的硬化子钥。", "Click a leaf on the private side, then set the same index on the public side: both compute the same address. Yet the public side never produces a private key, and it cannot take any hardened (') step.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function node(p) {
    if (nodes.has(p)) return nodes.get(p);
    const parts = p.split("/");
    const n = parts.length === 1 ? master() : B.ckd(node(parts.slice(0, -1).join("/")), B.parsePath("m/" + parts[parts.length - 1])[0]);
    nodes.set(p, n);
    return n;
  }
  const coinAt = (addr) => ALICE_UTXOS.find((u) => u.address === addr);
  const idxLabel = (i) => (i >= B.HARDENED ? `${i - B.HARDENED}' = ${i} = 0x${i.toString(16)}` : `${i} = 0x${i.toString(16).padStart(8, "0")}`);

  function drawTree() {
    $("#hd-tree").innerHTML = TREE.map((t) => {
      const n = node(t.p), last = t.p.split("/").pop();
      const addr = t.leaf ? B.p2wpkhAddress(n.pub) : "";
      const c = t.leaf && coinAt(addr);
      const label = t.leaf ? `<span class="lbl">${B.short(addr, 7)}</span>${c ? ` 💰 ${c.value.toLocaleString("en-US")}` : addr === ALICE.change[0] ? ` ↩︎ ${T("找零", "change")}` : ""}` : `<span class="lbl">${en ? t.en : t.zh}</span>`;
      const hard = last.endsWith("'");
      return `<div style="padding-left:${t.d * 14}px"><button type="button" data-p="${t.p}" style="font:inherit;color:inherit;background:${t.p === sel ? "var(--orange-soft)" : "none"};border:1px solid ${t.p === sel ? "var(--orange-line)" : "transparent"};border-radius:6px;padding:0 6px;cursor:pointer;text-align:left">${t.d ? "└ " : ""}<b style="color:${hard ? "var(--orange)" : "var(--blue)"}">${last}</b> ${label}</button></div>`;
    }).join("") + `<div class="demo-meta" style="margin-top:6px"><b style="color:var(--orange)">'</b> ${T("= 硬化（只有私钥能派生）", "= hardened (private key required)")} · <b style="color:var(--blue)">0, 1, 2</b> ${T("= 普通（公钥也能派生）", "= normal (a public key suffices)")}</div>`;
  }

  function detail() {
    const n = node(sel), t = TREE.find((x) => x.p === sel);
    const addr = t.leaf ? B.p2wpkhAddress(n.pub) : null;
    $("#hd-dlabel").textContent = T(`节点 ${sel} 的全部字段`, `Every field of node ${sel}`);
    const ext = n.depth === 3
      ? `<span class="k">zpub</span><span class="v hl">${B.serializeNode(B.neuter(n), "zpub")}</span><span class="k"></span><span class="v">${B.serializeNode(B.neuter(n), "zpub") === ALICE.zpub ? "✓ " + T("与 Alice 钱包导出的 zpub 完全一致", "identical to the zpub Alice's wallet exports") : ""}</span>`
      : `<span class="k">xpub</span><span class="v">${B.serializeNode(B.neuter(n), "xpub")}</span>`;
    $("#hd-detail").innerHTML = `
      <span class="k">${T("深度 depth", "Depth")}</span><span class="v">${n.depth}</span>
      <span class="k">${T("子序号 index", "Child index")}</span><span class="v">${n.depth ? idxLabel(n.index) : T("—（根）", "— (root)")}</span>
      <span class="k">${T("父指纹", "Parent fingerprint")}</span><span class="v">${B.hex(n.parentFingerprint)}</span>
      <span class="k">${T("本节点指纹 = HASH160(公钥) 前 4 字节", "Fingerprint = first 4 bytes of HASH160(pubkey)")}</span><span class="v hl">${B.hex(n.fingerprint)}</span>
      <span class="k">${T("链码 c", "Chain code c")}</span><span class="v">${B.hex(n.chainCode)}</span>
      <span class="k">${T("私钥 k", "Private key k")}</span><span class="v" style="color:var(--red)">${n.priv.toString(16).padStart(64, "0")}</span>
      <span class="k">${T("公钥 K = k·G（压缩）", "Public key K = k·G (compressed)")}</span><span class="v">${B.hex(n.pub)}</span>
      ${ext}
      ${addr ? `<span class="k">P2WPKH ${T("地址", "address")}</span><span class="v hl">${addr}${coinAt(addr) ? ` · 💰 ${coinAt(addr).value.toLocaleString("en-US")} sat` : ""}</span>` : ""}`;
  }

  // public side: only the zpub
  const X = B.parseExtendedKey(ALICE.zpub);
  const xChains = [B.ckd(X, 0), B.ckd(X, 1)];
  function pub() {
    const i = +$("#hd-idx").value;
    $("#hd-idx-v").textContent = i;
    const c = B.ckd(xChains[chain], i);
    const addr = B.p2wpkhAddress(c.pub);
    const priv = nodes.size ? B.p2wpkhAddress(B.ckd(node(`m/84'/0'/0'/${chain}`), i).pub) : null; // private-side CKD
    $("#hd-pub").innerHTML = `
      <span class="k">${T("路径（相对账户）", "Path (relative to the account)")}</span><span class="v">…/${chain}/${i}</span>
      <span class="k">${T("只用 zpub 算出的地址", "Address from the zpub alone")}</span><span class="v hl">${addr}</span>
      <span class="k">${T("私钥一侧算出的地址", "Address from the private side")}</span><span class="v">${priv ? priv + (priv === addr ? " ✓" : " ✗") : "…"}</span>
      <span class="k">${T("观察钱包手里的私钥", "Private key held by the watcher")}</span><span class="v">${T("无（priv = null）", "none (priv = null)")}</span>`;
  }

  $("#hd-tree").addEventListener("click", (e) => { const b = e.target.closest("button[data-p]"); if (!b) return; sel = b.dataset.p; drawTree(); detail(); });
  onSeg(root, "hdchain", (v) => { chain = +v; pub(); });
  $("#hd-idx").addEventListener("input", pub);
  $("#hd-hard").addEventListener("click", () => {
    try { B.ckd(X, B.HARDENED); $("#hd-hardout").textContent = "?"; }
    catch (err) { $("#hd-hardout").innerHTML = `<span class="tag bad">✗ ${T("失败", "fails")}</span> ${T("硬化派生要把父私钥 k 喂进 HMAC，而 zpub 里只有公钥 K 和链码 c。", "Hardened derivation feeds the parent private key k into HMAC, and a zpub holds only the public key K and the chain code c.")} <code>${err.message}</code>`; }
  });
  pub();
  setTimeout(() => {
    if (!root.isConnected) return;
    drawTree(); detail(); pub();
  }, 30);
}
