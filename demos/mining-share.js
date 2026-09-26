// Inline demo · mining-share — your chance of winning is your share of the hashrate.
// P(win next block) = h/H; expected blocks per day = 144·h/H; expected solo wait = 10 min × H/h;
// P(at least one block in a year) = 1 − e^(−52,560·h/H). Network hashrate defaults to ~900 EH/s (Sept 2026).
import { slider, seg, onSeg, tex, typeset, fmt } from "./_viz.js";

const PRESETS = { hobby: 12, asic: Math.log10(270e12), farm: Math.log10(5e18), pool: Math.log10(225e18) };
const REWARD = 3.125 + 0.022; // BTC per block: subsidy + typical fees (Sept 2026)

function unitH(h, en) {
  const u = [[1e21, "ZH/s"], [1e18, "EH/s"], [1e15, "PH/s"], [1e12, "TH/s"], [1e9, "GH/s"]];
  for (const [v, s] of u) if (h >= v) return `${+(h / v).toPrecision(3)} ${s}`;
  return `${+h.toPrecision(3)} H/s`;
}
function dur(min, T) {
  if (min < 120) return `${+min.toPrecision(3)} ${T("分钟", "min")}`;
  if (min < 60 * 48) return `${+(min / 60).toPrecision(3)} ${T("小时", "hours")}`;
  if (min < 60 * 24 * 730) return `${+(min / 1440).toPrecision(3)} ${T("天", "days")}`;
  return `${fmt(min / 525960)} ${T("年", "years")}`;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🎟️ ${T("你的算力占比 = 你的中奖概率", "Your share of hashrate = your odds")}</div>
    <div class="demo-block">${seg("ms-pre", [["hobby", T("爱好者小矿机", "Hobby miner")], ["asic", T("一台新款矿机", "One new ASIC")], ["farm", T("Carol 的矿场", "Carol's farm")], ["pool", T("最大矿池（约 25%）", "Largest pool (~25%)")]], "asic")}</div>
    <div class="demo-block">${slider("ms-h", T("你的算力 h（对数刻度）", "Your hashrate h (log scale)"), 9, 20.6, 0.05, PRESETS.asic.toFixed(2))}</div>
    <div class="demo-block">${slider("ms-H", T("全网算力 H（EH/s）", "Network hashrate H (EH/s)"), 400, 1200, 10, 900)}</div>
    <div class="bar2"><span class="lab">${T("你的份额", "Your share")}</span><span class="track"><span class="fill" id="ms-bar" style="background:var(--orange)"></span></span><span class="val" id="ms-pct"></span></div>
    <div class="stat-row" id="ms-stats"></div>
    <div id="ms-f"></div>
    <p class="demo-tip">${T("从“一台新款矿机”切到“Carol 的矿场”：中奖概率涨了约两万倍，但每一次出块仍是独立的抽签。再把全网算力从 900 拉到 1,200 EH/s：你什么都没变，份额却缩水了——这就是矿工在“算力军备竞赛”里的处境。", "Switch from “one new ASIC” to “Carol's farm”: the odds rise about twenty-thousandfold, yet every block is still an independent draw. Then drag network hashrate from 900 to 1,200 EH/s: you changed nothing, yet your share shrank — the miner's life in a hashrate arms race.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  function run() {
    const h = 10 ** +$("#ms-h").value, H = +$("#ms-H").value * 1e18, s = Math.min(1, h / H);
    $("#ms-h-v").textContent = unitH(h, en); $("#ms-H-v").textContent = `${$("#ms-H").value} EH/s`;
    $("#ms-bar").style.width = Math.max(0.3, s * 100) + "%";
    $("#ms-pct").textContent = s >= 1e-3 ? (s * 100).toPrecision(3) + "%" : s.toExponential(1);
    const perDay = 144 * s, pYear = 1 - Math.exp(-52560 * s);
    $("#ms-stats").innerHTML = `
      <div class="stat"><div class="k">${T("赢下一个块的概率", "Chance to win the next block")}</div><div class="v acc">${s >= 1e-3 ? (s * 100).toPrecision(3) + "%" : "1 / " + fmt(1 / s)}</div></div>
      <div class="stat"><div class="k">${T("平均每天出块", "Expected blocks per day")}</div><div class="v">${perDay >= 0.01 ? +perDay.toPrecision(3) : perDay.toExponential(1)}</div><div class="s">≈ ${fmt(perDay * REWARD)} BTC ${T("/天", "/day")}</div></div>
      <div class="stat"><div class="k">${T("独自挖到一块的平均等待", "Average solo wait for one block")}</div><div class="v">${dur(10 / s, T)}</div></div>
      <div class="stat"><div class="k">${T("一年内至少挖到一块", "At least one block within a year")}</div><div class="v ${pYear > 0.5 ? "pos" : "neg"}">${(pYear * 100).toPrecision(pYear > 0.999 ? 5 : 3)}%</div></div>`;
    $("#ms-f").innerHTML = tex(`P = \\frac{h}{H} = \\frac{${unitH(h, en).replace(" ", "\\ \\text{")}}}{${$("#ms-H").value}\\ \\text{EH/s}} ,\\qquad \\mathbb{E}[T] = 10\\ \\text{min} \\times \\frac{H}{h}`, true);
    typeset($("#ms-f"));
  }
  onSeg(root, "ms-pre", (v) => { $("#ms-h").value = PRESETS[v].toFixed(2); run(); });
  $("#ms-h").addEventListener("input", run); $("#ms-H").addEventListener("input", run);
  run();
}
