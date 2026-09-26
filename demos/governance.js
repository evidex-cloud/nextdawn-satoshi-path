// Main demo · governance — "who must agree?" A transparent rule-based teaching model of how a proposed change fares,
// given the kind of change, how it is activated, and how much support it has among miners (hashrate), economic
// nodes (exchanges, custodians, merchants) and users/holders. Six historical case studies preload the controls;
// signaling shares marked "real" come from _research/facts.md, other slider values are illustrative.
import { seg, onSeg, slider } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const CASES = {
    segwit: { kind: "uasf", core: false, h: 30, e: 65, u: 75, real: "",
      name: T("SegWit + UASF（2017）", "SegWit + UASF (2017)"),
      what: T("BIP9 的 95% 门槛卡住后，BIP148 UASF 宣布从 2017-08-01 起拒绝不发信号的区块。矿工用 BIP91 抢先锁定：SegWit 在 479,808 锁定，481,824（2017-08-24）生效。", "After BIP9's 95% threshold stalled, the BIP148 UASF declared it would reject non-signaling blocks from 2017-08-01. Miners pre-empted it with BIP91: SegWit locked in at 479,808 and activated at 481,824 (2017-08-24).") },
    sw2x: { kind: "hard", core: false, h: 85, e: 30, u: 15, real: "",
      name: T("SegWit2x 硬分叉（2017）", "SegWit2x hard fork (2017)"),
      what: T("纽约协议得到了大部分算力和许多大公司的支持，但用户和大量节点运营者拒绝。2017 年 11 月，在分叉高度之前计划被取消；模型展示的是假如照常分叉会怎样。", "The New York Agreement had most hashrate and many large companies behind it, but users and many node operators refused. The plan was cancelled in November 2017, before its fork height; the model shows what the fork would have produced.") },
    bch: { kind: "hard", core: false, h: 10, e: 10, u: 10, real: "",
      name: T("比特币现金（2017）", "Bitcoin Cash (2017)"),
      what: T("2017-08-01 分裂：478,558 是最后一个共同区块。BCH 作为一种独立的币延续至今，比特币保留了原有规则。", "Split on 2017-08-01; 478,558 was the last shared block. BCH continues as a separate coin, and Bitcoin kept its rules.") },
    taproot: { kind: "miner", core: true, h: 99, e: 90, u: 90, real: "",
      name: T("Taproot（2021）", "Taproot (2021)"),
      what: T("技术上几乎无人反对，争论只在激活方式（LOT 真或假）。Speedy Trial 90% 门槛，2021 年 6 月锁定，区块 709,632（2021-11-14）生效。", "Almost no technical opposition; the fight was over the activation method (LOT true or false). Speedy Trial at 90% locked in June 2021; active at block 709,632 on 2021-11-14.") },
    b110: { kind: "uasf", core: false, h: 2.5, e: 10, u: 20, real: "h",
      name: T("BIP-110（2026）", "BIP-110 (2026)"),
      what: T("门槛 55%，区块 961,632–963,647 强制发信号。信号峰值 2.53%。2026-08-08，执行它的链只出了 961,632 和 961,633 两个块就停摆；约 99.85% 的算力留在比特币上；2026-08-09 标为 Closed。", "55% threshold, mandatory signaling for blocks 961,632–963,647. Peak signaling 2.53%. On 2026-08-08 the enforcing chain mined only blocks 961,632 and 961,633, then stalled; about 99.85% of hashrate stayed on Bitcoin; Closed on 2026-08-09.") },
    ctv: { kind: "miner", core: false, h: 0, e: 20, u: 30, real: "h",
      name: T("CTV 激活客户端（2026）", "CTV activation client (2026)"),
      what: T("2026-02-09 发布的只含 CTV 的客户端：版本位 5、90% 门槛、信号窗口 2026-03-30 至 2027-03-30、最低激活高度 1,001,952。截至 2026-09-26，每个被跟踪的时段信号都是 0.00%。", "A CTV-only client posted 2026-02-09: version bit 5, 90% threshold, signaling window 2026-03-30 to 2027-03-30, minimum activation height 1,001,952. As of 2026-09-26, signaling was 0.00% in every tracked period.") },
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🏛️ ${T("谁必须同意？一次规则变更的命运", "Who must agree? The fate of a rule change")} <small>${T("规则透明的教学模型", "a transparent teaching model")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("历史案例（载入设置）", "Case studies (load settings)")}</div>
      ${seg("gcase", Object.entries(CASES).map(([k, c]) => [k, c.name]), "b110")}
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("改动与激活方式", "Kind of change and activation")}</div>
      ${seg("gkind", [["miner", T("软分叉 · 矿工发信号（90%）", "Soft fork · miner signaling (90%)")], ["uasf", T("软分叉 · 用户激活（强制信号）", "Soft fork · user-activated (mandatory signaling)")], ["hard", T("硬分叉 · 旗帜日", "Hard fork · flag day")]], "uasf")}
    </div>
    <label class="demo-check"><input type="checkbox" id="gv-core"> ${T("代码进入了 Bitcoin Core 的正式版本（否则只在另一个客户端里）", "The code ships in a Bitcoin Core release (otherwise only in an alternative client)")}</label>
    <div class="demo-grid-3">
      <div class="demo-block">${slider("gv-h", T("矿工：支持并执行的算力", "Miners: hashrate supporting and enforcing"), 0, 100, 0.5, 2.5)}</div>
      <div class="demo-block">${slider("gv-e", T("经济节点：执行新规则的比例", "Economic nodes enforcing the new rules"), 0, 100, 1, 10)}</div>
      <div class="demo-block">${slider("gv-u", T("用户与持有者：支持的比例", "Users and holders in favor"), 0, 100, 1, 20)}</div>
    </div>
    <div id="gv-verdict"></div>
    <div class="stepper" id="gv-steps"></div>
    <div id="gv-hist"></div>
    <details class="demo-meta"><summary>${T("这个模型怎样判定", "How this model decides")}</summary>
      <div>${T("矿工发信号的软分叉：算力 ≥ 90% 才锁定，否则维持现状。用户激活的软分叉：执行节点从截止块起拒绝不发信号的区块；算力 > 50% 则按时激活；否则若经济节点 ≥ 50%，矿工为保住币值而转向，经过一番博弈后激活；否则执行者分裂到少数派链。硬分叉：老节点永远拒绝新区块，除非几乎所有人（各方 ≥ 99%）都升级，否则必然分裂；哪条链保住“比特币”之名，看经济节点和持有者的平均支持是否过半。代码写在哪里不改变结果。", "Miner-signaled soft fork: locks in only if hashrate ≥ 90%, otherwise the status quo holds. User-activated soft fork: enforcing nodes reject non-signaling blocks from the deadline; with hashrate > 50% it activates on time; otherwise, if economic nodes ≥ 50%, miners switch to protect the coin's value and it activates after brinkmanship; otherwise the enforcers split onto a minority chain. Hard fork: old nodes reject the new blocks forever, so unless nearly everyone (every group ≥ 99%) upgrades, the chain splits; which side keeps the name depends on whether economic nodes and holders together average above 50%. Where the code was written never changes the result.")}</div>
    </details>
    <p class="demo-tip">${T("从“BIP-110”开始，把经济节点拉到 60%：同样 2.5% 的算力，结局从“执行者被困在死链上”变成“矿工被迫跟随”——这就是 2017 年与 2026 年的区别。再看“SegWit2x”：85% 的算力也没能让硬分叉成为“比特币”。最后勾选或取消“进入 Core 版本”，注意结果一点都不变。", "Start from “BIP-110” and raise economic nodes to 60%: with the same 2.5% of hashrate, the ending flips from “enforcers stranded on a dead chain” to “miners forced to follow” — the difference between 2017 and 2026. Then look at “SegWit2x”: 85% of hashrate did not make a hard fork “bitcoin”. Finally toggle “ships in a Core release” and notice that the outcome doesn't change at all.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let kind = "uasf", cas = "b110";

  const setSeg = (name, v) => root.querySelectorAll(`[data-seg="${name}"] button`).forEach((b) => b.classList.toggle("on", b.dataset.v === v));
  function load(k) {
    const c = CASES[k]; cas = k; kind = c.kind;
    setSeg("gkind", kind); setSeg("gcase", k);
    $("#gv-core").checked = c.core; $("#gv-h").value = String(c.h); $("#gv-e").value = String(c.e); $("#gv-u").value = String(c.u);
    run();
  }
  onSeg(root, "gcase", (v) => load(v));
  onSeg(root, "gkind", (v) => { kind = v; cas = ""; setSeg("gcase", ""); run(); });
  ["#gv-h", "#gv-e", "#gv-u"].forEach((s) => $(s).addEventListener("input", () => { cas = ""; setSeg("gcase", ""); run(); }));
  $("#gv-core").addEventListener("change", () => run());

  function decide(h, e, u, core) {
    const steps = [], econ = (e + u) / 2;
    const code = core ? T("代码在 Bitcoin Core 的正式版本里", "The code ships in a Bitcoin Core release") : T("代码只在另一个客户端里", "The code lives in an alternative client");
    steps.push([T("开发者写好了代码", "Developers wrote the code"), `${code}${T("。这只是一个提议：结果取决于谁运行它。", ". That is only an offer: the outcome depends on who runs it.")}`]);
    let v;
    if (kind === "miner") {
      const ok = h >= 90;
      steps.push([T("矿工发信号", "Miners signal"), ok ? T(`${h}% 的算力发信号，达到 90% 门槛（2,016 块中 1,815 块）：锁定，两周后生效。`, `${h}% of hashrate signals, meeting the 90% threshold (1,815 of 2,016 blocks): locked in, active two weeks later.`) : T(`只有 ${h}% 的算力发信号。${(100 - h).toFixed(1)}% 不发信号就等于否决。`, `Only ${h}% of hashrate signals. The ${(100 - h).toFixed(1)}% who don't are, in effect, a veto.`)]);
      if (ok) { steps.push([T("节点执行", "Nodes enforce"), e < 50 ? T("大部分经济节点还没升级：它们照样跟着链走，只是不检查新规则。", "Most economic nodes haven't upgraded: they keep following the chain, just without checking the new rule.") : T("升级的节点执行新规则；违规区块会被多数算力抛弃。", "Upgraded nodes enforce the new rule; rule-breaking blocks are abandoned by the hashrate majority.")]); v = ["ok", T("激活，保持一条链", "Activated, one chain")]; }
      else { steps.push([T("结果", "Result"), e >= 60 && u >= 60 ? T("状态不变。经济节点和用户都想要它，压力可能转向用户激活（就像 2017 年）。", "Status quo. Economic nodes and users want it, so pressure may turn to a user-activated route (as in 2017).") : T("状态不变。部署超时，什么也没发生。", "Status quo. The deployment times out and nothing happens.")]); v = ["hl", T("未激活：矿工否决", "Not activated: miners' veto")]; }
    } else if (kind === "uasf") {
      steps.push([T("执行节点定下截止块", "Enforcing nodes set a deadline"), T("从截止块起，它们拒绝任何不发信号的区块。", "From the deadline on, they reject every block that doesn't signal.")]);
      if (h > 50) { steps.push([T("矿工", "Miners"), T(`${h}% 的算力在执行：不发信号的区块成为孤块，其余矿工很快跟上。`, `${h}% of hashrate enforces: non-signaling blocks are orphaned and the rest quickly fall in line.`)]); v = ["ok", T("按时激活，一条链", "Activates on time, one chain")]; }
      else if (e >= 50) { steps.push([T("经济压力", "Economic pressure"), T(`算力只有 ${h}%，但 ${e}% 的经济节点在执行：不跟随的矿工可能挖出一条市场不认的链。`, `Only ${h}% of hashrate, but ${e}% of economic nodes enforce: miners who don't follow risk mining a chain the market won't value.`)]); steps.push([T("矿工转向", "Miners switch"), T("理性的矿工在截止前转而发信号（2017 年的 BIP91 就是这样）。", "Rational miners start signaling before the deadline (as BIP91 did in 2017).")]); v = ["ok", T("一番博弈后激活", "Activates after brinkmanship")]; }
      else {
        const hh = Math.max(h, 0) / 100;
        const per = hh > 0 ? 10 / hh : Infinity, days = hh > 0 ? (2016 * per) / 1440 : Infinity;
        steps.push([T("没有足够的经济后盾", "Too little economic backing"), T(`只有 ${e}% 的经济节点在执行，无视它的矿工什么也不会损失。`, `Only ${e}% of economic nodes enforce it, so miners lose nothing by ignoring it.`)]);
        steps.push([T("执行者分裂出去", "The enforcers split off"), hh > 0 ? T(`它们的链只有 ${h}% 的算力：平均 ${per.toFixed(0)} 分钟一个块，第一次难度调整要等约 ${days.toFixed(0)} 天。`, `Their chain has ${h}% of hashrate: one block every ${per.toFixed(0)} minutes on average, and about ${days.toFixed(0)} days until its first difficulty adjustment.`) : T("它们的链没有任何算力：一个块也挖不出来。", "Their chain has no hashrate at all: not a single block.")]);
        v = ["bad", T("UASF 失败：执行者困在少数派链上", "Failed UASF: enforcers stranded on a minority chain")];
      }
    } else {
      steps.push([T("旗帜日到来", "Flag day arrives"), T("第一个用到新规则的区块出现，没升级的节点永远拒绝它，不管背后有多少算力。", "The first block using the new rules appears; nodes that haven't upgraded reject it forever, however much hashrate is behind it.")]);
      if (h >= 99 && e >= 99 && u >= 99) { steps.push([T("几乎所有人都升级了", "Nearly everyone upgraded"), T("旧链上没人挖、没人用，它悄悄消失。现实中从未出现过这么一致的情况。", "Nobody mines or uses the old chain, so it quietly dies. Such unanimity has never been seen in practice.")]); v = ["ok", T("干净的升级", "Clean upgrade")]; }
      else {
        steps.push([T("链分裂，币变成两份", "The chain splits; every coin now exists twice"), T(`新链有 ${h}% 的算力，旧链有 ${(100 - h).toFixed(1)}%。两边都需要重放保护。`, `The new chain has ${h}% of hashrate, the old one ${(100 - h).toFixed(1)}%. Both sides need replay protection.`)]);
        if (econ >= 50) { steps.push([T("经济体选择", "The economy chooses"), T(`经济节点与持有者的平均支持 ${econ.toFixed(0)}%：多数把新链当作比特币，旧链作为少数派币延续。`, `Economic nodes and holders average ${econ.toFixed(0)}% support: most treat the new chain as bitcoin, and the old one lives on as a minority coin.`)]); v = ["hl", T("分裂：新规则保住了名字", "Split: the new rules keep the name")]; }
        else { steps.push([T("经济体选择", "The economy chooses"), T(`经济节点与持有者的平均支持只有 ${econ.toFixed(0)}%：新链成为少数派币${h >= 50 ? "。多数算力也改变不了这一点，算力往往会随价格流回旧链" : ""}。`, `Economic nodes and holders average only ${econ.toFixed(0)}% support: the new chain becomes a minority coin${h >= 50 ? ". A hashrate majority can't change that; hashrate tends to drift back to the old chain as prices diverge" : ""}.`)]); v = ["bad", T("分裂：新链成为少数派币", "Split: the new chain is a minority coin")]; }
      }
    }
    return { steps, v };
  }

  function run() {
    const h = +$("#gv-h").value, e = +$("#gv-e").value, u = +$("#gv-u").value, core = $("#gv-core").checked;
    const c = CASES[cas];
    $("#gv-h-v").textContent = `${h}%${c && c.real === "h" ? T("（真实信号）", " (real signaling)") : ""}`;
    $("#gv-e-v").textContent = `${e}%`; $("#gv-u-v").textContent = `${u}%`;
    const { steps, v } = decide(h, e, u, core);
    const col = { ok: "var(--green)", hl: "var(--orange-ink)", bad: "var(--red)" }[v[0]];
    $("#gv-verdict").innerHTML = `<div class="stat-row"><div class="stat"><div class="k">${T("模型给出的结局", "Outcome in this model")}</div><div class="v" style="color:${col}">${v[1]}</div></div></div>`;
    $("#gv-steps").innerHTML = steps.map(([t, d], i) => `<div class="step done"><div class="sn">${i + 1}</div><div><div class="st">${t}</div><div class="sd">${d}</div></div></div>`).join("");
    $("#gv-hist").innerHTML = c ? `<div class="detail"><div class="dk">${T("真实发生的事", "What actually happened")} · ${c.name}</div>${c.what}<div class="dk">${c.real === "h" ? T("算力滑块是真实信号数据；其他滑块为示意值。", "The hashrate slider is real signaling data; the other sliders are illustrative.") : T("滑块数值为示意，不是测量值。", "Slider values are illustrative, not measurements.")}</div></div>` : "";
  }
  load("b110");
}
