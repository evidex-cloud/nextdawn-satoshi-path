// Inline demo · taproot-tweak — one key that secretly commits to a script, and still signs like a plain key.
// Internal key = the public BIP86 test key (its private key is in the BIP86 text, so we can sign with it here).
// Optionally commit one leaf ("Alice alone after N blocks"); Q = P + t·G changes completely with every byte of the
// leaf. The key-path signature must use the tweaked private key d + t; a signature by the plain d fails against Q.
import * as B from "./_btc.js";
import { slider, tex, typeset } from "./_viz.js";

const D86 = 0x41f41d69260df4cf277826a9b65a3717e4eeddbeedf637f212ca096576479361n; // BIP86 test vector private key (public!)
const ALICE_X = "7aced8a923f1da36294c30b817a797110cef68a320b6bc558c5f6d11fa81532c";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const P32 = B.xonly(B.pointMul(D86));
  const msg = B.sha256(B.utf8("stand-in for the BIP341 sighash of a spend"));
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🪄 ${T("把脚本“揉进”公钥", "Folding a script into a public key")} <small>${T("内部公钥 = BIP86 公开测试钥匙", "internal key = the public BIP86 test key")}</small></div>
    <label class="demo-check"><input type="checkbox" id="tt-on" checked> ${T("承诺一个隐藏脚本：“Alice 等满 N 个区块后可独自花费”", "Commit a hidden script: “Alice may spend alone after N blocks”")}</label>
    <div class="demo-block">${slider("tt-n", T("N（相对时间锁，区块数）", "N (relative timelock, in blocks)"), 1, 65535, 1, 52560)}</div>
    <div id="tt-out"></div>
    <div class="demo-btns">
      <button class="demo-btn" id="tt-sign">✍️ ${T("用调整后的私钥 d + t 签名", "Sign with the tweaked key d + t")}</button>
      <button class="demo-btn" id="tt-plain">✍️ ${T("用原来的私钥 d 签名", "Sign with the plain key d")}</button>
    </div>
    <div class="demo-log" id="tt-log"><span>${T("点一个签名按钮，看链上的验证者会不会接受。", "Press a signing button to see whether an on-chain verifier accepts it.")}</span></div>
    <p class="demo-tip">${T("把 N 从 52560 改成 52561：脚本只差 1 个比特，地址却面目全非——这就是承诺。取消勾选，地址回到 BIP86 官方向量。无论藏没藏脚本，密钥路径的签名都只是一个 64 字节签名。", "Change N from 52560 to 52561: the script differs by a single bit, yet the address is unrecognizable — that is a commitment. Untick the box and the address returns to the official BIP86 vector. Hidden script or not, the key-path signature is just one 64-byte signature.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let cur = null;
  ["#tt-on", "#tt-n"].forEach((s) => { $(s).addEventListener("input", run); $(s).addEventListener("change", run); });
  $("#tt-sign").addEventListener("click", () => sign(true));
  $("#tt-plain").addEventListener("click", () => sign(false));

  function run() {
    const on = $("#tt-on").checked, n = +$("#tt-n").value;
    $("#tt-n-v").textContent = `${n.toLocaleString("en-US")} ≈ ${(n / 144).toFixed(0)} ${T("天", "days")}`;
    const script = B.assemble(`${n} OP_CHECKSEQUENCEVERIFY OP_DROP ${ALICE_X} OP_CHECKSIG`);
    const leaf = on ? B.tapLeafHash(script) : null;
    const tw = B.taprootTweak(P32, leaf);
    cur = { leaf, tw };
    $("#tt-out").innerHTML = `<div class="kv">
      <span class="k">P</span><span class="v">${B.short(B.hex(P32), 12)}</span>
      <span class="k">${T("叶子脚本", "leaf script")}</span><span class="v">${on ? B.hex(script).slice(0, 10) + "… (" + script.length + " " + T("字节", "bytes") + ")" : "—"}</span>
      <span class="k">m = TapLeaf(${T("脚本", "script")})</span><span class="v">${on ? B.short(B.hex(leaf), 12) : "—"}</span>
      <span class="k">t</span><span class="v">${B.short(tw.t.toString(16).padStart(64, "0"), 12)}</span>
      <span class="k">Q = P + t·G</span><span class="v">${B.short(B.hex(tw.output32), 12)}</span>
      <span class="k">${T("地址", "address")}</span><span class="v hl">${B.p2trAddress(tw.output32)}</span></div>
      ${tex("d' = d + t \\;\\Rightarrow\\; d'\\cdot G = d\\cdot G + t\\cdot G = P + t\\cdot G = Q", true)}`;
    typeset($("#tt-out"));
    $("#tt-log").innerHTML = `<span>${T("点一个签名按钮，看链上的验证者会不会接受。", "Press a signing button to see whether an on-chain verifier accepts it.")}</span>`;
  }
  function sign(tweaked) {
    const d = tweaked ? B.taprootTweakPrivkey(D86, cur.leaf) : D86;
    const sig = B.schnorrSign(msg, d, B.randomBytes(32));
    const ok = B.schnorrVerify(msg, cur.tw.output32, sig);
    $("#tt-log").innerHTML = `<span>${T("签名", "signature")}: ${B.short(B.hex(sig), 14)} (64 ${T("字节", "bytes")})</span>
      <span class="${ok ? "ok" : "bad"}">${ok ? "✓ " + T("schnorrVerify(Q, …) = true：链上只看到“某把钥匙签了名”。", "schnorrVerify(Q, …) = true: on chain this is just “some key signed”.") : "✗ " + T("schnorrVerify(Q, …) = false：d 对应的是 P，而输出里写的是 Q。", "schnorrVerify(Q, …) = false: d belongs to P, but the output commits to Q.")}</span>`;
  }
  run();
}
