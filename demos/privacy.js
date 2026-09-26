// Main demo · privacy — play Eve the chain analyst on a small transaction graph that contains Alice's real payment.
// Addresses are real bech32 strings (Alice's and Bob's come from _cast.js, the rest are hashes of labels).
// Eve starts from one KYC fact (the exchange knows A1 is Alice) and switches heuristics on/off; clustering is a
// real union-find over addresses. Hidden ground truth lets the player score precision and recall.
import { hash160, utf8, segwitAddress } from "./_btc.js";
import { ALICE, BOB, PAYMENT } from "./_cast.js";

const PALETTE = ["blue", "green", "purple", "teal", "red"];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const who = { A: T("Alice", "Alice"), B: "Bob", C: "Carol", D: "Dave", X: T("交易所", "Exchange"), R: T("Alice 的哥哥", "Alice's brother") };

  // ---- addresses (label → {addr, owner}) ----
  const fake = (label) => segwitAddress(hash160(utf8("satoshi-path privacy demo " + label)), 0);
  const ADDR = {
    X1: [fake("X1"), "X"], X2: [fake("X2"), "X"], R1: [fake("R1"), "R"], R2: [fake("R2"), "R"],
    A1: [ALICE.receive[0], "A"], A2: [ALICE.receive[1], "A"], A3: [ALICE.change[0], "A"], A4: [fake("A4"), "A"], A5: [fake("A5"), "A"],
    B0: [fake("B0"), "B"], B1: [BOB.receive[0], "B"], B2: [fake("B2"), "B"],
    C1: [fake("C1"), "C"], C9: [fake("C9"), "C"], C3: [fake("C3"), "C"], C4: [fake("C4"), "C"], C5: [fake("C5"), "C"],
    D1: [fake("D1"), "D"], D2: [fake("D2"), "D"], D3: [fake("D3"), "D"], D4: [fake("D4"), "D"],
  };
  // ---- transactions: ins/outs = [label, sats] ----
  const TXS = [
    { id: "T1", title: T("交易所提币给 Alice", "Exchange withdrawal to Alice"), ins: [["X1", 5000000]], outs: [["A1", 80000], ["X2", 4918500]] },
    { id: "T2", title: T("哥哥还钱给 Alice", "Brother repays Alice"), ins: [["R1", 60000]], outs: [["A2", 45000], ["R2", 14300]] },
    { id: "T3", title: T("Alice 付款给 Bob（真实交易 b8f86e…）", "Alice pays Bob (real tx b8f86e…)"), ins: [["A1", 80000], ["A2", 45000]], outs: [["B1", PAYMENT.amount], ["A3", PAYMENT.change]] },
    { id: "T4", title: T("Alice 付款给 Dave，找零回到旧地址", "Alice pays Dave, change to an old address"), ins: [["A3", 23955]], outs: [["D1", 15000], ["A2", 8255]] },
    { id: "T5", title: T("Bob 付款给 Carol", "Bob pays Carol"), ins: [["B1", 100000], ["B0", 70000]], outs: [["C1", 150000], ["B2", 19200]] },
    { id: "T6", title: T("CoinJoin（Alice · Carol · Dave）", "CoinJoin (Alice · Carol · Dave)"), ins: [["A2", 8255], ["C9", 31000], ["D1", 15000]], outs: [["A4", 5000], ["C3", 5000], ["D2", 5000], ["A5", 3055], ["C4", 25800], ["D3", 9800]] },
    { id: "T7", title: T("Carol 付款给 Dave（其实是 PayJoin）", "Carol pays Dave (secretly a PayJoin)"), ins: [["C4", 25800], ["D3", 9800]], outs: [["D4", 21800], ["C5", 13300]] },
  ];
  const aliceTruth = Object.keys(ADDR).filter((k) => ADDR[k][1] === "A");

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🕵️ ${T("你来当 Eve：链上分析小游戏", "You are Eve: a chain-analysis game")} <small>${T("7 笔交易 · 21 个地址 · 其中一笔是 Alice 的真实付款", "7 transactions · 21 addresses · one is Alice's real payment")}</small></div>
    <div class="demo-meta">${T("任务：交易所告诉你 <b>A1 是 Alice 的</b>（KYC 提币记录）。打开下面的启发式，尽量把 Alice 的 5 个地址都找出来，同时不要把别人的地址算到 Alice 头上。", "Mission: the exchange tells you <b>A1 belongs to Alice</b> (a KYC withdrawal record). Switch heuristics on and try to find all 5 of Alice's addresses without pinning anyone else's on Alice.")}</div>
    <div class="demo-block">
      <label class="demo-check"><input type="checkbox" id="pv-h1"> ${T("① 共同输入：同一笔交易的所有输入属于同一人", "① Common input: all inputs of a transaction share one owner")}</label>
      <label class="demo-check"><input type="checkbox" id="pv-h2"> ${T("② 找零检测：整数金额是付款、另一个是找零；比最小输入还小的输出是找零", "② Change detection: the round amount is the payment; an output smaller than every input is change")}</label>
      <label class="demo-check"><input type="checkbox" id="pv-h3"> ${T("③ 识别 CoinJoin：≥ 3 个等额输出的交易，不套用 ①", "③ Spot CoinJoins: with ≥ 3 equal outputs, don't apply ①")}</label>
      <label class="demo-check"><input type="checkbox" id="pv-h4"> ${T("④ CoinJoin 找零算术：输入 − 面额 ≈ 找零，把两者连起来", "④ CoinJoin change arithmetic: input − denomination ≈ change, so link them")}</label>
      <label class="demo-check"><input type="checkbox" id="pv-truth"> ${T("揭晓真相（显示每个地址的真实主人）", "Reveal the truth (show each address's real owner)")}</label>
    </div>
    <div class="stat-row" id="pv-stats"></div>
    <div id="pv-graph" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;margin:10px 0"></div>
    <div class="demo-label">${T("Eve 的推理记录", "Eve's inference log")}</div>
    <div class="demo-log" id="pv-log"></div>
    <p class="demo-tip">${T("按 ① → ② → ③ → ④ 的顺序逐个打开：① 单独用会把 CoinJoin 里 Carol 和 Dave 的币错算给 Alice；加上 ③ 错误消失；再加 ④，Alice 的 CoinJoin 找零 A5 也暴露了。无论怎么组合，A4 都找不到——那就是 CoinJoin 保护住的部分。最后打开“揭晓真相”，看 T7 的 PayJoin 如何让 Eve 把 Carol 和 Dave 错当成同一个人。", "Turn on ① → ② → ③ → ④ one at a time: ① alone pins Carol's and Dave's CoinJoin coins on Alice; ③ removes those mistakes; ④ then exposes Alice's CoinJoin change A5. No combination ever finds A4 — that is what the CoinJoin protected. Finally reveal the truth and see how T7's PayJoin fools Eve into merging Carol and Dave.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const fmtS = (n) => n.toLocaleString("en-US");

  function run() {
    const h1 = $("#pv-h1").checked, h2 = $("#pv-h2").checked, h3 = $("#pv-h3").checked, h4 = $("#pv-h4").checked, truth = $("#pv-truth").checked;
    // union-find over address labels
    const parent = Object.fromEntries(Object.keys(ADDR).map((k) => [k, k]));
    const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent[rb] = ra; return ra !== rb; };
    const log = [], changeOf = {};
    for (const tx of TXS) {
      const vals = tx.outs.map((o) => o[1]);
      const counts = {}; vals.forEach((v) => (counts[v] = (counts[v] || 0) + 1));
      const denom = +Object.keys(counts).find((v) => counts[v] >= 3);
      const isCJ = !!denom;
      const fee = tx.ins.reduce((a, x) => a + x[1], 0) - vals.reduce((a, b) => a + b, 0);
      if (h1 && tx.ins.length > 1) {
        if (isCJ && h3) log.push(["ok", T(`${tx.id}：${tx.outs.filter((o) => o[1] === denom).length} 个 ${fmtS(denom)} 聪的等额输出 → 判定为 CoinJoin，不合并输入。`, `${tx.id}: ${tx.outs.filter((o) => o[1] === denom).length} equal outputs of ${fmtS(denom)} sats → looks like a CoinJoin; inputs not merged.`)]);
        else {
          tx.ins.slice(1).forEach((x) => union(tx.ins[0][0], x[0]));
          log.push([isCJ ? "bad" : "", T(`${tx.id}：共同输入 → ${tx.ins.map((x) => x[0]).join("、")} 归为同一人。`, `${tx.id}: common input → ${tx.ins.map((x) => x[0]).join(", ")} put in one cluster.`)]);
        }
      }
      if (h2 && tx.outs.length === 2 && !isCJ) {
        const round = tx.outs.map((o) => o[1] % 1000 === 0);
        let byRound = null, byUnn = null;
        if (round[0] !== round[1]) byRound = round[0] ? 1 : 0;
        if (tx.ins.length > 1) { const minIn = Math.min(...tx.ins.map((x) => x[1])); const small = tx.outs.map((o) => o[1] < minIn); if (small[0] !== small[1]) byUnn = small[0] ? 0 : 1; }
        const c = byRound ?? byUnn;
        if (c != null && (byUnn == null || byRound == null || byRound === byUnn)) {
          const [lab, v] = tx.outs[c];
          changeOf[tx.id] = lab;
          union(tx.ins[0][0], lab);
          const why = [byRound != null ? T("另一个输出是整数金额", "the other output is a round amount") : null, byUnn != null ? T("它比每个输入都小", "it is smaller than every input") : null].filter(Boolean).join(T("，且", "; and "));
          log.push(["", T(`${tx.id}：${fmtS(v)} 聪（${lab}）判为找零——${why}。`, `${tx.id}: ${fmtS(v)} sats (${lab}) flagged as change — ${why}.`)]);
        } else if (tx.ins.length > 1) log.push(["warn", T(`${tx.id}：两个输出都不是整数、也都不比输入小，找零检测给不出答案。`, `${tx.id}: neither output is round or smaller than the inputs; change detection has no answer.`)]);
      }
      if (h4 && isCJ && h3) {
        const share = fee / tx.ins.length;
        for (const [lab, v] of tx.ins) {
          const hits = tx.outs.filter((o) => o[1] !== denom && Math.abs(v - denom - share - o[1]) <= share);
          if (hits.length === 1) { union(lab, hits[0][0]); log.push(["warn", T(`${tx.id}：${fmtS(v)} − ${fmtS(denom)} − ${fmtS(share)} = ${fmtS(hits[0][1])} → 找零 ${hits[0][0]} 连回输入 ${lab}。`, `${tx.id}: ${fmtS(v)} − ${fmtS(denom)} − ${fmtS(share)} = ${fmtS(hits[0][1])} → change ${hits[0][0]} linked back to input ${lab}.`)]); }
        }
      }
    }
    if (!log.length) log.push(["", T("还没有打开任何启发式：Eve 只知道 A1 属于 Alice。", "No heuristics yet: Eve only knows that A1 belongs to Alice.")]);

    // clusters → colours (Eve's Alice cluster is always orange)
    const aliceRoot = find("A1");
    const groups = {};
    Object.keys(ADDR).forEach((k) => (groups[find(k)] = groups[find(k)] || []).push(k));
    const colour = {}; let ci = 0;
    for (const [r, members] of Object.entries(groups)) {
      if (r === aliceRoot) colour[r] = "orange";
      else if (members.length > 1) colour[r] = PALETTE[ci++ % PALETTE.length];
    }
    const eveAlice = groups[aliceRoot];
    const correct = eveAlice.filter((k) => ADDR[k][1] === "A").length, wrong = eveAlice.length - correct, missed = aliceTruth.length - correct;
    const mixed = Object.values(groups).filter((m) => new Set(m.map((k) => ADDR[k][1])).size > 1);

    const chip = (lab, v, isChange) => {
      const c = colour[find(lab)];
      const st = c ? `border-color:var(--${c});background:var(--${c}-soft)` : "border-color:var(--line);background:var(--surface)";
      const own = truth ? `<small style="display:block;color:var(--muted);font-size:11px">${who[ADDR[lab][1]]}</small>` : "";
      return `<span title="${ADDR[lab][0]}" style="display:inline-block;border:2px solid;border-radius:8px;padding:3px 8px;margin:2px;font-size:12.5px;line-height:1.3;${st}"><b>${lab}</b> · ${fmtS(v)}${isChange ? " ↩" : ""}${own}</span>`;
    };
    $("#pv-graph").innerHTML = TXS.map((tx) => `<div class="detail" style="margin:0;padding:10px 12px">
      <div style="font-weight:600;font-size:13px;margin-bottom:4px">${tx.id} · ${tx.title}</div>
      <div style="font-size:12px;color:var(--muted)">${T("输入", "in")}</div>${tx.ins.map(([l, v]) => chip(l, v)).join("")}
      <div style="font-size:12px;color:var(--muted)">${T("输出", "out")} ↓</div>${tx.outs.map(([l, v]) => chip(l, v, changeOf[tx.id] === l)).join("")}
    </div>`).join("");

    const verdict = wrong === 0 && missed === 1 ? T("已达理论最佳：只剩 A4（CoinJoin 等额输出）找不到。", "Best possible: only A4 (the CoinJoin's equal output) stays hidden.")
      : wrong > 0 ? T("有误判：Eve 把别人的币算到了 Alice 头上。", "False positives: Eve pinned other people's coins on Alice.")
      : T("还没错，但漏了不少。", "No mistakes yet, but plenty missed.");
    $("#pv-stats").innerHTML = `
      <div class="stat"><div class="k">${T("Eve 认定的 Alice 地址", "Addresses Eve pins on Alice")}</div><div class="v acc">${eveAlice.length}</div><div class="s">${eveAlice.join(" ")}</div></div>
      <div class="stat"><div class="k">${T("找对", "Correct")}</div><div class="v pos">${correct} / ${aliceTruth.length}</div></div>
      <div class="stat"><div class="k">${T("误判（不是 Alice 的）", "Wrong (not Alice's)")}</div><div class="v ${wrong ? "neg" : ""}">${wrong}</div></div>
      <div class="stat"><div class="k">${T("全图混入他人的聚类", "Clusters mixing owners")}</div><div class="v ${mixed.length ? "neg" : ""}">${mixed.length}</div><div class="s">${truth && mixed.length ? mixed.map((m) => [...new Set(m.map((k) => who[ADDR[k][1]]))].join("+")).join("; ") : T("打开“揭晓真相”查看", "reveal the truth to see")}</div></div>`;
    $("#pv-log").innerHTML = log.map(([c, s]) => `<div class="${c}">${s}</div>`).join("") + `<div><b>${verdict}</b></div>`;
  }
  root.querySelectorAll("input[type=checkbox]").forEach((el) => el.addEventListener("change", run));
  run();
}
