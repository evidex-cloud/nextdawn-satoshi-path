// Inline demo · quantum-exposure-check — paste an address, get its exposure class.
// The address is decoded locally with the tested engine (_btc.js addressInfo via _quantum.js classifyAddress); nothing is sent anywhere.
import * as B from "./_btc.js";
import { esc } from "./_viz.js";
import { ALICE } from "./_cast.js";
import { classifyAddress, exposure } from "./_quantum.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const k7 = B.xonly(B.pointMul(7n));
  const samples = [
    [T("Alice 的收款地址", "Alice's receive address"), ALICE.receive[0]],
    [T("一个 P2TR 地址", "A P2TR address"), B.p2trAddress(B.taprootTweak(k7).output32)],
    [T("一个老式 1… 地址", "An old 1… address"), B.p2pkhAddress(B.pubkeyBytes(B.pointMul(7n)))],
    [T("P2MR（BIP360 草案）", "P2MR (BIP360 draft)"), B.segwitAddress(B.sha256("teaching root"), 2)],
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔎 ${T("这个地址暴露了吗？", "Is this address exposed?")} <small>${T("本地解码，不联网", "decoded locally, nothing sent")}</small></div>
    <div class="demo-block">
      <input class="demo-inp mono" id="qx-addr" spellcheck="false" autocomplete="off" value="${esc(samples[0][1])}" aria-label="${T("比特币地址", "Bitcoin address")}">
      <div class="demo-btns" style="margin-top:8px">${samples.map((s, i) => `<button class="demo-btn" data-i="${i}">${esc(s[0])}</button>`).join("")}</div>
      <div style="margin-top:8px">
        <label class="demo-check"><input type="checkbox" id="qx-reused"> ${T("这个地址已经花过钱（链上有从它发出的交易）", "This address has already been spent from")}</label><br>
        <label class="demo-check"><input type="checkbox" id="qx-xpub"> ${T("这个钱包的 xpub 交给过服务器或第三方应用", "This wallet's xpub was given to a server or third-party app")}</label>
      </div>
    </div>
    <div class="kv" id="qx-out"></div>
    <p class="demo-tip">${T("先看 Alice 的地址（短暂暴露），再勾上“已经花过钱”：同一个地址立刻变成长期暴露。换成 P2TR，不勾任何选项也是长期暴露。地址本身是公开信息，但这里依然只在你的浏览器里解码。", "Start with Alice's address (short exposure), then tick “already spent from”: the same address becomes long-exposed. Switch to P2TR: it is long-exposed with nothing ticked. Addresses are public anyway, but this one is still decoded only in your browser.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const label = { long: T("长期暴露", "long exposure"), short: T("短暂暴露", "short exposure"), none: T("静置时无公钥", "no key at rest") };
  const cls = { long: "bad", short: "hl", none: "ok" };
  function draw() {
    const addr = $("#qx-addr").value.trim();
    let info;
    try { info = classifyAddress(addr); } catch (e) {
      $("#qx-out").innerHTML = `<span class="k">${T("结果", "Result")}</span><span class="v"><span class="tag bad">${T("不是有效地址", "not a valid address")}</span> ${esc(e.message)}</span>`;
      return;
    }
    if (!info.known) { $("#qx-out").innerHTML = `<span class="k">${T("类型", "Type")}</span><span class="v">${esc(info.type)}</span>`; return; }
    const c = exposure(info.type, { reused: $("#qx-reused").checked, xpubShared: $("#qx-xpub").checked });
    const atRest = info.atRest === "key" ? T("公钥本身", "the public key itself") : info.atRest === "root" ? T("脚本树的默克尔根", "a Merkle root of scripts") : T("公钥或脚本的哈希", "a hash of the key or script");
    const why = c === "long"
      ? (info.atRest === "key" ? T("输出里直接放着公钥，Shor 可以随时开工。", "The output holds the key itself; Shor can start any time.")
        : $("#qx-reused").checked ? T("第一次花钱时，公钥已经写进了见证，永远公开。", "The first spend wrote the key into a witness, public forever.")
        : T("拿到 xpub 的一方能算出这个地址的公钥。", "Whoever holds the xpub can compute this address's public key."))
      : c === "short" ? T("链上只有哈希。只有你花钱、交易在等区块的那几分钟，公钥才露面。", "Only a hash is on chain. The key shows only during the minutes your spend waits for a block.")
      : T("链上只有默克尔根；若用后量子叶子花费，任何时候都没有可破解的公钥（提案阶段）。", "Only a Merkle root is on chain; spent through a post-quantum leaf, no breakable key ever appears (proposal stage).");
    $("#qx-out").innerHTML = `
      <span class="k">${T("类型", "Type")}</span><span class="v">${esc(info.type)}${info.type === "P2MR" ? T("（草案，未激活）", " (draft, not active)") : ""} · ${esc(info.network)}</span>
      <span class="k">${T("链上静置的是", "On chain at rest")}</span><span class="v">${esc(atRest)}</span>
      <span class="k">${T("暴露等级", "Exposure class")}</span><span class="v"><span class="tag ${cls[c]}">${label[c]}</span></span>
      <span class="k">${T("原因", "Why")}</span><span class="v">${esc(why)}</span>`;
  }
  root.querySelectorAll("button[data-i]").forEach((b) => b.addEventListener("click", () => { $("#qx-addr").value = samples[+b.dataset.i][1]; draw(); }));
  $("#qx-addr").addEventListener("input", draw);
  $("#qx-reused").addEventListener("change", draw);
  $("#qx-xpub").addEventListener("change", draw);
  draw();
}
