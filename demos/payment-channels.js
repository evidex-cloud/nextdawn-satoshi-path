// Main demo · payment-channels — a two-party channel sandbox.
// Pay back and forth (balance conservation a + b = C, 1 % reserve), watch old states pile up as "revoked",
// then end the channel: cooperative close, force close by either side, or a cheat (broadcast the cheater's best revoked state)
// with or without the victim watching. Sizes are typical vB for P2WSH anchor channels (BOLT 3: commitment ≈ 1,124 WU ≈ 281 vB).
import { seg, onSeg, slider, fmt } from "./_viz.js";

const CAP = 500000, RESERVE = 5000, DELAY = 144;
const V = { open: 153, close: 169, commit: 281, sweep: 122, anchors: 660 };
const nf = (v) => Math.round(v).toLocaleString("en-US");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">⚡ ${T("Alice ↔ Bob 支付通道沙盒", "Alice ↔ Bob payment-channel sandbox")} <small>${T("容量 500,000 聪，由 Alice 注资", "capacity 500,000 sats, funded by Alice")}</small></div>
    <div class="chan" id="pc-bar"></div>
    <div class="demo-block">
      <div class="demo-label">${T("每次付款金额（聪）", "Amount per payment (sats)")}</div>
      ${seg("amt", [["1000", "1,000"], ["5000", "5,000"], ["20000", "20,000"], ["100000", "100,000"]], "100000")}
    </div>
    <div class="demo-btns">
      <button class="demo-btn" id="pc-ab">➡️ ${T("Alice 付给 Bob", "Alice pays Bob")}</button>
      <button class="demo-btn" id="pc-ba">⬅️ ${T("Bob 付给 Alice", "Bob pays Alice")}</button>
      <button class="demo-btn" id="pc-reset">↺ ${T("重新开通道", "Reopen channel")}</button>
    </div>
    <div class="demo-meta" id="pc-msg"></div>
    <div class="demo-label">${T("承诺交易历史（链下，只有两人知道）", "Commitment history (off-chain, known only to the two)")}</div>
    <div class="demo-log" id="pc-hist"></div>
    <div class="demo-block">${slider("pc-fee", T("链上费率（sat/vB）", "On-chain fee rate (sat/vB)"), 1, 300, 1, 5)}</div>
    <div class="stat-row" id="pc-stats"></div>
    <div class="demo-block">
      <div class="demo-label">${T("怎样结束这条通道？", "How does the channel end?")}</div>
      ${seg("end", [["coop", T("合作关闭", "Cooperative close")], ["fa", T("Alice 强制关闭", "Alice force-closes")], ["fb", T("Bob 强制关闭", "Bob force-closes")], ["ca", T("Alice 作弊", "Alice cheats")], ["cb", T("Bob 作弊", "Bob cheats")]], "coop")}
      <label class="demo-check" style="margin-top:8px"><input type="checkbox" id="pc-watch" checked> ${T("受害方（或其瞭望塔）在 144 块延迟期内看了链", "The victim (or their watchtower) checks the chain within the 144-block delay")}</label>
    </div>
    <div class="demo-btns"><button class="demo-btn" id="pc-close">🔒 ${T("执行并上链", "Execute on-chain")}</button></div>
    <div class="demo-log" id="pc-out"></div>
    <p class="demo-tip">${T("先付几笔（包括 Bob 退款），再选“Bob 作弊”：Bob 会挑自己余额最高的旧状态广播。勾着“看了链”时 Bob 一聪不剩；取消勾选，Bob 就得逞了。再把费率拉到 300 sat/vB，比较强制关闭和合作关闭各花多少链上费。", "Make a few payments (including a Bob refund), then pick “Bob cheats”: Bob broadcasts the revoked state with the highest Bob balance. With “checks the chain” ticked, Bob ends with nothing; untick it and the cheat works. Then push the fee rate to 300 sat/vB and compare what a force close and a cooperative close cost on-chain.")}</p>
  </div>`;

  const $ = (s) => root.querySelector(s);
  let amt = 100000, ending = "coop", hist, closed;
  const reset = () => { hist = [{ k: 0, a: CAP, b: 0, note: T("开通道", "channel opened") }]; closed = false; $("#pc-out").innerHTML = `<div>${T("通道开着。选一种结局，然后点“执行并上链”。", "The channel is open. Pick an ending, then click “Execute on-chain”.")}</div>`; $("#pc-msg").textContent = ""; };
  const cur = () => hist[hist.length - 1];

  onSeg(root, "amt", (v) => { amt = +v; });
  onSeg(root, "end", (v) => { ending = v; });
  $("#pc-fee").addEventListener("input", paint);
  $("#pc-ab").addEventListener("click", () => pay("A"));
  $("#pc-ba").addEventListener("click", () => pay("B"));
  $("#pc-reset").addEventListener("click", () => { reset(); paint(); });
  $("#pc-close").addEventListener("click", closeChannel);

  function pay(from) {
    if (closed) return;
    const s = cur();
    const bal = from === "A" ? s.a : s.b;
    if (bal - amt < RESERVE) {
      $("#pc-msg").innerHTML = `<span class="pill bad">${T("拒绝", "Rejected")}</span> ${T(`${from === "A" ? "Alice" : "Bob"} 只有 ${nf(bal)} 聪，付 ${nf(amt)} 后会低于 5,000 聪储备金：x ≤ a − r 不成立。`, `${from === "A" ? "Alice" : "Bob"} has only ${nf(bal)} sats; paying ${nf(amt)} would drop below the 5,000-sat reserve: x ≤ a − r fails.`)}`;
      return;
    }
    const a = from === "A" ? s.a - amt : s.a + amt, b = CAP - a;
    hist.push({ k: s.k + 1, a, b, note: from === "A" ? T(`Alice → Bob ${nf(amt)}`, `Alice → Bob ${nf(amt)}`) : T(`Bob → Alice ${nf(amt)}`, `Bob → Alice ${nf(amt)}`) });
    $("#pc-msg").innerHTML = `<span class="pill ok">${T("已签", "Signed")}</span> ${T(`双方签了状态 ${s.k + 1}，并交出状态 ${s.k} 的撤销秘密。链上：什么都没发生。`, `Both signed state ${s.k + 1} and handed over the revocation secrets for state ${s.k}. On-chain: nothing happened.`)}`;
    paint();
  }

  function paint() {
    const s = cur(), r = +$("#pc-fee").value;
    $("#pc-fee-v").textContent = `${r} sat/vB`;
    const ap = (s.a / CAP) * 100;
    $("#pc-bar").innerHTML = `<div class="a" style="width:${Math.max(ap, 0)}%">${ap > 18 ? `Alice ${nf(s.a)}` : ""}</div><div class="b" style="width:${Math.max(100 - ap, 0)}%">${100 - ap > 18 ? `Bob ${nf(s.b)}` : ""}</div>`;
    const shown = hist.slice(-8);
    $("#pc-hist").innerHTML = (hist.length > 8 ? `<div>… ${T(`更早的 ${hist.length - 8} 个状态（均已撤销）`, `${hist.length - 8} earlier states (all revoked)`)}</div>` : "") + shown.map((h) => {
      const latest = h === s;
      return `<div>${T("状态", "State")} ${h.k} · Alice ${nf(h.a)} / Bob ${nf(h.b)} · <small>${h.note}</small> ${latest ? `<span class="tag ok">${closed ? T("已结束", "ended") : T("最新 · 有效", "latest · valid")}</span>` : `<span class="tag bad">${T("已撤销", "revoked")}</span>`}</div>`;
    }).join("");
    const n = hist.length - 1;
    const perPay = n ? ((V.open + V.close) * r) / n : null;
    $("#pc-stats").innerHTML = `
      <div class="stat"><div class="k">${T("链下付款次数", "Off-chain payments")}</div><div class="v">${n}</div></div>
      <div class="stat"><div class="k">${T("已上链交易", "On-chain transactions")}</div><div class="v">${closed ? 2 : 1}</div><div class="s">${closed ? T("开 + 关", "open + close") : T("只有注资交易", "funding tx only")}</div></div>
      <div class="stat"><div class="k">${T("若合作关闭，每笔摊到", "Per payment, if closed cooperatively")}</div><div class="v acc">${perPay == null ? "—" : fmt(perPay)}</div><div class="s">${T("聪", "sats")} · (153 + 169) × ${r} / ${Math.max(n, 1)}</div></div>
      <div class="stat"><div class="k">${T("对比：普通链上付款", "Compare: one on-chain payment")}</div><div class="v">${nf(141 * r)}</div><div class="s">${T("聪（约 141 vB）", "sats (≈ 141 vB)")}</div></div>`;
    $("#pc-ab").disabled = closed; $("#pc-ba").disabled = closed; $("#pc-close").disabled = closed;
  }

  function closeChannel() {
    if (closed) return;
    const s = cur(), r = +$("#pc-fee").value, watched = $("#pc-watch").checked;
    const L = [];
    const line = (cls, zh, e) => L.push(`<div class="${cls}">${T(zh, e)}</div>`);
    const sweepFee = V.sweep * r, commitFee = V.commit * r + V.anchors;
    let payA, payB;
    const dust = (v, who) => { if (v > 0 && v <= sweepFee) line("warn", `⚠️ ${who} 的 ${nf(v)} 聪还不够付取款交易的手续费（${nf(sweepFee)} 聪），在这个费率下不值得取。`, `⚠️ ${who}'s ${nf(v)} sats don't cover the sweep fee (${nf(sweepFee)} sats); at this fee rate it isn't worth claiming.`); };

    if (ending === "coop") {
      const fee = V.close * r;
      payA = Math.max(0, s.a - fee); payB = s.b;
      line("ok", `✓ 双方签一笔关闭交易（约 169 vB），手续费 ${nf(fee)} 聪由开通道的 Alice 付。下一个区块确认，没有时间锁。`, `✓ Both sign one closing transaction (≈ 169 vB); the ${nf(fee)}-sat fee is paid by Alice, who opened the channel. Confirmed in the next block, no timelock.`);
    } else if (ending === "fa" || ending === "fb") {
      const X = ending === "fa" ? "Alice" : "Bob", Y = ending === "fa" ? "Bob" : "Alice";
      const xBal = ending === "fa" ? s.a : s.b, yBal = ending === "fa" ? s.b : s.a;
      line("", `区块 h：${X} 单方面广播最新的状态 ${s.k}（承诺交易约 281 vB + 两个 330 聪锚点，合计 ${nf(commitFee)} 聪，由开通道的 Alice 承担）。`, `Block h: ${X} unilaterally broadcasts the latest state ${s.k} (commitment ≈ 281 vB plus two 330-sat anchors, ${nf(commitFee)} sats total, borne by Alice as opener).`);
      line("ok", `h+1：${Y} 的 ${nf(yBal)} 聪（to_remote）只有 1 块延迟，可以取走。`, `h+1: ${Y}'s ${nf(yBal)} sats (to_remote) have only a 1-block delay and can be swept.`);
      line("warn", `h+${DELAY}：${X} 自己的 ${nf(xBal)} 聪（to_local）要等满 ${DELAY} 块（约 1 天）才能取。`, `h+${DELAY}: ${X}'s own ${nf(xBal)} sats (to_local) must wait the full ${DELAY} blocks (≈ 1 day).`);
      dust(xBal - (X === "Alice" ? commitFee : 0), X);
      line("", `这不是惩罚：最新状态没被撤销，没人能动 ${X} 的钱，只是要等。`, `This is not a penalty: the latest state isn't revoked, so nobody can touch ${X}'s money; ${X} just has to wait.`);
      const a0 = Math.max(0, s.a - commitFee), b0 = s.b;
      payA = Math.max(0, a0 - sweepFee); payB = Math.max(0, b0 - (b0 > 0 ? sweepFee : 0));
    } else {
      const cheatA = ending === "ca";
      const X = cheatA ? "Alice" : "Bob", Y = cheatA ? "Bob" : "Alice";
      const revoked = hist.slice(0, -1);
      if (!revoked.length) { line("warn", "还没有任何被撤销的旧状态，没有东西可以拿来作弊。先付几笔再试。", "There are no revoked states yet, so there is nothing to cheat with. Make a few payments first."); $("#pc-out").innerHTML = L.join(""); return; }
      const best = revoked.reduce((m, h) => ((cheatA ? h.a : h.b) > (cheatA ? m.a : m.b) ? h : m), revoked[0]);
      const xOld = cheatA ? best.a : best.b, yOld = cheatA ? best.b : best.a, xNew = cheatA ? s.a : s.b;
      line("bad", `区块 h：${X} 广播已撤销的状态 ${best.k}（${X} 在那时有 ${nf(xOld)} 聪，最新只有 ${nf(xNew)} 聪）。节点照单全收：签名是有效的。`, `Block h: ${X} broadcasts revoked state ${best.k} (${X} had ${nf(xOld)} sats then, only ${nf(xNew)} now). Nodes accept it: the signatures are valid.`);
      line("ok", `h+1：${Y} 在旧状态里的 ${nf(yOld)} 聪（to_remote）照常到账。`, `h+1: ${Y}'s ${nf(yOld)} sats from the old state (to_remote) arrive as usual.`);
      if (watched) {
        line("ok", `h+3：${Y}（或瞭望塔）认出状态编号，用 ${X} 交出的撤销秘密算出私钥，发惩罚交易（约 122 vB），拿走 ${X} 的 ${nf(xOld)} 聪。`, `h+3: ${Y} (or a watchtower) recognizes the state number, derives the key from the revocation secret ${X} handed over, and broadcasts a penalty tx (≈ 122 vB), taking ${X}'s ${nf(xOld)} sats.`);
        line("bad", `${X} 最终 0 聪。诚实关闭本可拿到约 ${nf(xNew)} 聪。`, `${X} ends with 0 sats. An honest close would have paid about ${nf(xNew)}.`);
        if (cheatA) { payA = 0; payB = Math.max(0, best.b + best.a - commitFee - sweepFee); } else { payB = 0; payA = Math.max(0, best.a - commitFee + best.b - sweepFee); }
      } else {
        line("warn", `h+${DELAY}：没人在延迟期内出手，${X} 合法取走 ${nf(xOld)} 聪。`, `h+${DELAY}: nobody acted within the delay, so ${X} legitimately collects ${nf(xOld)} sats.`);
        line("bad", `${X} 多拿了 ${nf(xOld - xNew)} 聪，这就是“不看链”的代价。`, `${X} walked off with ${nf(xOld - xNew)} extra sats: the price of not watching the chain.`);
        if (cheatA) { payA = Math.max(0, best.a - commitFee - sweepFee); payB = best.b; } else { payB = Math.max(0, best.b - sweepFee); payA = Math.max(0, best.a - commitFee); }
      }
    }
    line("", `<b>${T("最终到手（已扣估算的链上费）", "Final payout (after estimated on-chain fees)")}：Alice ${nf(payA)} · Bob ${nf(payB)}</b> — ${T("对比最新状态", "vs the latest state")} Alice ${nf(s.a)} · Bob ${nf(s.b)}`, `<b>${T("最终到手（已扣估算的链上费）", "Final payout (after estimated on-chain fees)")}: Alice ${nf(payA)} · Bob ${nf(payB)}</b> — ${T("对比最新状态", "vs the latest state")} Alice ${nf(s.a)} · Bob ${nf(s.b)}`);
    closed = true;
    $("#pc-out").innerHTML = L.join("");
    paint();
  }

  reset();
  paint();
}
