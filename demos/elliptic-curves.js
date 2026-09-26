// Main demo · elliptic-curves — a small-field playground for y² = x³ + 7 (mod p).
// Every point is computed for real. Three modes:
//   ➕ P + Q: pick two points (click or use the menus); the wrapped "line" y ≡ λx + c is drawn, then R = P + Q
//   🚶 walk: keep adding G and watch kG hop around the field until it returns to O (the order n)
//   🔐 discrete log: a secret d hides behind Q = dG; find it by brute force and count the steps
// All chosen primes give a curve of PRIME order (13→7, 43→31, 61→61, 97→79, 127→127, 163→139), like secp256k1.
import { seg, onSeg, tex, typeset } from "./_viz.js";

const PRIMES = [13, 43, 61, 97, 127, 163];
const md = (a, m) => ((a % m) + m) % m;
function inv(a, p) { a = md(a, p); let r = 1, b = a, e = p - 2; while (e > 0) { if (e & 1) r = (r * b) % p; b = (b * b) % p; e >>= 1; } return r; }

function makeCurve(p) {
  const pts = [];
  for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (md(y * y - x * x * x - 7, p) === 0) pts.push({ x, y });
  const index = new Map(pts.map((q, i) => [q.x + "," + q.y, i]));
  return { p, pts, index, n: pts.length + 1 };
}
// returns {R, lam, kind, num, den} — R null means the point at infinity O
function addPts(P, Q, p) {
  if (!P) return { R: Q, kind: "id" };
  if (!Q) return { R: P, kind: "id" };
  if (P.x === Q.x && md(P.y + Q.y, p) === 0) return { R: null, kind: "vertical" };
  const tangent = P.x === Q.x && P.y === Q.y;
  const num = tangent ? 3 * P.x * P.x : Q.y - P.y, den = tangent ? 2 * P.y : Q.x - P.x;
  const lam = md(md(num, p) * inv(den, p), p);
  const x = md(lam * lam - P.x - Q.x, p), y = md(lam * (P.x - x) - P.y, p);
  return { R: { x, y }, lam, kind: tangent ? "tangent" : "chord", num, den };
}
const same = (A, B) => (A === null && B === null) || (A && B && A.x === B.x && A.y === B.y);
const fmtPt = (P) => (P ? `(${P.x}, ${P.y})` : "O");
// set a <select>'s value (falls back to toggling the "selected" attribute where .value is read-only, e.g. in test DOMs)
function setSel(el, v) {
  if (!el) return;
  try { el.value = String(v); } catch { el.querySelectorAll("option").forEach((o) => (o.value === String(v) ? o.setAttribute("selected", "") : o.removeAttribute("selected"))); }
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧭 ${T("小钟面上的椭圆曲线", "Elliptic curve on a small clock")} <small>y² ≡ x³ + 7 (mod p)</small></div>
    <div class="demo-block"><div class="demo-label">${T("模数 p（每一个都让点数成为质数，和 secp256k1 一样）", "Modulus p (each gives a prime number of points, like secp256k1)")}</div>${seg("ecp", PRIMES.map((q) => [String(q), String(q)]), "97")}</div>
    <div class="demo-block">${seg("ecm", [["add", T("➕ 点加法 P + Q", "➕ Point addition P + Q")], ["walk", T("🚶 走遍 kG", "🚶 Walk kG")], ["dlog", T("🔐 反推 d", "🔐 Find d")]], "add")}</div>
    <div id="ec-ctrl"></div>
    <div class="chart" id="ec-svg"></div>
    <div id="ec-info"></div>
    <p class="demo-tip">${T("试试：点加法里先点 G = (1, 28) 两次，得到切线和 2G = (68, 81)；再换“走遍 kG”按播放，看 79 步怎样毫无规律地踩遍每个点再回到 O；最后在“反推 d”里数一数要试多少步。secp256k1 上同样的数法要约 2¹²⁸ 步。", "Try it: in point addition click G = (1, 28) twice to get the tangent and 2G = (68, 81). Then switch to “Walk kG” and press play: 79 steps visit every point in no visible order, then return to O. Finally, count how many steps “Find d” needs. On secp256k1 the same counting takes about 2¹²⁸ steps.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let C = makeCurve(97), mode = "add";
  let selP = null, selQ = null; // indices
  let G = null, walkK = 1, walkPts = [], timer = null;
  let secret = null, Qd = null, bruteK = 0, bruteBusy = false;

  const defaultG = () => C.pts.findIndex((q) => q.y < C.p / 2 && q.y > 0);
  const stop = () => { if (timer) { clearTimeout(timer); timer = null; } };

  function svg(extra) {
    const p = C.p, S = 420, M = 26, cs = (S - 2 * M) / p;
    const X = (x) => M + (x + 0.5) * cs, Y = (y) => S - M - (y + 0.5) * cs;
    const r = Math.max(2.2, Math.min(6, 250 / p));
    let g = `<rect x="${M}" y="${M}" width="${S - 2 * M}" height="${S - 2 * M}" rx="4" class="fx-box"/>`;
    if (p <= 43) for (let i = 0; i <= p; i++) g += `<line x1="${M + i * cs}" y1="${M}" x2="${M + i * cs}" y2="${S - M}" class="fx-grid"/><line x1="${M}" y1="${M + i * cs}" x2="${S - M}" y2="${M + i * cs}" class="fx-grid"/>`;
    g += `<line x1="${M}" y1="${Y((p - 1) / 2)}" x2="${S - M}" y2="${Y((p - 1) / 2)}" class="fx-line fx-dash" opacity=".5"/>`;
    g += `<text x="${M}" y="${S - 8}" class="fx-t-sm">0</text><text x="${S - M}" y="${S - 8}" text-anchor="end" class="fx-t-sm">x = ${p - 1}</text><text x="6" y="${M + 10}" class="fx-t-sm">${p - 1}</text>`;
    g += extra.under ? extra.under(X, Y, r) : "";
    C.pts.forEach((q, i) => { g += `<circle data-i="${i}" cx="${X(q.x).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="${r}" class="fx-fill-blue" style="cursor:pointer"><title>(${q.x}, ${q.y})</title></circle>`; });
    g += extra.over ? extra.over(X, Y, r) : "";
    return `<svg viewBox="0 0 ${S} ${S}" role="img" aria-label="curve points" style="max-width:460px;margin:0 auto;display:block">${g}</svg>`;
  }
  const ring = (X, Y, P, r, cls = "fx-line-hl") => `<circle cx="${X(P.x).toFixed(1)}" cy="${Y(P.y).toFixed(1)}" r="${r + 4}" class="${cls}"/>`;
  const dot = (X, Y, P, r, cls, label) => `<circle cx="${X(P.x).toFixed(1)}" cy="${Y(P.y).toFixed(1)}" r="${r + 2}" class="${cls}" pointer-events="none"/>` + (label ? `<text x="${(X(P.x) + r + 5).toFixed(1)}" y="${(Y(P.y) - r - 3).toFixed(1)}" class="fx-t-hl" pointer-events="none">${label}</text>` : "");

  /* ---------------- mode: P + Q ---------------- */
  function renderAdd() {
    const opts = C.pts.map((q, i) => `<option value="${i}">(${q.x}, ${q.y})</option>`).join("");
    $("#ec-ctrl").innerHTML = `<div class="demo-grid">
      <div class="demo-block"><label class="demo-label" for="ec-p">P</label><select class="demo-sel" id="ec-p">${opts}</select></div>
      <div class="demo-block"><label class="demo-label" for="ec-q">Q</label><select class="demo-sel" id="ec-q">${opts}</select></div></div>
      <div class="demo-btns"><button type="button" class="demo-btn" id="ec-dbl">Q = P（${T("倍点", "doubling")}）</button><button type="button" class="demo-btn" id="ec-neg">Q = −P</button><button type="button" class="demo-btn" id="ec-rnd">🎲 ${T("随机两点", "random pair")}</button></div>`;
    setSel($("#ec-p"), selP); setSel($("#ec-q"), selQ);
    $("#ec-p").addEventListener("change", () => { selP = +$("#ec-p").value; drawAdd(); });
    $("#ec-q").addEventListener("change", () => { selQ = +$("#ec-q").value; drawAdd(); });
    $("#ec-dbl").addEventListener("click", () => { selQ = selP; setSel($("#ec-q"), selQ); drawAdd(); });
    $("#ec-neg").addEventListener("click", () => { const P = C.pts[selP]; selQ = C.index.get(P.x + "," + md(-P.y, C.p)); setSel($("#ec-q"), selQ); drawAdd(); });
    $("#ec-rnd").addEventListener("click", () => { selP = Math.floor(Math.random() * C.pts.length); selQ = Math.floor(Math.random() * C.pts.length); setSel($("#ec-p"), selP); setSel($("#ec-q"), selQ); drawAdd(); });
    drawAdd();
  }
  let clickTurn = 0;
  function drawAdd() {
    const p = C.p, P = C.pts[selP], Q = C.pts[selQ];
    const res = addPts(P, Q, p);
    const R = res.R;
    $("#ec-svg").innerHTML = svg({
      under: (X, Y) => {
        if (res.kind === "vertical") return `<line x1="${X(P.x)}" y1="26" x2="${X(P.x)}" y2="394" class="fx-line-hl fx-dash"/>`;
        const c = md(P.y - res.lam * P.x, p);
        let s = "";
        for (let x = 0; x < p; x++) { const y = md(res.lam * x + c, p); s += `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="1.6" class="fx-fill-orange" opacity=".45" pointer-events="none"/>`; }
        return s;
      },
      over: (X, Y, r) => {
        let s = dot(X, Y, P, r, "fx-fill-ink", "P") + dot(X, Y, Q, r, "fx-fill-ink", same(P, Q) ? "" : "Q");
        if (R) { const third = { x: R.x, y: md(-R.y, p) }; s += ring(X, Y, third, r, "fx-line") + `<line x1="${X(R.x)}" y1="${Y(third.y)}" x2="${X(R.x)}" y2="${Y(R.y)}" class="fx-line fx-dash" pointer-events="none"/>` + ring(X, Y, R, r) + dot(X, Y, R, r, "fx-fill-orange", "P+Q"); }
        return s;
      },
    });
    let html;
    if (res.kind === "vertical") {
      html = `<div class="demo-out">${tex(`P + Q = ${fmtPt(P)} + ${fmtPt(Q)} = O`, true)}<div class="demo-meta">${T(`Q 就是 −P（同一个 x，y 相加等于 ${p}）。连线是竖直的，没有第三个交点：结果是无穷远点 O，也就是这个群里的“0”。`, `Q is −P (same x, and the y values add up to ${p}). The line is vertical and has no third crossing: the result is the point at infinity O, this group's “zero”.`)}</div></div>`;
    } else {
      const lamTex = res.kind === "tangent"
        ? `\\lambda = \\frac{3x_1^2}{2y_1} = \\frac{3 \\cdot ${P.x}^2}{2 \\cdot ${P.y}} = ${md(res.num, p)} \\cdot ${md(res.den, p)}^{-1} \\equiv ${md(res.num, p)} \\cdot ${inv(res.den, p)} \\equiv ${res.lam}`
        : `\\lambda = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{${Q.y} - ${P.y}}{${Q.x} - ${P.x}} \\equiv ${md(res.num, p)} \\cdot ${md(res.den, p)}^{-1} \\equiv ${md(res.num, p)} \\cdot ${inv(res.den, p)} \\equiv ${res.lam}`;
      const check = md(R.y * R.y, p), rhs = md(R.x * R.x * R.x + 7, p);
      html = `<div class="demo-out">
        ${tex(`${lamTex} \\pmod{${p}}`, true)}
        ${tex(`x_3 = \\lambda^2 - x_1 - x_2 = ${res.lam}^2 - ${P.x} - ${Q.x} \\equiv ${R.x}`, true)}
        ${tex(`y_3 = \\lambda(x_1 - x_3) - y_1 = ${res.lam}(${P.x} - ${R.x}) - ${P.y} \\equiv ${R.y}`, true)}
        <div class="demo-meta">${T(`${res.kind === "tangent" ? "倍点：切线" : "割线"}上的点（淡橙色）在模 ${p} 下“绕圈”排成几列，但仍是一条直线 y ≡ ${res.lam}x + c。第三个交点（空心圈）翻折后得到 P + Q = <b>${fmtPt(R)}</b>。验算：${R.y}² ≡ ${check}，${R.x}³ + 7 ≡ ${rhs} ✓`, `${res.kind === "tangent" ? "Doubling: the tangent" : "The chord"} (faint orange dots) wraps around modulo ${p} into several rows, but it is still one straight line y ≡ ${res.lam}x + c. Reflecting the third crossing (hollow ring) gives P + Q = <b>${fmtPt(R)}</b>. Check: ${R.y}² ≡ ${check} and ${R.x}³ + 7 ≡ ${rhs} ✓`)}</div></div>`;
    }
    $("#ec-info").innerHTML = html;
    typeset($("#ec-info"));
  }

  /* ---------------- mode: walk kG ---------------- */
  function renderWalk() {
    $("#ec-ctrl").innerHTML = `<div class="demo-btns">
      <button type="button" class="demo-btn" id="ec-step">➕ G</button>
      <button type="button" class="demo-btn" id="ec-play">▶ ${T("播放到回到 O", "Play until O")}</button>
      <button type="button" class="demo-btn" id="ec-reset">⟲ ${T("重来", "Reset")}</button>
      <span class="demo-meta">${T("点任意一个点，把它设为新的 G", "Click any point to make it the new G")}</span></div>`;
    $("#ec-step").addEventListener("click", () => { stop(); stepWalk(); });
    $("#ec-play").addEventListener("click", () => { stop(); const tick = () => { if (!root.isConnected || mode !== "walk") return stop(); if (stepWalk()) timer = setTimeout(tick, Math.max(40, 5000 / C.n)); }; tick(); });
    $("#ec-reset").addEventListener("click", () => { stop(); resetWalk(); });
    resetWalk();
  }
  function resetWalk() { walkK = 1; walkPts = [C.pts[G]]; drawWalk(); }
  function stepWalk() {
    const last = walkPts[walkPts.length - 1];
    if (last === null) return false;
    walkPts.push(addPts(last, C.pts[G], C.p).R); walkK++;
    drawWalk();
    return walkPts[walkPts.length - 1] !== null;
  }
  function drawWalk() {
    const cur = walkPts[walkPts.length - 1];
    $("#ec-svg").innerHTML = svg({
      over: (X, Y, r) => {
        let s = "";
        const real = walkPts.filter(Boolean);
        for (let i = 1; i < real.length; i++) s += `<line x1="${X(real[i - 1].x).toFixed(1)}" y1="${Y(real[i - 1].y).toFixed(1)}" x2="${X(real[i].x).toFixed(1)}" y2="${Y(real[i].y).toFixed(1)}" class="fx-line-hl" opacity="${(0.15 + 0.85 * (i / real.length) ** 2).toFixed(2)}" pointer-events="none"/>`;
        real.forEach((q) => { s += `<circle cx="${X(q.x).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="${r}" class="fx-fill-orange" pointer-events="none"/>`; });
        s += dot(X, Y, C.pts[G], r, "fx-fill-ink", "G");
        if (cur && walkK > 1) s += ring(X, Y, cur, r) + `<text x="${(X(cur.x) + r + 6).toFixed(1)}" y="${(Y(cur.y) + 14).toFixed(1)}" class="fx-t-hl" pointer-events="none">${walkK}G</text>`;
        return s;
      },
    });
    const visited = walkPts.filter(Boolean).length;
    const done = cur === null;
    $("#ec-info").innerHTML = `<div class="stat-row">
      <div class="stat"><div class="k">k</div><div class="v acc">${walkK}</div></div>
      <div class="stat"><div class="k">kG</div><div class="v">${fmtPt(cur)}</div></div>
      <div class="stat"><div class="k">${T("已踩过的点", "Points visited")}</div><div class="v">${visited} / ${C.pts.length}</div></div>
      <div class="stat"><div class="k">${T("曲线总点数（含 O）", "Points on the curve (with O)")}</div><div class="v">${C.n}</div><div class="s">${T("质数", "prime")}</div></div></div>
      <div class="demo-meta">${done
        ? T(`${walkK}G = O：走满一圈，G 的阶 n = ${walkK}，恰好等于曲线的总点数。每个点都被踩过一次，没有重复，所以任何一个点都可以当生成元。`, `${walkK}G = O: one full lap, so the order of G is n = ${walkK}, exactly the number of points on the curve. Every point was visited once with no repeats, so any point could serve as a generator.`)
        : T(`从 ${fmtPt(C.pts[G])} 出发，每步加一次 G。看相邻两步的落点：没有任何“越走越远”的规律。`, `Starting from ${fmtPt(C.pts[G])}, each step adds G once. Compare consecutive landing spots: there is no “moving steadily away” pattern at all.`)}</div>`;
  }

  /* ---------------- mode: discrete log ---------------- */
  function renderDlog() {
    $("#ec-ctrl").innerHTML = `<div class="demo-grid">
      <div class="demo-block"><label class="demo-label" for="ec-guess">${T("猜 d", "Guess d")}</label><input class="demo-inp mono" id="ec-guess" type="number" min="1" max="${C.n - 1}" value="2"></div>
      <div class="demo-block"><div class="demo-label">&nbsp;</div><div class="demo-btns" style="margin:0"><button type="button" class="demo-btn" id="ec-check">${T("检查", "Check")}</button><button type="button" class="demo-btn" id="ec-brute">⚙️ ${T("暴力数一遍", "Brute force")}</button><button type="button" class="demo-btn" id="ec-new">🎲 ${T("换一个秘密", "New secret")}</button></div></div></div>`;
    $("#ec-check").addEventListener("click", () => {
      const k = Math.floor(+$("#ec-guess").value || 0);
      const P = k > 0 ? mul(k) : null;
      $("#ec-msg").innerHTML = same(P, Qd) ? `<span class="tag ok">✓ ${T(`猜对了：d = ${k}`, `Correct: d = ${k}`)}</span>` : `<span class="tag bad">✗ ${k}G = ${fmtPt(P)} ≠ Q</span>`;
    });
    $("#ec-brute").addEventListener("click", brute);
    $("#ec-new").addEventListener("click", () => { newSecret(); drawDlog(); });
    newSecret();
    drawDlog();
  }
  function mul(k) { let R = null; const Gp = C.pts[G]; let A = Gp; while (k > 0) { if (k & 1) R = addPts(R, A, C.p).R; A = addPts(A, A, C.p).R; k >>= 1; } return R; }
  function newSecret() { stop(); bruteBusy = false; secret = 2 + Math.floor(Math.random() * (C.n - 3)); Qd = mul(secret); bruteK = 0; }
  function brute() {
    if (bruteBusy) return;
    bruteBusy = true; stop(); bruteK = 0; let R = null;
    const tick = () => {
      if (!root.isConnected || mode !== "dlog") { bruteBusy = false; return; }
      bruteK++; R = addPts(R, C.pts[G], C.p).R;
      drawDlog(R);
      if (same(R, Qd)) { bruteBusy = false; return; }
      timer = setTimeout(tick, Math.max(25, 3000 / C.n));
    };
    tick();
  }
  function drawDlog(R) {
    $("#ec-svg").innerHTML = svg({
      over: (X, Y, r) => dot(X, Y, C.pts[G], r, "fx-fill-ink", "G") + ring(X, Y, Qd, r) + dot(X, Y, Qd, r, "fx-fill-orange", "Q = dG") + (R ? ring(X, Y, R, r, "fx-line-blue") : ""),
    });
    const found = R && same(R, Qd);
    $("#ec-info").innerHTML = `<div class="kv"><span class="k">G</span><span class="v">${fmtPt(C.pts[G])}</span><span class="k">Q</span><span class="v hl">${fmtPt(Qd)}</span><span class="k">${T("已尝试", "Tried")}</span><span class="v">${bruteK ? `${bruteK}G = ${fmtPt(R)}` : "—"}</span></div>
      <div id="ec-msg"></div>
      <div class="demo-meta">${found
        ? T(`找到了：d = ${bruteK}，数了 ${bruteK} 步。这条曲线只有 ${C.n} 个点，平均约 ${Math.round(C.n / 2)} 步。secp256k1 有约 1.16 × 10⁷⁷ 个点：这样数平均要 5.8 × 10⁷⁶ 步，最聪明的已知算法（Pollard ρ）也要约 2¹²⁸ 步。`, `Found it: d = ${bruteK}, after ${bruteK} steps. This curve has only ${C.n} points, so about ${Math.round(C.n / 2)} steps on average. secp256k1 has about 1.16 × 10⁷⁷ points: counting like this would average 5.8 × 10⁷⁶ steps, and even the cleverest known algorithm (Pollard's rho) needs about 2¹²⁸.`)
        : T("Q 的位置不会透露 d 的大小：只能一步步数，或者去猜。", "Q's position reveals nothing about the size of d: you can only count step by step, or guess.")}</div>`;
  }

  function render() {
    stop();
    if (G == null || G >= C.pts.length) G = defaultG();
    if (selP == null || selP >= C.pts.length) { selP = G; selQ = C.index.get(`${addPts(C.pts[G], C.pts[G], C.p).R.x},${addPts(C.pts[G], C.pts[G], C.p).R.y}`); }
    if (mode === "add") renderAdd(); else if (mode === "walk") renderWalk(); else renderDlog();
  }
  $("#ec-svg").addEventListener("click", (e) => {
    const c = e.target.closest && e.target.closest("[data-i]");
    if (!c) return;
    const i = +c.getAttribute("data-i");
    if (mode === "add") {
      if (clickTurn === 0) { selP = i; selQ = i; } else selQ = i;
      clickTurn = 1 - clickTurn;
      setSel($("#ec-p"), selP); setSel($("#ec-q"), selQ); drawAdd();
    } else if (mode === "walk") { stop(); G = i; resetWalk(); }
  });
  onSeg(root, "ecp", (v) => { C = makeCurve(+v); G = null; selP = null; clickTurn = 0; render(); });
  onSeg(root, "ecm", (v) => { mode = v; clickTurn = 0; render(); });
  render();
}
