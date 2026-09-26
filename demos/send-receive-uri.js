// Inline demo · send-receive-uri — Bob builds a BIP21 payment link; the address is really decoded (bech32/base58 checksum).
// "Typo" changes one character (the checksum catches it); "Swap" substitutes a different VALID address (the checksum cannot).
import { addressInfo, segwitAddress, randomBytes, hex } from "./_btc.js";
import { esc } from "./_viz.js";
import { BOB } from "./_cast.js";

const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧾 ${T("Bob 的收款链接（BIP21）", "Bob's payment link (BIP21)")}</div>
    <div class="demo-grid">
      <div class="demo-block"><label class="demo-label" for="su-a">${T("收款地址", "Address")}</label><input class="demo-inp mono" id="su-a" value="${BOB.receive[0]}"></div>
      <div class="demo-block"><label class="demo-label" for="su-s">${T("金额（聪）", "Amount (sats)")}</label><input class="demo-inp" id="su-s" type="number" min="0" value="100000"></div>
      <div class="demo-block"><label class="demo-label" for="su-l">${T("标签", "Label")}</label><input class="demo-inp" id="su-l" value="Camera"></div>
      <div class="demo-block"><label class="demo-label" for="su-m">${T("备注", "Message")}</label><input class="demo-inp" id="su-m" value="${T("二手相机", "Used camera")}"></div>
    </div>
    <div class="demo-btns">
      <button class="demo-btn" id="su-typo">✏️ ${T("模拟抄错一个字符", "Simulate a one-character typo")}</button>
      <button class="demo-btn" id="su-swap">🦹 ${T("模拟地址被整个换掉", "Simulate a wholesale swap")}</button>
      <button class="demo-btn" id="su-reset">↩️ ${T("恢复 Bob 的地址", "Restore Bob's address")}</button>
    </div>
    <div id="su-out"></div>
    <p class="demo-tip">${T("点“抄错一个字符”：校验码立刻报错，钱包拒绝付款。再点“整个换掉”：新地址完全合法，校验码毫无意见，这就是为什么要通过可信渠道核对地址。", "Click “one-character typo”: the checksum fails at once and the wallet refuses to pay. Then “wholesale swap”: the new address is perfectly valid and the checksum has no objection, which is why you confirm addresses over a trusted channel.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let note = "";

  function run() {
    const a = $("#su-a").value.trim(), sats = Math.max(0, Math.floor(+$("#su-s").value || 0));
    const label = $("#su-l").value, msg = $("#su-m").value;
    let info = null, err = null;
    try { info = addressInfo(a); } catch (e) { err = e.message; }
    const btc = (sats / 1e8).toFixed(8).replace(/\.?0+$/, "");
    const q = [sats ? `amount=${btc}` : "", label ? `label=${encodeURIComponent(label)}` : "", msg ? `message=${encodeURIComponent(msg)}` : ""].filter(Boolean).join("&");
    const uri = `bitcoin:${a}${q ? "?" + q : ""}`;
    const isBob = a === BOB.receive[0];
    $("#su-out").innerHTML = `<div class="demo-out">${esc(uri)}</div>
      <div class="kv">
        <span class="k">${T("校验码", "Checksum")}</span><span class="v">${info ? `<span class="tag ok">✓ ${T("有效", "valid")}</span>` : `<span class="tag bad">✗ ${T("无效", "invalid")}</span> ${esc(err || "")}`}</span>
        ${info ? `<span class="k">${T("类型 / 网络", "Type / network")}</span><span class="v">${info.type} · ${info.network}</span>
        <span class="k">${T("锁定的 20/32 字节", "Locked-to program")}</span><span class="v">${hex(info.program)}</span>` : ""}
        <span class="k">${T("Alice 的钱包会填入", "Alice's wallet fills in")}</span><span class="v hl">${sats.toLocaleString("en-US")} ${T("聪", "sats")} = ${btc} BTC</span>
        <span class="k">${T("是 Bob 本人的地址吗？", "Is it really Bob's?")}</span><span class="v">${isBob ? `<span class="tag ok">${T("是", "yes")}</span>` : info ? `<span class="tag bad">${T("不是！但校验码无法告诉你", "no! and the checksum can't tell you")}</span>` : "—"}</span>
      </div>${note}`;
  }
  root.querySelectorAll("input").forEach((el) => el.addEventListener("input", () => { note = ""; run(); }));
  $("#su-typo").addEventListener("click", () => {
    const a = BOB.receive[0], i = 10 + Math.floor(Math.random() * 25);
    const c = CHARSET[(CHARSET.indexOf(a[i]) + 1 + Math.floor(Math.random() * 30)) % 32];
    $("#su-a").value = a.slice(0, i) + c + a.slice(i + 1);
    note = `<div class="demo-meta">${T(`第 ${i + 1} 个字符从 “${a[i]}” 改成了 “${c}”。bech32 保证能查出不超过 4 个字符的错误。`, `Character ${i + 1} changed from “${a[i]}” to “${c}”. Bech32 is guaranteed to detect any error of up to 4 characters.`)}</div>`;
    run();
  });
  $("#su-swap").addEventListener("click", () => {
    $("#su-a").value = segwitAddress(randomBytes(20), 0, "bc");
    note = `<div class="demo-warn">${T("这是 Mallory 塞进来的另一个合法地址。它的校验码完全正确，钱包会照付不误。只有和 Bob 当面、电话或在硬件钱包屏幕上核对，才能发现。", "This is a different valid address slipped in by Mallory. Its checksum is perfect and the wallet will happily pay. Only checking with Bob in person, by phone, or on a hardware wallet screen reveals it.")}</div>`;
    run();
  });
  $("#su-reset").addEventListener("click", () => { $("#su-a").value = BOB.receive[0]; note = ""; run(); });
  run();
}
