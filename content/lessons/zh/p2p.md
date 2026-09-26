---
id: p2p
prereqs: tx-journey, consensus, block-timing
demo: p2p
---

# P2P 网络：没有服务器的传话网

## @hook
Alice 按下“发送”时，这笔付款并没有上传到谁的服务器，因为根本没有服务器。它被悄悄告诉几个邻居，邻居检查过后再告诉自己的邻居。**大约 25,000 台对外开放的电脑像传话一样转递每一笔交易、每一个区块**，几秒钟后几乎人人都有了。没人指挥，消息怎么传得这么快？网络又怎样防住说谎的人？

## @bridge
[[fifty-one]] 在第 5 阶段结尾假设新区块能瞬间传到每个矿工手里。在 [[tx-journey]] 里，我们跟着 Alice 的付款走过七站，第三站“广播”只画了一个箭头；在 [[consensus]] 里，每个节点都自己检查每一条规则。可这些节点最初是怎样找到彼此、怎样听说新交易和新区块的？这一课把那个箭头拆开。它支撑第 ③ 把钥匙“规则”（数据得先传到节点手里，节点才能执行规则），也支撑第 ② 把钥匙“顺序”（区块传得越快，过期块和意外分叉就越少，见 [[block-timing]]）。

## @intuition
### 没有总机，只有邻居

想象一个没有电话、也没有报纸的村子。消息之所以能传开，是因为每个人都会告诉每天碰面的那几个人。没人管这些闲话，没人关得掉它，可一个小时之内消息就能传到每一户。

比特币网络也是这样运转的。每个**节点**（一台运行比特币软件的电脑，比如运行 Bitcoin Core）都和另外几个节点保持连接，这些节点叫它的**对等节点**（peer，也叫邻居）。没有中心服务器，也没有成员名单。每个节点既是客户端又是服务器：从邻居那里下载，也向邻居上传。这就是**点对点网络**（P2P 网络）。

Dave 家里的节点听到新消息，就告诉自己的邻居；邻居再告诉它们的邻居。如果每个节点都把消息传给 8 个人，听众每一步大约乘以 8：

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="八卦扩散：一个节点五跳之内传到几万个节点">
<defs><marker id="p2p-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="60" width="74" height="54" rx="10" class="fx-ok"/><text x="51" y="84" text-anchor="middle" class="fx-t-b">1</text><text x="51" y="102" text-anchor="middle" class="fx-t-sm">第 0 跳</text>
<rect x="124" y="60" width="74" height="54" rx="10" class="fx-hl"/><text x="161" y="84" text-anchor="middle" class="fx-t-b">8</text><text x="161" y="102" text-anchor="middle" class="fx-t-sm">第 1 跳</text>
<rect x="234" y="60" width="74" height="54" rx="10" class="fx-hl"/><text x="271" y="84" text-anchor="middle" class="fx-t-b">64</text><text x="271" y="102" text-anchor="middle" class="fx-t-sm">第 2 跳</text>
<rect x="344" y="60" width="74" height="54" rx="10" class="fx-hl"/><text x="381" y="84" text-anchor="middle" class="fx-t-b">512</text><text x="381" y="102" text-anchor="middle" class="fx-t-sm">第 3 跳</text>
<rect x="454" y="60" width="84" height="54" rx="10" class="fx-hl"/><text x="496" y="84" text-anchor="middle" class="fx-t-b">4,096</text><text x="496" y="102" text-anchor="middle" class="fx-t-sm">第 4 跳</text>
<rect x="574" y="60" width="92" height="54" rx="10" class="fx-blue"/><text x="620" y="84" text-anchor="middle" class="fx-t-b">32,768</text><text x="620" y="102" text-anchor="middle" class="fx-t-sm">第 5 跳</text>
<line x1="88" y1="87" x2="121" y2="87" class="fx-line" marker-end="url(#p2p-ah1)"/><line x1="198" y1="87" x2="231" y2="87" class="fx-line" marker-end="url(#p2p-ah1)"/><line x1="308" y1="87" x2="341" y2="87" class="fx-line" marker-end="url(#p2p-ah1)"/><line x1="418" y1="87" x2="451" y2="87" class="fx-line" marker-end="url(#p2p-ah1)"/><line x1="538" y1="87" x2="571" y2="87" class="fx-line" marker-end="url(#p2p-ah1)"/>
<text x="340" y="40" text-anchor="middle" class="fx-t">每个刚听到消息的节点再告诉约 8 个新节点（每跳 ×8）</text>
<text x="340" y="150" text-anchor="middle" class="fx-t-sm">第 5 跳就覆盖了约 25,000 个可达节点：覆盖面按指数增长，</text>
<text x="340" y="168" text-anchor="middle" class="fx-t-sm">所以需要的跳数只随网络规模的对数增长</text>
</svg>
<figcaption>图 1 · 理想化的扩散。真实网络里会有一些消息浪费在“已经听说过”的节点上，但结论不变：几跳就能覆盖几万个节点。</figcaption>
</figure>

有两个设计让这种村口传话既可信又便宜。

**先核实，再转述。**节点绝不转发自己没验证过的东西。如果 Mallory 编了一笔花别人钱的交易，第一个听到它的诚实节点会按规则检查，发现签名不对，直接扔掉。谎言只能到达 Mallory 的直接邻居，就此打住。比特币里传开的，只有每个诚实节点都核实过的东西。

**先通告，要了再给。**节点不会把整笔交易硬塞给每个邻居。它先发一张小纸条：“我有交易 `b8f86e…`”，没见过它的邻居才会开口要。每个节点对每笔交易只下载一次，重复的只是 61 字节的纸条。

> [!ALICE] Alice 的付款在网线上
> Alice 的钱包把那笔 371 字节的交易（txid `b8f86e…a99b`）交给一个节点。这个节点检查无误后，用 61 字节的 `inv` 消息通告给邻居。Dave 的节点是其中之一，它回一条 `getdata`，收到完整的 `tx` 消息（371 字节，外加 24 字节消息头），自己把每个签名、每个输入都核对一遍，放进自己的 [[mempool]]，再继续向外通告。几秒钟后，几千个节点手里都有了一份，包括 Carol 这样的矿工的节点。这一路上没人需要批准，也没人拦得住，除非有人控制了所有路径。

::demo[p2p-hops]

### 为什么没人关得掉它

所有节点地位平等，连接又是随机选的，所以没有可以拔掉的枢纽。关掉一千个节点，其余节点会连到别处。要拦住一笔交易，得控制发送者到矿工之间的**每一条**路径；要蒙骗某一个节点，得占住它的**每一个**连接，这就是后面要讲的**日蚀攻击**。只要剩一个诚实邻居，这种攻击就失败。

## @mechanics
### ① 找邻居：DNS 种子、地址八卦和地址簿

刚装好的节点谁也不认识。它分三层起步：

1. **DNS 种子。**Bitcoin Core 内置了一小串域名，由几位互不相干、在社区里知名的人维护。查询其中一个域名，就会得到一批当前在线节点的 IP 地址。这是唯一依赖少数运营者的环节，所以准备了好几个、分属不同的人。
2. **固定种子。**万一 DNS 被屏蔽或被篡改，软件里还硬编码了一份长期在线节点的地址清单（也包括 Tor 和 I2P 地址）作为后备。
3. **地址八卦。**连上之后，节点用 `addr`/`addrv2` 消息交换地址（`addrv2`，即 BIP155，能携带 Tor v3、I2P 和 CJDNS 地址）。节点把听到的地址都记进**地址管理器**（addrman，保存为 `peers.dat`），下次启动基本就用不着种子了。

地址管理器本身也是一道防线。它有两张表：**new 表**（1,024 个桶 × 每桶 64 格）放“只听说过”的地址，**tried 表**（256 个桶 × 64 格）放“真的连上过”的地址。一个地址落进哪个桶，取决于一把本地秘密密钥和这个地址所属的网络组（IPv4 的 /16 前缀；若启用 ASMap，则是它所属的自治系统）。攻击者即使控制大量 IP，只要它们集中在少数网络组里，就只能占满少数几个桶，占不满整本地址簿。

### ② 连接：槽位、握手与消息格式

在 Bitcoin Core 默认设置下，Dave 的节点保持这些连接：

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Dave 的连接槽位，以及同一个节点遭到日蚀攻击时的样子">
<rect x="10" y="10" width="330" height="230" rx="12" class="fx-box2"/>
<text x="175" y="32" text-anchor="middle" class="fx-t-b">正常：多样、随机的邻居</text>
<line x1="175" y1="135" x2="60" y2="70" class="fx-line-hl"/><line x1="175" y1="135" x2="100" y2="58" class="fx-line-hl"/><line x1="175" y1="135" x2="150" y2="52" class="fx-line-hl"/><line x1="175" y1="135" x2="200" y2="52" class="fx-line-hl"/><line x1="175" y1="135" x2="250" y2="58" class="fx-line-hl"/><line x1="175" y1="135" x2="290" y2="70" class="fx-line-hl"/><line x1="175" y1="135" x2="305" y2="110" class="fx-line-hl"/><line x1="175" y1="135" x2="45" y2="110" class="fx-line-hl"/>
<line x1="175" y1="135" x2="70" y2="190" class="fx-line-blue fx-dash"/><line x1="175" y1="135" x2="280" y2="190" class="fx-line-blue fx-dash"/>
<line x1="175" y1="135" x2="130" y2="212" class="fx-line fx-dash"/><line x1="175" y1="135" x2="225" y2="212" class="fx-line"/>
<circle cx="60" cy="70" r="7" class="fx-fill-orange"/><circle cx="100" cy="58" r="7" class="fx-fill-orange"/><circle cx="150" cy="52" r="7" class="fx-fill-orange"/><circle cx="200" cy="52" r="7" class="fx-fill-orange"/><circle cx="250" cy="58" r="7" class="fx-fill-orange"/><circle cx="290" cy="70" r="7" class="fx-fill-orange"/><circle cx="305" cy="110" r="7" class="fx-fill-orange"/><circle cx="45" cy="110" r="7" class="fx-fill-orange"/>
<circle cx="70" cy="190" r="7" class="fx-fill-blue"/><circle cx="280" cy="190" r="7" class="fx-fill-blue"/><circle cx="130" cy="212" r="6" class="fx-fill-muted"/><circle cx="225" cy="212" r="6" class="fx-fill-muted"/>
<circle cx="175" cy="135" r="16" class="fx-blue"/><text x="175" y="140" text-anchor="middle" class="fx-t-b">Dave</text>
<text x="175" y="90" text-anchor="middle" class="fx-t-hl">8 个出站全中继连接</text>
<text x="175" y="172" text-anchor="middle" class="fx-t-blue">2 个只转区块的连接</text>
<text x="92" y="232" text-anchor="middle" class="fx-t-sm">探测连接（很短）</text><text x="262" y="232" text-anchor="middle" class="fx-t-sm">入站（总数最多 125）</text>
<rect x="350" y="10" width="320" height="230" rx="12" class="fx-box2"/>
<text x="510" y="32" text-anchor="middle" class="fx-t-b">被日蚀：每个槽位都是 Mallory 的</text>
<line x1="510" y1="135" x2="430" y2="80" class="fx-line-bad"/><line x1="510" y1="135" x2="470" y2="62" class="fx-line-bad"/><line x1="510" y1="135" x2="550" y2="62" class="fx-line-bad"/><line x1="510" y1="135" x2="590" y2="80" class="fx-line-bad"/><line x1="510" y1="135" x2="610" y2="130" class="fx-line-bad"/><line x1="510" y1="135" x2="410" y2="130" class="fx-line-bad"/><line x1="510" y1="135" x2="450" y2="190" class="fx-line-bad"/><line x1="510" y1="135" x2="570" y2="190" class="fx-line-bad"/>
<circle cx="430" cy="80" r="7" class="fx-fill-red"/><circle cx="470" cy="62" r="7" class="fx-fill-red"/><circle cx="550" cy="62" r="7" class="fx-fill-red"/><circle cx="590" cy="80" r="7" class="fx-fill-red"/><circle cx="610" cy="130" r="7" class="fx-fill-red"/><circle cx="410" cy="130" r="7" class="fx-fill-red"/><circle cx="450" cy="190" r="7" class="fx-fill-red"/><circle cx="570" cy="190" r="7" class="fx-fill-red"/>
<circle cx="510" cy="135" r="16" class="fx-blue"/><text x="510" y="140" text-anchor="middle" class="fx-t-b">Dave</text>
<text x="510" y="225" text-anchor="middle" class="fx-t-bad">Dave 只能看到 Mallory 转来的东西</text>
</svg>
<figcaption>图 2 · 左：Dave 的默认槽位。2 个只转区块的连接从不传交易和地址，外人很难发现它们，是很好的“救生索”。右：日蚀攻击必须把所有槽位都占住。</figcaption>
</figure>

- **8 个出站全中继连接**：Dave 的节点自己主动发起，从地址簿里随机挑地址，每个网络组最多一个；
- **2 个出站“只转区块”连接**（2019 年起）：只交换区块和区块头，不传交易、不传地址，从外部几乎看不出它们存在；
- **探测连接**（feeler）：每隔几分钟连一下某个地址，确认它还活着，随即断开；
- **入站连接**：如果 Dave 的节点对外开放（监听端口），别人也可以连进来，连接总数最多 125 个。

每条连接都从握手开始（`version` → `verack`），双方报上软件版本、最新高度和支持的功能，之后就用消息交谈。在最初的（v1）协议里，每条消息有 24 字节的消息头：4 字节魔数（主网是 `f9beb4d9`）、12 字节的命令名（比如 `inv`、`headers`）、4 字节的载荷长度和 4 字节校验和。

### ③ 转发交易：inv → getdata → tx，外加故意的延迟

一笔交易每走一跳，要用三条消息：

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="交易跨两跳转发的消息时序">
<defs><marker id="p2p-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="40" y="10" width="140" height="30" rx="8" class="fx-ok"/><text x="110" y="30" text-anchor="middle" class="fx-t-b">节点 A（已有交易）</text>
<rect x="270" y="10" width="140" height="30" rx="8" class="fx-blue"/><text x="340" y="30" text-anchor="middle" class="fx-t-b">Dave 的节点</text>
<rect x="500" y="10" width="140" height="30" rx="8" class="fx-box"/><text x="570" y="30" text-anchor="middle" class="fx-t-b">节点 E</text>
<line x1="110" y1="40" x2="110" y2="250" class="fx-grid"/><line x1="340" y1="40" x2="340" y2="250" class="fx-grid"/><line x1="570" y1="40" x2="570" y2="250" class="fx-grid"/>
<line x1="110" y1="62" x2="336" y2="72" class="fx-line-hl" marker-end="url(#p2p-ah2)"/><text x="220" y="58" text-anchor="middle" class="fx-t-hl">inv（61 B）</text>
<line x1="340" y1="92" x2="114" y2="102" class="fx-line" marker-end="url(#p2p-ah2)"/><text x="225" y="112" text-anchor="middle" class="fx-t-sm">getdata（61 B）</text>
<line x1="110" y1="122" x2="336" y2="132" class="fx-line-hl" marker-end="url(#p2p-ah2)"/><text x="220" y="146" text-anchor="middle" class="fx-t-hl">tx（395 B）</text>
<rect x="290" y="150" width="100" height="26" rx="6" class="fx-ok"/><text x="340" y="168" text-anchor="middle" class="fx-t-sm">验证，再等一会</text>
<line x1="340" y1="190" x2="566" y2="198" class="fx-line-hl" marker-end="url(#p2p-ah2)"/><text x="455" y="186" text-anchor="middle" class="fx-t-hl">inv</text>
<line x1="570" y1="212" x2="344" y2="220" class="fx-line" marker-end="url(#p2p-ah2)"/><text x="455" y="232" text-anchor="middle" class="fx-t-sm">getdata</text>
<line x1="340" y1="238" x2="566" y2="246" class="fx-line-hl" marker-end="url(#p2p-ah2)"/><text x="620" y="236" text-anchor="middle" class="fx-t-sm">tx</text>
</svg>
<figcaption>图 3 · 每一跳要花 1.5 个往返，外加一段随机等待。如果节点 E 已经从别人那里听说过这笔交易，它会直接忽略第二条 inv。</figcaption>
</figure>

有三个细节，让它不只是简单的“洪水式广播”：

- **先验证。**转发之前，节点完整检查交易：输入存在且未被花费、脚本和签名通过、金额对得上，再加上本地的转发政策（最低费率等，见 [[policy-vs-consensus]]）。
- **故意的随机延迟（trickling）。**节点不会一听到新交易就马上通告。Bitcoin Core 按随机的泊松计时器成批通告：对出站邻居平均约 2 秒，对入站邻居平均约 5 秒。如果没有这层延迟，Eve 可以同时连上几千个节点，记下谁最先通告，就能猜出最先通告者的 IP 就是发送者。随机延迟把这个“第一个间谍”信号搅浑了（[[privacy]]）。
- **用 wtxid 通告、按费率过滤。**BIP339 之后，邻居之间用见证 txid（wtxid）通告交易，见证不同的两个版本不会被混为一谈。有了 `feefilter`（BIP133），邻居可以说“低于 X sat/vB 的就别告诉我了”，交易池满时能省下不少带宽。

一笔交易需要多少跳？如果每个刚听到消息的节点大约再传给 $d$ 个新节点，那么 $h$ 跳之后大约有 $d^h$ 个节点知道了。令 $d^h = N$，得到

$$
h \approx \log_d N = \frac{\ln N}{\ln d}
$$

- $N$：要覆盖的节点数；
- $d$：有效扇出，也就是每个已知节点平均能再告诉多少个**新**节点；
- $h$：让所有人都知道所需的跳数。

每一跳的耗时，大约是平均随机等待 $\bar w$ 加上三次单程网络延迟 $\ell$（inv、getdata、tx）：

$$
t \approx h \times (\bar w + 3\ell)
$$

> [!EXAMPLE] Alice 的付款多久能传到网络的最边缘？
> 取 $N = 25{,}000$ 个可达节点、$d = 8$：$h \approx \ln 25{,}000 / \ln 8 = 10.13 / 2.08 \approx 4.9$，也就是约 5 跳。网络扩大四倍到 $100{,}000$，只多出 $\ln 4 / \ln 8 \approx 0.7$ 跳。
> 取 $\bar w \approx 2\ \text{s}$、$\ell \approx 0.08\ \text{s}$：最远的节点约需 $t \approx 5 \times (2 + 0.24) \approx 11\ \text{s}$。大多数节点离得更近，几秒就收到了。决定快慢的主要是随机等待，而不是网线——这是故意的。

每条连接上都要通告一遍，洪水式通告依然很费带宽。**Erlay**（BIP330）是一项提案：用定期的**集合对账**取代大部分通告——两个邻居交换各自拥有交易的紧凑“草图”，只补差额。它是提案，最新进展请看 Bitcoin Optech。

### ④ 转发区块：先传区块头，再传致密区块

区块比交易急得多。新区块还在路上时，其他矿工仍在旧的链尖上挖；要是其中有人挖出了竞争区块，两个区块里总有一个会变成**过期块**（[[block-timing]]）：传播延迟为 $\tau$ 时，过期概率约为 $1 - e^{-\tau/600}$，延迟 2 秒约 0.33%，0.2 秒约 0.03%。传得越快，过期块越少，规模大、连接好的矿工占的便宜也越少。

节点用区块头通告新区块（`headers`，BIP130），2016 年起用**致密区块**（compact block，BIP152）传输区块内容。其中的洞见是：区块到达时，接收方的交易池里通常早就有了其中几乎所有交易。所以发送方不必传 1.6 MB 的交易，只需传 80 字节区块头、8 字节随机数，以及每笔交易一个 **6 字节的短 ID**（用区块头和随机数作密钥，对 txid 做 SipHash）。接收方从自己的交易池里拼出整个区块，只请求缺的那几笔（`getblocktxn` → `blocktxn`）。

$$
B_{\text{cmpct}} \approx 80 + 8 + 6n + B_{\text{coinbase}}
$$

- $n$：区块里的交易数；
- $6n$：全部短 ID；
- $B_{\text{coinbase}}$：币基交易，因为谁都不可能提前有它，所以整笔发送（叫“预填充”）。

> [!EXAMPLE] 2026 年 9 月的一个典型区块
> 原始区块数据每月增长约 7 GB，一个月约 4,380 个区块，所以一个区块约 1.6 MB。取 $n = 3{,}000$ 笔交易、币基约 250 字节：$B_{\text{cmpct}} \approx 88 + 18{,}000 + 250 \approx 18.3\ \text{kB}$，**约为完整区块的 1%**。
> 两笔交易会不会撞上同一个 6 字节短 ID？接收方交易池里有 $m = 50{,}000$ 笔交易时，一个区块里出现撞车的概率约为 $\dfrac{n\,m}{2^{48}} = \dfrac{3{,}000 \times 50{,}000}{2.81 \times 10^{14}} \approx 5 \times 10^{-7}$。每个区块用不同的密钥，攻击者没法预先算出撞车；真撞上了，节点就退回到完整下载。

::demo[p2p-compact]

每个节点最多挑 **3 个高带宽邻居**，它们一收到致密区块就立即推送过来，甚至在完整验证之前（它们会先检查区块头的工作量）。这样区块只要半个往返就到了。其余邻居用低带宽模式：通告、请求、发送，共 1.5 个往返。

### ⑤ 对传话网的攻击：女巫与日蚀

谁都能运行节点，所以攻击者可以运行很多个，这叫**女巫攻击**（Sybil attack）。在投票系统里这是致命的；在比特币里基本不是，因为节点不投票。节点接受一个区块，是因为它自己检查过，而不是因为很多邻居替它担保。

> [!THINK] Mallory 一口气开了 10,000 个节点，差不多占可达节点的 40%。这能让网络接受一个凭空给 Mallory 发 100 BTC 的区块吗？
> 先预测，再看答案。
> ---
> 不能。每个诚实节点都会验证这个区块并把它扔掉，Mallory 的节点转发得再多也没用：转发不是投票（[[consensus]]）。Mallory **能**尝试的，是占满某一个受害者的全部连接。那样 Mallory 就能决定受害者看到什么：隐瞒交易、拖延区块、给受害者看一条过时的链。这就是日蚀攻击，它需要的是受害者的**全部**连接，而不是全网的一个比例。

在**日蚀攻击**（eclipse attack）中，受害者对网络的全部视野都要经过攻击者。攻击者可以借此向一个被日蚀、又接受零确认或低确认付款的商家双花，可以分裂矿工的算力，也可以拦下闪电网络节点的限时交易。2015 年 Heilman、Kendler、Zohar 和 Goldberg 的论文表明：一个有几千个 IP 地址的僵尸网络，就能灌满当时 Bitcoin Core 节点的地址簿，等它重启后把它日蚀掉。论文提出的对策大多被采纳了：

- **按网络组分桶**，并在地址管理器里使用秘密密钥，让地址洪水只能占满少数桶；
- **先测试再替换**（test-before-evict）：tried 表里的旧地址只有在连接测试失败后才会被替换；
- **探测连接**让 tried 表里始终是活着的诚实地址；
- **出站多样性**：每个网络组最多一个出站邻居，还可以用 **ASMap** 让“网络组”对应真实的网络运营商——这是对能操纵路由的攻击者（例如 2020 年的 Erebus 研究）的回应；
- **只转区块的连接与锚点**：2 个只转区块的邻居会被存进 `anchors.dat`，重启后最先重连，这样重启一次也不会把所有槽位拱手让人。

一句话：**比特币 P2P 的安全只需要一个诚实邻居，而不需要诚实的多数。**只要还剩一条真实的连接，受害者就能看到累计工作量最多的有效链。

### ⑥ 加密与匿名网络

最初的（v1）P2P 流量是明文。路径上的任何人——网络运营商、咖啡馆 Wi-Fi 的主人、国家防火墙——都能看出你在运行比特币，还能看到你最先转发了哪些交易。

**BIP324（v2 传输协议）**给连接加了密。两个节点交换用 **ElligatorSwift** 编码的临时公钥，让握手本身看起来也像随机字节；再用椭圆曲线 Diffie–Hellman 算出共享密钥（[[elliptic-curves]]），之后每条消息都用 ChaCha20-Poly1305 加密。整条数据流和随机噪声没法区分，被动监听和简单的协议封锁都难多了。

> [!DEEP] BIP324 承诺了什么，没承诺什么
> 它挡住的是**被动**窃听者。它不做身份认证，所以主动的中间人仍然可以插在两个邻居之间——但它得对每一条连接都这么做，而两位运营者可以在带外比对这条连接的**会话 ID** 来发现它。按字节算：v1 每条消息要 24 字节消息头；v2 是 3 字节加密长度、1 字节头部、常用消息 1 字节的短类型编号，再加 16 字节认证标签，共 21 字节。加密几乎不费带宽。

要匿名，节点还可以跑在 **Tor** 和 **I2P** 上。这样邻居看到的是洋葱地址或 I2P 地址，而不是你的 IP。

> [!FACT] 截至 2026 年 9 月
> 约有 **25,500 个可达节点**（接受入站连接）：明网约 13,100 个，Tor 约 12,400 个，**大约一半是洋葱服务**。不接受入站连接的节点还有很多，不在统计之内。BIP324 v2 传输**自 Bitcoin Core 27.0（2024 年 4 月）起默认开启**。**Core 31.0**（2026 年 4 月）新增 `-privatebroadcast`，只通过 Tor 或 I2P 发出你自己的交易；31.1 修复了这个选项的一个 IP 泄露问题。

对 Alice 最好的保护是把这些组合起来：Alice 的钱包连 Alice 自己的节点（[[node-types]]、[[run-node]]），这个节点通过 Tor 并用 BIP324 加密转发。这样，无论是网络运营商还是窥探的邻居，都很难把这笔付款和 Alice 联系起来。

## @analogy
这个网络是一个**没有邮局、家家户户隔着篱笆交换消息的村子**。

没人拥有这些闲话。Alice 家听到新消息，就探过篱笆对几个邻居说：“我这儿有条关于卖相机的消息，要吗？”没听过的邻居说要，就拿到细节。他们先核对一下——那真是 Alice 的币吗？签名是真的吗？——确认无误才往下传。Mallory 编的大话在第一道篱笆就死了，因为邻居们先核实再转述。几分钟后全村都知道了，而整个过程里从来没有一个能被掐断的总机。

区块是个大包裹，可邻居们早就知道里面大部分东西，所以送货人只带一张短编号清单：“你已经有的第 17、204 和 3,991 件”。拆包只要几秒钟。

Mallory 最好的招数不是嗓门更大，而是在 Dave 家周围盖满自己的房子，让 Dave 隔着的每一道篱笆都归 Mallory。这样 Dave 听到什么就由 Mallory 决定。对策是在许多条不同的街上都有朋友，其中有些 Mallory 甚至不知道存在。

这个比喻有一处不准。村里的闲话会越传越走样，人们往往相信多数人的说法；比特币节点从不相信多数，每个节点都亲自核实数据。正因如此，一道诚实的篱笆就够了。

## @misconceptions
- **“交易是发给比特币服务器的，或者直接发给矿工。”** —— 没有服务器。交易先交给一个或几个邻居，再一跳一跳传开。矿工也是普通节点，同样是这样听到的（除非有人绕过网络，直接提交给他们）。
- **“Mallory 只要运行了大多数节点，就控制了比特币。”** —— 节点不投票。每个节点都自己检查每条规则，女巫节点再多也没法把无效数据变成有效。真正的危险是日蚀某个具体的受害者，而这需要占住受害者的全部连接。
- **“节点收到什么就转发什么。”** —— 每个节点都先验证，再套用自己的转发政策。无效数据在第一个诚实节点那里就没了。
- **“封掉 DNS 种子，新节点就加入不了。”** —— 种子只是首次启动时的便利。硬编码的固定种子、手动添加的邻居和地址八卦都不需要它，重启的节点还有自己保存的地址簿。
- **“BIP324 让比特币流量变得匿名。”** —— 它加密了流量，让被动观察者看不到你转发了**什么**，但你的邻居仍然看得到你的 IP。要在网络层匿名，得用 Tor 或 I2P。
- **“网络的速度取决于最慢的那条链路。”** —— 传话同时沿所有路径进行，每个节点都由最快的那条路先送到。随机连接越多，典型路径越短。

## @takeaways
- 比特币网络是扁平的 P2P 网：截至 2026 年 9 月约 25,000 个可达节点（约一半在 Tor 上），没有服务器，也没有成员名单。
- 交易按 inv → getdata → tx 逐跳传播；每个节点先验证再转发，无效数据在第一个诚实节点处就被丢弃。
- 覆盖面随跳数指数增长，$h \approx \ln N / \ln d$：约 5 跳覆盖全部可达节点；随机的通告延迟用几秒钟换来隐私。
- 致密区块（BIP152）每笔交易只传约 6 字节，约为完整区块的 1%，因为邻居早已有了这些交易。
- 网络层的主要威胁是日蚀攻击；Bitcoin Core 的防御（地址簿分桶、连接多样性、只转区块的锚点连接）目标是**至少保住一个诚实邻居**，而一个就够了。

## @quiz
1. 节点为什么先发一条 61 字节的 `inv`，而不是立刻把整笔交易推给每个邻居？
   - [ ] 因为交易要先得到邻居批准才能转发
   - [x] 这样每个节点对每笔交易只下载一次，重复的只是很小的通告
   - [ ] 因为 `inv` 消息是加密的，交易不是
   - [ ] 为了给矿工时间预留区块空间
   > 同一笔交易，一个节点往往会从好几个邻居那里听说。先通告，重复的就只是 61 字节的纸条，完整数据只在被请求时经过每个节点一次。
2. Mallory 运行了 10,000 个节点。下面哪件事 Mallory 真的可能做到？
   - [ ] 让诚实节点接受一个凭空造币的区块
   - [ ] 投票压过诚实节点，修改区块大小上限
   - [x] 如果占住了某个节点的全部连接，就能控制这个节点看到什么
   - [ ] 只要把“撤销消息”转发得够快，就能撤回一笔已确认的交易
   > 转发不是投票：每个节点自己验证，女巫洪水没法把无效数据变有效。节点多只是让攻击者更有机会日蚀某个受害者，而这必须占住受害者的全部连接。
3. 可达节点从 25,000 个增长十倍到 250,000 个。扇出约为 8 时，传遍全网大约要多几跳？
   - [ ] 大约多十倍的跳数
   - [ ] 大约多一倍的跳数
   - [x] 大约多一跳
   - [ ] 一跳都不多，跳数与网络规模无关
   > $h \approx \ln N / \ln d$，节点多十倍只多 $\ln 10 / \ln 8 \approx 1.1$ 跳。覆盖面按指数增长，跳数就只按对数增长。
4. 致密区块为什么只有完整区块的约 1%？
   - [ ] 它用类似 zip 的算法压缩过
   - [ ] 它只包含手续费最高的那些交易
   - [x] 接收方的交易池里已经有几乎所有交易，6 字节短 ID 就足以拼出区块
   - [ ] 它省略了见证数据，接收方永远用不上
   > BIP152 利用的是“交易在区块之前就已经传过一遍”这个事实。区块只需要区块头、随机数、短 ID、币基交易，以及接收方缺的那几笔交易。
5. Bitcoin Core 为什么要随机等上一两秒，才把新交易通告给邻居？
   - [ ] 为了等交易的第一个确认
   - [ ] 为了减轻签名检查的 CPU 负担
   - [x] 让同时连着很多节点的间谍没法可靠地判断谁最先通告，从而猜不出交易从哪里来
   - [ ] 因为协议规定每个邻居每隔几秒才能发一条消息
   > 如果节点立即转发，最先通告的节点很可能就是源头，交易就和一个 IP 地址挂上了钩。随机的泊松计时器用几秒钟的代价把这个信号搅浑。
6. BIP324 v2 传输协议防的是什么？
   - [ ] 所有形式的中间人攻击，因为邻居之间用证书互相认证
   - [x] 被动窃听者，比如网络运营商查看你转发了哪些交易
   - [ ] 邻居得知你的 IP 地址
   - [ ] 不诚实的邻居发来的无效区块
   > BIP324 加密并伪装了字节流，挡住被动观察。它不做认证（可以在带外比对会话 ID 来发现中间人），也不向邻居隐藏你的 IP（那要靠 Tor 或 I2P）；数据是否有效，仍由节点自己检查。

## @further
- [比特币白皮书 §5 网络](https://bitcoin.org/bitcoin.pdf) —— 中本聪用六步描述节点怎样广播交易和区块。
- [BIP152：致密区块中继](https://github.com/bitcoin/bips/blob/master/bip-0152.mediawiki) —— 短 ID、高带宽与低带宽模式，以及撞车分析。
- [BIP324：第 2 版 P2P 加密传输协议](https://github.com/bitcoin/bips/blob/master/bip-0324.mediawiki) —— 比特币加密、伪随机字节流的设计。
- [Heilman 等：《比特币 P2P 网络上的日蚀攻击》（2015）](https://eprint.iacr.org/2015/263) —— 塑造了 Bitcoin Core 地址管理器防御的论文。
- [Bitcoin Optech：日蚀攻击专题](https://bitcoinops.org/en/topics/eclipse-attacks/) —— 持续更新的防御措施与相关改动清单。
- [Bitcoin Wiki：协议文档](https://en.bitcoin.it/wiki/Protocol_documentation) —— 每一种 P2P 消息的字节布局。
- [Bitnodes](https://bitnodes.io/) —— 按国家、网络和软件统计可达节点的实时爬虫。

## @next
我们一直把所有节点当成一样的：什么都下载，什么都检查。可手机存不下 770 GB，很多钱包甚至根本不碰 P2P 网络。剪枝节点、轻客户端、Electrum 钱包到底验证了什么？又在悄悄相信什么？[[node-types]] 会画出这张地图。
