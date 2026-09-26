// Main demo · cheat-sheet — quick calculators for the course's most-used formulas, all computed with _btc.js:
// sats ↔ BTC ↔ USD (illustrative price), fee = rate × vsize (typical sizes from B.VSIZE), subsidy / supply at any
// height (B.subsidy, B.supplyAtHeight), the whitepaper attacker probability (B.attackerSuccess), and expected
// hashes from difficulty (B.expectedHashes).
import * as B from "./_btc.js";
import { seg, onSeg, slider, tex, typeset, fmt, texNum } from "./_viz.js";
import { PAYMENT, NET_2026, PRICE_USD } from "./_cast.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const nf = (n, d = 0) => Number(n).toLocaleString("en-US", { maximumFractionDigits: d });
  const tn = (n, d = 0) => nf(n, d).replace(/,/g, "{,}");
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧮 ${T("速查计算器", "Quick calculators")} <small>${T("每个都由课程引擎现场计算", "each computed live by the course engine")}</small></div>
    <div class="demo-block">${seg("cs-tab", [["units", T("单位换算", "Units")], ["fee", T("手续费", "Fee")], ["supply", T("补贴与供应", "Subsidy & supply")], ["attack", T("攻击概率", "Attack odds")], ["hashes", T("难度与哈希", "Difficulty & hashes")]], "units")}</div>
    <div id="cs-panel" class="scn"></div>
    <p class="demo-tip">${T("每个计算器的默认值都是课程里的真实例子：Alice 的 100,000 聪、Alice 那笔 2 进 2 出的交易、2026 年 9 月的高度和难度。改一个数，看公式怎样跟着变。", "Every calculator starts from a real example in the course: Alice's 100,000 sats, Alice's two-in, two-out transaction, and the Sept 2026 height and difficulty. Change one number and watch the formula follow.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const panel = $("#cs-panel");
  const stat = (k, v, s = "", cls = "") => `<div class="stat"><div class="k">${k}</div><div class="v ${cls}">${v}</div>${s ? `<div class="s">${s}</div>` : ""}</div>`;
  const num = (id, label, value, step = "any") => `<label class="demo-label" for="${id}">${label}</label><input class="demo-inp mono" id="${id}" type="number" step="${step}" value="${value}">`;
  const val = (id, d) => { const v = parseFloat($(id).value); return isFinite(v) ? v : d; };

  const TABS = {
    units() {
      panel.innerHTML = `<div class="demo-grid">
          <div class="demo-block">${num("cs-amt", T("金额", "Amount"), PAYMENT.amount)}${seg("cs-unit", [["sat", T("聪", "sat")], ["btc", "BTC"], ["usd", "USD"]], "sat")}</div>
          <div class="demo-block">${num("cs-price", T("每 BTC 价格（美元，示意）", "Price per BTC (USD, illustrative)"), PRICE_USD)}</div>
        </div><div id="cs-o"></div>`;
      let unit = "sat";
      const run = () => {
        if (!$("#cs-amt")) return; // tab was switched away
        const a = val("#cs-amt", 0), P = Math.max(val("#cs-price", PRICE_USD), 1e-9);
        const sats = unit === "sat" ? a : unit === "btc" ? a * 1e8 : (a / P) * 1e8;
        $("#cs-o").innerHTML = `<div class="stat-row">${stat(T("聪", "sats"), nf(sats))}${stat("BTC", nf(sats / 1e8, 8))}${stat("USD", nf((sats * P) / 1e8, 2), T("按上面的示意价", "at the price above"), "acc")}</div>
          ${tex(`\\text{USD} = ${tn(sats)} \\times \\frac{${tn(P)}}{10^{8}} = ${tn((sats * P) / 1e8, 2)}`, true)}
          <div class="demo-meta">${T("示意价只为方便计算，不是行情，也不是预测。", "The illustrative price is only for easy arithmetic — not a quote and not a prediction.")}</div>`;
        typeset($("#cs-o"));
      };
      onSeg(root, "cs-unit", (v) => { unit = v; run(); });
      ["#cs-amt", "#cs-price"].forEach((s) => $(s).addEventListener("input", run));
      run();
    },
    fee() {
      const types = ["P2PKH", "P2SH-P2WPKH", "P2WPKH", "P2TR"], otypes = ["P2PKH", "P2SH", "P2WPKH", "P2WSH", "P2TR"];
      const sel = (id, list, v) => `<select class="demo-sel" id="${id}">${list.map((t) => `<option value="${t}"${t === v ? " selected" : ""}>${t}</option>`).join("")}</select>`;
      panel.innerHTML = `<div class="demo-grid">
          <div class="demo-block"><div class="demo-label">${T("输入类型", "Input type")}</div>${sel("cs-it", types, "P2WPKH")}${slider("cs-ni", T("输入个数", "Inputs"), 1, 20, 1, 2)}</div>
          <div class="demo-block"><div class="demo-label">${T("输出类型", "Output type")}</div>${sel("cs-ot", otypes, "P2WPKH")}${slider("cs-no", T("输出个数", "Outputs"), 1, 10, 1, 2)}</div>
        </div>${slider("cs-r", T("费率（聪/vB）", "Fee rate (sat/vB)"), 0.1, 100, 0.1, 5)}<div id="cs-o"></div>`;
      const run = () => {
        const it = B.VSIZE.input[$("#cs-it").value] ? $("#cs-it").value : "P2WPKH", ot = B.VSIZE.output[$("#cs-ot").value] ? $("#cs-ot").value : "P2WPKH", ni = +$("#cs-ni").value, no = +$("#cs-no").value, r = +$("#cs-r").value;
        $("#cs-ni-v").textContent = ni; $("#cs-no-v").textContent = no; $("#cs-r-v").textContent = r.toFixed(1);
        const oh = it === "P2PKH" ? B.VSIZE.overhead.P2PKH : B.VSIZE.overhead.P2WPKH;
        const vs = oh + ni * B.VSIZE.input[it] + no * B.VSIZE.output[ot], v = Math.ceil(vs), fee = Math.ceil(r * v);
        $("#cs-o").innerHTML = `${tex(`\\text{vsize} \\approx ${oh} + ${ni} \\times ${B.VSIZE.input[it]} + ${no} \\times ${B.VSIZE.output[ot]} = ${vs}\\ \\to\\ ${v}\\ \\text{vB}`, true)}
          ${tex(`\\text{fee} = ${r.toFixed(1)} \\times ${v} = ${tn(fee)}\\ \\text{sat}`, true)}
          <div class="stat-row">${stat(T("手续费", "Fee"), `${nf(fee)} sat`, `≈ USD ${nf((fee * PRICE_USD) / 1e8, 2)}`, "acc")}${stat(T("约合重量", "≈ weight"), `${nf(v * 4)} WU`)}${stat(T("最低转发费下限", "Min relay floor"), `${Math.ceil(0.1 * v)} sat`, "0.1 sat/vB", r >= 0.1 ? "pos" : "neg")}</div>
          <div class="demo-meta">${T("典型大小是估算（签名长度会差 1 字节左右）。Alice 的交易按精确字节算是 209 vB。", "Typical sizes are estimates (signature lengths vary by about a byte). Alice's transaction is exactly 209 vB by byte count.")}</div>`;
        typeset($("#cs-o"));
      };
      ["#cs-it", "#cs-ot"].forEach((s) => $(s).addEventListener("change", run));
      ["#cs-ni", "#cs-no", "#cs-r"].forEach((s) => $(s).addEventListener("input", run));
      run();
    },
    supply() {
      panel.innerHTML = `${num("cs-h", T("区块高度", "Block height"), NET_2026.height, 1)}<div id="cs-o"></div>`;
      const run = () => {
        const h = Math.max(0, Math.min(Math.floor(val("#cs-h", 0)), 20000000));
        const era = Math.floor(h / 210000), s = B.subsidy(h), sup = Number(B.supplyAtHeight(h)), max = Number(B.MAX_SUPPLY_SATS);
        const next = (era + 1) * 210000, left = next - h;
        let when = "";
        if (h >= NET_2026.height && s > 0) {
          const d = new Date(Date.parse(NET_2026.asOf + "T00:00:00Z") + (next - NET_2026.height) * 600000);
          when = `${T("按 10 分钟一块估算约", "≈ at 10 min/block:")} ${d.toISOString().slice(0, 7)}`;
        }
        const infl = sup > 0 ? (s * 52560) / sup : 0;
        $("#cs-o").innerHTML = `${tex(`\\text{subsidy}(${h}) = \\left\\lfloor \\frac{50 \\times 10^{8}}{2^{${era}}} \\right\\rfloor = ${tn(s)}\\ \\text{sat}`, true)}
          <div class="stat-row">${stat(T("时代", "Era"), era, era >= 33 ? T("补贴已为 0", "subsidy is 0") : "")}${stat(T("每块补贴", "Subsidy per block"), `${nf(s / 1e8, 8)} BTC`, "", "acc")}${stat(T("累计发行", "Issued so far"), `${nf(sup / 1e8, 2)} BTC`, `${((sup / max) * 100).toFixed(2)}% ${T("的上限", "of the cap")}`)}
          ${stat(T("年通胀（按当前补贴）", "Annual inflation (at this subsidy)"), (infl * 100).toFixed(3) + "%", `${nf(s * 52560 / 1e8, 2)} BTC / ${T("年", "yr")}`)}${s > 0 ? stat(T("下次减半", "Next halving"), nf(next), `${nf(left)} ${T("块后", "blocks away")}${when ? " · " + when : ""}`) : ""}</div>
          <div class="demo-meta">${T(`上限 = ${nf(max / 1e8, 4)} BTC（所有补贴之和）。高度 ${nf(NET_2026.height)} 是 ${NET_2026.asOf} 的快照。`, `Cap = ${nf(max / 1e8, 4)} BTC (the sum of all subsidies). Height ${nf(NET_2026.height)} is a ${NET_2026.asOf} snapshot.`)}</div>`;
        typeset($("#cs-o"));
      };
      $("#cs-h").addEventListener("input", run);
      run();
    },
    attack() {
      panel.innerHTML = `<div class="demo-grid"><div class="demo-block">${slider("cs-q", T("攻击者算力占比 q（%）", "Attacker share q (%)"), 1, 50, 1, 10)}</div><div class="demo-block">${slider("cs-z", T("确认数 z", "Confirmations z"), 0, 12, 1, 6)}</div></div><div id="cs-o"></div>`;
      const run = () => {
        const q = +$("#cs-q").value / 100, z = +$("#cs-z").value;
        $("#cs-q-v").textContent = Math.round(q * 100) + "%"; $("#cs-z-v").textContent = z;
        const P = B.attackerSuccess(q, z), cu = B.catchUpProb(q, z);
        const row = [0, 1, 2, 3, 4, 5, 6, 8, 10].map((k) => `<span class="k">z = ${k}</span><span class="v${k === z ? " hl" : ""}">${(B.attackerSuccess(q, k) * 100).toPrecision(3)}%</span>`).join("");
        $("#cs-o").innerHTML = `${tex(`P(${q.toFixed(2)}, ${z}) = ${texNum(P)}`, true)}
          <div class="stat-row">${stat(T("完整公式（白皮书 §11）", "Full formula (whitepaper §11)"), (P * 100).toPrecision(3) + "%", "", P < 0.001 ? "pos" : P > 0.1 ? "neg" : "acc")}${stat(T("只看赌徒破产部分", "Gambler's-ruin part only"), (cu * 100).toPrecision(3) + "%", tex(`(q/p)^{z}`))}</div>
          <div class="kv">${row}</div>
          <div class="demo-meta">${q >= 0.5 ? T("q ≥ 50%：攻击者迟早会追上，概率为 1。", "q ≥ 50%: the attacker catches up eventually, with probability 1.") : T("完整公式还计入了“等待期间攻击者已经偷偷挖出的块数”，所以比单纯的 (q/p)^z 大。", "The full formula also counts the blocks the attacker mined in secret while you waited, so it is larger than plain (q/p)^z.")}</div>`;
        typeset($("#cs-o"));
      };
      ["#cs-q", "#cs-z"].forEach((s) => $(s).addEventListener("input", run));
      run();
    },
    hashes() {
      panel.innerHTML = `<div class="demo-grid"><div class="demo-block">${num("cs-d", T("难度（单位 T = 10¹²）", "Difficulty (in T = 10¹²)"), NET_2026.difficultyT)}</div><div class="demo-block">${num("cs-m", T("你的矿机算力（TH/s）", "Your machine's hashrate (TH/s)"), 200)}</div></div><div id="cs-o"></div>`;
      const run = () => {
        const D = Math.max(val("#cs-d", 1), 1e-12) * 1e12, h = Math.max(val("#cs-m", 1), 1e-9) * 1e12;
        const E = B.expectedHashes(D), H = E / 600, secs = E / h;
        $("#cs-o").innerHTML = `${tex(`\\mathbb{E}[\\text{${T("哈希次数", "hashes")}}] \\approx D \\times 2^{32} = ${texNum(D)} \\times 2^{32} \\approx ${texNum(E)} \\approx 2^{${Math.log2(E).toFixed(1)}}`, true)}
          <div class="stat-row">${stat(T("隐含全网算力", "Implied network hashrate"), `${fmt(H / 1e18)} EH/s`, T("= 期望次数 / 600 秒", "= expected hashes / 600 s"), "acc")}${stat(T("约需前导零比特", "≈ leading zero bits"), Math.round(Math.log2(E)))}
          ${stat(T("你赢下一块的概率", "Your chance of the next block"), texFree(h / H), "h / H")}${stat(T("单独挖到一块的平均时间", "Average solo time to a block"), secs > 3.15e7 ? `${fmt(secs / 3.156e7)} ${T("年", "yr")}` : `${fmt(secs / 3600)} h`)}</div>
          <div class="demo-meta">${T(`默认难度 ${NET_2026.difficultyT} T 是 ${NET_2026.asOf} 的快照；最新矿机约 10–13 J/TH。`, `The default ${NET_2026.difficultyT} T is a ${NET_2026.asOf} snapshot; the best new machines run at about 10–13 J/TH.`)}</div>`;
        typeset($("#cs-o"));
      };
      ["#cs-d", "#cs-m"].forEach((s) => $(s).addEventListener("input", run));
      run();
    },
  };
  const texFree = (p) => (p >= 0.001 ? (p * 100).toPrecision(3) + "%" : p.toExponential(2));
  onSeg(root, "cs-tab", (v) => { TABS[v](); typeset(panel); });
  TABS.units();
}
