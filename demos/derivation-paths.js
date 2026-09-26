// Main demo · derivation-paths — build or type a BIP32 path, see what each segment means (and its raw 32-bit index),
// and get the REAL address it leads to in Alice's public teaching wallet: BIP44 → P2PKH, BIP49 → P2SH-P2WPKH,
// BIP84 → P2WPKH, BIP86 → P2TR (key-path only, BIP86 tweak), coin type 1' → testnet encodings, BIP48 → a multisig cosigner key.
import * as B from "./_btc.js";
import { seg, onSeg, slider, esc } from "./_viz.js";
import { ALICE, ALICE_UTXOS } from "./_cast.js";

let masterCache = null;
const master = () => (masterCache ||= B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic)));
const PURPOSE = {
  44: { bip: "BIP44", zh: "传统 P2PKH", en: "legacy P2PKH", pre: "1…", ext: "xpub" },
  49: { bip: "BIP49", zh: "嵌套 SegWit（P2SH-P2WPKH）", en: "nested SegWit (P2SH-P2WPKH)", pre: "3…", ext: "ypub" },
  84: { bip: "BIP84", zh: "原生 SegWit（P2WPKH）", en: "native SegWit (P2WPKH)", pre: "bc1q…", ext: "zpub" },
  86: { bip: "BIP86", zh: "Taproot（P2TR，仅密钥路径）", en: "Taproot (P2TR, key path only)", pre: "bc1p…", ext: "xpub" },
  48: { bip: "BIP48", zh: "多签钱包的一把联署公钥", en: "one cosigner key of a multisig wallet", pre: "—", ext: "xpub" },
};
function addressFor(purpose, node, test) {
  const hrp = test ? "tb" : "bc", net = test ? "test" : "main";
  if (purpose === 44) return B.p2pkhAddress(node.pub, net);
  if (purpose === 49) return B.p2shP2wpkhAddress(node.pub, net);
  if (purpose === 86) return B.p2trAddress(B.taprootTweak(B.xonly(node.pubPt)).output32, hrp);
  return B.p2wpkhAddress(node.pub, hrp);
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const cache = new Map();
  let st = { purpose: 84, coin: 0, account: 0, change: 0 };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧭 ${T("派生路径解码器 + 真实地址", "Derivation-path decoder + real addresses")} <small>${T("Alice 的公开教学钱包", "Alice's public teaching wallet")}</small></div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("用途 purpose'", "purpose'")}</div>${seg("dppur", [["44", "44'"], ["49", "49'"], ["84", "84'"], ["86", "86'"], ["48", "48'"]], "84")}</div>
      <div class="demo-block"><div class="demo-label">${T("币种 coin_type'", "coin_type'")}</div>${seg("dpcoin", [["0", T("0' 主网", "0' mainnet")], ["1", T("1' 测试网", "1' testnet")]], "0")}</div>
      <div class="demo-block"><div class="demo-label">${T("账户 account'", "account'")}</div>${seg("dpacct", [["0", "0'"], ["1", "1'"], ["2", "2'"]], "0")}</div>
      <div class="demo-block"><div class="demo-label">${T("链 change", "change")}</div>${seg("dpchg", [["0", T("0 收款", "0 receive")], ["1", T("1 找零", "1 change")]], "0")}</div>
    </div>
    <div class="demo-block">${slider("dp-idx", T("地址序号 index", "Address index"), 0, 19, 1, 0)}</div>
    <label class="demo-label" for="dp-path">${T("或者直接输入任意路径（' 和 h 都表示硬化）", "Or type any path (' and h both mean hardened)")}</label>
    <input class="demo-inp mono" id="dp-path" spellcheck="false" value="m/84'/0'/0'/0/0">
    <div id="dp-chips" style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0"></div>
    <div class="kv" id="dp-out"></div>
    <div class="demo-block"><div class="demo-label">${T("同一把钥匙，四种地址写法：恢复钱包时，软件必须知道找哪一种", "One key, four address encodings: a restoring wallet must know which one to look for")}</div><div class="kv" id="dp-four"></div></div>
    <p class="demo-tip">${T("只把 84' 换成 44'、49'、86'：钥匙树的另一根树枝，地址前缀跟着变成 1…、3…、bc1p…。再把 0' 换成 1'（测试网），前缀变成 m…/n…、2…、tb1…。最后看下面四行：同一个公钥也能写成四种地址，这正是“恢复后余额为 0”的根源之一。", "Swap only 84' for 44', 49' or 86': a different branch of the tree, and the prefix becomes 1…, 3… or bc1p…. Change 0' to 1' (testnet) and prefixes become m…/n…, 2… and tb1…. Finally, the bottom four rows: one public key can be written as four different addresses — one root cause of “my restored wallet shows zero”.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function node(path) {
    const idx = B.parsePath(path);
    let n = master(), p = "m";
    for (const i of idx) {
      p += "/" + i;
      if (!cache.has(p)) cache.set(p, B.ckd(n, i));
      n = cache.get(p);
    }
    return n;
  }
  function fromBuilder() {
    const i = +$("#dp-idx").value;
    $("#dp-idx-v").textContent = i;
    $("#dp-path").value = st.purpose === 48
      ? `m/48'/${st.coin}'/${st.account}'/2'`
      : `m/${st.purpose}'/${st.coin}'/${st.account}'/${st.change}/${i}`;
    decode();
  }
  const NAMES = [
    [T("用途", "purpose"), T("决定脚本/地址类型", "picks the script / address type")],
    [T("币种", "coin type"), T("0' = 比特币主网，1' = 所有测试网", "0' = bitcoin mainnet, 1' = every testnet")],
    [T("账户", "account"), T("互相独立的子钱包", "independent sub-wallets")],
    [T("链", "chain"), T("0 = 收款（对外），1 = 找零（对内）", "0 = receive (external), 1 = change (internal)")],
    [T("序号", "index"), T("第几个地址，从 0 开始", "which address, counting from 0")],
  ];
  function decode() {
    const path = $("#dp-path").value.trim();
    let idx;
    try { idx = B.parsePath(path); } catch (e) { $("#dp-chips").innerHTML = `<span class="tag bad">✗ ${esc(e.message)}</span>`; $("#dp-out").innerHTML = ""; $("#dp-four").innerHTML = ""; return; }
    const purpose = idx[0] >= B.HARDENED ? idx[0] - B.HARDENED : null;
    const known = PURPOSE[purpose];
    const std = known && ((purpose === 48 && idx.length === 4) || (purpose !== 48 && idx.length === 5 && idx[1] >= B.HARDENED && idx[2] >= B.HARDENED && idx[3] < 2 && idx[4] < B.HARDENED));
    $("#dp-chips").innerHTML = `<span class="tag hl">m · ${T("根", "root")}</span>` + idx.map((i, k) => {
      const hard = i >= B.HARDENED, v = hard ? i - B.HARDENED : i;
      const nm = std && purpose !== 48 ? NAMES[k] : purpose === 48 && std ? [[T("用途", "purpose")], [T("币种", "coin type")], [T("账户", "account")], [T("脚本类型", "script type"), T("2' = P2WSH，1' = P2SH-P2WSH", "2' = P2WSH, 1' = P2SH-P2WSH")]][k] : [T(`第 ${k + 1} 层`, `level ${k + 1}`)];
      return `<span style="border:1px solid ${hard ? "var(--orange-line)" : "var(--line)"};background:${hard ? "var(--orange-soft)" : "var(--surface-2)"};border-radius:8px;padding:4px 8px;font-size:12.5px">
        <b style="font-family:var(--mono)">${v}${hard ? "'" : ""}</b> · ${nm[0]}<br><small style="color:var(--muted)">${hard ? `${v} + 2³¹ = ${i}` : `${i}`} · 0x${i.toString(16).padStart(8, "0")}${nm[1] ? " · " + nm[1] : ""}</small></span>`;
    }).join("");
    let n;
    try { n = node(path); } catch (e) { $("#dp-out").innerHTML = `<span class="k"></span><span class="v">${esc(e.message)}</span>`; return; }
    const test = idx[1] === B.HARDENED + 1;
    const rows = [];
    if (std && purpose !== 48) {
      const acct = node(`m/${purpose}'/${idx[1] - B.HARDENED}'/${idx[2] - B.HARDENED}'`);
      const kind = test ? "tpub" : known.ext;
      const addr = addressFor(purpose, n, test);
      const coin = ALICE_UTXOS.find((u) => u.address === addr);
      rows.push(`<span class="k">${T("标准", "Standard")}</span><span class="v">${known.bip} · ${en ? known.en : known.zh} · ${T("主网前缀", "mainnet prefix")} ${known.pre}</span>`);
      rows.push(`<span class="k">${T("账户级扩展公钥", "Account extended public key")} (${kind})</span><span class="v">${B.serializeNode(B.neuter(acct), kind)}</span>`);
      rows.push(`<span class="k">${T("这个路径上的地址", "Address at this path")}</span><span class="v hl">${addr}</span>`);
      rows.push(`<span class="k"></span><span class="v">${coin ? `💰 ${T(`Alice 的一枚硬币就在这里：${coin.value.toLocaleString("en-US")} 聪`, `one of Alice's coins lives here: ${coin.value.toLocaleString("en-US")} sats`)}` : addr === ALICE.change[0] ? `↩︎ ${T("Alice 付款给 Bob 后，23,955 聪找零会回到这里", "after paying Bob, Alice's 23,955-sat change lands here")}` : T("（没有币）", "(no coins)")}</span>`);
    } else if (std && purpose === 48) {
      rows.push(`<span class="k">${T("标准", "Standard")}</span><span class="v">BIP48 · ${en ? known.en : known.zh}</span>`);
      rows.push(`<span class="k">${T("交给协调软件的联署公钥", "Cosigner key handed to the coordinator")}</span><span class="v hl">${B.serializeNode(B.neuter(n), test ? "tpub" : "xpub")}</span>`);
      rows.push(`<span class="k">${T("主指纹 / 来源", "Key origin")}</span><span class="v">[${ALICE.fingerprint}/${path.slice(2).replace(/'/g, "h")}]</span>`);
      rows.push(`<span class="k">${T("地址？", "Address?")}</span><span class="v">${T("要等所有联署人的公钥凑齐才能算（见“多签”一课）", "only once every cosigner's key is known (see the multisig lesson)")}</span>`);
    } else {
      rows.push(`<span class="k">${T("非标准路径", "Non-standard path")}</span><span class="v">${T("钱包必须被明确告知：用哪种脚本、扫描哪些序号。下面按 P2WPKH 显示。", "A wallet must be told explicitly which script to use and which indexes to scan. Shown here as P2WPKH.")}</span>`);
      rows.push(`<span class="k">P2WPKH</span><span class="v hl">${B.p2wpkhAddress(n.pub)}</span>`);
    }
    rows.push(`<span class="k">${T("深度 / 父指纹", "Depth / parent fingerprint")}</span><span class="v">${n.depth} / ${B.hex(n.parentFingerprint)}</span>`);
    $("#dp-out").innerHTML = rows.join("");
    const tw = B.p2trAddress(B.taprootTweak(B.xonly(n.pubPt)).output32);
    $("#dp-four").innerHTML = `
      <span class="k">P2PKH (44')</span><span class="v">${B.p2pkhAddress(n.pub)}</span>
      <span class="k">P2SH-P2WPKH (49')</span><span class="v">${B.p2shP2wpkhAddress(n.pub)}</span>
      <span class="k">P2WPKH (84')</span><span class="v">${B.p2wpkhAddress(n.pub)}</span>
      <span class="k">P2TR (86')</span><span class="v">${tw}</span>`;
  }

  onSeg(root, "dppur", (v) => { st.purpose = +v; fromBuilder(); });
  onSeg(root, "dpcoin", (v) => { st.coin = +v; fromBuilder(); });
  onSeg(root, "dpacct", (v) => { st.account = +v; fromBuilder(); });
  onSeg(root, "dpchg", (v) => { st.change = +v; fromBuilder(); });
  $("#dp-idx").addEventListener("input", fromBuilder);
  $("#dp-path").addEventListener("input", decode);
  $("#dp-idx-v").textContent = "0";
  $("#dp-out").innerHTML = `<span class="k"></span><span class="v">${T("正在计算种子（PBKDF2 × 2048）…", "computing the seed (PBKDF2 × 2048)…")}</span>`;
  setTimeout(() => { if (root.isConnected) decode(); }, 30);
}
