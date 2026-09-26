// Inline demo · covenants-lamport — Lamport bit commitments, the building block of BitVM, with real SHA-256.
// For each bit i the prover picks two random 32-byte secrets x_i0, x_i1 and publishes h_ib = SHA256(x_ib).
// Revealing x_ib "signs" bit i = b. Each reveal is checked by a real Script run (runScript):
//   OP_IF OP_SHA256 <h_i1> OP_EQUALVERIFY OP_1 OP_ELSE OP_SHA256 <h_i0> OP_EQUALVERIFY OP_0 OP_ENDIF
// Revealing both secrets for one bit (equivocation) lets anyone satisfy the penalty script
//   OP_SHA256 <h_i0> OP_EQUALVERIFY OP_SHA256 <h_i1> OP_EQUAL   → the challenger takes the prover's deposit.
import * as B from "./_btc.js";
import { slider, esc } from "./_viz.js";

const NBITS = 8;
const O = B.OP;
const op = (...c) => Uint8Array.from(c);
const commitScript = (h0, h1) => B.concat(op(O.OP_IF, O.OP_SHA256), B.pushData(h1), op(O.OP_EQUALVERIFY, O.OP_1, O.OP_ELSE, O.OP_SHA256), B.pushData(h0), op(O.OP_EQUALVERIFY, O.OP_0, O.OP_ENDIF));
const penaltyScript = (h0, h1) => B.concat(op(O.OP_SHA256), B.pushData(h0), op(O.OP_EQUALVERIFY, O.OP_SHA256), B.pushData(h1), op(O.OP_EQUAL));
const bitsOf = (v) => Array.from({ length: NBITS }, (_, i) => (v >> (NBITS - 1 - i)) & 1);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔏 ${T("Lamport 比特承诺：BitVM 的积木", "Lamport bit commitments: BitVM's building block")} <small>${T("真实 SHA-256 + 真实脚本执行", "real SHA-256 + real Script runs")}</small></div>
    <div class="demo-block">${slider("lp-v", T("证明者声称的计算结果（8 比特）", "The result the prover claims (8 bits)"), 0, 255, 1, 42)}</div>
    <div class="demo-btns">
      <button class="demo-btn" id="lp-new">🎲 ${T("重新生成 16 个秘密", "New set of 16 secrets")}</button>
      <button class="demo-btn" id="lp-sign">✍️ ${T("公开对应的秘密（签名）", "Reveal the matching secrets (sign)")}</button>
      <button class="demo-btn" id="lp-cheat">😈 ${T("作弊：第 3 位两个秘密都公开", "Cheat: reveal both secrets for bit 3")}</button>
      <button class="demo-btn" id="lp-forge">✂️ ${T("再签一个不同的数", "Sign a second, different value")}</button>
    </div>
    <div id="lp-grid" style="overflow-x:auto"></div>
    <div class="demo-log" id="lp-log"></div>
    <div class="stat-row" id="lp-size"></div>
    <p class="demo-tip">${T("每一位都有两把“锁”：公开 x₀ 就等于签了 0，公开 x₁ 就等于签了 1，脚本用 OP_SHA256 当场验证。点“作弊”后，两个秘密同时出现在链上，任何挑战者都能满足惩罚脚本、拿走押金。再点“再签一个不同的数”：凡是两次签名不同的位，两个秘密都泄露了——这就是它只能用一次的原因。", "Each bit has two locks: revealing x₀ signs a 0, revealing x₁ signs a 1, and the script checks it on the spot with OP_SHA256. Press “cheat” and both secrets appear on chain, so any challenger can satisfy the penalty script and take the deposit. Then press “sign a second value”: wherever the two values differ, both secrets leak — which is why this signature is strictly one-time.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let keys = null, revealed = null, log = [];

  function newKeys() {
    keys = Array.from({ length: NBITS }, () => {
      const x0 = B.randomBytes(32), x1 = B.randomBytes(32);
      return { x0, x1, h0: B.sha256(x0), h1: B.sha256(x1) };
    });
    revealed = keys.map(() => ({ 0: false, 1: false }));
    log = [{ cls: "ok", text: T("承诺已发布：16 个哈希（每位两个）写进了脚本。秘密本身只有证明者知道。", "Commitment published: 16 hashes (two per bit) are written into the script. Only the prover knows the secrets.") }];
    draw();
  }
  const verifyBit = (i, b) => {
    const k = keys[i];
    const r = B.runScript(commitScript(k.h0, k.h1), { stack: [b ? k.x1 : k.x0, b ? Uint8Array.of(1) : new Uint8Array(0)] });
    const fine = !r.error || /top of the stack/.test(r.error); // a committed 0 leaves an empty (false) item — the value, not a failure
    return { fine, value: r.stack.length ? (r.stack[r.stack.length - 1] === "01" ? 1 : 0) : null, err: r.error };
  };
  function sign(v, label) {
    const bits = bitsOf(v);
    const vals = bits.map((b, i) => { revealed[i][b] = true; return verifyBit(i, b); });
    const allOk = vals.every((x) => x.fine);
    const got = vals.map((x) => x.value).join("");
    log.push({ cls: allOk ? "ok" : "bad", text: `${label}: ${T("8 次脚本验证", "8 Script checks")} ${allOk ? "✓" : "✗"} → ${T("链上读出的比特", "bits read on chain")} ${got} = ${parseInt(got, 2)}` });
    return bits;
  }
  function draw() {
    const cell = (k, i, b) => {
      const on = revealed[i][b];
      return `<td style="padding:3px 6px;font-family:var(--mono);font-size:11.5px;${on ? "background:var(--orange-soft);" : ""}">${on ? "x=" + B.hex(b ? k.x1 : k.x0).slice(0, 8) + "…" : "h=" + B.hex(b ? k.h1 : k.h0).slice(0, 8) + "…"}</td>`;
    };
    const both = revealed.map((r) => r[0] && r[1]);
    $("#lp-grid").innerHTML = `<table style="border-collapse:collapse;width:100%;font-size:12.5px">
      <tr><th style="text-align:left">${T("位", "bit")}</th><th style="text-align:left">${T("“0”的锁", "lock for 0")}</th><th style="text-align:left">${T("“1”的锁", "lock for 1")}</th><th></th></tr>
      ${keys.map((k, i) => `<tr><td>${i}</td>${cell(k, i, 0)}${cell(k, i, 1)}<td>${both[i] ? `<span class="tag bad">${T("两个都泄露", "both leaked")}</span>` : revealed[i][0] || revealed[i][1] ? `<span class="tag ok">${revealed[i][1] ? 1 : 0}</span>` : ""}</td></tr>`).join("")}
    </table>`;
    $("#lp-log").innerHTML = log.map((l) => `<div class="${l.cls}">${esc(l.text)}</div>`).join("");
    const n = 256;
    $("#lp-size").innerHTML = `
      <div class="stat"><div class="k">${T("签 256 比特的公钥", "Public key for 256 bits")}</div><div class="v">${(2 * n * 32).toLocaleString("en-US")} B</div><div class="s">2 × 256 × 32</div></div>
      <div class="stat"><div class="k">${T("签 256 比特的签名", "Signature for 256 bits")}</div><div class="v">${(n * 32).toLocaleString("en-US")} B</div><div class="s">256 × 32</div></div>
      <div class="stat"><div class="k">${T("对比 Schnorr 签名", "vs. a Schnorr signature")}</div><div class="v acc">64 B</div><div class="s">${T("约 128 倍", "about 128× smaller")}</div></div>`;
  }

  $("#lp-v").addEventListener("input", () => { $("#lp-v-v").textContent = `${+$("#lp-v").value} = ${bitsOf(+$("#lp-v").value).join("")}₂`; });
  $("#lp-new").addEventListener("click", newKeys);
  $("#lp-sign").addEventListener("click", () => { sign(+$("#lp-v").value, T("证明者签名", "Prover signs")); draw(); });
  $("#lp-cheat").addEventListener("click", () => {
    const k = keys[3];
    revealed[3][0] = revealed[3][1] = true;
    const r = B.runScript(penaltyScript(k.h0, k.h1), { stack: [k.x1, k.x0] });
    log.push({ cls: "bad", text: T("证明者在两笔交易里对第 3 位说了两个不同的值。", "The prover claimed two different values for bit 3 in two transactions.") });
    log.push({ cls: r.ok ? "ok" : "bad", text: T("挑战者运行惩罚脚本 OP_SHA256 <h₀> OP_EQUALVERIFY OP_SHA256 <h₁> OP_EQUAL：", "The challenger runs the penalty script OP_SHA256 <h₀> OP_EQUALVERIFY OP_SHA256 <h₁> OP_EQUAL: ") + (r.ok ? T("通过 ✓ → 押金归挑战者", "valid ✓ → the deposit goes to the challenger") : T("失败 ✗", "failed ✗") + " " + r.error) });
    draw();
  });
  $("#lp-forge").addEventListener("click", () => {
    const v1 = +$("#lp-v").value, v2 = (v1 ^ 0b10110) & 255;
    sign(v1, T("第一次签名", "First signature"));
    sign(v2, T(`第二次签名（${v2}）`, `Second signature (${v2})`));
    const leaked = revealed.filter((r) => r[0] && r[1]).length;
    log.push({ cls: "warn", text: T(`现在有 ${leaked} 位的两个秘密都公开了，Mallory 可以自己拼出 2^${leaked} = ${2 ** leaked} 个不同数字的“有效签名”。`, `Now ${leaked} bits have both secrets public, so Mallory can assemble “valid signatures” for 2^${leaked} = ${2 ** leaked} different values.`) });
    draw();
  });
  $("#lp-v-v").textContent = `42 = ${bitsOf(42).join("")}₂`;
  newKeys();
}
