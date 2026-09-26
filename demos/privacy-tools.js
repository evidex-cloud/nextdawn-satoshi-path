// Main demo · privacy-tools — a real-ECDH silent-payment toy on secp256k1.
// Bob's scan/spend keys come from Bob's public teaching mnemonic (paths m/352'/0'/0'/1'/0 and m/352'/0'/0'/0'/0).
// The sender uses Alice's two REAL input keys (m/84'/0'/0'/0/0 and /0/1) and the real outpoints of ALICE_TX.
// It follows BIP352's core steps (input_hash, tagged hashes "BIP0352/Inputs" and "BIP0352/SharedSecret",
// P_k = B_spend + t_k·G) but it is a TEACHING version: not checked against the official test vectors, and it
// skips labels, input-eligibility rules, Taproot-input negation and the per-recipient limits.
import * as B from "./_btc.js";
import { ALICE, BOB, ALICE_TX } from "./_cast.js";
import { seg, onSeg, tex, typeset } from "./_viz.js";

const n = B.CURVE.n;

export default async function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🤫 ${T("静默支付玩具：真实的 ECDH", "Silent-payment toy: real ECDH")} <small>${T("简化版 BIP352，仅供教学", "simplified BIP352, for teaching only")}</small></div>
    <div class="demo-warn">${T("⚠️ 所有密钥都来自课程公开的教学助记词，任何人都能算出来。绝不要往这些地址发真币。", "⚠️ Every key here comes from the course's public teaching mnemonics — anyone can compute them. Never send real coins to these addresses.")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("谁来付款给 Bob？", "Who pays Bob?")}</div>
      ${seg("sp-who", [["alice", T("Alice（那两枚真实的币）", "Alice (the two real coins)")], ["alice2", T("Alice 用另外两枚币再付一次", "Alice again, with two other coins")], ["carol", T("Carol（随机密钥）", "Carol (random key)")]], "alice")}
      <div class="demo-label" style="margin-top:8px">${T("这笔交易里付给 Bob 的第几个输出 k", "Which output to Bob in this transaction, k")}</div>
      ${seg("sp-k", [["0", "k = 0"], ["1", "k = 1"], ["2", "k = 2"]], "0")}
    </div>
    <div id="sp-out"><div class="demo-meta">${T("正在从教学助记词派生密钥（PBKDF2 需要不到一秒）…", "Deriving keys from the teaching mnemonics (PBKDF2 takes under a second)…")}</div></div>
    <div class="demo-btns">
      <button class="demo-btn" id="sp-eve">🕵️ ${T("让 Eve 只用 Bob 的公开地址去扫描", "Let Eve scan with only Bob's public address")}</button>
    </div>
    <div class="demo-log" id="sp-evelog"></div>
    <p class="demo-tip">${T("对比三种付款人和不同的 k：Bob 的静态地址从头到尾没变，可链上每个输出的 bc1p 地址都不一样，而且只有 Bob 能认出并花掉它们。点 Eve 的按钮，看 Eve 为什么做不到：算出共享秘密需要 a 或 b_scan，而 Eve 两样都没有。", "Compare the three payers and different k: Bob's static address never changes, yet every on-chain output gets a different bc1p address that only Bob can recognize and spend. Press Eve's button to see why Eve can't: the shared secret needs either a or b_scan, and Eve has neither.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let who = "alice", k = 0, keys = null;

  const short = (h, m = 10) => (h.length > 2 * m + 1 ? h.slice(0, m) + "…" + h.slice(-m) : h);
  const ptHex = (P) => B.hex(B.pubkeyBytes(P));
  const outpoint = (txidHex, vout) => B.concat(B.reverse(B.unhex(txidHex)), B.u32le(vout));

  async function derive() {
    await new Promise((r) => setTimeout(r));
    const am = B.masterFromSeed(B.mnemonicToSeed(ALICE.mnemonic));
    const bm = B.masterFromSeed(B.mnemonicToSeed(BOB.mnemonic));
    const bScan = B.derivePath(bm, "m/352'/0'/0'/1'/0"), bSpend = B.derivePath(bm, "m/352'/0'/0'/0'/0");
    const { tx } = B.parseTx(ALICE_TX.hex);
    keys = {
      alice: { keys: [B.derivePath(am, "m/84'/0'/0'/0/0").priv, B.derivePath(am, "m/84'/0'/0'/0/1").priv], outs: tx.inputs.map((i) => outpoint(i.txid, i.vout)) },
      alice2: { keys: [B.derivePath(am, "m/84'/0'/0'/0/2").priv, B.derivePath(am, "m/84'/0'/0'/0/3").priv], outs: [outpoint(B.hex(B.sha256(B.utf8("alice coin 3"))), 0), outpoint(B.hex(B.sha256(B.utf8("alice coin 4"))), 1)] },
      carol: { keys: [B.randomPrivkey()], outs: [outpoint(B.hex(B.randomBytes(32)), 0)] },
      bScan, bSpend,
      spAddr: B.bech32Encode("sp", [0, ...B.convertBits(B.concat(bScan.pub, bSpend.pub), 8, 5)], "bech32m"),
    };
  }

  function compute() {
    const S = keys[who], { bScan, bSpend } = keys;
    // --- sender side ---
    const a = S.keys.reduce((x, d) => B.mod(x + d, n), 0n);
    const A = B.pointMul(a);
    const smallest = [...S.outs].sort((x, y) => (B.hex(x) < B.hex(y) ? -1 : 1))[0];
    const inputHash = B.mod(B.bytesToBig(B.taggedHash("BIP0352/Inputs", smallest, B.pubkeyBytes(A))), n);
    const t0 = performance.now();
    const Ssend = B.pointMul(B.mod(inputHash * a, n), bScan.pubPt);
    const tk = B.mod(B.bytesToBig(B.taggedHash("BIP0352/SharedSecret", B.pubkeyBytes(Ssend), B.u32be(k))), n);
    const Pk = B.pointAddFast(bSpend.pubPt, B.pointMul(tk));
    const outAddr = B.p2trAddress(B.xonly(Pk));
    // --- receiver side: only public data from the chain (A from the inputs) + Bob's private scan key ---
    const t1 = performance.now();
    const Srecv = B.pointMul(B.mod(inputHash * bScan.priv, n), A);
    const scanMs = performance.now() - t1;
    let found = -1, dk = null;
    for (let j = 0; j <= 2; j++) {
      const tj = B.mod(B.bytesToBig(B.taggedHash("BIP0352/SharedSecret", B.pubkeyBytes(Srecv), B.u32be(j))), n);
      const Pj = B.pointAddFast(bSpend.pubPt, B.pointMul(tj));
      if (Pj.x === Pk.x) { found = j; dk = B.mod(bSpend.priv + tj, n); break; }
    }
    const check = dk != null && B.pointMul(dk).x === Pk.x;
    return { a, A, inputHash, Ssend, Srecv, tk, Pk, outAddr, found, dk, check, same: Ssend.x === Srecv.x && Ssend.y === Srecv.y, ms: performance.now() - t0, scanMs };
  }

  function draw() {
    if (!keys) return;
    const r = compute(), { bScan, bSpend, spAddr } = keys;
    const payer = { alice: T("Alice（真实输入）", "Alice (real inputs)"), alice2: T("Alice（另两枚币）", "Alice (two other coins)"), carol: "Carol" }[who];
    $("#sp-out").innerHTML = `
      <div class="demo-label">① ${T("Bob 公开一个静态地址（只发布一次）", "Bob publishes one static address (once)")}</div>
      <div class="kv">
        <span class="k">B_scan</span><span class="v">${short(ptHex(bScan.pubPt))}</span>
        <span class="k">B_spend</span><span class="v">${short(ptHex(bSpend.pubPt))}</span>
        <span class="k">${T("静默支付地址", "silent-payment address")}</span><span class="v hl">${short(spAddr, 16)} (${spAddr.length} ${T("字符", "chars")})</span>
      </div>
      <div class="demo-label">② ${payer} ${T("用自己输入的私钥算出一次性输出", "derives a one-time output from the private keys of their inputs")}</div>
      <div class="kv">
        <span class="k">a = Σ ${T("输入私钥", "input keys")}</span><span class="v">${short(r.a.toString(16).padStart(64, "0"))}</span>
        <span class="k">A = a·G ${T("（链上可见）", "(visible on chain)")}</span><span class="v">${short(ptHex(r.A))}</span>
        <span class="k">input_hash</span><span class="v">${short(r.inputHash.toString(16).padStart(64, "0"))}</span>
        <span class="k">S = input_hash·a·B_scan</span><span class="v">${short(ptHex(r.Ssend))}</span>
        <span class="k">t_${k} = H(S ‖ ${k})</span><span class="v">${short(r.tk.toString(16).padStart(64, "0"))}</span>
        <span class="k">P_${k} = B_spend + t_${k}·G</span><span class="v hl">${r.outAddr}</span>
      </div>
      <div class="demo-label">③ ${T("Bob 扫描：只用链上的 A 和自己的 b_scan", "Bob scans: only A from the chain and Bob's own b_scan")}</div>
      <div class="kv">
        <span class="k">S' = input_hash·b_scan·A</span><span class="v">${short(ptHex(r.Srecv))}</span>
        <span class="k">S' = S ?</span><span class="v">${r.same ? `<span class="pill ok">${T("相等", "equal")}</span>` : `<span class="pill bad">${T("不等", "different")}</span>`}</span>
        <span class="k">${T("匹配结果", "match")}</span><span class="v">${r.found >= 0 ? `<span class="pill ok">${T(`找到了：k = ${r.found}`, `found at k = ${r.found}`)}</span>` : `<span class="pill bad">${T("没找到", "not found")}</span>`}</span>
        <span class="k">d = b_spend + t_${k}</span><span class="v">${r.check ? T("d·G = P，Bob 能花这个输出 ✓", "d·G = P, so Bob can spend it ✓") : "—"}</span>
      </div>
      ${tex(`S = \\underbrace{\\text{input\\_hash} \\cdot a}_{\\text{${T("付款人", "sender")}}} \\cdot B_{\\text{scan}} = \\text{input\\_hash} \\cdot a \\cdot b_{\\text{scan}} \\cdot G = \\underbrace{\\text{input\\_hash} \\cdot b_{\\text{scan}}}_{\\text{${T("收款人", "receiver")}}} \\cdot A`, true)}
      <div class="stat-row">
        <div class="stat"><div class="k">${T("一次扫描的椭圆曲线乘法", "One scan's EC multiplication")}</div><div class="v">${r.scanMs.toFixed(1)} ms</div><div class="s">${T("本课程的 JavaScript 引擎；每笔候选交易都要做一次", "in this course's JavaScript engine; needed once per candidate transaction")}</div></div>
        <div class="stat"><div class="k">${T("链上看到的输出", "What the chain shows")}</div><div class="v acc" style="font-size:14px">${short(r.outAddr, 12)}</div><div class="s">${T("看起来和任何 Taproot 单签输出一样", "looks like any single-key Taproot output")}</div></div>
      </div>`;
    typeset($("#sp-out"));
    $("#sp-evelog").innerHTML = "";
  }

  onSeg(root, "sp-who", (v) => { who = v; if (v === "carol" && keys) keys.carol = { keys: [B.randomPrivkey()], outs: [outpoint(B.hex(B.randomBytes(32)), 0)] }; draw(); });
  onSeg(root, "sp-k", (v) => { k = +v; draw(); });
  $("#sp-eve").addEventListener("click", () => {
    if (!keys) return;
    const r = compute();
    const guess = B.randomPrivkey();
    const Seve = B.pointMul(B.mod(r.inputHash * guess, n), r.A);
    const teve = B.mod(B.bytesToBig(B.taggedHash("BIP0352/SharedSecret", B.pubkeyBytes(Seve), B.u32be(k))), n);
    const Peve = B.pointAddFast(keys.bSpend.pubPt, B.pointMul(teve));
    $("#sp-evelog").innerHTML = `
      <div>${T("Eve 知道：B_scan、B_spend（Bob 的公开地址）和 A（链上输入的公钥）。", "Eve knows B_scan and B_spend (Bob's public address) and A (the input public keys on chain).")}</div>
      <div class="warn">${T("Eve 缺 a（付款人的私钥）也缺 b_scan（Bob 的扫描私钥），只能拿一个猜的数代替：", "Eve has neither a (the sender's private key) nor b_scan (Bob's scan key), so Eve plugs in a guess:")} ${short(guess.toString(16).padStart(64, "0"))}</div>
      <div class="bad">${T("Eve 算出的输出：", "Eve's candidate output:")} ${short(B.p2trAddress(B.xonly(Peve)), 12)} ≠ ${short(r.outAddr, 12)} — ${T("不匹配。从 B_scan 和 A 算出 S，就是椭圆曲线上的 Diffie–Hellman 难题。", "no match. Getting S from B_scan and A alone is the elliptic-curve Diffie–Hellman problem.")}</div>
      <div class="ok">${T("代价：Bob 若想让服务器代为扫描，就得把 b_scan 交给它。服务器能认出 Bob 的收款，但仍然花不了（花费还需要 b_spend）。", "Trade-off: if Bob lets a server do the scanning, Bob must hand it b_scan. The server can then see Bob's incoming payments but still can't spend them (that needs b_spend).")}</div>`;
  });
  await derive();
  draw();
}
