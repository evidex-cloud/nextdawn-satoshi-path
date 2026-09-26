// Inline demo · math-toolkit-clock — modular arithmetic on a clock face.
// Pick a modulus n and an operation (+, ×, power, inverse); the clock shows where you land,
// and a strip shows either the powers a¹…a^(n−1) (Fermat) or the multiples a·1…a·(n−1) (where is the inverse?).
import { seg, onSeg, slider, tex, typeset } from "./_viz.js";
import { modPow } from "./_btc.js";

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🕘 ${T("时钟算术", "Clock arithmetic")} <small>${T("模运算：数到头就绕回来", "modular arithmetic: count to the end and wrap around")}</small></div>
    <div class="demo-block">${slider("mc-n", T("模数 n（钟面上的刻度数）", "Modulus n (marks on the clock)"), 2, 36, 1, 12)}</div>
    <div class="demo-block">${seg("mcop", [["add", "a + b"], ["mul", "a × b"], ["pow", "aᵇ"], ["inv", "a⁻¹"]], "add")}</div>
    <div class="demo-grid">
      <div class="demo-block"><label class="demo-label" for="mc-a">a</label><input class="demo-inp mono" id="mc-a" type="number" min="0" max="100000" value="9"></div>
      <div class="demo-block" id="mc-bwrap"><label class="demo-label" for="mc-b">b</label><input class="demo-inp mono" id="mc-b" type="number" min="0" max="100000" value="5"></div>
    </div>
    <div class="chart" id="mc-svg"></div>
    <div id="mc-res"></div>
    <div class="demo-block"><div class="demo-label" id="mc-strip-l"></div><div class="hexview" id="mc-strip"></div><div class="demo-meta" id="mc-strip-m"></div></div>
    <p class="demo-tip">${T("试试：把 n 设成 7（质数），选 a⁻¹，每个非零的 a 都有逆元；再把 n 设成 12，a = 3 就找不到逆元。选 aᵇ 时看下面那一行：n 是质数时，最后一格 aⁿ⁻¹ 永远是 1，这就是费马小定理。", "Try it: set n = 7 (a prime) and pick a⁻¹ — every nonzero a has an inverse. Set n = 12 and a = 3 has none. With aᵇ, watch the strip below: when n is prime, the last cell aⁿ⁻¹ is always 1 — that's Fermat's little theorem.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let op = "add";

  function clock(n, a, r, kind, b) {
    const W = 320, cx = 160, cy = 150, R = 110;
    const P = (k, rad = R) => { const t = -Math.PI / 2 + (2 * Math.PI * k) / n; return [cx + rad * Math.cos(t), cy + rad * Math.sin(t)]; };
    let g = `<circle cx="${cx}" cy="${cy}" r="${R}" class="fx-line"/>`;
    for (let k = 0; k < n; k++) {
      const [x, y] = P(k), [lx, ly] = P(k, R + 18);
      const cls = k === r ? "fx-fill-orange" : k === a ? "fx-fill-blue" : "fx-fill-muted";
      g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${k === r || k === a ? 7 : 4}" class="${cls}"/>`;
      if (n <= 24 || k % 2 === 0 || k === a || k === r) g += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" class="${k === r ? "fx-t-hl" : k === a ? "fx-t-blue" : "fx-t-sm"}">${k}</text>`;
    }
    if (r != null && a != null && r !== a) {
      if (kind === "add" && b % n !== 0) {
        const steps = b % n, rr = R - 26, t0 = -Math.PI / 2 + (2 * Math.PI * a) / n, t1 = t0 + (2 * Math.PI * steps) / n;
        const p0 = [cx + rr * Math.cos(t0), cy + rr * Math.sin(t0)], p1 = [cx + rr * Math.cos(t1), cy + rr * Math.sin(t1)];
        g += `<path d="M${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${rr},${rr} 0 ${steps > n / 2 ? 1 : 0} 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}" class="fx-line-hl" marker-end="url(#mc-ah)"/>`;
      } else {
        const [x0, y0] = P(a, R - 10), [x1, y1] = P(r, R - 10);
        g += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" class="fx-line-hl fx-dash" marker-end="url(#mc-ah)"/>`;
      }
    }
    g += `<text x="${cx}" y="${cy + 5}" text-anchor="middle" class="fx-t-b">mod ${n}</text>`;
    return `<svg viewBox="0 0 ${W} 300" role="img" aria-label="clock" style="max-width:340px;margin:0 auto;display:block"><defs><marker id="mc-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>${g}</svg>`;
  }

  function run() {
    const n = +$("#mc-n").value;
    $("#mc-n-v").textContent = n + (isPrime(n) ? T("（质数）", " (prime)") : "");
    const aRaw = Math.max(0, Math.floor(+$("#mc-a").value || 0)), bRaw = Math.max(0, Math.floor(+$("#mc-b").value || 0));
    const a = aRaw % n;
    $("#mc-bwrap").style.display = op === "inv" ? "none" : "";
    let r = null, line = "", extra = "";
    if (op === "add") { r = (aRaw + bRaw) % n; line = `${aRaw} + ${bRaw} = ${aRaw + bRaw} \\equiv ${r} \\pmod{${n}}`; }
    else if (op === "mul") { r = Number((BigInt(aRaw) * BigInt(bRaw)) % BigInt(n)); line = `${aRaw} \\times ${bRaw} = ${BigInt(aRaw) * BigInt(bRaw)} \\equiv ${r} \\pmod{${n}}`; }
    else if (op === "pow") { r = Number(modPow(BigInt(aRaw), BigInt(bRaw), BigInt(n))); line = `${aRaw}^{${bRaw}} \\equiv ${r} \\pmod{${n}}`; extra = T("（先平方再相乘，不需要算出完整的大数）", " (square-and-multiply: the full power is never computed)"); }
    else {
      const g = gcd(a, n);
      if (a === 0 || g !== 1) { line = `\\gcd(${a}, ${n}) = ${a === 0 ? n : g} \\ne 1`; extra = T(`：${a} 和 ${n} 有公因数，所以 ${a} 没有逆元`, `: ${a} and ${n} share a factor, so ${a} has no inverse`); }
      else {
        let inv = 1; while ((a * inv) % n !== 1) inv++;
        r = inv; line = `${a}^{-1} \\equiv ${inv} \\pmod{${n}} \\quad (${a} \\times ${inv} = ${a * inv} \\equiv 1)`;
        if (isPrime(n)) extra = T(`；费马：${a}^${n - 2} mod ${n} = ${modPow(BigInt(a), BigInt(n - 2), BigInt(n))}，结果相同`, `; Fermat: ${a}^${n - 2} mod ${n} = ${modPow(BigInt(a), BigInt(n - 2), BigInt(n))}, the same`);
      }
    }
    $("#mc-svg").innerHTML = clock(n, a, r, op, bRaw);
    $("#mc-res").innerHTML = `<div class="demo-out">${tex(line, true)}<div class="demo-meta">${extra}</div></div>`;
    typeset($("#mc-res"));
    // strip
    const cells = [];
    if (op === "add") {
      const steps = Math.min(bRaw, 48);
      $("#mc-strip-l").textContent = T(`从 ${aRaw} 出发一格一格走 ${bRaw} 步（mod ${n}）`, `Walking ${bRaw} step(s) from ${aRaw}, one mark at a time (mod ${n})`);
      for (let k = 0; k <= steps; k++) { const v = (aRaw + k) % n; cells.push(`<span class="hx ${k === bRaw ? "c0 on" : v === 0 && k > 0 ? "c5" : "c1"}" title="+${k}">${v}</span>`); }
      $("#mc-strip-m").textContent = (bRaw > steps ? T("（只显示前 48 步）", "(first 48 steps shown) ") : "") + T(`红色的 0 是“绕回”的地方；最后停在 ${r}。`, `The red 0 marks where the count wraps around; it stops at ${r}.`);
    } else if (op === "inv" || op === "mul") {
      $("#mc-strip-l").textContent = T(`${a} 的倍数：${a}×1, ${a}×2, … , ${a}×${n - 1}（mod ${n}）`, `Multiples of ${a}: ${a}×1, ${a}×2, … , ${a}×${n - 1} (mod ${n})`);
      let hit = -1;
      for (let k = 1; k < n; k++) { const v = (a * k) % n; if (v === 1 && hit < 0) hit = k; cells.push(`<span class="hx ${v === 1 ? "c2 on" : v === 0 ? "c5" : "c1"}" title="${a}×${k}">${v}</span>`); }
      $("#mc-strip-m").textContent = hit > 0 ? T(`第 ${hit} 格出现了 1，所以 ${a}⁻¹ = ${hit}。`, `A 1 appears in cell ${hit}, so ${a}⁻¹ = ${hit}.`) : T("这一行永远到不了 1：没有逆元。", "This row never reaches 1: no inverse.");
    } else {
      $("#mc-strip-l").textContent = T(`${a} 的幂：${a}¹, ${a}², … , ${a}^${n - 1}（mod ${n}）`, `Powers of ${a}: ${a}¹, ${a}², … , ${a}^${n - 1} (mod ${n})`);
      for (let k = 1; k < n; k++) { const v = Number(modPow(BigInt(a), BigInt(k), BigInt(n))); cells.push(`<span class="hx ${k === n - 1 ? (v === 1 ? "c2 on" : "c5 on") : "c1"}" title="${a}^${k}">${v}</span>`); }
      const last = Number(modPow(BigInt(a), BigInt(n - 1), BigInt(n)));
      $("#mc-strip-m").textContent = a === 0 ? T("a = 0 时费马小定理不适用。", "Fermat's theorem doesn't apply when a = 0.")
        : isPrime(n) ? T(`n 是质数，所以 ${a}^${n - 1} ≡ ${last}（费马小定理保证是 1）。`, `n is prime, so ${a}^${n - 1} ≡ ${last} (Fermat's little theorem guarantees 1).`)
        : T(`n = ${n} 不是质数：${a}^${n - 1} ≡ ${last}，费马小定理不再保证等于 1。`, `n = ${n} is not prime: ${a}^${n - 1} ≡ ${last}, and Fermat no longer guarantees 1.`);
    }
    $("#mc-strip").innerHTML = cells.join(" ");
  }
  onSeg(root, "mcop", (v) => {
    op = v;
    if (v === "add") { $("#mc-a").value = 9; $("#mc-b").value = 5; $("#mc-n").value = 12; }
    if (v === "mul") { $("#mc-a").value = 7; $("#mc-b").value = 8; $("#mc-n").value = 12; }
    if (v === "pow") { $("#mc-a").value = 3; $("#mc-b").value = 5; $("#mc-n").value = 7; }
    if (v === "inv") { $("#mc-a").value = 3; $("#mc-n").value = 7; }
    run();
  });
  ["#mc-n", "#mc-a", "#mc-b"].forEach((s) => $(s).addEventListener("input", run));
  run();
}
