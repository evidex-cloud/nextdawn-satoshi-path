// Main demo · quantum-exposure — "What can Mallory's quantum computer see?"
// (A) pick an output type → the real bytes that sit on chain, and whether a public key is visible at rest,
//     only while spending, or never; (B) the on-spend race: P(spend still unconfirmed after t, k blocks to wait);
// (C) a portfolio exposure calculator; (D) network-wide exposure estimates from _research/facts.md §G/§G2 (labelled).
import * as B from "./_btc.js";
import { exposure as exposureOf, pStillUnconfirmed } from "./_quantum.js";
import { seg, onSeg, slider, tex, typeset, esc, texNum } from "./_viz.js";
import { ALICE, ALICE_TX, BLOCK170_TX } from "./_cast.js";

// Alice's two real public keys, taken from the witness of the signed payment to Bob
export function alicePubkeys() {
  const { tx } = B.parseTx(ALICE_TX.hex);
  return tx.inputs.map((i) => (typeof i.witness[1] === "string" ? B.unhex(i.witness[1]) : i.witness[1]));
}
// exposure class (tested in tools/test_quantum.mjs): "long" (key at rest), "short" (only while a spend is pending), "none"
const exposure = (type, reused) => exposureOf(type, { reused });

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const [pubA, pubB] = alicePubkeys();
  const leafA = B.tapLeafHash(B.concat(B.pushData(pubA.slice(1)), Uint8Array.of(B.OP.OP_CHECKSIG)));
  const leafPQ = B.tapLeafHash(B.utf8("placeholder for a future post-quantum signature leaf"));
  const p2mrRoot = B.tapBranchHash(leafA, leafPQ);
  const types = {
    P2PK: { script: B.unhex(BLOCK170_TX.prevScriptHex), addr: T("（没有地址格式：公钥本身就是锁）", "(no address format: the public key itself is the lock)"), src: T("区块 9 的币基输出，中本聪在区块 170 把它花给了 Hal Finney", "block 9's coinbase output, which Satoshi spent to Hal Finney in block 170") },
    P2PKH: { script: B.p2pkhScript(B.hash160(pubA)), addr: B.p2pkhAddress(pubA), src: T("Alice 第一把公钥的 P2PKH 形式", "Alice's first public key in P2PKH form") },
    P2WPKH: { script: B.addressInfo(ALICE.receive[0]).script, addr: ALICE.receive[0], src: T("Alice 真实的收款地址", "Alice's real receive address") },
    P2WSH: { script: B.p2wshScript(B.sha256(B.multisigScript(2, [pubA, pubB]))), addr: B.p2wshAddress(B.multisigScript(2, [pubA, pubB])), src: T("用 Alice 两把公钥做的 2-of-2 多签", "a 2-of-2 multisig of Alice's two keys") },
    P2TR: { script: B.p2trScript(B.taprootTweak(pubA.slice(1)).output32), addr: B.p2trAddress(B.taprootTweak(pubA.slice(1)).output32), src: T("Alice 第一把公钥做内部密钥的 Taproot 输出", "a Taproot output with Alice's first key as internal key") },
    P2MR: { script: B.concat(Uint8Array.of(0x52, 0x20), p2mrRoot), addr: B.segwitAddress(p2mrRoot, 2), src: T("BIP360 草案：只有脚本树的默克尔根（示意，未激活）", "BIP360 draft: only the script tree's Merkle root (illustrative, not active)") },
  };
  const visible = {
    P2PK: T("65 字节的完整公钥，就在输出里", "the full 65-byte public key, right in the output"),
    P2PKH: T("20 字节的公钥哈希（HASH160）", "a 20-byte hash of the key (HASH160)"),
    P2WPKH: T("20 字节的公钥哈希（HASH160）", "a 20-byte hash of the key (HASH160)"),
    P2WSH: T("32 字节的脚本哈希（SHA-256）", "a 32-byte hash of the script (SHA-256)"),
    P2TR: T("32 字节的输出公钥 Q（调整后的 x 坐标）", "the 32-byte output key Q (a tweaked x-coordinate)"),
    P2MR: T("32 字节的默克尔根，没有任何公钥", "a 32-byte Merkle root, no public key at all"),
  };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🛰️ ${T("Mallory 的量子计算机能看到什么？", "What can Mallory's quantum computer see?")} <small>${T("真实链上字节 · 暴露计算器", "real on-chain bytes · exposure calculator")}</small></div>
    <div class="demo-block"><div class="demo-label">${T("A · 选一种输出类型", "A · Pick an output type")}</div>
      ${seg("q-type", Object.keys(types).map((k) => [k, k === "P2MR" ? T("P2MR（提案）", "P2MR (proposed)") : k]), "P2WPKH")}
      <div style="margin-top:8px">
        <label class="demo-check"><input type="checkbox" id="q-reused"> ${T("这个地址以前花过钱（地址复用）", "This address has been spent from before (address reuse)")}</label>
      </div>
    </div>
    <div class="kv" id="q-kv"></div>
    <div class="demo-block"><div class="demo-label">${T("B · 花钱那一刻的赛跑", "B · The race at spending time")}</div>
      ${slider("q-t", T("Mallory 从公钥算出私钥要多久（分钟，假设）", "How long Mallory needs to turn a public key into a private key (minutes, hypothetical)"), 1, 240, 1, 10)}
      ${slider("q-k", T("这笔交易要等几个区块才确认（手续费越低，等得越久）", "Blocks this spend must wait to confirm (lower fee, longer wait)"), 1, 6, 1, 1)}
      <div id="q-race"></div></div>
    <div class="demo-block"><div class="demo-label">${T("C · 你的持仓暴露了多少？（BTC）", "C · How exposed is your stack? (BTC)")}</div>
      <div id="q-port"></div>
      <div class="stat-row" id="q-pstats"></div></div>
    <div class="demo-block"><div class="demo-label">${T("D · 全网估计（都只是估计，资料截至 2026 年 12 月 9 日）", "D · Network-wide estimates (all are estimates; sources as of 9 Dec 2026)")}</div>
      <div id="q-net"></div></div>
    <p class="demo-tip">${T("把类型从 P2WPKH 切到 P2TR：链上从“公钥的哈希”变成了“公钥本身”。再勾上“地址复用”，P2WPKH 也变成长期暴露。在 B 里把破解时间从 10 分钟拉到 60 分钟，看花钱途中被截胡的概率怎样从约 37% 掉到约 0.25%；再把“等几个区块”调到 3，看低手续费怎样把风险放大。", "Switch from P2WPKH to P2TR: what sits on chain changes from a hash of the key to the key itself. Tick “address reuse” and P2WPKH becomes long-exposed too. In B, drag the break time from 10 to 60 minutes and watch the chance of an in-flight theft fall from about 37% to about 0.25%; then set the wait to 3 blocks and see how a low fee multiplies the risk.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let type = "P2WPKH";
  const classTag = (c) => c === "long" ? `<span class="tag bad">${T("长期暴露：公钥静置在链上", "long exposure: key sits on chain at rest")}</span>`
    : c === "short" ? `<span class="tag hl">${T("短暂暴露：只在花钱时出现", "short exposure: key appears only while spending")}</span>`
    : `<span class="tag ok">${T("静置时没有公钥可攻击", "no public key to attack at rest")}</span>`;

  function drawA() {
    const reused = $("#q-reused").checked, t = types[type];
    const c = exposure(type, reused);
    const need = c === "long" ? T("随时对链上的公钥运行 Shor 算法，想花多久都行。", "Run Shor's algorithm on the on-chain key at leisure — no deadline.")
      : c === "short" ? T("等主人花钱，在交易确认前的几分钟里算出私钥，再用更高手续费抢先（全量 RBF 下节点会接受替换）。", "Wait for the owner to spend, derive the key in the minutes before confirmation, then outbid them (with full RBF, nodes accept the replacement).")
      : T("只看到哈希。Grover 攻击 256 位哈希仍要约 2¹²⁸ 次迭代，不可行；花费时若用的是 Schnorr 叶子，仍有短暂暴露。", "Only a hash is visible. Grover on a 256-bit hash still needs about 2¹²⁸ iterations — infeasible. A spend through a Schnorr leaf would still be short-exposed.");
    $("#q-kv").innerHTML = `
      <span class="k">${T("示例", "Example")}</span><span class="v">${esc(t.src)}</span>
      <span class="k">${T("链上锁定脚本", "On-chain locking script")}</span><span class="v hl">${B.hex(t.script)}</span>
      <span class="k">${T("地址", "Address")}</span><span class="v">${esc(t.addr)}</span>
      <span class="k">${T("量子攻击者看到的", "What the attacker sees")}</span><span class="v">${esc(visible[type])}${reused && c === "long" && type !== "P2PK" && type !== "P2TR" ? T(" + 上次花费时写进见证的完整公钥", " + the full key written into a witness by the earlier spend") : ""}</span>
      <span class="k">${T("暴露等级", "Exposure class")}</span><span class="v">${classTag(c)}</span>
      <span class="k">${T("Mallory 需要", "Mallory needs to")}</span><span class="v">${esc(need)}</span>`;
  }
  function drawB() {
    const t = +$("#q-t").value, k = +$("#q-k").value;
    $("#q-t-v").textContent = `${t} ${T("分钟", "min")}`;
    $("#q-k-v").textContent = `${k}`;
    const p = pStillUnconfirmed(t, k);
    const formula = k === 1 ? `e^{-t/10} = e^{-${t}/10}` : `\\sum_{i=0}^{${k - 1}} e^{-\\lambda}\\dfrac{\\lambda^i}{i!},\\ \\lambda = ${(t / 10).toFixed(1)}`;
    $("#q-race").innerHTML = `${tex(`P(\\text{${en ? "still unconfirmed" : "尚未确认"}}) = ${formula} \\approx ${texNum(p)}`, true)}
      <div class="bar2"><span class="lab">${T("被截胡", "raced")}</span><div class="track"><div class="fill" style="width:${(p * 100).toFixed(2)}%;background:var(--red)"></div></div><span class="val">${(p * 100).toFixed(p < 0.01 ? 3 : 1)}%</span></div>
      <div class="demo-meta">${T(`Alice 付给 Bob 的那笔交易一广播，两把公钥 ${B.short(B.hex(pubA), 5)} 和 ${B.short(B.hex(pubB), 5)} 就出现在见证里。假设它要等 ${k} 个区块才确认，那么 Mallory 若要 ${t} 分钟，得手概率约 ${(p * 100).toFixed(p < 0.01 ? 3 : 1)}%；Alice 的找零地址是新的，静置时安全。`, `The moment Alice's payment to Bob is broadcast, Alice's two public keys ${B.short(B.hex(pubA), 5)} and ${B.short(B.hex(pubB), 5)} sit in its witness. If it must wait for ${k} block(s) and Mallory needs ${t} minutes, the theft succeeds with probability ≈ ${(p * 100).toFixed(p < 0.01 ? 3 : 1)}%. Alice's change address is fresh, so it is safe at rest.`)}</div>`;
    typeset($("#q-race"));
  }
  const rows = [["P2PK", 0, false], ["P2PKH", 0.2, false], ["P2WPKH", 0.5, false], ["P2WPKH", 0.05, true], ["P2TR", 0.1, false]];
  function buildPort() {
    $("#q-port").innerHTML = `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px">
      <tr><th style="text-align:left">${T("类型", "Type")}</th><th style="text-align:left">BTC</th><th style="text-align:left">${T("复用过？", "Reused?")}</th><th style="text-align:left">${T("等级", "Class")}</th></tr>
      ${rows.map((r, i) => `<tr><td>${r[0]}</td><td><input class="demo-inp mono" style="max-width:110px;padding:4px 8px" id="q-amt${i}" type="number" min="0" step="0.01" value="${r[1]}"></td><td>${r[0] === "P2PK" || r[0] === "P2TR" ? "—" : `<input type="checkbox" id="q-re${i}"${r[2] ? " checked" : ""}>`}</td><td id="q-cl${i}"></td></tr>`).join("")}
    </table></div>`;
    rows.forEach((r, i) => { const c0 = $(`#q-re${i}`); if (c0) c0.checked = r[2]; });
    rows.forEach((r, i) => { $(`#q-amt${i}`).addEventListener("input", drawC); const cb = $(`#q-re${i}`); if (cb) cb.addEventListener("change", drawC); });
  }
  function drawC() {
    let long = 0, short = 0;
    rows.forEach((r, i) => {
      const amt = Math.max(0, +$(`#q-amt${i}`).value || 0), cb = $(`#q-re${i}`);
      const c = exposure(r[0], cb ? cb.checked : false);
      $(`#q-cl${i}`).innerHTML = c === "long" ? `<span class="tag bad">${T("长期", "long")}</span>` : `<span class="tag hl">${T("短暂", "short")}</span>`;
      if (c === "long") long += amt; else short += amt;
    });
    const tot = long + short;
    $("#q-pstats").innerHTML = `
      <div class="stat"><div class="k">${T("长期暴露", "Long-exposed")}</div><div class="v neg">${long.toFixed(3)}</div><div class="s">${tot ? ((long / tot) * 100).toFixed(0) : 0}% · ${T("迁移优先", "migrate first")}</div></div>
      <div class="stat"><div class="k">${T("只在花费时暴露", "Exposed only while spending")}</div><div class="v acc">${short.toFixed(3)}</div><div class="s">${T("别复用地址", "don't reuse addresses")}</div></div>
      <div class="stat"><div class="k">${T("合计", "Total")}</div><div class="v">${tot.toFixed(3)}</div><div class="s">BTC</div></div>`;
  }
  function drawD() {
    const supply = 20.09;
    const bars = [
      [T("P2PK 输出（Chaincode 2025）", "P2PK outputs (Chaincode, 2025)"), 1.72, 1.72, "var(--red)"],
      [T("Deloitte 估计（Chaincode 引用）", "Deloitte estimate (cited by Chaincode)"), 4, 4, "var(--orange)"],
      [T("Project Eleven（Chaincode 引用）", "Project Eleven (cited by Chaincode)"), 6.26, 6.26, "var(--orange)"],
      [T("BIP361 作者：超过 34%（作者说法）", "BIP361 authors: over 34% (author claim)"), 0.34 * supply, 0.34 * supply, "var(--purple)"],
      [T("论坛上一位节点运营者的统计：花过钱的地址（未核实）", "A node operator's forum count: spent-from addresses (unverified)"), 5.36, 5.36, "var(--muted)"],
      [T("同一统计：Taproot 输出（未核实）", "Same count: Taproot outputs (unverified)"), 0.21, 0.21, "var(--muted)"],
      [T("Chaincode 总体区间 20–50%", "Chaincode overall range 20–50%"), 4, 10, "var(--blue)"],
    ];
    $("#q-net").innerHTML = bars.map(([lab, lo, hi, col]) => `<div class="bar2"><span class="lab" style="width:150px">${esc(lab)}</span><div class="track" style="position:relative"><div class="fill" style="margin-left:${lo === hi ? 0 : (lo / supply) * 100}%;width:${((lo === hi ? lo : hi - lo) / supply) * 100}%;background:${col}"></div></div><span class="val">${lo === hi ? lo.toFixed(2) : lo + "–" + hi} M</span></div>`).join("")
      + `<div class="demo-meta">${T(`刻度 = 已开采的约 ${supply} M BTC。各家口径不同（是否计入复用地址、Taproot、交易所热钱包），不要把它们混成一个数。`, `Scale = the ~${supply} M BTC mined so far. Methods differ (whether reused addresses, Taproot or exchange hot wallets are counted), so don't merge them into one number.`)}</div>`;
  }
  onSeg(root, "q-type", (v) => { type = v; drawA(); });
  $("#q-reused").addEventListener("change", drawA);
  $("#q-t").addEventListener("input", drawB);
  $("#q-k").addEventListener("input", drawB);
  buildPort(); drawA(); drawB(); drawC(); drawD();
}
