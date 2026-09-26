// Inline demo · descriptors-policy — from a spending POLICY to Miniscript to real Script, then spend it.
// Four policies (single key, 2-of-3, inheritance, decaying multisig) with a hand-checked Miniscript compilation each.
// Every spending path builds its witness with REAL secp256k1 ECDSA signatures and runs through the traced interpreter
// (runScript), so you can watch OP_CHECKMULTISIG, OP_IFDUP/OP_NOTIF and OP_CHECKSEQUENCEVERIFY decide.
import * as B from "./_btc.js";
import { seg, onSeg, slider, esc } from "./_viz.js";

const KEYS = ["A", "B", "C", "H"];
const LABEL = { A: { zh: "Alice 的硬件钱包", en: "Alice's hardware wallet" }, B: { zh: "备用硬件钱包", en: "backup hardware wallet" }, C: { zh: "哥哥保管的钥匙", en: "key held by Alice's brother" }, H: { zh: "继承人（哥哥）的恢复钥匙", en: "heir's recovery key (Alice's brother)" } };

const POLICIES = {
  single: { policy: "pk(A)", ms: "pk(A)", asm: "<A> OP_CHECKSIG", older: 0,
    paths: [{ id: "a", sig: ["A"], wit: (s) => [s.A] }] },
  multi: { policy: "thresh(2,pk(A),pk(B),pk(C))", ms: "multi(2,A,B,C)", asm: "OP_2 <A> <B> <C> OP_3 OP_CHECKMULTISIG", older: 0,
    paths: [
      { id: "ab", sig: ["A", "B"], wit: (s) => [new Uint8Array(0), s.A, s.B] },
      { id: "bc", sig: ["B", "C"], wit: (s) => [new Uint8Array(0), s.B, s.C] },
      { id: "ba", sig: ["B", "A"], bad: "order", wit: (s) => [new Uint8Array(0), s.B, s.A] },
      { id: "a", sig: ["A"], bad: "one", wit: (s) => [new Uint8Array(0), s.A, new Uint8Array(0)] },
    ] },
  inherit: { policy: "or(99@pk(A),1@and(pk(H),older(52560)))", ms: "or_d(pk(A),and_v(v:pk(H),older(52560)))",
    asm: "<A> OP_CHECKSIG OP_IFDUP OP_NOTIF <H> OP_CHECKSIGVERIFY 52560 OP_CHECKSEQUENCEVERIFY OP_ENDIF", older: 52560,
    paths: [
      { id: "a", sig: ["A"], wit: (s) => [s.A] },
      { id: "h", sig: ["H"], timed: true, wit: (s) => [s.H, new Uint8Array(0)] },
    ] },
  decay: { policy: "or(9@thresh(2,pk(A),pk(B),pk(C)),1@and(pk(H),older(26280)))", ms: "or_d(multi(2,A,B,C),and_v(v:pk(H),older(26280)))",
    asm: "OP_2 <A> <B> <C> OP_3 OP_CHECKMULTISIG OP_IFDUP OP_NOTIF <H> OP_CHECKSIGVERIFY 26280 OP_CHECKSEQUENCEVERIFY OP_ENDIF", older: 26280,
    paths: [
      { id: "ab", sig: ["A", "B"], wit: (s) => [new Uint8Array(0), s.A, s.B] },
      { id: "h", sig: ["H"], timed: true, wit: (s) => [s.H, new Uint8Array(0), new Uint8Array(0), new Uint8Array(0)] },
    ] },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  // public teaching keys (never use): d = SHA256(label) mod n
  const priv = {}, pub = {};
  for (const k of KEYS) { priv[k] = B.mod(B.bytesToBig(B.sha256(B.utf8("Satoshi Path miniscript teaching key " + k))), B.CURVE.n); pub[k] = B.pubkeyBytes(B.pointMul(priv[k])); }
  const z = B.sha256(B.utf8("Satoshi Path · stand-in sighash for the miniscript demo"));
  const sigs = {};
  for (const k of KEYS) sigs[k] = B.concat(B.derEncode(B.ecdsaSign(z, priv[k])), Uint8Array.of(1));
  const checkSig = (sig, pk) => {
    if (!sig.length) return false;
    try { return B.ecdsaVerify(z, B.derDecode(sig.slice(0, -1)), B.parsePubkey(pk)); } catch { return false; }
  };
  const note = (n) => en || !n ? n : n.replace("signature valid ✓", "签名有效 ✓").replace("signature invalid ✗", "签名无效 ✗")
    .replace("branch taken", "进入分支").replace("branch skipped", "跳过分支").replace("skipped (inside false branch)", "跳过（处在不执行的分支里）")
    .replace(/(\d+)\/(\d+) signatures matched.*$/, "$1/$2 个签名匹配（另弹出一个占位元素：差一错误）").replace(/relative age (\d+) ≥ (\d+) ✓/, "相对时间 $1 ≥ $2 ✓");
  const pathName = (p) => {
    if (p.bad === "order") return T("B、A（顺序颠倒）", "B, A (wrong order)");
    if (p.bad === "one") return T("只有 A", "A alone");
    if (p.timed) return T("继承人 H（时间锁路径）", "heir H (timelocked path)");
    return p.sig.join(" + ");
  };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧩 ${T("策略 → Miniscript → Script → 真签名执行", "Policy → Miniscript → Script → run with real signatures")}</div>
    <div class="demo-block">${seg("pol", [["single", T("单钥", "Single key")], ["multi", "2-of-3"], ["inherit", T("继承", "Inheritance")], ["decay", T("衰减多签", "Decaying multisig")]], "inherit")}</div>
    <div class="kv" id="dp-kv"></div>
    <div class="demo-block"><div class="demo-label">${T("花费路径", "Spending path")}</div><div id="dp-paths"></div></div>
    <div class="demo-block" id="dp-age-box">${slider("dp-age", T("币已确认的区块数（≈ 天数 × 144）", "Blocks since the coin confirmed (≈ days × 144)"), 0, 60000, 120, 30000)}</div>
    <div id="dp-res"></div>
    <div id="dp-trace"></div>
    <p class="demo-tip">${T("选“继承”，走继承人路径：币龄不到 52,560 块（约一年）时，OP_CHECKSEQUENCEVERIFY 拒绝；拖过一年就通过。注意继承人路径的见证里有一个空元素：它让 Alice 的 OP_CHECKSIG 返回“假”，脚本才会拐进时间锁分支。", "Pick “Inheritance” and take the heir's path: while the coin is younger than 52,560 blocks (about a year) OP_CHECKSEQUENCEVERIFY refuses; slide past a year and it passes. Notice the empty element in the heir's witness: it makes Alice's OP_CHECKSIG return false so the script falls into the timelocked branch.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let pol = "inherit", pathIdx = 0;

  function render() {
    const P = POLICIES[pol];
    const asmReal = P.asm.replace(/<([ABCH])>/g, (_, k) => B.hex(pub[k]));
    const script = B.assemble(asmReal);
    $("#dp-kv").innerHTML = `
      <span class="k">${T("策略（人写的）", "Policy (what a human writes)")}</span><span class="v">${esc(P.policy)}</span>
      <span class="k">Miniscript</span><span class="v hl">${esc(P.ms)}</span>
      <span class="k">Script</span><span class="v">${esc(P.asm)}</span>
      <span class="k">${T("描述符", "Descriptor")}</span><span class="v">wsh(${esc(P.ms)})</span>
      <span class="k">${T("见证脚本", "Witness script")}</span><span class="v">${script.length} ${T("字节", "bytes")} → P2WSH ${B.p2wshAddress(script).slice(0, 16)}…</span>
      <span class="k">${T("钥匙", "Keys")}</span><span class="v">${KEYS.filter((k) => P.asm.includes("<" + k + ">")).map((k) => `${k} = ${LABEL[k][en ? "en" : "zh"]}`).join(" · ")}</span>`;
    $("#dp-paths").innerHTML = `<div class="demo-btns">${P.paths.map((p, i) => `<button class="demo-btn" data-path="${i}" ${i === pathIdx ? 'style="border-color:var(--orange)"' : ""}>${pathName(p)}</button>`).join("")}</div>`;
    root.querySelectorAll("[data-path]").forEach((b) => b.addEventListener("click", () => { pathIdx = +b.dataset.path; render(); }));
    const p = P.paths[Math.min(pathIdx, P.paths.length - 1)];
    $("#dp-age-box").style.display = P.older ? "" : "none";
    const age = +$("#dp-age").value;
    $("#dp-age-v").textContent = `${age.toLocaleString()} ${T("块", "blocks")} ≈ ${(age / 144).toFixed(0)} ${T("天", "days")}`;
    const wit = p.wit(sigs);
    const r = B.runScript(B.parseScript(script), { stack: wit, checkSig, sequence: p.timed ? Math.min(age, 0xffff) : 0xffffffff });
    const witBytes = [...wit, script].reduce((a, it) => a + B.varint(it.length).length + it.length, B.varint(wit.length + 1).length);
    const witMax = [...wit.map((it) => (it.length ? 73 : 0)), script.length].reduce((a, l) => a + B.varint(l).length + l, 1);
    $("#dp-res").innerHTML = `<div class="stat-row">
      <div class="stat"><div class="k">${T("结果", "Result")}</div><div class="v ${r.ok ? "pos" : "neg"}">${r.ok ? T("✓ 可以花", "✓ spendable") : T("✗ 被拒绝", "✗ rejected")}</div><div class="s">${r.ok ? "" : esc(r.error)}</div></div>
      <div class="stat"><div class="k">${T("见证（本次）", "Witness (this spend)")}</div><div class="v">${witBytes} B</div><div class="s">${T("= 权重单位 WU", "= weight units (WU)")}</div></div>
      <div class="stat"><div class="k">${T("见证上限（签名按 73 字节）", "Worst-case witness (73-byte sigs)")}</div><div class="v acc">${witMax} WU</div></div>
    </div>
    <div class="demo-meta">${T("见证栈（自底向上）：", "Witness stack (bottom → top): ")}${wit.map((it) => (it.length ? `<code>&lt;sig ${Object.keys(sigs).find((k) => sigs[k] === it)}&gt;</code>` : "<code>&lt;&gt;</code>")).join(" ")}</div>`;
    $("#dp-trace").innerHTML = `<div class="table-wrap"><table><tr><th>#</th><th>${T("操作", "Op")}</th><th>${T("栈顶（右）", "Stack (top at right)")}</th><th>${T("说明", "Note")}</th></tr>` +
      r.steps.map((s, i) => `<tr><td>${i + 1}</td><td><code>${esc(s.op.replace(/<[0-9a-f]{12}…>/, (x) => { const k = KEYS.find((k) => B.hex(pub[k]).startsWith(x.slice(1, 13))); return k ? "<" + k + ">" : x; }))}</code></td><td><code>${s.stack.map((h) => (h === "" ? "∅" : h.length > 16 ? h.slice(0, 6) + "…" : h)).join(" ") || "—"}</code></td><td>${esc(note(s.note || ""))}</td></tr>`).join("") + `</table></div>`;
  }
  onSeg(root, "pol", (v) => { pol = v; pathIdx = 0; render(); });
  $("#dp-age").addEventListener("input", render);
  render();
}
