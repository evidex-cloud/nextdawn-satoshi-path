// 交互演示：关键数字速查表（可搜索）
// 比特币原生应该烂熟于心的一组数字。输入关键词过滤。

export default function mount(root, lang) {
  const en = lang === "en";
  const ROWS = [
    [en ? "Maximum supply" : "最大供应量", en ? "21,000,000 BTC (precisely 20,999,999.9769)" : "21,000,000 BTC（精确 20,999,999.9769）"],
    [en ? "Smallest unit (satoshi)" : "最小单位（聪 satoshi）", en ? "0.00000001 BTC = 1 sat" : "0.00000001 BTC = 1 sat"],
    [en ? "1 BTC equals" : "1 BTC 等于", en ? "100,000,000 sats" : "100,000,000 聪"],
    [en ? "Current block subsidy (after the 4th halving)" : "当前出块补贴（第 4 次减半后）", en ? "3.125 BTC / block" : "3.125 BTC / 区块"],
    [en ? "Average block time" : "平均出块时间", en ? "~10 minutes (target 600 seconds)" : "约 10 分钟（目标 600 秒）"],
    [en ? "Difficulty adjustment period" : "难度调整周期", en ? "every 2,016 blocks (~2 weeks)" : "每 2,016 个区块（约 2 周）"],
    [en ? "Halving period" : "减半周期", en ? "every 210,000 blocks (~4 years)" : "每 210,000 个区块（约 4 年）"],
    [en ? "Next halving (the 5th)" : "下次减半（第 5 次）", en ? "~April 2028, subsidy drops to 1.5625 BTC" : "约 2028 年 4 月，补贴降到 1.5625 BTC"],
    [en ? "Last satoshi mined" : "最后一聪挖出", en ? "~year 2140, after which miners rely on fees only" : "约 2140 年，此后矿工只靠手续费"],
    [en ? "Block header size" : "区块头大小", en ? "80 bytes" : "80 字节"],
    [en ? "Block weight limit" : "区块权重上限", en ? "4,000,000 weight units (WU) ≈ 1.7–2 MB" : "4,000,000 权重单位（WU）≈ 1.7–2 MB"],
    [en ? "Base layer throughput" : "基础层吞吐", en ? "~7 TPS" : "约 7 TPS"],
    [en ? "Genesis block date" : "创世区块日期", en ? "January 3, 2009" : "2009 年 1 月 3 日"],
    [en ? "SegWit activation" : "SegWit 激活", en ? "August 24, 2017 (block 481,824)" : "2017 年 8 月 24 日（区块 481,824）"],
    [en ? "Taproot activation" : "Taproot 激活", en ? "November 14, 2021 (block 709,632) — last consensus upgrade as of 31 Aug 2026" : "2021 年 11 月 14 日（区块 709,632）——截至 2026-08-31 仍是最后一次共识升级"],
    [en ? "4th halving" : "第 4 次减半", en ? "19 April 2024, block 840,000; subsidy 3.125 BTC" : "2024 年 4 月 19 日，区块 840,000；补贴 3.125 BTC"],
    [en ? "Bitcoin Core latest (as of 31 Aug 2026)" : "Bitcoin Core 最新（截至 2026-08-31）", en ? "31.1 (8 Jul 2026) after 31.0 (19 Apr 2026); 28.x EOL" : "31.1（2026-07-08），此前 31.0（2026-04-19）；28.x 已 EOL"],
    [en ? "Cluster mempool" : "集群 mempool", en ? "Shipped in Core 31.0; ancestor/descendant limits gone" : "Core 31.0 交付；祖先/后代限制已删除"],
    [en ? "Full RBF" : "全量 RBF", en ? "Default on in 28.0; option removed in 29.0 — BIP125 opt-in is not current Core default" : "28.0 默认打开；29.0 删除选项——BIP125 选择加入不是当前 Core 默认"],
    [en ? "Default minrelay" : "默认 minrelay", en ? "0.1 sat/vB since Core 30.0 (old 1 sat/vB folklore is outdated)" : "Core 30.0 起 0.1 sat/vB（旧的 1 sat/vB 民俗已过时）"],
    [en ? "SegWit / Taproot input share (31 Aug 2026 UTC day, SatoshiBench)" : "SegWit / Taproot 输入占比（2026-08-31 UTC 日，SatoshiBench）", en ? "SegWit inputs ~80.3%; P2TR inputs ~7.7% — P2WPKH is the workhorse" : "SegWit 输入约 80.3%；P2TR 输入约 7.7%——主力是 P2WPKH"],
    [en ? "Nonce length" : "nonce 长度", en ? "32 bits (~4.3 billion values)" : "32 位（约 43 亿种）"],
    [en ? "Private key length" : "私钥长度", en ? "256 bits" : "256 位"],
    [en ? "UTXO set size (2026)" : "UTXO 集规模（2026）", en ? "~80 million–100 million UTXOs" : "约 8,000 万–1 亿个 UTXO"],
    [en ? "Coinbase maturity" : "coinbase 成熟期", en ? "100 confirmations" : "100 个确认"],
    [en ? "BIP derivation path" : "BIP 派生路径", "m / purpose' / coin' / account' / change / index"],
    [en ? "Address prefixes" : "地址前缀", "1=P2PKH · 3=P2SH · bc1q=SegWit · bc1p=Taproot"],
  ];

  root.innerHTML = `
    <div class="demo">
      <div class="demo-head">📊 ${en ? "Key numbers cheat sheet · know these cold as a Bitcoiner" : "关键数字速查 · 比特币原生该烂熟于心"}</div>
      <input class="demo-inp" id="bn-q" placeholder="${en ? "Search: e.g. halving / block / sat / SegWit …" : "搜索：如 减半 / 区块 / 聪 / SegWit …"}" spellcheck="false" />
      <div id="bn-list" style="margin-top:10px"></div>
    </div>`;

  const q = root.querySelector("#bn-q");
  const list = root.querySelector("#bn-list");
  function render() {
    const kw = q.value.trim().toLowerCase();
    const rows = ROWS.filter((r) => !kw || (r[0] + r[1]).toLowerCase().includes(kw));
    list.innerHTML = rows.length
      ? rows.map((r) => `<div class="mp-tx"><span>${r[0]}</span><span class="fr" style="text-align:right">${r[1]}</span></div>`).join("")
      : `<div class="demo-meta">${en ? "No matching entries." : "没有匹配的条目。"}</div>`;
  }
  q.addEventListener("input", render);
  render();
}
