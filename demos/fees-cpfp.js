// Inline demo · fees-cpfp — Alice's payment is stuck at a low fee rate. Two ways out:
// RBF (Alice re-signs a replacement paying more) or CPFP (Bob spends the new coin with a child that pays for both).
// Package fee rate r_pkg = (f_p + f_c) / (v_p + v_c); replacement must pay ≥ old fee + incremental relay fee × its size.
import { tex, typeset, barChart } from "./_viz.js";
import { PAYMENT } from "./_cast.js";

const VP = PAYMENT.vsize;       // Alice's transaction: 209 vB
const VC = 110;                 // Bob's child: 1 P2WPKH input → 1 P2WPKH output = 10.5 + 68 + 31 = 109.5 → 110 vB
const INCR = 0.1;               // default -incrementalrelayfee since Core 29.1: 0.1 sat/vB

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🚑 ${T("卡住的交易：RBF 还是 CPFP？", "A stuck transaction: RBF or CPFP?")}</div>
    <div class="demo-grid">
      <div class="demo-block"><label class="demo-label" for="cp-fp">${T("Alice 当初付的费率", "Fee rate Alice originally paid")}: <b id="cp-fp-v"></b></label><input class="demo-slider" id="cp-fp" type="range" min="0.1" max="10" step="0.1" value="1"></div>
      <div class="demo-block"><label class="demo-label" for="cp-t">${T("现在进块需要的费率", "Fee rate needed to get in now")}: <b id="cp-t-v"></b></label><input class="demo-slider" id="cp-t" type="range" min="1" max="60" step="1" value="20"></div>
    </div>
    <div id="cp-chart"></div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">🧒 CPFP · ${T("Bob 用子交易带父交易", "Bob's child pulls the parent")}</div><div class="kv" id="cp-c"></div></div>
      <div class="demo-block"><div class="demo-label">🔁 RBF · ${T("Alice 重签一笔替换交易", "Alice re-signs a replacement")}</div><div class="kv" id="cp-r"></div></div>
    </div>
    <div id="cp-f"></div>
    <p class="demo-tip">${T("把目标费率拖到 40：CPFP 的子交易自己要付一百多 sat/vB，因为它得把父交易欠的也补上；RBF 更省，因为替换交易只需要为自己的 209 vB 付费——但只有 Alice 能签它。", "Drag the target to 40: the CPFP child must pay over a hundred sat/vB on its own, because it also covers what the parent owes; RBF is cheaper because the replacement pays only for its own 209 vB — but only Alice can sign it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const fmtN = (n) => Number(n).toLocaleString("en-US");
  function render() {
    const rp = +$("#cp-fp").value, rt = +$("#cp-t").value;
    $("#cp-fp-v").textContent = `${rp} sat/vB`;
    $("#cp-t-v").textContent = `${rt} sat/vB`;
    const fp = Math.ceil(rp * VP);
    // CPFP: child fee so that (fp + fc) / (VP + VC) ≥ rt
    const fc = Math.max(Math.ceil(rt * (VP + VC) - fp), Math.ceil(0.1 * VC));
    const rc = fc / VC, rpkg = (fp + fc) / (VP + VC);
    // RBF: new fee ≥ rt × VP and ≥ fp + INCR × VP
    const fr = Math.max(Math.ceil(rt * VP), Math.ceil(fp + INCR * VP));
    const done = rp >= rt;
    $("#cp-chart").innerHTML = barChart({
      bars: [
        { label: T("父（Alice）", "parent (Alice)"), value: rp, cls: 3 },
        { label: T("子（Bob）", "child (Bob)"), value: +rc.toFixed(1), cls: 1 },
        { label: T("打包后", "package"), value: +rpkg.toFixed(1), cls: 2 },
        { label: T("替换交易", "replacement"), value: +(fr / VP).toFixed(1), cls: 0 },
        { label: T("目标", "target"), value: rt, cls: 4 },
      ], H: 190, yfmt: (v) => fmtN(v) + " sat/vB",
    });
    $("#cp-c").innerHTML = done ? `<span class="k">—</span><span class="v">${T("不需要加速", "no bump needed")}</span>` : `
      <span class="k">${T("父交易", "Parent")}</span><span class="v">${fmtN(fp)} ${T("聪", "sat")} / ${VP} vB</span>
      <span class="k">${T("子交易要付", "Child must pay")}</span><span class="v hl">${fmtN(fc)} ${T("聪", "sat")} / ${VC} vB = ${rc.toFixed(1)} sat/vB</span>
      <span class="k">${T("打包费率", "Package rate")}</span><span class="v">${rpkg.toFixed(2)} sat/vB</span>
      <span class="k">${T("谁出钱", "Who pays")}</span><span class="v">${T("Bob（收款方），无需 Alice 配合", "Bob (the receiver), no help from Alice")}</span>`;
    $("#cp-r").innerHTML = done ? `<span class="k">—</span><span class="v">${T("不需要加速", "no bump needed")}</span>` : `
      <span class="k">${T("原手续费", "Old fee")}</span><span class="v">${fmtN(fp)} ${T("聪", "sat")}</span>
      <span class="k">${T("新手续费", "New fee")}</span><span class="v hl">${fmtN(fr)} ${T("聪", "sat")} = ${(fr / VP).toFixed(1)} sat/vB</span>
      <span class="k">${T("多付", "Extra")}</span><span class="v">${fmtN(fr - fp)} ${T("聪（找零相应减少）", "sat (taken from the change)")}</span>
      <span class="k">${T("谁出钱", "Who pays")}</span><span class="v">${T("Alice（付款方），必须重新签名", "Alice (the sender), who must re-sign")}</span>`;
    $("#cp-f").innerHTML = done ? "" : tex(`r_{\\text{pkg}} = \\frac{f_p + f_c}{v_p + v_c} = \\frac{${fp} + ${fc}}{${VP} + ${VC}} = ${rpkg.toFixed(2)}\\ \\text{sat/vB} \\ \\ge\\ ${rt}`, true);
    typeset($("#cp-f"));
  }
  $("#cp-fp").addEventListener("input", render);
  $("#cp-t").addEventListener("input", render);
  render();
}
