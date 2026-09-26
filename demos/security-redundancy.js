// Inline demo · security-redundancy — backup schemes compared on BOTH loss and theft.
// m-of-n: loss = P(fewer than m pieces survive) = Σ_{k>n−m} C(n,k) p^k (1−p)^{n−k}; theft = P(a thief finds ≥ m) = Σ_{k≥m} C(n,k) q^k (1−q)^{n−k}.
// "Seed cut in 3" is 3-of-3 for recovery, but two pieces leave only ~2^40 guesses, so we treat 2 found pieces as theft.
import { slider, tex, typeset } from "./_viz.js";

const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - i + 1)) / i; return r; };
const tail = (n, from, x) => { let s = 0; for (let k = from; k <= n; k++) s += C(n, k) * x ** k * (1 - x) ** (n - k); return s; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const SCHEMES = [
    { n: 1, m: 1, mt: 1, name: T("一份助记词", "One seed copy") },
    { n: 2, m: 1, mt: 1, name: T("两份完整助记词", "Two full copies") },
    { n: 3, m: 1, mt: 1, name: T("三份完整助记词", "Three full copies") },
    { n: 3, m: 2, mt: 2, name: T("2-of-3 多签", "2-of-3 multisig") },
    { n: 5, m: 3, mt: 3, name: T("3-of-5 多签", "3-of-5 multisig") },
    { n: 3, m: 3, mt: 2, name: T("助记词拆成 3 段（反例）", "Seed cut into 3 pieces (anti-pattern)"), bad: true },
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧯 ${T("备份方案：丢失 vs 被偷", "Backup schemes: loss vs theft")}</div>
    <div class="demo-grid">
      <div class="demo-block">${slider("rd-p", T("单个地点被毁的概率 p", "Chance one place is destroyed, p"), 0, 30, 0.5, 5)}</div>
      <div class="demo-block">${slider("rd-q", T("单个地点被人找到的概率 q", "Chance one place is found, q"), 0, 10, 0.1, 1)}</div>
    </div>
    <div id="rd-f"></div>
    <div id="rd-t"></div>
    <p class="demo-tip">${T("注意“两份完整助记词”：丢失风险降得最快，但被偷风险翻倍。2-of-3 在两列上都低。最后一行“拆成三段”：丢失风险比只放一份还高（任何一段丢了都恢复不了），被偷风险却并不比 2-of-3 低（两段到手，剩下的词可以穷举）。", "Watch “two full copies”: loss falls fastest, but theft doubles. 2-of-3 is low in both columns. The last row, “cut into three”, has a higher loss risk than a single copy (lose any piece and you can't restore), yet its theft risk is no lower than 2-of-3 (with two pieces, the rest can be brute-forced).")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const pc = (x) => x === 0 ? "0%" : (x < 0.0001 ? (x * 100).toExponential(1) : (x * 100).toPrecision(2)) + "%";
  function run() {
    const p = +$("#rd-p").value / 100, q = +$("#rd-q").value / 100;
    $("#rd-p-v").textContent = (p * 100).toFixed(1) + "%";
    $("#rd-q-v").textContent = (q * 100).toFixed(1) + "%";
    const l23 = 3 * p * p * (1 - p) + p ** 3;
    $("#rd-f").innerHTML = tex(`P_{\\text{${T("丢", "loss")}}}^{2\\text{-of-}3} = 3p^2(1-p) + p^3 = 3 \\times ${p.toFixed(3)}^2 \\times ${(1 - p).toFixed(3)} + ${p.toFixed(3)}^3 = ${(l23 * 100).toFixed(3)}\\%`, true);
    typeset($("#rd-f"));
    const rows = SCHEMES.map((s) => ({ ...s, loss: tail(s.n, s.n - s.m + 1, p), theft: tail(s.n, s.mt, q) }));
    const mx = Math.max(...rows.map((r) => Math.max(r.loss, r.theft)), 1e-9);
    const bar = (v, cls) => `<div class="bar2"><div class="track"><div class="fill" style="width:${Math.max(1, (v / mx) * 100)}%;background:var(--${cls})"></div></div><div class="val">${pc(v)}</div></div>`;
    $("#rd-t").innerHTML = `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13.5px;min-width:420px">
      <tr><th style="text-align:left;padding:4px">${T("方案", "Scheme")}</th><th style="text-align:left;padding:4px">${T("丢币概率", "Loss")}</th><th style="text-align:left;padding:4px">${T("被偷概率", "Theft")}</th></tr>
      ${rows.map((r) => `<tr style="border-top:1px solid var(--line)"><td style="padding:4px">${r.bad ? "⚠️ " : ""}${r.name}</td><td style="padding:4px;min-width:140px">${bar(r.loss, "blue")}</td><td style="padding:4px;min-width:140px">${bar(r.theft, "red")}</td></tr>`).join("")}
    </table></div>`;
  }
  root.querySelectorAll("input").forEach((el) => el.addEventListener("input", run));
  run();
}
