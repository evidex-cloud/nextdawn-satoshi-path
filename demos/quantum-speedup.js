// Inline demo · quantum-speedup — Grover vs. Shor, made tangible.
// (1) A real (tiny) Grover simulation: a state vector of N = 2^n amplitudes, oracle + diffusion per iteration;
//     the success probability sin²((2j+1)θ) peaks near (π/4)√N iterations and then falls again.
// (2) Scaling: classical 2^k vs Grover ≈ (π/4)·2^{k/2} vs Shor ∝ k³ (order of magnitude only).
// (3) Shor's trick in miniature: key-breaking becomes period-finding (factoring toy, done classically here).
import { lineChart, seg, onSeg, slider, tex, typeset, texNum, esc } from "./_viz.js";

export function groverCurve(n, iters) {
  const N = 1 << n, marked = 3 % N;
  let a = new Float64Array(N).fill(1 / Math.sqrt(N));
  const out = [[0, a[marked] ** 2]];
  for (let j = 1; j <= iters; j++) {
    a[marked] = -a[marked];                                  // oracle: flip the sign of the answer
    let mean = 0; for (let i = 0; i < N; i++) mean += a[i]; mean /= N;
    for (let i = 0; i < N; i++) a[i] = 2 * mean - a[i];      // diffusion: inversion about the mean
    out.push([j, a[marked] ** 2]);
  }
  return out;
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export function periodOf(a, N) { let x = 1; for (let r = 1; r <= N; r++) { x = (x * a) % N; if (x === 1) return r; } return null; }

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚛️ ${T("Grover 与 Shor：一个挠痒，一个致命", "Grover vs. Shor: a scratch and a knockout")}</div>
    <div class="demo-block"><div class="demo-label">${T("① 真跑一个小型 Grover 搜索（态向量模拟）", "① Run a small Grover search for real (state-vector simulation)")}</div>
      ${slider("qs-n", T("搜索空间 N = 2ⁿ 的 n", "n in the search space N = 2ⁿ"), 4, 12, 1, 8)}
      <div id="qs-g"></div></div>
    <div class="demo-block"><div class="demo-label">${T("② 放大到比特币的尺寸", "② Scale up to Bitcoin's sizes")}</div>
      ${slider("qs-k", T("问题规模 k（比特）", "Problem size k (bits)"), 16, 256, 8, 256)}
      <div id="qs-s"></div></div>
    <div class="demo-block"><div class="demo-label">${T("③ Shor 的思路：把“破解”变成“找周期”", "③ Shor's idea: turn “breaking” into “finding a period”")}</div>
      ${seg("qs-N", [["15", "N = 15"], ["21", "N = 21"], ["35", "N = 35"], ["91", "N = 91"], ["143", "N = 143"]], "15")}
      ${slider("qs-a", T("底数 a", "Base a"), 2, 12, 1, 7)}
      <div id="qs-p"></div></div>
    <p class="demo-tip">${T("在 ① 里把 n 从 8 调到 12：最佳迭代次数只从 12 涨到 50，这就是 √N。多迭代反而会“转过头”，成功率掉下来。在 ② 里看 k = 256：Grover 仍要约 10³⁸ 次按顺序执行的迭代，而 Shor 的成本只随 k³ 增长——这就是“哈希挠痒，签名致命”。", "In ① move n from 8 to 12: the best iteration count only rises from 12 to 50 — that is √N. Iterating further overshoots and the success chance drops. In ② look at k = 256: Grover still needs about 10³⁸ strictly sequential iterations, while Shor's cost grows only like k³ — hashes get a scratch, signatures a knockout.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let Nsel = 15;
  onSeg(root, "qs-N", (v) => { Nsel = +v; drawP(); });
  $("#qs-n").addEventListener("input", drawG); $("#qs-k").addEventListener("input", drawS); $("#qs-a").addEventListener("input", drawP);

  function drawG() {
    const n = +$("#qs-n").value, N = 2 ** n;
    $("#qs-n-v").textContent = `${n} → N = ${N.toLocaleString("en-US")}`;
    const best = Math.floor((Math.PI / 4) * Math.sqrt(N));
    const pts = groverCurve(n, Math.max(6, Math.round(best * 2.2)));
    const pBest = pts[best][1];
    $("#qs-g").innerHTML = lineChart({
      series: [{ points: pts, cls: 4, label: T("找到答案的概率", "chance of reading the answer"), dots: pts.length < 60 }],
      xmin: 0, xmax: pts.length - 1, ymin: 0, ymax: 1, H: 190, markers: [{ x: best, label: T(`最佳 ≈ ${best} 次`, `best ≈ ${best}`) }],
      xlabel: T("Grover 迭代次数", "Grover iterations"), yfmt: (y) => Math.round(y * 100) + "%",
    }) + `<div class="demo-meta">${T(`经典做法平均要试 ${(N / 2).toLocaleString("en-US")} 次；Grover 迭代 ${best} 次后，一次测量就有 ${(pBest * 100).toFixed(1)}% 的概率读出答案。`, `Classically you would try ${(N / 2).toLocaleString("en-US")} guesses on average; after ${best} Grover iterations a single measurement reads the answer with probability ${(pBest * 100).toFixed(1)}%.`)}</div>`;
  }
  function drawS() {
    const k = +$("#qs-k").value;
    $("#qs-k-v").textContent = k;
    const lg = (x) => Math.log10(x);
    $("#qs-s").innerHTML = lineChart({
      series: [
        { f: (x) => 2 ** x, cls: 3, label: T("经典暴力：2ᵏ", "Classical brute force: 2ᵏ") },
        { f: (x) => (Math.PI / 4) * 2 ** (x / 2), cls: 1, label: T("Grover：≈ (π/4)·2^(k/2)", "Grover: ≈ (π/4)·2^(k/2)") },
        { f: (x) => x ** 3, cls: 2, label: T("Shor：∝ k³（量级）", "Shor: ∝ k³ (order of magnitude)") },
      ],
      xmin: 16, xmax: 256, logY: true, ymin: 1, H: 220, samples: 60, markers: [{ x: k, label: `k = ${k}` }],
      xlabel: T("k（比特）；纵轴：步数（对数刻度）", "k (bits); y: steps (log scale)"), yfmt: (y) => "10^" + Math.round(lg(y)),
    }) + tex(`2^{${k}} \\approx ${texNum(2 ** k)} \\quad\\text{vs}\\quad \\tfrac{\\pi}{4}\\,2^{${k / 2}} \\approx ${texNum((Math.PI / 4) * 2 ** (k / 2))} \\quad\\text{vs}\\quad ${k}^3 \\approx ${texNum(k ** 3)}`, true);
    typeset($("#qs-s"));
  }
  function drawP() {
    const N = Nsel, a = +$("#qs-a").value;
    $("#qs-a-v").textContent = a;
    const g0 = gcd(a, N);
    if (g0 !== 1) { $("#qs-p").innerHTML = `<div class="demo-meta">${T(`a = ${a} 和 N = ${N} 有公因子 ${g0}，运气好直接撞上了因子。换一个 a。`, `a = ${a} shares the factor ${g0} with N = ${N} — a lucky hit. Pick another a.`)}</div>`; return; }
    const r = periodOf(a, N);
    const seq = []; let x = 1; for (let i = 0; i < Math.min(2 * r + 1, 30); i++) { seq.push(x); x = (x * a) % N; }
    let verdict;
    if (r % 2) verdict = T(`周期 r = ${r} 是奇数，这个 a 用不上，换一个。`, `The period r = ${r} is odd, so this a doesn't help; try another.`);
    else {
      let h = 1; for (let i = 0; i < r / 2; i++) h = (h * a) % N;
      const p = gcd(h - 1, N), q = gcd(h + 1, N);
      verdict = h === N - 1 ? T(`a^(r/2) ≡ −1 (mod N)，这个 a 不走运，换一个。`, `a^(r/2) ≡ −1 (mod N) — an unlucky a; try another.`)
        : T(`周期 r = ${r}。gcd(${a}^${r / 2} − 1, ${N}) = ${p}，gcd(${a}^${r / 2} + 1, ${N}) = ${q}，于是 ${N} = ${p} × ${N / p}。`, `Period r = ${r}. gcd(${a}^${r / 2} − 1, ${N}) = ${p} and gcd(${a}^${r / 2} + 1, ${N}) = ${q}, so ${N} = ${p} × ${N / p}.`);
    }
    $("#qs-p").innerHTML = `<div class="demo-out demo-out-sm">${esc(T(`a^x mod ${N}：`, `a^x mod ${N}: `) + seq.join(", ") + (seq.length < 2 * r + 1 ? " …" : ""))}</div><div class="demo-meta">${esc(verdict)} ${esc(T("这里是经典电脑逐个列出来的；N 有 2048 位时根本列不完。量子计算机靠干涉一次读出周期——对椭圆曲线，Shor 找的是函数 f(a,b) = aG + bQ 的隐藏周期，它直接交出私钥 d。", "Here a classical computer just lists the values; with a 2048-bit N the list never ends. A quantum computer reads the period out through interference. For elliptic curves, Shor finds the hidden period of f(a,b) = aG + bQ, which hands over the private key d."))}</div>`;
  }
  drawG(); drawS(); drawP();
}
