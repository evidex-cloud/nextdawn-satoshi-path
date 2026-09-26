// Main demo · utxo — Alice's wallet as a pile of coins.
// Pick coins, pay Bob, see change and the implicit fee (fee = Σin − Σout), then watch the UTXO set update.
// The transaction is built for real with _btc.js; its txid (which never includes witness data) is computed
// from the real serialization, so the default choice reproduces Alice's real txid b8f86e…a99b.
import * as B from "./_btc.js";
import { tex, typeset, slider, esc } from "./_viz.js";
import { ALICE, BOB, ALICE_UTXOS, ALICE_TX } from "./_cast.js";

const VIN = 68, VOUT = 31, VOH = 10.5, DUST = 294; // P2WPKH sizes (vB) and Core's dust threshold for a P2WPKH output
const n2 = (v) => Number(v).toLocaleString("en-US");
const tn = (v) => n2(v).replace(/,/g, "{,}");
const fakeTxid = (label) => B.hex(B.reverse(B.hash256(B.utf8(label))));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);

  const coins = [
    ...ALICE_UTXOS.map((u) => ({ ...u, extra: false })),
    { txid: fakeTxid("utxo-demo extra coin 12000"), vout: 0, value: 12000, address: ALICE.receive[0], extra: true, story: { zh: "一笔小额退款（假想）", en: "a small refund (hypothetical)" } },
    { txid: fakeTxid("utxo-demo extra coin 300"), vout: 2, value: 300, address: ALICE.receive[1], extra: true, story: { zh: "一粒 300 聪的“粉尘”（假想）", en: "a 300-sat speck of dust (hypothetical)" } },
  ];
  const others = [
    { txid: fakeTxid("utxo-demo carol"), vout: 0, value: 312500, who: "Carol" },
    { txid: fakeTxid("utxo-demo dave"), vout: 1, value: 50000, who: "Dave" },
  ];
  const bobScript = B.addressInfo(BOB.receive[0]).script;
  const changeScript = B.addressInfo(ALICE.change[0]).script;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🪙 ${T("Alice 的钱包：挑币、付款、看 UTXO 集合怎么变", "Alice's wallet: pick coins, pay Bob, watch the UTXO set change")} <small>${T("交易真实构造，txid 真实计算", "real transaction layout, real txid")}</small></div>
    <div class="demo-block">
      <div class="demo-label">${T("Alice 拥有的币（点击选中 / 取消）", "Coins Alice owns (click to select / deselect)")}</div>
      <div class="coins" id="ux-coins"></div>
      <label class="demo-check"><input type="checkbox" id="ux-extra"> ${T("再给 Alice 两枚假想的小币（看粉尘问题）", "Give Alice two hypothetical small coins (to see the dust problem)")}</label>
    </div>
    <div class="demo-grid">
      <div class="demo-block">
        <label class="demo-label" for="ux-amt">${T("付给 Bob 的金额（聪）", "Amount to Bob (sats)")}</label>
        <input class="demo-inp mono" id="ux-amt" type="number" min="1" step="1000" value="100000">
      </div>
      <div class="demo-block">${slider("ux-rate", T("费率（聪/vB）", "Fee rate (sat/vB)"), 1, 60, 1, 5)}</div>
    </div>
    <div class="demo-btns">
      <button class="demo-btn" id="ux-auto">🤖 ${T("让钱包自动选（大币优先）", "Let the wallet choose (largest first)")}</button>
      <button class="demo-btn" id="ux-both">↺ ${T("恢复默认：两枚真币", "Default: Alice's two real coins")}</button>
    </div>
    <div id="ux-tx"></div>
    <div class="demo-btns">
      <button class="demo-btn" id="ux-go">✍️ ${T("签名、广播、被打包（模拟）", "Sign, broadcast, get mined (simulated)")}</button>
      <button class="demo-btn" id="ux-reset">⟲ ${T("重来", "Start over")}</button>
    </div>
    <div id="ux-set"></div>
    <p class="demo-tip">${T("先用默认的两枚币付 100,000 聪，得到的 txid 就是 Alice 真实交易的 txid。再把金额改成 130,000，看节点为什么拒绝“多花”；勾上两枚小币：费率 5 聪/vB 时，花掉那枚 300 聪的币要 340 聪，比它本身还贵；把费率拉到 1，它又变得“值得花”了。", "Pay 100,000 sats with the two default coins: the txid you get is Alice's real txid. Then set the amount to 130,000 to see why nodes reject an overspend. Tick the two small coins: at 5 sat/vB, spending the 300-sat coin costs 340 sats, more than it is worth; drag the fee rate down to 1 and it becomes worth spending again.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  let sel = new Set([0, 1]);
  let confirmed = null; // snapshot after "mining"

  const visible = () => coins.map((c, i) => ({ c, i })).filter(({ c }) => !c.extra || $("#ux-extra").checked);

  function plan() {
    const amount = Math.max(0, Math.floor(+$("#ux-amt").value || 0));
    const rate = +$("#ux-rate").value;
    const chosen = visible().filter(({ i }) => sel.has(i)).map(({ c }) => c);
    const sumIn = chosen.reduce((a, c) => a + c.value, 0);
    const n = chosen.length;
    const vs2 = Math.ceil(VOH + VIN * n + VOUT * 2), fee2 = rate * vs2, change2 = sumIn - amount - fee2;
    const vs1 = Math.ceil(VOH + VIN * n + VOUT), fee1 = rate * vs1;
    let res;
    if (!n) res = { ok: false, why: "none" };
    else if (amount <= 0) res = { ok: false, why: "amount" };
    else if (change2 >= DUST) res = { ok: true, outs: [{ value: amount, script: bobScript, who: "Bob" }, { value: change2, script: changeScript, who: "Alice (change)" }], fee: fee2, vsize: vs2 };
    else if (sumIn - amount >= fee1) res = { ok: true, outs: [{ value: amount, script: bobScript, who: "Bob" }], fee: sumIn - amount, vsize: vs1, absorbed: sumIn - amount - fee1 };
    else res = { ok: false, why: "over", need: amount + fee1 };
    return { ...res, amount, rate, chosen, sumIn, n };
  }

  function drawCoins() {
    const rate = +$("#ux-rate").value;
    $("#ux-coins").innerHTML = visible().map(({ c, i }) => {
      const eff = c.value - rate * VIN;
      return `<button type="button" class="coin ${sel.has(i) ? "sel" : ""}" data-i="${i}" title="${esc(c.txid)}:${c.vout}">
        <b>${n2(c.value)}</b> ${T("聪", "sats")} <small style="color:var(--muted)">· ${esc(c.story[en ? "en" : "zh"])}</small>
        ${eff < 0 ? `<span class="tag bad">${T("花它要", "spending it costs")} ${n2(rate * VIN)} ${T("聪", "sats")}</span>` : ""}
      </button>`;
    }).join("");
    root.querySelectorAll("#ux-coins .coin").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.i;
      sel.has(i) ? sel.delete(i) : sel.add(i);
      confirmed = null; draw();
    }));
  }

  function draw() {
    $("#ux-rate-v").textContent = $("#ux-rate").value;
    drawCoins();
    const p = plan();
    let h = "";
    if (!p.ok) {
      if (p.why === "none") h = `<div class="demo-meta">${T("先选至少一枚币。", "Select at least one coin first.")}</div>`;
      else if (p.why === "amount") h = `<div class="demo-meta">${T("金额必须大于 0。", "The amount must be above 0.")}</div>`;
      else h = `<div class="demo-warn"><b>${T("被拒绝：想花的比有的多。", "Rejected: trying to spend more than you have.")}</b><br>
        ${T(`选中的币合计 ${n2(p.sumIn)} 聪，但付款加最低手续费至少要 ${n2(p.need)} 聪。`, `The selected coins add up to ${n2(p.sumIn)} sats, but the payment plus the minimum fee needs at least ${n2(p.need)} sats.`)}
        ${tex(`\\sum \\text{out} + \\text{fee} = ${tn(p.need)} > ${tn(p.sumIn)} = \\sum \\text{in}`, true)}
        ${T("任何节点都会拒绝输出总额超过输入总额的交易——那等于凭空造币。再选一枚币，或者降低金额。", "Every node rejects a transaction whose outputs exceed its inputs — that would be creating money from nothing. Add a coin or lower the amount.")}</div>`;
      $("#ux-tx").innerHTML = h; typeset($("#ux-tx"));
      $("#ux-go").disabled = true;
      drawSet(); return;
    }
    $("#ux-go").disabled = false;
    const tx = { version: 2, locktime: 0, inputs: p.chosen.map((c) => ({ txid: c.txid, vout: c.vout, sequence: 0xfffffffd })), outputs: p.outs.map((o) => ({ value: o.value, script: o.script })) };
    const id = B.txid(tx);
    const same = id === ALICE_TX.txid;
    const sumOut = p.outs.reduce((a, o) => a + o.value, 0);
    h = `<div class="demo-grid">
      <div class="detail"><div class="dk">${T("输入（被整枚花掉的旧币）", "Inputs (old coins, spent whole)")}</div>
        ${p.chosen.map((c) => `<div><span class="addr">${B.short(c.txid, 4)}:${c.vout}</span> · <b>${n2(c.value)}</b></div>`).join("")}
        <div class="dk" style="margin-top:6px">${T("合计", "Total")} <b>${n2(p.sumIn)}</b></div></div>
      <div class="detail"><div class="dk">${T("输出（新造出来的币）", "Outputs (brand-new coins)")}</div>
        ${p.outs.map((o, k) => `<div>#${k} → ${o.who === "Bob" ? "Bob" : T("Alice（找零）", "Alice (change)")} · <b>${n2(o.value)}</b></div>`).join("")}
        <div class="dk" style="margin-top:6px">${T("合计", "Total")} <b>${n2(sumOut)}</b></div></div>
    </div>
    ${tex(`\\text{fee} = \\sum \\text{in} - \\sum \\text{out} = ${tn(p.sumIn)} - ${tn(sumOut)} = ${tn(p.fee)}\\ \\text{sat}`, true)}
    <div class="stat-row">
      <div class="stat"><div class="k">${T("估算大小", "Estimated size")}</div><div class="v">${p.vsize} vB</div><div class="s">${p.n} ${T("入", "in")} · ${p.outs.length} ${T("出", "out")}</div></div>
      <div class="stat"><div class="k">${T("手续费", "Fee")}</div><div class="v acc">${n2(p.fee)}</div><div class="s">${(p.fee / p.vsize).toFixed(2)} sat/vB</div></div>
      <div class="stat"><div class="k">${T("找零", "Change")}</div><div class="v">${p.outs[1] ? n2(p.outs[1].value) : "—"}</div><div class="s">${p.outs[1] ? T("回到 Alice 的新地址", "to a fresh Alice address") : T("无找零输出", "no change output")}</div></div>
    </div>
    ${p.absorbed != null ? `<div class="demo-meta">⚠️ ${T(`找零会低于 ${DUST} 聪的粉尘线，钱包干脆不建找零输出，把多出的 ${n2(p.absorbed)} 聪并进手续费。`, `The change would fall below the ${DUST}-sat dust line, so the wallet drops the change output and adds the extra ${n2(p.absorbed)} sats to the fee.`)}</div>` : ""}
    <div class="kv"><span class="k">txid</span><span class="v hl">${id}</span></div>
    <div class="demo-meta">${same ? `<span class="tag ok">${T("与 Alice 真实交易的 txid 完全相同", "identical to Alice's real txid")}</span> ` : ""}${T("txid 是对不含见证数据的字节做 SHA256d 得到的，所以签名之前就能算出来。", "The txid is SHA256d of the bytes without witness data, so it can be computed before anyone signs.")}</div>`;
    $("#ux-tx").innerHTML = h;
    typeset($("#ux-tx"));
    drawSet(p, id);
  }

  function row(o, cls, note) {
    return `<div class="mp-tx ${cls}"><span><span class="fr">${B.short(o.txid, 4)}:${o.vout}</span> · ${esc(o.who)}</span><span><b>${n2(o.value)}</b> ${note || ""}</span></div>`;
  }
  function drawSet(p, id) {
    const before = [
      ...visible().map(({ c }) => ({ txid: c.txid, vout: c.vout, value: c.value, who: "Alice" })),
      ...others,
    ];
    const total = (arr) => arr.reduce((a, o) => a + o.value, 0);
    if (!confirmed) {
      $("#ux-set").innerHTML = `<div class="demo-label">${T("全网 UTXO 集合（节选）——每个全节点都存着一份", "The UTXO set (excerpt) — every full node keeps a copy")}</div>
        ${before.map((o) => row(o, "")).join("")}
        <div class="demo-meta">${T(`共 ${before.length} 枚币，合计 ${n2(total(before))} 聪。其中属于 Alice 的合计 ${n2(total(before.filter((o) => o.who === "Alice")))} 聪——这就是 Alice 钱包显示的“余额”。`, `${before.length} coins, ${n2(total(before))} sats in total. Alice's add up to ${n2(total(before.filter((o) => o.who === "Alice")))} sats — that sum is the “balance” Alice's wallet shows.`)}</div>`;
      return;
    }
    const { spent, created, fee } = confirmed;
    const key = (o) => o.txid + ":" + o.vout;
    const spentKeys = new Set(spent.map(key));
    const after = [...before.filter((o) => !spentKeys.has(key(o))), ...created];
    $("#ux-set").innerHTML = `<div class="demo-label">${T("打包之后的 UTXO 集合", "The UTXO set after the block")}</div>
      ${before.filter((o) => spentKeys.has(key(o))).map((o) => row(o, "", `<span class="tag bad">${T("已花费 · 删除", "spent · removed")}</span>`)).join("")}
      ${created.map((o) => row(o, "in", `<span class="tag ok">${T("新建", "created")}</span>`)).join("")}
      ${before.filter((o) => !spentKeys.has(key(o))).map((o) => row(o, "")).join("")}
      <div class="stat-row">
        <div class="stat"><div class="k">${T("币的数量", "Number of coins")}</div><div class="v">${before.length} → ${after.length}</div><div class="s">−${spent.length} +${created.length}</div></div>
        <div class="stat"><div class="k">${T("集合总额", "Total in the set")}</div><div class="v neg">−${n2(fee)}</div><div class="s">${T("= 手续费，矿工在币基交易里领走", "= the fee; the miner claims it in the coinbase")}</div></div>
        <div class="stat"><div class="k">${T("Alice 的余额", "Alice's balance")}</div><div class="v">${n2(total(after.filter((o) => o.who.startsWith("Alice"))))}</div><div class="s">${T("只是 Alice 能解锁的币之和", "just the sum of coins Alice can unlock")}</div></div>
      </div>`;
  }

  $("#ux-go").addEventListener("click", () => {
    const p = plan();
    if (!p.ok) return;
    const tx = { version: 2, locktime: 0, inputs: p.chosen.map((c) => ({ txid: c.txid, vout: c.vout, sequence: 0xfffffffd })), outputs: p.outs.map((o) => ({ value: o.value, script: o.script })) };
    const id = B.txid(tx);
    confirmed = {
      spent: p.chosen.map((c) => ({ txid: c.txid, vout: c.vout })),
      created: p.outs.map((o, k) => ({ txid: id, vout: k, value: o.value, who: o.who === "Bob" ? "Bob" : T("Alice（找零）", "Alice (change)") })),
      fee: p.fee,
    };
    draw();
  });
  $("#ux-reset").addEventListener("click", () => { confirmed = null; sel = new Set([0, 1]); $("#ux-amt").value = 100000; $("#ux-rate").value = 5; $("#ux-extra").checked = false; draw(); });
  $("#ux-both").addEventListener("click", () => { confirmed = null; sel = new Set([0, 1]); draw(); });
  $("#ux-auto").addEventListener("click", () => {
    confirmed = null;
    const rate = +$("#ux-rate").value, amount = Math.max(0, Math.floor(+$("#ux-amt").value || 0));
    const pool = visible().sort((a, b) => b.c.value - a.c.value);
    sel = new Set();
    let sum = 0;
    for (const { c, i } of pool) {
      if (sum >= amount + rate * Math.ceil(VOH + VIN * sel.size + VOUT * 2)) break;
      if (c.value - rate * VIN <= 0) continue; // skip coins that cost more than they are worth
      sel.add(i); sum += c.value;
    }
    draw();
  });
  ["#ux-amt", "#ux-rate"].forEach((s) => $(s).addEventListener("input", () => { confirmed = null; draw(); }));
  $("#ux-extra").addEventListener("change", () => { confirmed = null; if (!$("#ux-extra").checked) { sel.delete(2); sel.delete(3); } draw(); });
  draw();
}
