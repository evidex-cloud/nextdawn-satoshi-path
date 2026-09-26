// Inline demo · signatures-toy — ECDSA with numbers small enough to check by hand.
// Curve y² = x³ + 7 over F_97, G = (1, 28), prime order n = 79. Choose d, z, k; every step (R, r, k⁻¹, s, w, u₁, u₂, X)
// is computed for real, then verification is repeated with a tampered hash z + 1 to show it fails.
import { tex, typeset } from "./_viz.js";

const P = 97, N = 79, G = [1, 28];
const md = (a, m) => ((a % m) + m) % m;
const inv = (a, m) => { a = md(a, m); for (let i = 1; i < m; i++) if ((a * i) % m === 1) return i; return 0; };
function add(A, Bp) {
  if (!A) return Bp; if (!Bp) return A;
  if (A[0] === Bp[0] && md(A[1] + Bp[1], P) === 0) return null;
  const l = A[0] === Bp[0] && A[1] === Bp[1] ? md(3 * A[0] * A[0] * inv(2 * A[1], P), P) : md((Bp[1] - A[1]) * inv(Bp[0] - A[0], P), P);
  const x = md(l * l - A[0] - Bp[0], P);
  return [x, md(l * (A[0] - x) - A[1], P)];
}
function mul(k, Pt = G) { let R = null, A = Pt; k = md(k, N); while (k > 0) { if (k & 1) R = add(R, A); A = add(A, A); k >>= 1; } return R; }
const pt = (Q) => (Q ? `(${Q[0]}, ${Q[1]})` : "O");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const num = (id, label, v, max) => `<div class="demo-block"><label class="demo-label" for="${id}">${label}</label><input class="demo-inp mono" id="${id}" type="number" min="1" max="${max}" value="${v}"></div>`;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧮 ${T("小数字版 ECDSA", "ECDSA with small numbers")} <small>y² = x³ + 7 (mod 97) · G = (1, 28) · n = 79</small></div>
    <div class="demo-grid-3">
      ${num("st-d", T("私钥 d（1–78）", "Private key d (1–78)"), 13, 78)}
      ${num("st-z", T("消息哈希 z", "Message hash z"), 42, 999)}
      ${num("st-k", T("随机数 k（1–78）", "Random k (1–78)"), 7, 78)}
    </div>
    <div id="st-out"></div>
    <p class="demo-tip">${T("试试：只改 k，签名 (r, s) 全变了，但验证照样通过；把 z 加 1 再验证，立刻失败。再找一个让 r = 0 或 s = 0 的 k：真实钱包遇到这种情况会换一个 k 重签。", "Try it: change only k and the whole signature (r, s) changes, yet it still verifies; add 1 to z and verification fails at once. Then hunt for a k that makes r = 0 or s = 0 — a real wallet would simply pick another k and sign again.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function run() {
    const d = md(Math.floor(+$("#st-d").value || 1), N) || 1, z = Math.max(0, Math.floor(+$("#st-z").value || 0)), k = md(Math.floor(+$("#st-k").value || 1), N) || 1;
    const Q = mul(d), R = mul(k);
    const r = R ? R[0] % N : 0;
    const zi = md(z, N), ki = inv(k, N), s = md(ki * (zi + r * d), N);
    if (!r || !s) {
      $("#st-out").innerHTML = `<div class="demo-warn">${T(`这个 k 让 ${!r ? "r" : "s"} = 0，签名无效。真实钱包会换一个 k 重来。`, `This k makes ${!r ? "r" : "s"} = 0, which is not allowed. A real wallet would pick another k and retry.`)}</div>`;
      return;
    }
    const verify = (zz) => { const w = inv(s, N), u1 = md(zz * w, N), u2 = md(r * w, N), X = add(mul(u1), mul(u2, Q)); return { w, u1, u2, X, ok: !!X && X[0] % N === r }; };
    const v = verify(z), bad = verify(z + 1);
    $("#st-out").innerHTML = `<div class="demo-out demo-out-sm">
      <div class="demo-label">${T("签名", "Sign")}</div>
      ${tex(`Q = ${d}G = ${pt(Q)},\\qquad R = ${k}G = ${pt(R)},\\qquad r = ${R[0]} \\bmod 79 = ${r}`, true)}
      ${tex(`s = k^{-1}(z + rd) = ${ki} \\times (${z} + ${r} \\times ${d}) \\equiv ${ki} \\times ${md(zi + r * d, N)} \\equiv ${s} \\pmod{79}`, true)}
      <div class="demo-label" style="margin-top:8px">${T("验证", "Verify")}</div>
      ${tex(`w = ${s}^{-1} \\equiv ${v.w},\\quad u_1 = ${z} \\times ${v.w} \\equiv ${v.u1},\\quad u_2 = ${r} \\times ${v.w} \\equiv ${v.u2}`, true)}
      ${tex(`X = ${v.u1}G + ${v.u2}Q = ${pt(v.X)} \\ \\Rightarrow\\ X_x \\bmod 79 = ${v.X ? v.X[0] % N : "-"} ${v.ok ? "= r\\ \\checkmark" : "\\ne r"}`, true)}
      <div class="demo-meta">${T(`签名是 (r, s) = (<b>${r}</b>, <b>${s}</b>)。拿 z + 1 = ${z + 1} 去验证同一个签名：得到 ${pt(bad.X)}，${bad.ok ? "居然通过了（小曲线上的巧合，概率约 1/79）" : "横坐标对不上，失败 ✗"}。`, `The signature is (r, s) = (<b>${r}</b>, <b>${s}</b>). Verify the same signature against z + 1 = ${z + 1}: you get ${pt(bad.X)}, ${bad.ok ? "which happens to pass (a coincidence on this tiny curve, about 1 in 79)" : "whose x-coordinate doesn't match — rejected ✗"}.`)}</div></div>`;
    typeset($("#st-out"));
  }
  ["#st-d", "#st-z", "#st-k"].forEach((s) => $(s).addEventListener("input", run));
  run();
}
