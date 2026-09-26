---
id: rpc
prereqs: run-node, raw-transaction, mempool, psbt
demo: rpc
---

# RPC：用命令行和节点对话

## @hook
你的节点知道链顶在哪、每一个未花费输出在哪、一笔交易会不会被接受，但它只回答用 JSON 写成的问题。`bitcoin-cli` 就是翻译官：十几条命令，就能查任意区块、解码任意交易、试运行一笔交易而不广播。在 regtest 上，一行命令还能给自己挖出 50 个测试币，只是你会发现它们要被锁上 100 个区块。

## @bridge
[[run-node]] 让节点跑了起来，这一课打开它的控制台。向自己的节点提问，是“别信，去验证”落到手上的方式：答案来自一台亲自检查过全部规则的机器（第 ③ 把钥匙“规则”），而不是某个网站。我们会用到 [[raw-transaction]] 的字节知识、[[mempool]] 的费率和替换规则、[[psbt]] 的签名流水线；这里练熟的命令，下一课 [[build-tx]] 会用来检验我们亲手构造的交易。

## @intuition
### 一问一答长什么样

先敲一条最简单的命令：

```bash
$ bitcoin-cli getblockcount
968645
```

这是 2026 年 9 月 26 日主网的高度。屏幕上只有一个数字，背后发生了四件事：

1. `bitcoin-cli` 把命令翻译成一小段 JSON：`{"jsonrpc":"1.0","id":"curltest","method":"getblockcount","params":[]}`；
2. 它读取数据目录里的 `.cookie` 文件拿到临时密码，然后向 `127.0.0.1:8332` 发一个 HTTP POST 请求；
3. `bitcoind` 从自己的数据库里取出答案，回一段 JSON：`{"result":968645,"error":null,"id":"curltest"}`；
4. `bitcoin-cli` 把 `result` 打印出来。

这种“发一个方法名和参数、收一个结果”的约定叫 **JSON-RPC**（远程过程调用）。`bitcoin-cli` 只是一个很薄的客户端，真正干活的是 `bitcoind`。钱包软件、闪电节点、区块浏览器、你写的 Python 脚本，走的都是同一个接口。

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="RPC 的架构">
<defs><marker id="rpc-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="160" height="44" rx="8" class="fx-box"/><text x="100" y="47" text-anchor="middle" class="fx-mono">bitcoin-cli</text>
<rect x="20" y="76" width="160" height="44" rx="8" class="fx-box"/><text x="100" y="103" text-anchor="middle" class="fx-t">你的 Python 脚本</text>
<rect x="20" y="132" width="160" height="44" rx="8" class="fx-box"/><text x="100" y="159" text-anchor="middle" class="fx-t">Sparrow / 闪电节点</text>
<text x="100" y="206" text-anchor="middle" class="fx-t-sm">都是 RPC 客户端</text>
<rect x="400" y="20" width="260" height="200" rx="12" class="fx-hl"/>
<text x="530" y="46" text-anchor="middle" class="fx-t-b">bitcoind</text>
<rect x="418" y="60" width="110" height="40" rx="6" class="fx-box"/><text x="473" y="85" text-anchor="middle" class="fx-t">链状态</text>
<rect x="534" y="60" width="110" height="40" rx="6" class="fx-box"/><text x="589" y="85" text-anchor="middle" class="fx-t">交易池</text>
<rect x="418" y="108" width="110" height="40" rx="6" class="fx-box"/><text x="473" y="133" text-anchor="middle" class="fx-t">钱包（可选）</text>
<rect x="534" y="108" width="110" height="40" rx="6" class="fx-box"/><text x="589" y="133" text-anchor="middle" class="fx-t">索引（可选）</text>
<text x="530" y="176" text-anchor="middle" class="fx-t-sm">只监听 127.0.0.1</text>
<text x="530" y="196" text-anchor="middle" class="fx-t-sm">主网 8332 · signet 38332 · regtest 18443</text>
<line x1="180" y1="98" x2="396" y2="98" class="fx-line" marker-end="url(#rpc-ah1)"/>
<text x="288" y="86" text-anchor="middle" class="fx-t-sm">HTTP POST + JSON 请求</text>
<text x="288" y="116" text-anchor="middle" class="fx-t-sm">凭 .cookie 或 rpcauth 认证</text>
<line x1="396" y1="150" x2="180" y2="150" class="fx-line-ok" marker-end="url(#rpc-ah1)"/>
<text x="288" y="168" text-anchor="middle" class="fx-t-ok">{"result": …, "error": null}</text>
<line x1="530" y1="220" x2="530" y2="248" class="fx-line-blue fx-dash"/>
<text x="400" y="252" class="fx-t-sm">另有 ZMQ 推送新区块、新交易（只读、无认证，只开在本机）</text>
</svg>
<figcaption>图 1 · 所有客户端都说同一种语言：一个 HTTP 请求里装着方法名和参数，回来的 JSON 里装着 result 或 error。节点本身不关心问它的是命令行、脚本还是钱包。</figcaption>
</figure>

::demo[rpc-jsonrpc]

### 能问的三类问题

几百条 RPC 看起来很多，其实只有三类：

- **问链上的事实**（不需要钱包）：链顶在哪（`getblockchaininfo`）、某个高度是哪个区块（`getblockhash`、`getblock`）、某个币还在不在（`gettxout`）。
- **请节点下判断**：这串字节是什么交易（`decoderawtransaction`）、交易池里现在有多少笔交易（`getmempoolinfo`）、多少费率能在 6 个块内确认（`estimatesmartfee`）、这笔交易你会不会接受（`testmempoolaccept`）。
- **让钱包办事**：生成地址（`getnewaddress`）、付款（`sendtoaddress`）、造一个待签名的 PSBT（`walletcreatefundedpsbt`）。

前两类只读不写，完全不碰私钥；第三类才涉及钱包，而且只在你开了钱包时才有。

> [!THINK] 你在节点上查一笔一年前已经确认的交易：`getrawtransaction <txid>`，节点却报错说找不到。节点明明验证过这笔交易，为什么查不到？
> 先想一想：节点为了验证新交易，需要长期保存的是什么？
> ---
> 节点需要的是 **UTXO 集合**，不是“每笔历史交易放在哪”的目录。验证过的交易留在区块文件里，可节点默认不为它们建索引，所以光凭 txid 找不到。办法有两个：同时给出区块哈希（`getrawtransaction <txid> true <blockhash>`），或者在 `bitcoin.conf` 里开 `txindex=1`，让节点为所有历史交易建索引（剪枝节点不能开）。钱包自己的交易则用 `gettransaction` 查。

## @mechanics
### ① 协议：请求、认证与端口

每个请求都是一个 JSON 对象，有四个字段：`jsonrpc`（版本号）、`id`（你自己取的编号，回复会原样带回）、`method`（方法名）和 `params`（参数数组）。回复里有 `result` 和 `error`，两者总有一个是 `null`。出错时 `bitcoin-cli` 会打印成这样：

```text
error code: -8
error message:
Block height out of range
```

**认证有两种方式。**默认是 **cookie**：`bitcoind` 每次启动都会在数据目录（regtest 是 `~/.bitcoin/regtest/`）写一个新的 `.cookie` 文件，内容是 `__cookie__:` 加一串随机密码，本机的 `bitcoin-cli` 自动读取。长期运行的服务（钱包、闪电节点）更适合 **rpcauth**：用 Core 源码里的 `share/rpcauth/rpcauth.py` 生成一行 `rpcauth=用户名:盐$哈希` 写进配置文件，明文密码不落盘。

> [!WARN] 永远不要把 RPC 端口暴露到公网
> RPC 能花钱包里的钱，也能关掉节点。HTTP 基本认证只把“用户名:密码”做 base64 编码，**不是加密**：任何能截获流量的人都能还原密码。节点默认只监听 `127.0.0.1`。需要远程访问时，用 SSH 隧道把远端端口映射到本机，例如 `ssh -L 8332:127.0.0.1:8332 you@your-node`，或者走 VPN；不要改 `rpcbind`/`rpcallowip` 对外开放。

用任何语言都能直接调用。下面这段 Python 只用了常见的 `requests` 库，读取 regtest 的 cookie 后发出请求：

```python
import json, pathlib, requests

cookie = pathlib.Path.home() / ".bitcoin" / "regtest" / ".cookie"
user, password = cookie.read_text().strip().split(":", 1)

def rpc(method, *params):
    body = {"jsonrpc": "1.0", "id": "py", "method": method, "params": list(params)}
    r = requests.post("http://127.0.0.1:18443/", auth=(user, password), json=body)
    reply = r.json()
    if reply["error"]:
        raise RuntimeError(reply["error"])
    return reply["result"]

print(rpc("getblockcount"))
print(rpc("getblockhash", 0))   # regtest 的创世区块哈希
```

几个实用技巧：`bitcoin-cli help` 列出全部命令，`bitcoin-cli help getblock` 给出某条命令的参数和返回格式；参数多时用 `-named` 按名字传参，例如 `bitcoin-cli -named createwallet wallet_name=watch disable_private_keys=true`；节点开了多个钱包时，用 `-rpcwallet=alice` 指定对哪个钱包说话。

### ② 读链：区块、交易和“币还在不在”

从高度到区块，是最常用的一组命令：

```bash
bitcoin-cli getblockhash 0                 # 高度 → 区块哈希
bitcoin-cli getblock <hash> 1              # 区块的 JSON 摘要：时间、难度、交易 txid 列表
bitcoin-cli getblock <hash> 2              # 同上，但每笔交易都完整解码，并带上手续费
bitcoin-cli getblock <hash> 0              # 原始十六进制字节
bitcoin-cli getblockheader <hash> false    # 只要 80 字节的区块头
```

`verbosity` 这个参数值得记住：`0` 给你原始字节（可以自己解析，见 [[block-header]]），`1` 给摘要，`2` 连交易都替你解码好。

**解码交易**不需要这笔交易在链上。把 Alice 那笔 371 字节交易的十六进制交给任何一个主网节点：

```bash
bitcoin-cli decoderawtransaction 02000000000102b364…00000000
```

返回的前几行和两个输出是这样的（其余字段省略）：

```json
{
  "txid": "b8f86e95fafa9057327eefce504d9beadc17f7d2894a0acf236c7dc45dfea99b",
  "hash": "a5464cd08994721f7fd5088e5fd3a2ab9324626826819daa4f5c2c8fca6ab366",
  "version": 2,
  "size": 371,
  "vsize": 209,
  "weight": 833,
  "locktime": 0,
  "vout": [
    { "value": 0.00100000, "n": 0,
      "scriptPubKey": { "asm": "0 f186e130671fdf5038f7bea102d4503ce19a83fe",
                        "address": "bc1q7xrwzvr8rl04qw8hh6ss94zs8nse4ql7wplwa7",
                        "type": "witness_v0_keyhash" } },
    { "value": 0.00023955, "n": 1,
      "scriptPubKey": { "asm": "0 98d148d8229c442bf84766afb888b29c2a1028a5",
                        "address": "bc1qnrg53kpzn3zzh7z8v6hm3z9jns4pq299cm5qhc",
                        "type": "witness_v0_keyhash" } }
  ]
}
```

这里的每个数字你都在 [[raw-transaction]] 里亲手算过：`hash` 就是 wtxid，`size` 371 是总字节，`weight` 833 = 3 × 154 + 371，`vsize` 209 = ⌈833 / 4⌉。节点只是把同样的计算做了一遍。

**“这枚币还在不在？”**用 `gettxout <txid> <n>`。它直接查 UTXO 集合：币还没被花，就返回金额、脚本和确认数；已经被花掉，就返回空。这正是 Bob 收款时最该问自己节点的问题。

`getrawtransaction` 的规矩前面说过：只查得到交易池里的交易；已确认的交易要么附上区块哈希，要么开 `txindex`。

### ③ 请节点下判断：交易池、手续费与试运行

`getmempoolinfo` 报告你节点的交易池（每个节点都有自己的交易池，见 [[mempool]]）：交易数、总大小、默认 300 MB 的上限，以及两个费率门槛 `mempoolminfee` 和 `minrelaytxfee`。

RPC 里的费率单位是 **BTC/kvB**（每千虚拟字节多少 BTC），而钱包和区块浏览器习惯说 sat/vB。换算只差一个常数：

$$
r_{\text{sat/vB}} = r_{\text{BTC/kvB}} \times \frac{10^8\ \text{sat/BTC}}{1000\ \text{vB/kvB}} = r_{\text{BTC/kvB}} \times 10^{5}
$$

- $r_{\text{BTC/kvB}}$：RPC 返回的数字，比如 `estimatesmartfee` 里的 `feerate`；
- $10^8$：1 BTC 等于 1 亿聪；
- $1000$：1 kvB 等于 1000 vB。

> [!EXAMPLE] 读懂三个费率
> - `minrelaytxfee` 为 `0.00000100`：$0.000001 \times 10^5 = 0.1$ sat/vB。自 Core 29.1（2025 年 9 月）起，默认最低转发费率就是这个值。
> - Alice 付款用的 5 sat/vB，写成 RPC 单位是 $5 / 10^5 = 0.00005$ BTC/kvB。这也是本课控制台启动参数 `-fallbackfee=0.00005` 的含义。
> - 如果 `estimatesmartfee 6` 返回 `"feerate": 0.00012000`，就是 12 sat/vB。一笔 209 vB 的交易需要 $12 \times 209 = 2{,}508$ 聪。

`estimatesmartfee` 根据本节点最近看到的交易多久被打包来估算。刚启动的节点、blocksonly 节点和 regtest 链都没有这段历史，只会返回 `"Insufficient data or no feerate found"`。

**`testmempoolaccept` 是最有用的安全网。**它让节点对一笔交易跑完全部检查：共识规则（签名、金额、币是否存在）加上本节点的政策（最低费率、标准脚本等），然后只告诉你结果，**不广播、不入池**。

```bash
bitcoin-cli testmempoolaccept '["0200000000010…"]'
```

通过时返回 `"allowed": true`、vsize 和手续费；不通过时给出 `reject-reason`，例如 `missing-inputs`（花的币不存在）、`bad-txns-in-belowout`（输出比输入多）、`min relay fee not met`（手续费太低）。确认无误，再用 `sendrawtransaction` 真正广播。后者还有一道保险：默认拒绝费率高于 0.10 BTC/kvB（即 10,000 sat/vB）的交易，防止你手滑把一大笔钱当手续费送掉。

> [!ALICE] 在 regtest 上测试 Alice 的交易
> 把 Alice 的主网交易交给一个全新的 regtest 节点跑 `testmempoolaccept`，结果是 `"reject-reason": "missing-inputs"`。两个签名都没问题，但它花的两枚币（txid `c832854b…` 和 `bf41d722…`）在这条私有链上根本不存在。一笔交易有没有效，永远是“相对于某个 UTXO 集合”而言的。

### ④ regtest 工作流：为什么是 101 个块

regtest 是只在你电脑上的私有链，难度低到大约每两次哈希就有一次能出块。标准的起步流程是：

```bash
bitcoind -regtest -daemon -fallbackfee=0.00005
bitcoin-cli -regtest createwallet "alice"
ADDR=$(bitcoin-cli -regtest getnewaddress)
bitcoin-cli -regtest generatetoaddress 101 "$ADDR"
bitcoin-cli -regtest getbalance        # 50.00000000
bitcoin-cli -regtest getbalances       # immature: 5000.00000000
```

为什么挖了 101 个块，每块 50 BTC，余额却只有 50？因为**币基成熟期**：共识规则规定，高度 $h$ 的币基输出只能被高度至少 $h + 100$ 的区块花掉（见 [[coinbase]]）。Core 的钱包还要再保守一块，等币基有了至少 101 个确认，才把它算进可花余额。设你挖了 $N$ 个块（高度 1 到 $N$）：

$$
B_{\text{mature}}(N) = \sum_{h=1}^{N-100} s(h), \qquad s(h) = \left\lfloor \frac{50 \times 10^8}{2^{\lfloor h/150 \rfloor}} \right\rfloor \text{ sat}
$$

- $N$：挖到你钱包的区块数；
- $h$：币基所在的高度，只有 $h \le N - 100$ 的币基有 101 个以上的确认；
- $s(h)$：高度 $h$ 的区块补贴。注意 regtest **每 150 块减半**，不是主网的 210,000 块。

> [!EXAMPLE] 三个 N
> - $N = 101$：只有 $h = 1$ 成熟，$B = 50$ BTC；另外 100 个币基（5,000 BTC）处于 immature。
> - $N = 200$：$h = 1 \ldots 100$ 成熟，全部在第一次减半之前，$B = 100 \times 50 = 5{,}000$ BTC。
> - $N = 300$：$h = 1 \ldots 200$ 成熟。其中 $h = 1 \ldots 149$ 每块 50 BTC，$h = 150 \ldots 200$ 每块 25 BTC，$B = 149 \times 50 + 51 \times 25 = 8{,}725$ BTC。

::demo[rpc-maturity]

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="币基成熟期的时间线">
<defs><marker id="rpc-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="30" y1="90" x2="650" y2="90" class="fx-axis" marker-end="url(#rpc-ah2)"/>
<rect x="40" y="72" width="36" height="36" rx="5" class="fx-hl"/><text x="58" y="95" text-anchor="middle" class="fx-t-b">1</text>
<rect x="84" y="72" width="36" height="36" rx="5" class="fx-box2"/><text x="102" y="95" text-anchor="middle" class="fx-t">2</text>
<text x="160" y="95" text-anchor="middle" class="fx-t-sm">… … …</text>
<rect x="420" y="72" width="44" height="36" rx="5" class="fx-box2"/><text x="442" y="95" text-anchor="middle" class="fx-t">100</text>
<rect x="472" y="72" width="44" height="36" rx="5" class="fx-ok"/><text x="494" y="95" text-anchor="middle" class="fx-t-b">101</text>
<rect x="524" y="72" width="44" height="36" rx="5" class="fx-blue"/><text x="546" y="95" text-anchor="middle" class="fx-t">102</text>
<path d="M58,66 L58,40 L494,40 L494,66" class="fx-line-hl"/>
<text x="276" y="32" text-anchor="middle" class="fx-t-hl">币基在高度 1 → 链顶 101 时有 101 个确认</text>
<text x="58" y="130" text-anchor="middle" class="fx-t-sm">币基 50 BTC</text>
<text x="494" y="130" text-anchor="middle" class="fx-t-ok">钱包：可花</text>
<text x="546" y="150" text-anchor="middle" class="fx-t-blue">下一个块</text>
<text x="330" y="176" text-anchor="middle" class="fx-t-sm">共识：高度 h 的币基只能进入高度 ≥ h + 100 的区块；钱包再多等一块才计入余额</text>
</svg>
<figcaption>图 2 · 挖完 101 块时，只有第 1 块的币基有了 101 个确认，所以余额是 50 BTC。第 2 块到第 101 块的 100 个币基还在等待。</figcaption>
</figure>

接下来付一笔钱，再挖一个块确认它：

```bash
bitcoin-cli -regtest sendtoaddress bcrt1q7xrwzvr8rl04qw8hh6ss94zs8nse4ql7xwas3y 1.5
bitcoin-cli -regtest getmempoolinfo            # size: 1
bitcoin-cli -regtest generatetoaddress 1 "$ADDR"
bitcoin-cli -regtest gettransaction <txid>     # confirmations: 1
```

收款地址是 Bob 的公钥哈希换上 regtest 的前缀 `bcrt1`。同一个脚本在不同网络上拼写不同，这也是为什么向主网地址“付” regtest 币会直接报“地址无效”。regtest 上没有手续费历史，所以启动时要给 `-fallbackfee`，否则 `sendtoaddress` 会报“Fee estimation failed. Fallbackfee is disabled”。

### ⑤ 钱包 RPC 与 PSBT

截至 Core 30.0，钱包只有**描述符钱包**一种（见 [[descriptors]]）。几条关键命令：

- `createwallet "名字"` 新建；`listdescriptors` 查看它用哪些描述符派生地址；
- `getnewaddress` 默认给 bech32（P2WPKH）地址，`getnewaddress "" bech32m` 给 Taproot 地址；
- `listunspent` 列出能花的币，每一项都带 `desc`，写明它来自哪把钥匙、哪条路径；
- `getaddressinfo <地址>` 告诉你这个地址是不是你的、HD 路径是什么。

30.0 同时删掉了一批只适用于旧钱包的命令，比如 `dumpprivkey`、`dumpwallet`、`addmultisigaddress`。网上很多旧教程还在用它们，照着敲只会得到 `Method not found`。

需要离线签名或多人签名时，走 PSBT 流水线（[[psbt]]）：

```bash
bitcoin-cli -named walletcreatefundedpsbt inputs='[]' outputs='[{"bcrt1q…":0.1}]'   # 选币、找零，返回 psbt
bitcoin-cli walletprocesspsbt "<psbt>"          # 用本钱包的私钥签名
bitcoin-cli finalizepsbt "<psbt>"               # 组装见证，返回可广播的 hex
bitcoin-cli testmempoolaccept '["<hex>"]'
bitcoin-cli sendrawtransaction "<hex>"
```

硬件钱包的常见搭配是：节点里建一个**没有私钥的只读钱包**（`createwallet` 时设 `disable_private_keys=true`，再用 `importdescriptors` 导入硬件钱包的描述符），由它选币、造 PSBT；PSBT 交给硬件钱包签名，签好再拿回来 `finalizepsbt` 和广播。私钥从头到尾不碰联网的电脑。

更底层的“手工三件套”是 `createrawtransaction`（给定输入和输出，造未签名交易）、`signrawtransactionwithwallet`（让钱包签名）和 `sendrawtransaction`。本课的控制台三件都支持，可以试着手工花掉 `listunspent` 里的某个币。

### ⑥ 不止命令行：ZMQ、REST 与 2026 年的变化

**ZMQ 推送。**轮询“有没有新区块”很浪费。在 `bitcoin.conf` 里加上 `zmqpubrawblock=tcp://127.0.0.1:28332` 和 `zmqpubrawtx=tcp://127.0.0.1:28333`，节点会在新区块、新交易出现时主动推送原始字节。闪电节点、支付处理器靠它实时响应。

**REST 接口。**设 `rest=1` 后，节点在 RPC 端口上额外提供只读的 HTTP 接口，例如 `/rest/chaininfo.json`、`/rest/block/<hash>.json`。它**没有认证**，所以同样只能开在本机。

**批量请求。**JSON-RPC 允许把多个请求放进一个 JSON 数组一次发出，适合一口气取几百个区块头的脚本。

> [!FACT] 截至 2026 年 9 月
> 最新正式版 Core 31.1。31.0 引入了簇交易池（cluster mempool），随之新增 `getmempoolcluster`、`getmempoolfeeratediagram` 两条 RPC，`getmempoolentry` 也开始显示“块”（chunk）信息。30.0 起多了一个 `bitcoin` 包装命令，`bitcoin rpc getblockcount` 与 `bitcoin-cli getblockcount` 等价。32.0 仍在候选版测试中，升级前请看它最终的发布说明，RPC 的细节可能变化。

## @analogy
RPC 像是一座私人图书馆的**咨询台**。

图书馆（你的节点）里的每一本书，都是馆员亲手核对过真伪才上架的。你不能自己钻进书库翻，只能在咨询台填一张标准格式的**借阅单**（JSON 请求）：写清要办什么事（method）、附上需要的信息（params），再出示借书证（cookie 或 rpcauth）。馆员从书库取来答案，写在一张回执上（result）；办不了，就在回执上写明原因和编号（error）。

有些问题馆员能马上答：“第 840,000 号书架放的是哪一本？”有些问题要看馆里有没有做过**目录卡片**：“这张一年前的借条在哪本书里？”没有卡片（txindex），你就得告诉馆员大概在哪个书架（区块哈希）。馆员还管着一个保险柜（钱包），只有借书证对得上的人才能请馆员开柜付款。

这个比喻在两个地方不准。第一，真实的图书馆会借书给别人看，你的节点却只对本机开放咨询台；把咨询台搬到大街上，等于把保险柜钥匙挂在门口。第二，馆员从不“凭印象”回答：每个结果都来自馆员亲自验证过的数据，这正是向自己的节点提问和向网站提问的根本区别。

## @misconceptions
- **“`bitcoin-cli` 就是节点。”** —— 它只是一个很薄的命令行客户端，把命令翻译成 JSON-RPC 请求发给 `bitcoind`。节点关掉了，`bitcoin-cli` 只会报“连不上服务器”。
- **“`getrawtransaction` 能查到任何一笔交易。”** —— 默认只查交易池。已确认的交易要附上区块哈希，或者开 `txindex=1`；钱包自己的交易用 `gettransaction`。
- **“`estimatesmartfee` 返回的是 sat/vB。”** —— 返回的是 BTC/kvB。乘以 $10^5$ 才是 sat/vB：`0.00012` 表示 12 sat/vB。
- **“挖出一个块，那 50 BTC 马上就能花。”** —— 币基要等 100 个区块才能被花掉，Core 的钱包等到 101 个确认才计入余额。所以 regtest 教程都从 `generatetoaddress 101` 开始。
- **“RPC 设了强密码，开到公网也安全。”** —— HTTP 基本认证只做 base64 编码，不加密；而且 RPC 能动用钱包。远程访问请用 SSH 隧道或 VPN。
- **“`testmempoolaccept` 通过，交易就一定会被确认。”** —— 它只说明“按我这个节点现在的规则和交易池，会接受”。别的节点政策可能不同，费率也可能不够让矿工尽快打包。

## @takeaways
- RPC 是节点的控制台：客户端发一个带 `method` 和 `params` 的 JSON 请求，节点回 `result` 或 `error`；`bitcoin-cli`、钱包、脚本走的都是它。
- RPC 只能开在本机：cookie 文件用于本地，rpcauth 用于长期服务，远程访问走 SSH 隧道或 VPN。
- 读链靠 `getblockhash`/`getblock`/`gettxout`；解码交易不需要它上链；查历史交易需要区块哈希或 `txindex`。
- RPC 费率单位是 BTC/kvB，乘以 $10^5$ 得 sat/vB；`testmempoolaccept` 能在不广播的情况下跑完全部检查。
- regtest 上先 `generatetoaddress 101`：币基成熟期 100 块，钱包要 101 个确认；regtest 每 150 块减半。

## @quiz
1. `estimatesmartfee 6` 返回 `"feerate": 0.00012000`。换成 sat/vB 是多少？
   - [ ] 0.12 sat/vB
   - [ ] 1.2 sat/vB
   - [x] 12 sat/vB
   - [ ] 12,000 sat/vB
   > RPC 费率单位是 BTC/kvB，$0.00012 \times 10^8 / 1000 = 12$ sat/vB。把单位当成 sat/vB 或 BTC/vB，都会差出好几个数量级。
2. 在全新的 regtest 链上执行 `generatetoaddress 101`，`getbalance` 显示 50，而不是 5,050。原因是什么？
   - [ ] regtest 的区块补贴只有第一个块发放
   - [x] 币基输出要成熟：只有第 1 块的币基有了 101 个确认，其余 100 个还处于 immature
   - [ ] 钱包只统计最近一个区块
   - [ ] 其余的币被当作手续费付掉了
   > 高度 $h$ 的币基要到高度 $\ge h + 100$ 的区块才能花，Core 钱包等到 101 个确认才计入余额。挖 101 块后只有高度 1 满足条件；`getbalances` 会显示 5,000 BTC 的 immature。
3. 你在 regtest 上一共挖了 300 个块到自己的钱包。可花余额（trusted）是多少？
   - [ ] 10,000 BTC
   - [ ] 15,000 BTC
   - [x] 8,725 BTC
   - [ ] 5,000 BTC
   > 成熟的是高度 1 到 200。regtest 每 150 块减半：$149 \times 50 + 51 \times 25 = 8{,}725$ BTC。忘了成熟期会算成 300 块，忘了减半会算成 $200 \times 50 = 10{,}000$。
4. 一个默认配置的节点上，`getrawtransaction <一年前已确认的 txid>` 报错。下面哪种做法能查到它？
   - [ ] 多等几个区块再查
   - [ ] 把节点改成剪枝模式
   - [x] 附上该交易所在区块的哈希，或者开启 `txindex=1` 并重建索引
   - [ ] 改用 `getmempoolinfo`
   > 节点默认不为历史交易建索引，只查交易池。给出区块哈希，节点就去那个区块里找；开 `txindex` 则为全部历史建索引（剪枝节点无法开启）。
5. 把 Alice 签好名的主网交易交给一个全新的 regtest 节点跑 `testmempoolaccept`，结果是 `missing-inputs`。这说明什么？
   - [ ] Alice 的签名是错的
   - [ ] regtest 不支持 SegWit 交易
   - [x] 签名本身没问题，但它要花的两枚币在这条链的 UTXO 集合里不存在
   - [ ] 手续费低于 regtest 的最低转发费率
   > 节点先查输入的币在不在，找不到就直接给出 `missing-inputs`。交易是否有效总是相对于某个 UTXO 集合而言；同一串字节在主网上曾经有效，在 regtest 上却无币可花。

## @further
- [Bitcoin Core 文档：JSON-RPC 接口](https://github.com/bitcoin/bitcoin/blob/master/doc/JSON-RPC-interface.md) —— 认证、版本、错误处理和安全建议的官方说明。
- [Bitcoin Core 文档：ZMQ](https://github.com/bitcoin/bitcoin/blob/master/doc/zmq.md) —— 各类推送主题和使用方式。
- [Bitcoin Core 文档：REST 接口](https://github.com/bitcoin/bitcoin/blob/master/doc/REST-interface.md) —— 只读 HTTP 端点的完整列表。
- [Bitcoin 开发者示例：用 regtest 测试](https://developer.bitcoin.org/examples/testing.html) —— regtest 与 testnet 工作流的经典教程（部分命令较旧，注意对照新版本）。
- [《精通比特币》第三版](https://github.com/bitcoinbook/bitcoinbook) —— “Bitcoin Core”一章系统讲解节点与 RPC 的用法。

## @next
你已经能让节点替你选币、签名、广播了。可 `sendtoaddress` 在那一瞬间到底做了什么？下一课 [[build-tx]] 打开这个黑盒，从 12 个助记词出发，用代码逐字节重建 Alice 的交易。
