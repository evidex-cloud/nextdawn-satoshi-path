// Main demo · data-on-chain — what does it cost to put N bytes on chain, and which rule set lets it through?
// Three channels, sized byte-by-byte from real serialization rules:
//  • witness (inscription): commit tx (1 P2WPKH in, 1 P2TR out, 1 P2WPKH change) + reveal tx whose tapscript holds the
//    envelope OP_FALSE OP_IF "ord" 01 <type> OP_0 <≤520-byte pushes> OP_ENDIF — witness bytes weigh 1 WU each;
//  • OP_RETURN: one output carrying all bytes — 4 WU each; never enters the UTXO set;
//  • fake outputs: 32 data bytes per P2TR-looking output (43 vB each, 330-sat dust each) — unspendable, stay in the UTXO set forever.
import { VSIZE } from "./_btc.js";
import { barChart, seg, onSeg, slider, tex, typeset } from "./_viz.js";
import { PRICE_USD } from "./_cast.js";

const vi = (n) => (n < 0xfd ? 1 : n <= 0xffff ? 3 : 5);
const pushLen = (n) => (n === 0 ? 1 : n < 76 ? 1 + n : n <= 255 ? 2 + n : n <= 65535 ? 3 + n : 5 + n);
const CT = "text/plain;charset=utf-8".length;
export function witnessCost(N) {
  let env = 1 + 1 + 4 + 2 + (1 + CT) + 1 + 1; // OP_FALSE OP_IF push"ord" push01 push(type) OP_0 … OP_ENDIF
  for (let left = N; left > 0; left -= 520) env += pushLen(Math.min(520, left));
  const L = 34 + env; // <32-byte key> OP_CHECKSIG + envelope
  const base = 94, wit = 2 + 1 + (1 + 64) + vi(L) + L + (1 + 33);
  const commit = VSIZE.overhead.P2WPKH + VSIZE.input.P2WPKH + VSIZE.output.P2TR + VSIZE.output.P2WPKH;
  const revealW = 4 * base + wit;
  return { vb: commit + Math.ceil(revealW / 4), weight: revealW + commit * 4, maxTxW: revealW, utxo: 0, dust: 0 };
}
export function opReturnCost(N) {
  const script = 1 + pushLen(N), out = 8 + vi(script) + script;
  const vb = VSIZE.overhead.P2WPKH + VSIZE.input.P2WPKH + VSIZE.output.P2WPKH + out;
  return { vb, weight: vb * 4, maxTxW: vb * 4, utxo: 0, dust: 0, script };
}
export function fakeCost(N) {
  const k = Math.ceil(N / 32), vb = VSIZE.overhead.P2WPKH + VSIZE.input.P2WPKH + VSIZE.output.P2WPKH + VSIZE.output.P2TR * k;
  return { vb, weight: vb * 4, maxTxW: vb * 4, utxo: k, dust: 330 * k };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRESETS = [[80, T("80 B 短消息", "80 B note")], [144, T("144 B 桥数据", "144 B bridge data")], [1000, "1 kB"], [50000, T("50 kB 图片", "50 kB image")], [390000, T("390 kB 上限附近", "390 kB near the cap")]];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧾 ${T("把 N 个字节放上链：三条路的价钱", "Putting N bytes on chain: the price of three routes")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("数据大小", "Data size")}</div>
      ${seg("dc-pre", PRESETS.map(([v, l]) => [String(v), l]), "144")}
      ${slider("dc-n", T("或者拖动（字节，对数刻度）", "or drag (bytes, log scale)"), 0, 100, 1, 36)}
    </div>
    <div class="demo-grid">
      <div class="demo-block">${slider("dc-r", T("费率（聪/vB）", "Fee rate (sat/vB)"), 1, 100, 1, 5)}</div>
      <div class="demo-block">
        <div class="demo-label">${T("用哪套规则判断“能不能过”", "Which rule set decides “does it get through”")}</div>
        ${seg("dc-pol", [["core30", T("Core 30 默认", "Core 30 defaults")], ["old", T("2025 年前默认", "pre-2025 defaults")], ["strict", T("严格过滤（示意）", "strict filter (illustrative)")], ["bip110", T("BIP-110 规则（已失败）", "BIP-110 rules (failed)")]], "core30")}
      </div>
    </div>
    <div id="dc-chart"></div>
    <div id="dc-table"></div>
    <div id="dc-math"></div>
    <p class="demo-tip">${T("先看 144 字节：OP_RETURN 最便宜，可在“2025 年前默认”下它过不了，剩下的路是两笔交易的铭文，或者永久留在 UTXO 集里的假输出。再把数据调到 50 kB：见证数据便宜约 4 倍。切到 BIP-110：铭文和大 OP_RETURN 都变成无效，假输出却照样有效。", "Start at 144 bytes: OP_RETURN is cheapest, but the pre-2025 defaults won't relay it, leaving a two-transaction inscription or fake outputs that sit in the UTXO set forever. Then go to 50 kB: witness data is about 4× cheaper. Switch to BIP-110: inscriptions and large OP_RETURNs become invalid, yet fake outputs stay perfectly valid.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const toN = (s) => Math.round(10 ** (1 + (s / 100) * (Math.log10(390000) - 1)));
  const fromN = (N) => Math.round(((Math.log10(N) - 1) / (Math.log10(390000) - 1)) * 100);
  let N = 144, pol = "core30";

  function verdict(ch, N, c) {
    // returns [ok, text]
    if (c.maxTxW > 400000) return [false, T("超过 400,000 WU 的标准交易上限，只能找矿池直接打包", "over the 400,000 WU standard-transaction cap; only a pool accepting it directly can mine it")];
    if (pol === "core30") return ch === "op" && N > 100000 ? [false, T("超过 100,000 字节", "over 100,000 bytes")] : [true, T("默认转发", "relayed by default")];
    if (pol === "old") return ch === "op" && N > 80 ? [false, T("OP_RETURN 超过 80 字节，不转发", "OP_RETURN over 80 bytes: not relayed")] : [true, T("默认转发", "relayed by default")];
    if (pol === "strict") {
      if (ch === "op" && N > 80) return [false, T("OP_RETURN 超过 80 字节，不转发", "OP_RETURN over 80 bytes: not relayed")];
      if (ch === "wit") return [false, T("识别出铭文信封，不转发（但矿工仍可打包）", "inscription envelope detected: not relayed (miners may still include it)")];
      return [true, T("看起来就是普通输出，过滤器认不出", "looks like ordinary outputs; the filter can't tell")];
    }
    // bip110 (consensus-level, failed in Aug 2026)
    if (ch === "wit") return [false, T("共识无效：tapscript 里禁用 OP_IF，且单个推送 ≤ 256 字节", "consensus-invalid: OP_IF banned in tapscript and pushes ≤ 256 bytes")];
    if (ch === "op" && c.script > 83) return [false, T("共识无效：OP_RETURN 脚本 > 83 字节", "consensus-invalid: OP_RETURN script > 83 bytes")];
    return [true, T("仍然有效：34 字节的输出脚本不违反任何一条规则", "still valid: a 34-byte output script breaks no rule")];
  }

  function run() {
    const r = +$("#dc-r").value;
    $("#dc-r-v").textContent = r + " sat/vB";
    $("#dc-n-v").textContent = N.toLocaleString("en-US") + " B";
    const rows = [
      ["wit", T("见证（铭文）", "Witness (inscription)"), witnessCost(N), T("区块数据，可被剪枝节点删除", "block data; pruned nodes can delete it")],
      ["op", "OP_RETURN", opReturnCost(N), T("区块数据，从不进入 UTXO 集", "block data; never enters the UTXO set")],
      ["fake", T("假输出（伪装成公钥）", "Fake outputs (posing as keys)"), fakeCost(N), T("永久留在每个节点的 UTXO 集里", "stays in every node's UTXO set forever")],
    ];
    const usd = (sats) => ((sats * PRICE_USD) / 1e8).toLocaleString("en-US", { maximumFractionDigits: 2 });
    $("#dc-chart").innerHTML = barChart({
      bars: rows.map(([k, l, c], i) => ({ label: l, value: c.vb * r + c.dust, cls: [0, 1, 3][i] })),
      H: 190, yfmt: (v) => (v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : v >= 1e3 ? (v / 1e3).toFixed(0) + "k" : String(Math.round(v))),
    });
    $("#dc-table").innerHTML = `<div class="table-wrap"><table><thead><tr><th>${T("路线", "Route")}</th><th>vB</th><th>${T("手续费 + 粉尘", "fee + dust")}</th><th>${T("新增 UTXO", "new UTXOs")}</th><th>${T("这套规则下", "under these rules")}</th></tr></thead><tbody>${rows.map(([k, l, c, note]) => {
      const [ok, why] = verdict(k, N, c);
      const cost = Math.round(c.vb * r + c.dust);
      return `<tr><td><b>${l}</b><br><small>${note}</small></td><td>${Math.ceil(c.vb).toLocaleString("en-US")}<br><small>${(c.vb / N).toFixed(2)} vB/B</small></td><td>${cost.toLocaleString("en-US")} ${T("聪", "sats")}<br><small>≈ ${usd(cost)} ${T("美元（示意价）", "USD (illustrative)")}</small></td><td>${c.utxo.toLocaleString("en-US")}${c.dust ? `<br><small>${T("锁死", "locks")} ${c.dust.toLocaleString("en-US")} ${T("聪", "sats")}</small>` : ""}</td><td><span class="tag ${ok ? "ok" : "bad"}">${ok ? T("能过", "passes") : T("不能", "blocked")}</span><br><small>${why}</small></td></tr>`;
    }).join("")}</tbody></table></div>`;
    // break-even between inscription and OP_RETURN
    let be = 1; while (be < 5000 && witnessCost(be).vb > opReturnCost(be).vb) be++;
    const w = rows[0][2].vb, o = rows[1][2].vb;
    $("#dc-math").innerHTML = tex(`\\frac{\\text{OP\\_RETURN}}{\\text{${T("见证", "witness")}}} = \\frac{${Math.ceil(o).toLocaleString("en-US")}\\ \\text{vB}}{${Math.ceil(w).toLocaleString("en-US")}\\ \\text{vB}} \\approx ${(o / w).toFixed(2)}\\times`, true) +
      `<div class="demo-meta">${T(`铭文要两笔交易（提交 + 揭示），固定开销约 ${Math.round(witnessCost(1).vb - opReturnCost(1).vb)} vB，所以数据少于约 ${be} 字节时 OP_RETURN 更便宜；超过之后，见证的 4 倍折扣占上风，比值逼近 4。`, `An inscription needs two transactions (commit + reveal), about ${Math.round(witnessCost(1).vb - opReturnCost(1).vb)} vB of fixed overhead, so below roughly ${be} bytes OP_RETURN is cheaper; above that the witness discount wins and the ratio approaches 4.`)}</div>`;
    typeset($("#dc-math"));
  }
  onSeg(root, "dc-pre", (v) => { N = +v; $("#dc-n").value = fromN(N); run(); });
  onSeg(root, "dc-pol", (v) => { pol = v; run(); });
  $("#dc-n").addEventListener("input", () => { N = toN(+$("#dc-n").value); run(); });
  $("#dc-r").addEventListener("input", run);
  $("#dc-n").value = fromN(N);
  run();
}
