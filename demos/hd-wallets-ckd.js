// Inline demo · hd-wallets-ckd — one BIP32 child-key-derivation step, opened up byte by byte (real HMAC-SHA512, real secp256k1).
// Pick a parent node of Alice's wallet, an index and hardened/normal; see the HMAC key and data, I_L | I_R,
// k_i = (I_L + k_par) mod n, and — for normal children — the public-only route K_i = I_L·G + K_par.
import * as B from "./_btc.js";
import { seg, onSeg, slider, tex, typeset } from "./_viz.js";
import { ALICE } from "./_cast.js";

let masterCache = null;
const master = () => (masterCache ||= B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic)));
const h64 = (n) => n.toString(16).padStart(64, "0");
const sh = (s) => s.slice(0, 8) + "…" + s.slice(-4);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let par = "recv", hard = false, parents = null;
  const PAR = { m: "m", acct: "m/84'/0'/0'", recv: "m/84'/0'/0'/0" };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚙️ ${T("拆开一次子密钥派生（CKD）", "One child-key derivation (CKD), opened up")}</div>
    <div class="demo-label">${T("父节点", "Parent node")}</div>
    ${seg("ckdpar", [["m", T("主密钥 m", "master m")], ["acct", T("账户 m/84'/0'/0'", "account m/84'/0'/0'")], ["recv", T("收款链 …/0", "receive chain …/0")]], "recv")}
    <div class="demo-grid" style="margin-top:8px">
      <div>${slider("ckd-i", T("子序号 i", "Child index i"), 0, 20, 1, 0)}</div>
      <div>${seg("ckdhard", [["0", T("普通（i < 2³¹）", "normal (i < 2³¹)")], ["1", T("硬化（i + 2³¹）", "hardened (i + 2³¹)")]], "0")}</div>
    </div>
    <div id="ckd-out">${T("正在计算种子…", "computing the seed…")}</div>
    <p class="demo-tip">${T("选“收款链 …/0”、i = 0、普通：算出的就是 Alice 那枚 80,000 聪硬币的钥匙，而且注意 I_L 加上父私钥超过了 n，结果被“绕回”了一圈。再切到“硬化”：右下角那条“只用公钥”的路立刻走不通。", "Pick “receive chain …/0”, i = 0, normal: you get the key to Alice's 80,000-sat coin, and I_L plus the parent key overflows n, so the result wraps around. Switch to “hardened”: the public-only route at the bottom stops working at once.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function run() {
    const i0 = +$("#ckd-i").value;
    $("#ckd-i-v").textContent = i0 + (hard ? "'" : "");
    if (!parents) return;
    const P = parents[par], i = hard ? i0 + B.HARDENED : i0;
    const ser32 = B.u32be(i);
    const prefix = hard ? B.concat(Uint8Array.of(0), B.bigToBytes(P.priv)) : P.pub;
    const I = B.hmacSha512(P.chainCode, B.concat(prefix, ser32));
    const IL = B.bytesToBig(I.slice(0, 32)), IR = I.slice(32);
    const sum = IL + P.priv, wrapped = sum >= B.CURVE.n;
    const k = B.mod(sum, B.CURVE.n);
    const child = B.ckd(P, i);
    const path = `${PAR[par]}/${i0}${hard ? "'" : ""}`;
    const addr = B.p2wpkhAddress(child.pub);
    let pubRoute;
    if (hard) pubRoute = `<span class="tag bad">✗</span> ${T("硬化：HMAC 的输入里有父私钥 k，只拿着公钥 K 和链码 c 的人算不出 I，也就走不了这条路。", "Hardened: the HMAC input contains the parent private key k, so someone holding only K and c cannot compute I at all.")}`;
    else {
      const Kp = B.pointAddFast(B.pointMul(IL), P.pubPt);
      const ok = B.hex(B.pubkeyBytes(Kp)) === B.hex(child.pub);
      pubRoute = `${tex(`K_i = I_L \\cdot G + K_{\\text{par}}`)} = <code>${B.hex(B.pubkeyBytes(Kp))}</code> ${ok ? `<span class="tag ok">✓ ${T("与 k_i·G 相同", "equals k_i·G")}</span>` : "✗"}`;
    }
    $("#ckd-out").innerHTML = `<div class="kv">
      <span class="k">${T("HMAC 的钥匙 = 父链码 c_par", "HMAC key = parent chain code c_par")}</span><span class="v">${B.hex(P.chainCode)}</span>
      <span class="k">${T("HMAC 的数据", "HMAC data")}</span><span class="v"><span style="color:${hard ? "var(--red)" : "var(--blue)"}">${B.hex(prefix)}</span><span style="color:var(--orange)">${B.hex(ser32)}</span></span>
      <span class="k"></span><span class="v" style="font-family:var(--sans)">${hard ? T("= 0x00 ‖ 父私钥 k_par（32 字节）‖ ser32(i)", "= 0x00 ‖ parent private key k_par (32 bytes) ‖ ser32(i)") : T("= 父公钥 K_par（33 字节）‖ ser32(i)", "= parent public key K_par (33 bytes) ‖ ser32(i)")}</span>
      <span class="k">I = HMAC-SHA512</span><span class="v"><span style="color:var(--green)">${B.hex(I.slice(0, 32))}</span><br><span style="color:var(--purple)">${B.hex(IR)}</span></span>
      <span class="k">${T("I_L（前 32 字节）→ 当作数字", "I_L (first 32 bytes) → a number")}</span><span class="v">${sh(h64(IL))}</span>
      <span class="k">${T("子私钥", "Child private key")}</span><span class="v">${tex(`k_i = (I_L + k_{\\text{par}}) \\bmod n`)}<br>= (${sh(h64(IL))} + ${sh(h64(P.priv))}) mod n = <b>${sh(h64(k))}</b>${wrapped ? ` <span class="tag hl">${T("和超过了 n，绕回一圈", "the sum exceeded n and wrapped")}</span>` : ""}</span>
      <span class="k">${T("子链码 c_i = I_R", "Child chain code c_i = I_R")}</span><span class="v">${B.hex(IR)}</span>
      <span class="k">${T("结果", "Result")}</span><span class="v hl">${path} → ${k === child.priv ? "✓ " : "✗ "}${T("与 _btc.js 的 ckd() 一致", "matches _btc.js ckd()")}</span>
      ${path.split("/").length === 6 ? `<span class="k">P2WPKH</span><span class="v">${addr}${ALICE.receive.includes(addr) ? " · " + T("Alice 的真实收款地址", "Alice's real receive address") : addr === ALICE.change[0] ? " · " + T("Alice 的找零地址", "Alice's change address") : ""}</span>` : ""}
      <span class="k">${T("只用公钥能不能算？", "Public-only route?")}</span><span class="v" style="font-family:var(--sans)">${pubRoute}</span></div>`;
    typeset($("#ckd-out"));
  }

  onSeg(root, "ckdpar", (v) => { par = v; run(); });
  onSeg(root, "ckdhard", (v) => { hard = v === "1"; run(); });
  $("#ckd-i").addEventListener("input", run);
  run();
  setTimeout(() => {
    if (!root.isConnected) return;
    const M = master();
    parents = { m: M, acct: B.derivePath(M, PAR.acct), recv: B.derivePath(M, PAR.recv) };
    run();
  }, 30);
}
