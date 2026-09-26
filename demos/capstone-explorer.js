// Inline demo · capstone-explorer — read a block-explorer page of Alice's transaction top to bottom.
// The page is generated from the raw hex with the engine (parseTx, txWeight, txid, address encoding);
// click any row to see what it means and which lesson taught it.
import * as B from "./_btc.js";
import { slider, esc } from "./_viz.js";
import { ALICE_UTXOS, ALICE_TX, PRICE_USD } from "./_cast.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const nf = (n) => Number(n).toLocaleString("en-US");
  const { tx } = B.parseTx(ALICE_TX.hex);
  const W = B.txWeight(tx);
  const inputs = tx.inputs.map((inp, i) => ({ addr: B.p2wpkhAddress(inp.witness[1]), value: ALICE_UTXOS[i].value, prev: `${B.short(inp.txid, 6)}:${inp.vout}`, wit: inp.witness.map((w) => w.length) }));
  const outputs = tx.outputs.map((o) => ({ addr: B.segwitAddress(o.script.slice(2), 0), value: o.value, type: o.script.length === 22 && o.script[0] === 0 ? "P2WPKH" : "?" }));
  const sumIn = inputs.reduce((a, x) => a + x.value, 0), sumOut = outputs.reduce((a, x) => a + x.value, 0), fee = sumIn - sumOut;
  const rbf = tx.inputs.some((i) => i.sequence < 0xfffffffe);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">🔎 ${T("一页区块浏览器，从上读到下", "One explorer page, top to bottom")} <small>${T("由原始十六进制现场生成", "generated live from the raw hex")}</small></div>
    <div class="demo-block">${slider("cx-conf", T("假设已获得的确认数", "Suppose it has this many confirmations"), 0, 6, 1, 0)}</div>
    <div id="cx-page" style="display:flex;flex-direction:column;gap:6px"></div>
    <div id="cx-why" class="detail">${T("点任意一行，看它的含义和出处。", "Click any row to see what it means and where it comes from.")}</div>
    <p class="demo-tip">${T("注意：交易本身不含输入金额，也不含“手续费”字段。浏览器要查出每个输入所花的旧输出，才能算出金额和手续费；你的节点也是这样验证的。", "Notice: the transaction itself contains neither the input amounts nor a “fee” field. An explorer must look up the old output each input spends to show amounts and the fee — exactly what your node does to validate it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const rowStyle = "display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;width:100%;text-align:left;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:8px 12px;cursor:pointer;font:inherit;color:var(--text)";

  const why = {
    txid: [T("txid 是去掉见证后的 154 个基础字节做 SHA256d，再把 32 字节反过来显示。见证不参与，所以签名编码无法改变它。", "The txid is SHA256d of the 154 base bytes (witness removed), shown with its 32 bytes reversed. The witness is excluded, so re-encoding a signature can't change it."), T("逐字节读懂一笔交易 · 隔离见证", "Reading a transaction byte by byte · SegWit")],
    status: [T("确认数 = 包含它的区块及其后的区块数。0 确认时它只在各节点自己的交易池里，还能被替换。", "Confirmations = the block containing it plus every block after. At 0 it sits only in each node's own mempool and can still be replaced."), T("一笔交易的旅程 · 最长链与 51% 攻击", "A transaction's journey · Most work wins")],
    fee: [T("手续费 = 输入 − 输出；费率 = 手续费 / vsize。浏览器必须先查到输入金额才能算出它。", "Fee = inputs − outputs; fee rate = fee / vsize. The explorer must first look up the input amounts to compute it."), T("手续费 · UTXO 模型", "Fees · The UTXO model")],
    size: [T("371 字节，重量 3 × 154 + 371 = 833 WU，vsize = ⌈833/4⌉ = 209 vB。", "371 bytes; weight 3 × 154 + 371 = 833 WU; vsize = ⌈833/4⌉ = 209 vB."), T("手续费 · 隔离见证", "Fees · SegWit")],
    feat: [T("SegWit：输入用见证解锁；RBF：nSequence 小于 0xfffffffe 发出可替换信号（完全 RBF 下信号已不是必要条件）。", "SegWit: inputs are unlocked by witnesses. RBF: an nSequence below 0xfffffffe signals replaceability (under full RBF the signal is no longer required)."), T("交易池 · 地址类型", "The mempool · Address types")],
    lock: [T("nLockTime = 0：任何时候都可以打包。真实的 Core 钱包通常填当前高度，防止费用狙击。", "nLockTime = 0: it may be mined at any time. A real Core wallet usually fills in the current height to discourage fee sniping."), T("时间锁 · 矿工的小算盘", "Timelocks · Miner games")],
    in: [T("输入只写了“花哪一个旧输出”（txid:序号）和见证（签名 72/71 字节 + 公钥 33 字节）。地址是浏览器由公钥 HASH160 后编码出来的，金额是查旧输出得到的。", "An input only states which old output it spends (txid:index) plus its witness (a 72/71-byte signature and a 33-byte public key). The explorer derives the address by HASH160-ing the public key, and gets the amount by looking up the old output."), T("UTXO 模型 · 私钥、公钥与地址 · 数字签名", "The UTXO model · Keys and addresses · Digital signatures")],
    out: [T("输出 = 金额 + 锁定脚本。0014⟨20 字节⟩ 就是 P2WPKH，浏览器把 20 字节程序用 Bech32 编成 bc1q 地址。", "An output = amount + locking script. 0014⟨20 bytes⟩ is P2WPKH; the explorer Bech32-encodes the 20-byte program as a bc1q address."), T("Script · 地址类型", "Script · Address types")],
    total: [T("守恒：输入 = 输出 + 手续费。节点会拒绝输出超过输入的交易。", "Conservation: inputs = outputs + fee. Nodes reject any transaction whose outputs exceed its inputs."), T("UTXO 模型 · 共识", "The UTXO model · Consensus")],
  };

  function render() {
    const z = +$("#cx-conf").value;
    $("#cx-conf-v").textContent = z;
    const status = z === 0
      ? `<span class="tag bad">${T("未确认 · 在交易池中", "Unconfirmed · in mempool")}</span>`
      : `<span class="tag ok">${T(`已确认 · ${z} 个确认`, `Confirmed · ${z} confirmation${z > 1 ? "s" : ""}`)}</span> <small>${T("10% 算力攻击者追上的概率", "10%-hashrate attacker's odds")}: ${(B.attackerSuccess(0.1, z) * 100).toFixed(z >= 5 ? 3 : 1)}%</small>`;
    const row = (k, label, val) => `<button type="button" data-k="${k}" style="${rowStyle}"><span style="color:var(--muted)">${label}</span><span style="font-family:var(--mono);font-size:13px;word-break:break-all">${val}</span></button>`;
    $("#cx-page").innerHTML = [
      row("txid", T("交易", "Transaction"), B.txid(tx)),
      row("status", T("状态", "Status"), status),
      row("fee", T("手续费", "Fee"), `${nf(fee)} sat · ${(fee / W.vsize).toFixed(2)} sat/vB · ≈ USD ${((fee * PRICE_USD) / 1e8).toFixed(2)}`),
      row("size", T("大小", "Size"), `${W.total} B · ${W.vsize} vB · ${W.weight} WU`),
      row("feat", T("特性", "Features"), `${tx.segwit ? "SegWit ✓" : "SegWit ✗"} · ${rbf ? "RBF ✓" : "RBF ✗"} · Taproot ✗ · version ${tx.version}`),
      row("lock", T("锁定时间", "Locktime"), String(tx.locktime)),
      ...inputs.map((x, i) => row("in", T(`输入 #${i}`, `Input #${i}`), `${x.addr}<br>${nf(x.value)} sat · ${x.prev} · witness ${x.wit.join("+")} B`)),
      ...outputs.map((o, i) => row("out", T(`输出 #${i}`, `Output #${i}`), `${o.addr}<br>${nf(o.value)} sat · ${o.type}`)),
      row("total", T("合计", "Totals"), `${nf(sumIn)} = ${nf(sumOut)} + ${nf(fee)}`),
    ].join("");
  }
  $("#cx-page").addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    const [text, src] = why[b.dataset.k];
    $("#cx-why").innerHTML = `<b>${esc(b.firstElementChild.textContent)}</b> — ${esc(text)}<br><span class="dk">📚 ${esc(src)}</span>`;
  });
  $("#cx-conf").addEventListener("input", render);
  render();
}
