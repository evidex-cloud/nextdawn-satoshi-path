// Main demo · quantum — "Quantum reality check"
// (A) what a quantum computer does to each of Bitcoin's locks (classical vs quantum step counts, from _quantum.js);
// (B) the hardware gap: published 2026 estimates vs today's chips, as doublings (arithmetic, not a forecast);
// (C) two different threats: a quantum computer vs a classical math weakness in 256-bit curves (the Dec 2026 news).
import { seg, onSeg, slider, tex, typeset, texNum, esc } from "./_viz.js";
import { groverIterations, classicalEcdlp, shorScale, doublings, brokenParts } from "./_quantum.js";

const LOCKS = {
  sig: { bits: 256, kind: "ecdlp" },
  addr: { bits: 160, kind: "hash" },
  sha: { bits: 256, kind: "hash" },
  mine: { bits: 79, kind: "mine" },
};
// Estimates from _research/facts.md §G (dated). physical = physical qubits needed (null = not stated).
const ESTIMATES = [
  { id: "google", logical: "≈1,200–1,450", physical: 500000, zh: "Google Quantum AI 等，2026 年 3 月（超导，误差率 10⁻³，运行几分钟）", en: "Google Quantum AI et al., Mar 2026 (superconducting, error rate 10⁻³, minutes of runtime)", tag: "ok" },
  { id: "ionq", logical: "≈1,457", physical: 19397, zh: "IonQ，2026 年 9 月（离子阱，每把钥匙约 26 天；厂商自己的说法）", en: "IonQ, Sep 2026 (trapped ions, ~26 days per key; vendor claim)", tag: "hl" },
  { id: "cfs", logical: "≈1,193", physical: null, zh: "Chevignard、Fouque、Schrottenloher，EUROCRYPT 2026（只算逻辑比特）", en: "Chevignard, Fouque, Schrottenloher, EUROCRYPT 2026 (logical qubits only)", tag: "ok" },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚛️ ${T("量子现实检查", "Quantum reality check")} <small>${T("每个数字都由公式现算", "every number computed from the formulas")}</small></div>
    <div class="demo-block"><div class="demo-label">${T("A · 量子计算机对哪把锁有用？", "A · Which lock does a quantum computer actually open?")}</div>
      ${seg("qr-lock", [["sig", T("签名（公钥→私钥）", "Signature (pubkey → key)")], ["addr", T("地址哈希（HASH160）", "Address hash (HASH160)")], ["sha", T("SHA-256 原像", "SHA-256 preimage")], ["mine", T("挖一个区块", "Mining one block")]], "sig")}
      <div id="qr-a"></div></div>
    <div class="demo-block"><div class="demo-label">${T("B · 硬件差距：估计需要多少，今天有多少？", "B · The hardware gap: what estimates need vs what exists")}</div>
      ${seg("qr-est", ESTIMATES.filter((e) => e.physical).map((e) => [e.id, e.id === "google" ? "Google 2026" : "IonQ 2026"]), "google")}
      ${slider("qr-now", T("今天领先芯片上的物理量子比特（Google Willow = 105）", "Physical qubits on a leading chip today (Google Willow = 105)"), 50, 2000, 5, 105)}
      <div id="qr-b"></div></div>
    <div class="demo-block"><div class="demo-label">${T("C · 两种完全不同的威胁", "C · Two completely different threats")}</div>
      ${seg("qr-world", [["none", T("今天", "Today")], ["crqc", T("真正的量子计算机（CRQC）", "A real quantum computer (CRQC)")], ["weak256", T("假设：经典数学把 256 位曲线削弱了", "Hypothetical: classical math weakens 256-bit curves")]], "none")}
      <div id="qr-c"></div></div>
    <p class="demo-tip">${T("在 A 里依次点四把锁：只有“签名”一栏从天文数字掉到一亿量级，其余三栏量子加速后仍然遥不可及。在 C 里对比两种世界：量子计算机打穿所有椭圆曲线（包括 P-521），经典数学突破（如果真有）可能只打到 256 位曲线——这正是 2026 年 12 月新提案把 P-521 当“备胎”的原因。", "Click through the four locks in A: only “signature” falls from an astronomical number to about a hundred million; the other three stay out of reach even with a quantum speed-up. In C, compare the two worlds: a quantum computer breaks every elliptic curve, P-521 included, while a classical breakthrough (if there is one) may reach only 256-bit curves — which is why the December 2026 proposal keeps P-521 as a fallback.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let lock = "sig", est = "google", world = "none";

  function drawA() {
    const L = LOCKS[lock];
    let classical, quantum, qtex, verdict, note;
    if (L.kind === "ecdlp") {
      classical = classicalEcdlp(L.bits); quantum = shorScale(L.bits);
      qtex = `k^3 = ${L.bits}^3`;
      verdict = `<span class="tag bad">${T("被打穿", "broken")}</span>`;
      note = T("Shor 把指数级的难题变成多项式级。Google 2026 年的估计约 7,000 万到 9,000 万个 Toffoli 门，和 256³ 同一个数量级。", "Shor turns an exponential problem into a polynomial one. Google's 2026 estimate of about 70–90 million Toffoli gates is the same order of magnitude as 256³.");
    } else if (L.kind === "hash") {
      classical = 2 ** L.bits; quantum = groverIterations(L.bits);
      qtex = `\\dfrac{\\pi}{4}\\sqrt{2^{${L.bits}}}`;
      verdict = `<span class="tag ok">${T("仍然安全", "still safe")}</span>`;
      note = L.bits === 160
        ? T("HASH160 只有 160 位，Grover 后仍需约 2⁸⁰ 次串行迭代；而且你的公钥一旦出现，攻击者就直接走 Shor，不必碰哈希。", "HASH160 has only 160 bits, yet Grover still needs about 2⁸⁰ sequential iterations; and once your public key appears, an attacker uses Shor and ignores the hash.")
        : T("Grover 的迭代必须一步接一步地做，而且拆给 M 台机器只快 √M 倍。", "Grover's iterations must run one after another, and splitting them over M machines only helps by √M.");
    } else {
      classical = 5.7e23; quantum = (Math.PI / 4) * Math.sqrt(5.7e23);
      qtex = `\\dfrac{\\pi}{4}\\sqrt{5.7\\times 10^{23}}`;
      verdict = `<span class="tag ok">${T("不构成威胁", "no threat")}</span>`;
      note = T("要在 600 秒内做完约 5.9 × 10¹¹ 次串行迭代，相当于每纳秒一次完整的 SHA256d 量子电路。就算做到了，它也只是又一种矿机，难度调整会吸收它。", "All of those sequential iterations must finish within 600 seconds: about one full SHA256d quantum circuit per nanosecond. Even then it would be just another kind of miner, and the difficulty adjustment would absorb it.");
    }
    $("#qr-a").innerHTML = `<div class="stat-row">
        <div class="stat"><div class="k">${T("经典计算机", "Classical")}</div><div class="v">${tex(texNum(classical))}</div><div class="s">${L.kind === "ecdlp" ? "Pollard rho" : T("暴力尝试", "brute force")}</div></div>
        <div class="stat"><div class="k">${T("量子计算机", "Quantum")}</div><div class="v ${L.kind === "ecdlp" ? "neg" : "pos"}">${tex(texNum(quantum))}</div><div class="s">${L.kind === "ecdlp" ? "Shor" : "Grover"}</div></div>
        <div class="stat"><div class="k">${T("结论", "Verdict")}</div><div class="v">${verdict}</div><div class="s">${T("加速倍数", "speed-up")} ≈ ${tex(texNum(classical / quantum))}</div></div>
      </div>${tex(`T_{\\text{${en ? "quantum" : "量子"}}} \\approx ${qtex} \\approx ${texNum(quantum)}`, true)}<div class="demo-meta">${esc(note)}</div>`;
    typeset($("#qr-a"));
  }
  function drawB() {
    const now = +$("#qr-now").value, E = ESTIMATES.find((e) => e.id === est);
    $("#qr-now-v").textContent = now.toLocaleString("en-US");
    const dbl = doublings(E.physical, now);
    $("#qr-b").innerHTML = `${tex(`\\log_2 \\dfrac{${E.physical.toLocaleString("en-US").replace(/,/g, "{,}")}}{${now}} \\approx ${dbl.toFixed(1)}\\ \\text{${en ? "doublings" : "次翻倍"}}`, true)}
      <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px">
        <tr><th style="text-align:left">${T("估计", "Estimate")}</th><th style="text-align:left">${T("逻辑比特", "Logical")}</th><th style="text-align:left">${T("物理比特", "Physical")}</th></tr>
        ${ESTIMATES.map((e) => `<tr${e.id === est ? ' style="background:var(--orange-soft)"' : ""}><td><span class="tag ${e.tag}">${e.tag === "ok" ? T("论文", "paper") : T("厂商", "vendor")}</span> ${esc(en ? e.en : e.zh)}</td><td>${e.logical}</td><td>${e.physical ? "&lt; " + e.physical.toLocaleString("en-US") : "—"}</td></tr>`).join("")}
      </table></div>
      <div class="demo-meta">${T("这只是算术，不是预测。量子比特数只是一道坎：错误率、门速度、连接方式、连续跑上亿次纠错运算不出错，每一项都要过关。截至 2026 年 12 月 9 日，量子硬件上真正破解过的最大椭圆曲线密钥只有 15 位。", "This is arithmetic, not a forecast. Qubit count is only one hurdle: error rates, gate speed, connectivity and running hundreds of millions of error-corrected operations without a fault all have to be solved too. As of 9 Dec 2026, the largest elliptic-curve key broken on quantum hardware has 15 bits.")}</div>`;
    typeset($("#qr-b"));
  }
  function drawC() {
    const w = { crqc: world === "crqc", weak256: world === "weak256" };
    const br = brokenParts(w);
    const row = (name, broken, why) => `<tr><td>${name}</td><td>${broken ? `<span class="tag bad">${T("危险", "at risk")}</span>` : `<span class="tag ok">${T("安全", "safe")}</span>`}</td><td class="demo-meta" style="margin:0">${esc(why)}</td></tr>`;
    $("#qr-c").innerHTML = `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px">
      <tr><th style="text-align:left">${T("密码", "Cryptography")}</th><th style="text-align:left">${T("状态", "Status")}</th><th style="text-align:left">${T("为什么", "Why")}</th></tr>
      ${row("secp256k1 (Bitcoin)", br.secp, world === "crqc" ? T("Shor 适用于任何椭圆曲线", "Shor works on any elliptic curve") : world === "weak256" ? T("假设的经典攻击正好打 256 位曲线", "the hypothetical classical attack targets 256-bit curves") : T("最好的攻击约 2¹²⁸ 步", "best attack ≈ 2¹²⁸ steps"))}
      ${row("P-521", br.p521, world === "crqc" ? T("更大的曲线也挡不住 Shor，只是多用一些量子比特", "a bigger curve doesn't stop Shor; it only needs more qubits") : T("521 位，经典安全余量大得多", "521 bits: a far larger classical margin"))}
      ${row(T("SHRINCS / SHA-256 哈希签名", "SHRINCS / SHA-256 hash-based signatures"), false, T("只依赖 SHA-256；Grover 只能开平方", "rests only on SHA-256; Grover only takes a square root"))}
      ${row(T("挖矿与区块哈希", "Mining and block hashes"), false, T("哈希不受 Shor 影响", "hashes are untouched by Shor"))}
    </table></div>
    <div class="demo-meta">${world === "weak256" ? T("注意：截至 2026 年 12 月 9 日，没有任何公开来源说 secp256k1 被削弱。Anthropic 与 OpenAI 只说发现了“某些”密码的弱点，没有点名任何曲线。这里只是在演示：如果真是这样，哪些东西会受影响。", "Careful: as of 9 Dec 2026, no public source says secp256k1 is weakened. Anthropic and OpenAI said only that they found weaknesses in “some” cryptography, naming no curve. This view only shows what would be affected if it were so.") : world === "crqc" ? T("截至 2026 年 12 月 9 日，没有已知的 CRQC。", "As of 9 Dec 2026, no CRQC is known to exist.") : T("今天：没有公开的攻击能对 secp256k1 有效。", "Today: no public attack works against secp256k1.")}</div>`;
  }
  onSeg(root, "qr-lock", (v) => { lock = v; drawA(); });
  onSeg(root, "qr-est", (v) => { est = v; drawB(); });
  onSeg(root, "qr-world", (v) => { world = v; drawC(); });
  $("#qr-now").addEventListener("input", drawB);
  drawA(); drawB(); drawC();
}
