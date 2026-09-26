// Inline demo · wallets-chooser — a rule-of-thumb layered setup (spending wallet / savings vault / extras)
// from how much you hold, how often you pay, and how comfortable you are. Illustrative security guidance, not financial advice.
import { slider, seg, onSeg } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🧭 ${T("我该用哪种钱包？", "Which wallet setup fits me?")} <small>${T("经验法则，不是投资建议", "rules of thumb, not financial advice")}</small></div>
    <div class="demo-block">${slider("wc-amt", T("你打算自己保管的金额（美元，对数刻度）", "Amount you plan to hold yourself (USD, log scale)"), 1, 6, 0.1, 3.5)}</div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("多久付一次钱？", "How often do you pay with it?")}</div>${seg("wc-f", [["day", T("几乎每天", "Almost daily")], ["month", T("每月几次", "A few times a month")], ["rare", T("很少", "Rarely")]], "month")}</div>
      <div class="demo-block"><div class="demo-label">${T("你对技术的把握", "Your technical comfort")}</div>${seg("wc-c", [["new", T("新手", "Beginner")], ["mid", T("会折腾", "Comfortable")], ["pro", T("很熟练", "Advanced")]], "new")}</div>
    </div>
    <div id="wc-out"></div>
    <p class="demo-tip">${T("把金额从几十美元拖到几十万美元，看建议怎样从“一个手机钱包”变成“手机零钱包 + 硬件保险柜 + 继承计划”。无论哪一档，恢复测试这一步都不能省。", "Drag the amount from tens of dollars to hundreds of thousands and watch the suggestion grow from “one phone wallet” into “phone spending wallet + hardware vault + inheritance plan”. At every level, the test restore is not optional.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let freq = "month", comfort = "new";
  const money = (v) => v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : v >= 1e3 ? Math.round(v / 1e3) + "k" : String(Math.round(v));

  function run() {
    const amt = 10 ** +$("#wc-amt").value;
    $("#wc-amt-v").textContent = (en ? "USD " : "") + money(amt) + (en ? "" : " 美元");
    const cap = { day: 500, month: 200, rare: 0 }[freq];
    const spend = Math.min(amt, cap);
    const vault = amt - spend;
    const L = [];
    if (amt <= 1000 && freq !== "rare") L.push(T("📱 一个信誉良好的手机自托管钱包就够了；把 12 个单词抄在纸上，做一次恢复测试。", "📱 One reputable self-custody phone wallet is enough; write the 12 words on paper and do a test restore."));
    else {
      if (spend > 0) L.push(T(`📱 零钱包：手机热钱包，约 ${money(spend)} 美元，相当于你愿意揣在身上的现金。`, `📱 Spending wallet: a phone hot wallet with about USD ${money(spend)} — what you'd carry as cash.`));
      L.push(T(`🔐 保险柜：硬件钱包，约 ${money(vault)} 美元；只从厂商官方渠道购买，收到后自己生成新种子。`, `🔐 Savings vault: a hardware wallet with about USD ${money(vault)}; buy it directly from the maker and generate a fresh seed yourself.`));
      L.push(T("👀 在手机上用观察钱包（zpub）查看保险柜余额，平时不用拿出设备。", "👀 Watch the vault from your phone with a watch-only wallet (zpub), so the device can stay put."));
    }
    if (amt >= 1e4) L.push(T("🔥 助记词刻在金属上，至少两份分放两地；收大额前先小额走通全流程。", "🔥 Stamp the seed words in metal, at least two copies in two places; test the full flow with a small amount before large deposits."));
    if (amt >= 1e5) L.push(comfort === "new"
      ? T("🗝️ 考虑“协作托管”多签（你持两把钥匙，服务商持一把），既防单点丢失，又有人帮你恢复。", "🗝️ Consider collaborative multisig (you hold two keys, a service holds one): no single point of loss, and help with recovery.")
      : T("🗝️ 考虑自建 2-of-3 多签，三把钥匙分放三处，并备份描述符。", "🗝️ Consider your own 2-of-3 multisig: three keys in three places, with the descriptor backed up."));
    if (amt >= 1e4) L.push(T("📜 写一份继承说明：有什么、放在哪、找谁帮忙恢复（不要把助记词写进说明里）。", "📜 Write an inheritance letter: what you have, where it is, whom to ask for help restoring (don't put the seed words in the letter)."));
    if (freq === "day") L.push(T("⚡ 经常小额支付？看看闪电钱包，秒到账、手续费低。", "⚡ Frequent small payments? Look at a Lightning wallet: instant and cheap."));
    if (comfort === "pro") L.push(T("🖥️ 把钱包连到你自己的全节点，别让第三方服务器知道你的地址。", "🖥️ Point your wallets at your own full node so no third-party server learns your addresses."));
    $("#wc-out").innerHTML = `<div class="stat-row">
        <div class="stat"><div class="k">${T("零钱包", "Spending wallet")}</div><div class="v">${money(amt <= 1000 && freq !== "rare" ? amt : spend)}</div><div class="s">${T("美元，热钱包", "USD, hot")}</div></div>
        <div class="stat"><div class="k">${T("保险柜", "Vault")}</div><div class="v pos">${money(amt <= 1000 && freq !== "rare" ? 0 : vault)}</div><div class="s">${T("美元，硬件/多签", "USD, hardware/multisig")}</div></div></div>
      <div class="demo-log">${L.map((x) => `<span>${x}</span>`).join("")}</div>`;
  }
  $("#wc-amt").addEventListener("input", run);
  onSeg(root, "wc-f", (v) => { freq = v; run(); });
  onSeg(root, "wc-c", (v) => { comfort = v; run(); });
  run();
}
