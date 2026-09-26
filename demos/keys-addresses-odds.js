// Inline demo · keys-addresses-odds — how likely is a brute-force guesser to hit ANY funded private key?
// P(hit) ≤ g·m/n with g = machines × guesses/s × seconds, m = funded keys (≤ UTXO count), n = secp256k1 order.
// Everything is done in log10 so the numbers never overflow.
import { CURVE } from "./_btc.js";
import { slider, tex, typeset, texNum } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const LOGN = Math.log10(Number(CURVE.n)); // ≈ 77.06
  const SEC_PER_YEAR = 3.1536e7;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🎰 ${T("暴力猜私钥：命中概率计算器", "Brute-forcing keys: odds calculator")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("ko-m", T("机器数量（10 的几次方）", "Machines (power of 10)"), 0, 12, 1, 9)}</div>
      <div class="demo-block">${slider("ko-r", T("每台每秒猜几次（10 的几次方）", "Guesses per second per machine (power of 10)"), 3, 15, 1, 9)}</div>
      <div class="demo-block">${slider("ko-y", T("猜多少年（10 的几次方）", "Years of guessing (power of 10)"), 0, 10, 1, 0)}</div>
      <div class="demo-block">${slider("ko-f", T("有钱的私钥个数（百万）", "Funded keys (millions)"), 1, 1000, 1, 166)}</div>
    </div>
    <div id="ko-out"></div>
    <div class="stat-row" id="ko-stats"></div>
    <p class="demo-tip">${T("把每个滑块都拉到最右：一万亿台机器、每台每秒一千万亿次、猜一百亿年（比宇宙年龄还长）。命中概率依然小得离谱。私钥的安全靠的是 10⁷⁷ 这个规模，而不是藏得好。", "Push every slider to the right: a trillion machines at a quadrillion guesses per second each, for ten billion years (longer than the age of the universe). The odds are still absurdly small. Key security comes from the 10⁷⁷ scale, not from hiding well.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function run() {
    const lm = +$("#ko-m").value, lr = +$("#ko-r").value, ly = +$("#ko-y").value, f = +$("#ko-f").value;
    $("#ko-m-v").textContent = `10^${lm}`;
    $("#ko-r-v").textContent = `10^${lr}`;
    $("#ko-y-v").textContent = `10^${ly}`;
    $("#ko-f-v").textContent = en ? `${f} M` : `${f} 百万`;
    const lg = lm + lr + ly + Math.log10(SEC_PER_YEAR);
    const lmk = Math.log10(f * 1e6);
    const lp = lg + lmk - LOGN;                   // log10 of the upper bound
    const pTex = lp >= 0 ? "1" : `10^{${lp.toFixed(1)}}`;
    const coin = -lp * Math.log2(10);             // equivalent number of heads in a row
    const lHalf = LOGN - lmk - (lm + lr) + Math.log10(0.5) - Math.log10(SEC_PER_YEAR); // years for ~50 %
    $("#ko-out").innerHTML = tex(`P \\le \\frac{g \\times m}{n} = \\frac{${texNum(10 ** (lg % 1))} \\times 10^{${Math.floor(lg)}} \\times ${texNum(f * 1e6)}}{1.158 \\times 10^{77}} \\approx ${pTex}`, true);
    typeset($("#ko-out"));
    $("#ko-stats").innerHTML = `
      <div class="stat"><div class="k">${T("总尝试次数 g", "Total guesses g")}</div><div class="v">10^${lg.toFixed(1)}</div></div>
      <div class="stat"><div class="k">${T("命中概率上限", "Upper bound on P(hit)")}</div><div class="v ${lp < -6 ? "pos" : "neg"}">${lp >= 0 ? "≈ 1" : "10^" + lp.toFixed(1)}</div></div>
      <div class="stat"><div class="k">${T("相当于抛硬币连续正面", "Same as heads in a row")}</div><div class="v acc">${lp >= 0 ? "0" : Math.round(coin)}</div><div class="s">${T("次", "coin flips")}</div></div>
      <div class="stat"><div class="k">${T("要有五成把握需要", "For a 50 % chance you need")}</div><div class="v">10^${lHalf.toFixed(0)}</div><div class="s">${T("年（宇宙约 1.4×10¹⁰ 年）", "years (universe ≈ 1.4×10¹⁰)")}</div></div>`;
  }
  root.querySelectorAll("input").forEach((el) => el.addEventListener("input", run));
  run();
}
