// Inline demo · privacy-change — Eve's change-detection heuristics applied to Alice's REAL transaction.
// Parses ALICE_TX.hex with parseTx, reads output addresses from the scripts, then combines the heuristics as
// Bayesian evidence: posterior odds = prior odds × Π likelihood ratios (the ratios are illustrative, not measured).
// "What if" switches show how small wallet choices move the evidence — sometimes in the wrong direction.
import { parseTx, segwitAddress, hex } from "./_btc.js";
import { ALICE_TX, ALICE_UTXOS } from "./_cast.js";
import { tex, typeset } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const { tx } = parseTx(ALICE_TX.hex);
  const addrOf = (script) => segwitAddress(script.slice(2), script[0] === 0 ? 0 : script[0] - 0x50);
  const realOuts = tx.outputs.map((o) => ({ value: o.value, addr: addrOf(o.script), type: o.script[0] === 0 ? "P2WPKH" : "P2TR" }));
  const ins = ALICE_UTXOS.map((u) => ({ value: u.value, type: "P2WPKH" }));

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔍 ${T("Eve 怎样猜出哪个是找零", "How Eve guesses which output is change")} <small>${T("解析的是 Alice 真实交易的字节", "parsed from the bytes of Alice's real transaction")}</small></div>
    <div class="kv" id="pc-tx"></div>
    <div class="demo-grid">
      <div class="demo-block">
        <div class="demo-label">${T("Eve 使用的线索（似然比为示意值）", "Clues Eve uses (likelihood ratios are illustrative)")}</div>
        <label class="demo-check"><input type="checkbox" id="pc-round" checked> ${T("整数金额（似然比 4）", "Round amount (ratio 4)")}</label>
        <label class="demo-check"><input type="checkbox" id="pc-unn" checked> ${T("多余输入（似然比 3）", "Unnecessary input (ratio 3)")}</label>
        <label class="demo-check"><input type="checkbox" id="pc-type" checked> ${T("脚本类型与输入一致（似然比 2）", "Script type matches inputs (ratio 2)")}</label>
      </div>
      <div class="demo-block">
        <div class="demo-label">${T("如果 Alice 的钱包当初……", "What if Alice's wallet had…")}</div>
        <label class="demo-check"><input type="checkbox" id="pc-w1"> ${T("付了 100,123 聪（不是整数）", "paid 100,123 sats (not round)")}</label>
        <label class="demo-check"><input type="checkbox" id="pc-w2"> ${T("把找零发到 Taproot 地址（bc1p…）", "sent the change to a Taproot address (bc1p…)")}</label>
        <label class="demo-check"><input type="checkbox" id="pc-w3"> ${T("只用一枚 130,000 聪的币付款", "paid from a single 130,000-sat coin")}</label>
      </div>
    </div>
    <div class="demo-log" id="pc-log"></div>
    <div id="pc-math"></div>
    <div class="stat-row" id="pc-stats"></div>
    <p class="demo-tip">${T("三条线索全开时，Eve 有九成以上把握认定 23,955 聪是找零。勾选“找零发到 Taproot 地址”：脚本类型线索会反过来指向 Bob 的输出，三条线索互相打架，Eve 的把握明显下降——启发式只是概率，不是证据。", "With all three clues on, Eve is over 90% sure the 23,955-sat output is change. Tick “change to a Taproot address”: the script-type clue now points at Bob's output, the clues fight each other and Eve's confidence drops — heuristics are probabilities, not proof.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const fmtS = (n) => n.toLocaleString("en-US");

  $("#pc-tx").innerHTML = `
    <span class="k">txid</span><span class="v">${ALICE_TX.txid.slice(0, 16)}…</span>
    <span class="k">${T("版本 / 锁定时间", "version / locktime")}</span><span class="v">${tx.version} / ${tx.locktime}</span>
    <span class="k">nSequence</span><span class="v">${tx.inputs.map((i) => "0x" + i.sequence.toString(16)).join(", ")}</span>
    <span class="k">${T("输入", "inputs")}</span><span class="v">${ins.map((i) => fmtS(i.value)).join(" + ")} ${T("聪", "sats")} (P2WPKH)</span>
    <span class="k">${T("输出 0", "output 0")}</span><span class="v">${fmtS(realOuts[0].value)} → ${realOuts[0].addr}</span>
    <span class="k">${T("输出 1", "output 1")}</span><span class="v">${fmtS(realOuts[1].value)} → ${realOuts[1].addr}</span>`;

  function run() {
    const w1 = $("#pc-w1").checked, w2 = $("#pc-w2").checked, w3 = $("#pc-w3").checked;
    const pay = w1 ? 100123 : 100000;
    const inputs = w3 ? [{ value: 130000, type: "P2WPKH" }] : ins;
    const total = inputs.reduce((a, b) => a + b.value, 0);
    const outs = [{ value: pay, type: "P2WPKH" }, { value: total - pay - 1045, type: w2 ? "P2TR" : "P2WPKH" }];
    const log = [];
    let lr = 1; // odds that output 1 is the change
    const note = (on, cls, s, factor) => { log.push(`<div class="${on ? cls : ""}" style="${on ? "" : "opacity:.55"}">${s}${on && factor !== 1 ? ` <b>× ${factor >= 1 ? factor : "1/" + Math.round(1 / factor)}</b>` : ""}</div>`); if (on) lr *= factor; };
    // round amount
    const r = outs.map((o) => o.value % 1000 === 0);
    const fRound = r[0] && !r[1] ? 4 : r[1] && !r[0] ? 1 / 4 : 1;
    note($("#pc-round").checked, fRound === 1 ? "" : "warn", fRound === 1 ? T("整数金额：两个输出都不是整数，没有信息。", "Round amount: neither output is round — no information.") : T(`整数金额：${fmtS(outs[0].value)} 很“整”，更像付款；另一个更像找零。`, `Round amount: ${fmtS(outs[0].value)} is round, so it looks like the payment; the other looks like change.`), fRound);
    // unnecessary input
    let fUnn = 1, sUnn;
    if (inputs.length < 2) sUnn = T("多余输入：只有一个输入，这条线索不适用。", "Unnecessary input: only one input, so this clue doesn't apply.");
    else {
      const minIn = Math.min(...inputs.map((i) => i.value));
      if (outs[1].value < minIn && outs[0].value >= minIn) { fUnn = 3; sUnn = T(`多余输入：如果付款只是 ${fmtS(outs[1].value)} 聪，${fmtS(minIn)} 聪那一枚币就够了，另一枚是多余的。所以 ${fmtS(outs[1].value)} 更像找零。`, `Unnecessary input: had the payment been only ${fmtS(outs[1].value)} sats, the ${fmtS(minIn)}-sat coin alone would have covered it and the other coin was unnecessary. So ${fmtS(outs[1].value)} looks like change.`); }
      else sUnn = T("多余输入：没有哪个输出小于最小输入，没有信息。", "Unnecessary input: no output is smaller than the smallest input — no information.");
    }
    note($("#pc-unn").checked, fUnn === 1 ? "" : "warn", sUnn, fUnn);
    // script type
    const m = outs.map((o) => o.type === inputs[0].type);
    const fType = m[1] && !m[0] ? 2 : m[0] && !m[1] ? 1 / 2 : 1;
    note($("#pc-type").checked, fType > 1 ? "warn" : fType < 1 ? "bad" : "", fType === 1 ? T("脚本类型：输入和两个输出都是 P2WPKH，看不出区别。", "Script type: the inputs and both outputs are P2WPKH — no difference to exploit.") : T(`脚本类型：输入是 P2WPKH，而找零是 ${outs[1].type}。和输入同类型的是 Bob 的输出，这条线索把 Eve 引向错误答案。`, `Script type: the inputs are P2WPKH but the change is ${outs[1].type}. Bob's output is the one that matches the inputs, so this clue points Eve the wrong way.`), fType);
    log.push(`<div class="bad">${T(`钱包指纹：version ${tx.version}、nSequence 0xfffffffd（可替换）、locktime ${tx.locktime}（没用防费用狙击的锁定时间），输出也没按 BIP69 排序。这些组合能缩小“是哪款钱包”的范围。`, `Wallet fingerprint: version ${tx.version}, nSequence 0xfffffffd (replaceable), locktime ${tx.locktime} (no anti-fee-sniping locktime), outputs not in BIP69 order. Together these narrow down which wallet software built it.`)}</div>`);
    $("#pc-log").innerHTML = log.join("");
    const p = lr / (1 + lr);
    const H = p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
    const lrTex = lr >= 1 ? (+lr.toFixed(2)).toString() : `\\tfrac{1}{${+(1 / lr).toFixed(2)}}`;
    $("#pc-math").innerHTML = tex(`\\underbrace{\\frac{P(\\text{${T("输出 1 是找零", "out 1 is change")}})}{P(\\text{${T("输出 0 是找零", "out 0 is change")}})}}_{\\text{${T("后验赔率", "posterior odds")}}} = 1 \\times ${lrTex} \\;\\Rightarrow\\; P = ${(p * 100).toFixed(1)}\\%,\\quad H = ${H.toFixed(2)}\\ \\text{bit}`, true);
    typeset($("#pc-math"));
    $("#pc-stats").innerHTML = `
      <div class="stat"><div class="k">${T(`Eve 认为 ${fmtS(outs[1].value)} 是找零的把握`, `Eve's confidence that ${fmtS(outs[1].value)} is change`)}</div><div class="v ${p > 0.8 ? "neg" : p < 0.6 ? "pos" : "acc"}">${(p * 100).toFixed(1)}%</div></div>
      <div class="stat"><div class="k">${T("Eve 剩下的不确定性", "Eve's remaining uncertainty")}</div><div class="v">${H.toFixed(2)} bit</div><div class="s">${T("1 bit = 完全猜不出（五五开）", "1 bit = a pure coin flip")}</div></div>`;
  }
  root.querySelectorAll("input[type=checkbox]").forEach((el) => el.addEventListener("change", run));
  run();
}
