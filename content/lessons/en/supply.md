---
id: supply
prereqs: money, fiat, mining
demo: supply
---

# 21 Million and the Halvings: Monetary Policy in Code

## @hook
Bitcoin has no central bank, and nobody meets to decide how many coins to issue this year. One line of code says: every 210,000 blocks, the new-coin subsidy halves. Add up every subsidy and the total can never exceed about 20,999,999.9769 BTC — slightly *less* than 21 million. Every node enforces this rule itself, rather than relying on anyone's promise.

## @bridge
In [[mining]], the winning miner collects “subsidy + fees”. This lesson answers why the subsidy is 3.125 BTC, why it halves about every four years, and why it all adds up to 21 million. [[money]] argued that good money must be scarce, and [[fiat]] asked who prints money; Bitcoin's answer to both is written in this lesson's few formulas. It forges Key ④ — Incentives: a predictable reward draws miners in, and a fixed supply gives everyone a reason to defend the rules. Key ③ — Rules is here too: [[consensus]] showed that every node checks every rule itself, and the supply cap is one of those rules.

## @intuition
### A tap turned down by half every four years

New bitcoins have exactly one source: in each block's coinbase transaction, the miner may claim a **block subsidy**. Its size depends only on the block height:

| Era | Block heights | Began around | Subsidy per block |
|---|---|---|---|
| 0 | 0 – 209,999 | 2009-01-03 (genesis) | 50 BTC |
| 1 | 210,000 – 419,999 | 2012-11-28 | 25 BTC |
| 2 | 420,000 – 629,999 | 2016-07-09 | 12.5 BTC |
| 3 | 630,000 – 839,999 | 2020-05-11 | 6.25 BTC |
| 4 | 840,000 – 1,049,999 | 2024-04-20 (UTC) | **3.125 BTC** (now) |
| 5 | 1,050,000 – 1,259,999 | around April 2028 | 1.5625 BTC |

The subsidy halves every 210,000 blocks; at an average of 10 minutes per block, that is $210{,}000 \times 10$ minutes ≈ 1,458 days ≈ 4 years — the famous “halving every four years”. As of 26 Sept 2026 the block height is about 968,645, roughly 81,000 blocks before the fifth halving.

<figure>
<svg viewBox="0 0 700 270" role="img" aria-label="Subsidy staircase and cumulative supply curve">
<line x1="60" y1="220" x2="660" y2="220" class="fx-axis"/>
<line x1="60" y1="30" x2="60" y2="220" class="fx-axis"/>
<line x1="660" y1="30" x2="660" y2="220" class="fx-axis"/>
<line x1="60" y1="30" x2="660" y2="30" class="fx-grid"/>
<text x="54" y="34" text-anchor="end" class="fx-t-sm">50</text><text x="54" y="224" text-anchor="end" class="fx-t-sm">0</text>
<text x="666" y="34" class="fx-t-sm">21M</text><text x="666" y="224" class="fx-t-sm">0</text>
<text x="60" y="238" text-anchor="middle" class="fx-t-sm">2009</text><text x="191" y="238" text-anchor="middle" class="fx-t-sm">2016</text><text x="341" y="238" text-anchor="middle" class="fx-t-sm">2024</text><text x="491" y="238" text-anchor="middle" class="fx-t-sm">2032</text><text x="641" y="238" text-anchor="middle" class="fx-t-sm">2040</text>
<path d="M60.0,30.0 H133.3 V125.0 H201.0 V172.5 H273.0 V196.3 H346.9 V208.1 H421.5 V214.1 H496.4 V217.0 H571.3 V218.5 H646.1" class="fx-line-hl"/>
<polyline points="60.1,220.0 74.8,201.0 89.4,182.0 104.0,163.0 118.7,144.0 133.3,125.0 146.8,115.5 160.4,106.0 173.9,96.5 187.5,87.0 201.0,77.5 215.4,72.7 229.8,68.0 244.2,63.2 258.6,58.5 273.0,53.7 287.8,51.4 302.5,49.0 317.3,46.6 332.1,44.2 346.9,41.9 361.8,40.7 376.7,39.5 391.6,38.3 406.6,37.1 421.5,35.9 436.5,35.3 451.5,34.7 466.5,34.2 481.4,33.6 496.4,33.0 511.4,32.7 526.3,32.4 541.3,32.1 556.3,31.8 571.3,31.5 586.2,31.3 601.2,31.2 616.2,31.0 631.2,30.9 646.1,30.7" class="fx-line-blue"/>
<line x1="392.5" y1="30" x2="392.5" y2="220" class="fx-line fx-dash"/>
<circle cx="392.5" cy="38.2" r="5" class="fx-fill-blue"/>
<text x="398" y="60" class="fx-t-sm">Sept 2026: ~20.09 M coins (95.7%)</text>
<text x="140" y="152" class="fx-t-hl">subsidy per block (left, BTC)</text>
<text x="210" y="112" class="fx-t-blue">total issued (right)</text>
<text x="360" y="258" text-anchor="middle" class="fx-t-sm">after 2040 the subsidy keeps halving until it reaches 0 around 2140</text>
</svg>
<figcaption>Figure 1 · The orange staircase is the subsidy per block, cut in half about every four years; the blue curve is total issuance, flattening out as it approaches, but never exceeds, 21 million. As of Sept 2026 we are on the fourth step.</figcaption>
</figure>

This schedule has been public from day one. When Satoshi Nakamoto released Bitcoin v0.1 on the cryptography mailing list in January 2009, the announcement already said that total circulation would be 21 million coins, handed out to nodes as they make blocks, with the amount cut in half every 4 years. More than a decade later the rule hasn't changed by a single character: the fourth halving arrived exactly at block 840,000, on 20 April 2024 (UTC). The calendar dates drift with the pace of blocks, but the halving heights never do.

### Why it adds up to 21 million

Start with the first era: $210{,}000 \times 50 = 10{,}500{,}000$ BTC — exactly half of 21 million. The second era pays only 25 BTC per block and issues 5.25 million, half of the remaining half. The third era issues half of what's left again… It's like eating half of whatever cake is left on the plate each time: you never finish it, and the total eaten never reaches the whole cake.

<figure>
<svg viewBox="0 0 700 150" role="img" aria-label="Each era's share of the total supply">
<rect x="40" y="40" width="300" height="44" class="fx-hl"/><text x="190" y="67" text-anchor="middle" class="fx-t-b">Era 0: 10.5 M (50%)</text>
<rect x="340" y="40" width="150" height="44" class="fx-blue"/><text x="415" y="67" text-anchor="middle" class="fx-t-b">Era 1: 25%</text>
<rect x="490" y="40" width="75" height="44" class="fx-purple"/><text x="527" y="67" text-anchor="middle" class="fx-t-sm">12.5%</text>
<rect x="565" y="40" width="37.5" height="44" class="fx-teal"/>
<rect x="602.5" y="40" width="18.75" height="44" class="fx-ok"/>
<rect x="621.25" y="40" width="18.75" height="44" class="fx-box2"/>
<line x1="612" y1="84" x2="612" y2="108" class="fx-line"/><text x="612" y="124" text-anchor="middle" class="fx-t-sm">era 4 (now)</text>
<line x1="630" y1="40" x2="630" y2="22" class="fx-line"/><text x="640" y="20" text-anchor="end" class="fx-t-sm">all later eras together: about 3.1%</text>
</svg>
<figcaption>Figure 2 · The 21 million cut into eras: each piece is half the one before. The first four eras have already issued 93.75%; by the fifth halving in 2028 the total will reach 96.875%.</figcaption>
</figure>

> [!THINK] If network hashrate doubled tomorrow, would bitcoin be issued faster and run out early?
> Think: what does the subsidy depend on, and what sets the pace of blocks?
> ---
> Only slightly faster, and only briefly. The subsidy depends only on block **height**, not on hashrate. After hashrate doubles, blocks do come faster for the rest of the current 2016-block window, but when it ends the difficulty adjustment ([[difficulty]]) pulls block times back to about 10 minutes. At most the schedule moves forward by about a week; the total and the amount per block don't change. This is the division of labor between the difficulty adjustment and the halving: one controls **how often** a block appears, the other **how much** each block issues.

## @mechanics
### ① The subsidy function: one line of code

What `GetBlockSubsidy` in Bitcoin Core does can be written as one formula:

$$
\text{subsidy}(h) = \left\lfloor \frac{50 \times 10^8}{2^{\lfloor h / 210000 \rfloor}} \right\rfloor\ \text{sat}
$$

- $h$: the block height;
- $\lfloor h / 210000 \rfloor$: how many halvings have happened — which era we're in;
- $50 \times 10^8$: 50 BTC in satoshis (1 BTC = $10^8$ sats);
- the outer $\lfloor\ \rfloor$: round down, because the satoshi is the smallest unit and can't be fractional. The code uses a right shift, `>>`, which has the same effect.

> [!EXAMPLE] Two real heights
> $h = 968{,}645$ (late Sept 2026): $\lfloor 968{,}645 / 210{,}000 \rfloor = 4$, so
> $$\text{subsidy} = \frac{5{,}000{,}000{,}000}{2^4} = 312{,}500{,}000\ \text{sat} = 3.125\ \text{BTC}$$
> $h = 1{,}050{,}000$ (the fifth halving): $\lfloor 1{,}050{,}000 / 210{,}000 \rfloor = 5$, so the subsidy is $5{,}000{,}000{,}000 / 32 = 156{,}250{,}000$ sats, or 1.5625 BTC.

> [!DEEP] The bug that almost brought the subsidy back to life
> In C++, shifting a 64-bit integer right by 64 or more bits is “undefined”, and on common hardware it wraps around, as if no shift happened. Under the original code, after the 64th “halving” the subsidy would have jumped back to 50 BTC. BIP42 (2014) added one check: once the number of halvings reaches 64, return 0. That day wouldn't have arrived until the twenty-third century, but the fix shows that **the 21 million cap rests on every detail of the code, not on a slogan.**

### ② 21 million as a geometric series

Add up what every era issues:

$$
S = \sum_{i=0}^{32} 210{,}000 \times \left\lfloor \frac{50 \times 10^8}{2^i} \right\rfloor = 2{,}099{,}999{,}997{,}690{,}000\ \text{sat}
$$

- $i$: the era number, counting from 0 to 32;
- $210{,}000$: blocks per era;
- the rounded fraction: the subsidy per block in era $i$, in sats;
- why stop at 32: in era 33, $\lfloor 5 \times 10^9 / 2^{33} \rfloor = 0$, and there is never any subsidy again.

Without the rounding this would be a textbook geometric series: $10{,}500{,}000 \times (1 + \tfrac12 + \tfrac14 + \cdots) = 21{,}000{,}000$ BTC. The actual result is **20,999,999.9769 BTC**, 0.0231 BTC (2,310,000 sats) short. The gap has two sources. From era 10 on, every halving must drop a fractional part (for example $5 \times 10^9 / 2^{10} = 4{,}882{,}812.5$ becomes 4,882,812 sats), which adds up to about 0.0207 BTC. The other ~0.0024 BTC is the ideal series' tail from term 33 onward, which would have been paid but never will be.

::demo[supply-series]

> [!EXAMPLE] When is the last satoshi issued?
> Era 32 pays just 1 sat per block and ends at block $33 \times 210{,}000 - 1 = 6{,}929{,}999$. From about block 968,645 in Sept 2026 that is roughly 5.96 million blocks away; at 10 minutes per block:
> $$5.96 \times 10^6 \times 10\ \text{min} \approx 113\ \text{years}$$
> — **around the year 2140**. After that, miners' only income is fees. The actual date will drift a little with the pace of blocks.

### ③ The issuance rate: how much “inflation” does bitcoin have?

New coins per year divided by the existing total gives the annual issuance rate, often called bitcoin's “inflation rate”:

$$
\pi_{\text{BTC}} \approx \frac{\text{subsidy} \times 52{,}560}{S_{\text{now}}}
$$

- $52{,}560$: blocks per year, $365 \times 144$;
- $\text{subsidy}$: the current subsidy per block;
- $S_{\text{now}}$: the total issued so far.

> [!EXAMPLE] The issuance rate in 2026 and 2028
> As of Sept 2026: $\dfrac{3.125 \times 52{,}560}{20{,}090{,}000} = \dfrac{164{,}250}{20{,}090{,}000} \approx 0.82\%$.
> After the fifth halving in 2028: about 82,125 coins a year against a total of about 20.34 million, roughly 0.40%.
> For comparison, in [[money]] gold's annual mine output is about 1.7% of its stock (about 3,600 t / 216,000 t).

It is clearer in the smallest unit: the total is about $2.1 \times 10^{15}$ sats, 2.1 quadrillion. Spread over a world population of about 8.2 billion, that is about 256,000 sats per person — roughly USD 256 each at the course's illustrative price of 1 BTC = USD 100,000. With divisibility like this, “too few coins to go around” isn't a problem: people trade satoshis, not necessarily whole bitcoins.

“Inflation” here means only **the growth rate of new supply**, not rising prices, and it says nothing about where the price will go. Some describe a money's “hardness” with stock ÷ annual flow (stock-to-flow): bitcoin is now about $20{,}090{,}000 / 164{,}250 \approx 122$, gold about 60. That is a yardstick for scarcity, not a price model. This course makes no price predictions and gives no investment advice.

The contrast with fiat is the clearest. As [[fiat]] explained, the fiat money supply is shaped by central banks and commercial bank lending, and it changes with economic conditions and policy. Bitcoin's issuance curve was fixed in 2009: you can compute today what the supply will be in 2100, give or take a few days of block timing. Each design has its trade-offs: fiat can expand in a crisis; bitcoin gives up that flexibility in exchange for predictability nobody can change.

### ④ Who guards the 21 million

The cap isn't written in the whitepaper, and no institution guarantees it. It is implemented by two consensus rules: the subsidy function itself, and “coinbase outputs may not exceed subsidy plus fees” ([[coinbase]]). Every full node checks every block; issue one satoshi too many and the whole block is void ([[consensus]]).

The overflow bug of August 2010 was this rule's most dramatic test: a transaction in block 74,638 created about 184.467 billion BTC out of nothing. A fixed client was released within about 5 hours, upgraded nodes rejected that block, and the chain mined under the fixed rules overtook the bad one the next day. The total has never been wrong since.

Changing the cap would require the economically important nodes to switch to new rules that allow more issuance — a hard fork ([[forks]]). Nodes that didn't upgrade would treat every over-issuing block as invalid, so the likely result is a split into a new coin. The community has discussed it: some have proposed keeping a small permanent “tail emission” after the subsidy ends, arguing that fees alone might not pay for enough hashrate; opponents argue that breaking the 21 million promise would shake the foundation of trust in the whole system. That security-budget debate is covered in [[security-budget]].

### ⑤ What can actually circulate is less than 21 million

The cap is “the most there can be”; what's actually usable is smaller still:

- **The genesis block's 50 BTC can never be spent.** The genesis coinbase was never added to the UTXO set, a quirk of the earliest code. The cumulative figures in our demo include it anyway.
- **Some miners under-claimed their subsidy.** A coinbase paying less than the limit is valid, and the unclaimed part is never issued.
- **Lost coins.** Lost keys, discarded hard drives, owners who died without backups… On chain, “lost” and “dormant for a long time” look identical. Common estimates vary widely, with figures from one or two million to several million coins often quoted; nobody can know for sure.
- **Deliberately burned coins**, such as amounts sent to unspendable `OP_RETURN` outputs.

> [!FACT] As of Sept 2026
> About 20.09 million coins have been issued (blockchain.info counts 20,089,481 BTC), about 95.7% of the final total; the subsidy is 3.125 BTC per block; the next halving is at block 1,050,000, around April 2028. Separately, a 2025 Chaincode Labs report counts about 1.72 million BTC still sitting in the oldest P2PK-style outputs, much of it mined early and never moved.

### ⑥ What halvings mean for miners

For miners, each halving cuts the subsidy part of their income in half overnight (in BTC terms). Electricity and machine costs don't halve with it, so the least efficient machines switch off, hashrate may dip for a while, and the difficulty adjustment follows ([[mining-economics]]).

In the long run the subsidy tends to zero, and miners' income must rely more and more on fees. As of Sept 2026, fees are only about 0.7% of miner revenue. There are exceptions: on 20 April 2024, block 840,000 — the fourth-halving block itself — coincided with the launch of the Runes protocol and paid 37.7 BTC in fees, and fees made up about 75% of miner revenue that day. But that was a spike, not the norm. Whether fees can fund enough security decades from now is one of Bitcoin's most important open questions, examined from every angle in [[security-budget]].

## @analogy
Bitcoin's issuance is like **a tap whose valve is turned down by half every four years**, pouring into a tank that holds exactly 21 million liters.

In the first four years the tap runs at full blast, and the tank is half full in no time. In the next four years the valve is halved, filling half of the remaining space. And so on every four years: the stream grows thinner and the water level creeps toward the rim, but it never overflows. Around 2140 the stream is down to single drops, and finally even those stop.

Even more important, nobody can reach in and turn this valve. Its opening is set automatically by block height, and every node holds the same instruction sheet and checks at any moment: did this block let out even one drop more than the sheet allows? One drop too many and the block doesn't count.

Where the analogy breaks: a real tank doesn't leak, but Bitcoin's does — lost keys and burned coins quietly shrink the usable amount below 21 million.

## @misconceptions
- **“There will be exactly 21 million bitcoins.”** — Because satoshis must be whole numbers, the cap is 20,999,999.9769 BTC, 0.0231 BTC short of 21 million; count the unspendable genesis reward and lost coins and the usable amount is smaller still.
- **“Developers or miners vote on each halving.”** — The halving is written into every node's code and depends only on block height. Nobody has to do anything; it happens automatically at the right height.
- **“More hashrate means more new coins.”** — The subsidy per block depends only on height. Extra hashrate just pushes up the difficulty and at most moves the schedule forward by a few days.
- **“After 2140 miners earn nothing and Bitcoin stops.”** — Miners still earn fees after that. Whether fees can buy enough security is a serious open question, but the system doesn't simply “stop”.
- **“Bitcoin's issuance rate is zero, so there is no inflation.”** — As of Sept 2026 the annual issuance rate is about 0.82%, about 0.4% after 2028, and it keeps halving, reaching zero only around 2140.

## @takeaways
- The subsidy per block is $\text{subsidy}(h) = \lfloor 50 \times 10^8 / 2^{\lfloor h/210000 \rfloor} \rfloor$ sats, halving every 210,000 blocks (about 4 years): 3.125 BTC as of Sept 2026, falling to 1.5625 BTC at block 1,050,000 around April 2028.
- All subsidies sum to 2,099,999,997,690,000 sats = 20,999,999.9769 BTC; rounding to whole satoshis leaves the total just under 21 million, and the last satoshi is issued around 2140.
- As of Sept 2026 about 20.09 million coins (95.7%) have been issued; the annual issuance rate is about 0.82%, and about 0.4% after 2028.
- The cap is enforced by every node checking “coinbase outputs ≤ subsidy + fees”; changing it means persuading the whole economy to switch software — in practice, creating a new chain.
- The subsidy tends to zero, so miners' income must eventually come from fees (only about 0.7% today); whether that security budget is enough is Bitcoin's central open question.

## @quiz
1. What is the subsidy at block 1,300,000?
   - [ ] 1.5625 BTC
   - [x] 0.78125 BTC
   - [ ] 0.390625 BTC
   - [ ] 3.125 BTC
   > $\lfloor 1{,}300{,}000 / 210{,}000 \rfloor = 6$ and $50 / 2^6 = 0.78125$ BTC, i.e. 78,125,000 sats. Era 6 begins at block 1,260,000.
2. Why is bitcoin's final total slightly less than 21 million?
   - [ ] Because Satoshi burned some coins
   - [x] Because the subsidy is counted in whole satoshis, fractions are dropped after each halving, and the subsidy reaches 0 in era 33
   - [ ] Because miners pay part of each block to developers
   - [ ] Because the difficulty adjustment occasionally skips blocks
   > For example, $5 \times 10^9 / 2^{10} = 4{,}882{,}812.5$ sats can only be paid as 4,882,812. These crumbs, plus the ideal series' tail beyond term 33, total 0.0231 BTC.
3. As of Sept 2026, roughly what is bitcoin's annual issuance rate?
   - [ ] About 3%
   - [ ] About 1.7%
   - [x] About 0.8%
   - [ ] 0%, because the 21 million has all been issued
   > $3.125 \times 52{,}560 / 20{,}090{,}000 \approx 0.82\%$. 1.7% is roughly gold's annual growth, and bitcoin keeps issuing until about 2140.
4. A miner's coinbase pays the miner 3.2 BTC, while the subsidy is 3.125 BTC and the block's fees total 0.05 BTC. What happens?
   - [ ] The extra 0.025 BTC is deducted automatically and the block stays valid
   - [x] The whole block is invalid, and every full node rejects it
   - [ ] Only the miner's own pool rejects it
   - [ ] It gets settled at the next difficulty adjustment
   > The limit is $3.125 + 0.05 = 3.175$ BTC, and 3.2 BTC exceeds it. Nodes never “fix” a block; they reject it whole. This is exactly how the 21 million cap is enforced.
5. Network hashrate doubles within a month and stays there. What effect does this have on bitcoin issuance?
   - [ ] The subsidy per block doubles
   - [ ] The 21 million cap goes up
   - [x] Until the difficulty adjustment catches up, blocks come a bit faster and the schedule moves forward by a few days; the subsidy per block and the total don't change
   - [ ] No effect whatsoever, not even on block speed
   > The subsidy depends only on height. Higher hashrate only speeds up blocks within the current 2016-block window, and the next difficulty adjustment pulls the pace back to about 10 minutes.

## @further
- [Bitcoin Core source: validation.cpp](https://github.com/bitcoin/bitcoin/blob/master/src/validation.cpp) — search for `GetBlockSubsidy`; the entire monetary policy is under ten lines.
- [BIP42: A finite monetary supply for Bitcoin](https://github.com/bitcoin/bips/blob/master/bip-0042.mediawiki) — the one-line fix for the subsidy that would have come back after the 64th halving.
- [Bitcoin Wiki: Controlled supply](https://en.bitcoin.it/wiki/Controlled_supply) — the full table of issuance per era, with the rounding details.
- [mempool.space mining dashboard](https://mempool.space/mining) — live countdown to the next halving and the breakdown of block rewards.
- [Chaincode Labs: Bitcoin and Quantum Computing](https://chaincode.com/bitcoin-post-quantum.pdf) — includes the count of coins in old P2PK-style outputs (about 1.72 million).

## @next
The big picture of Stage 2 is now complete: a ledger tied together by hashes, a transaction's seven-station journey, miners buying lottery tickets with computation, consensus without a boss, and a supply fixed in code. But all of it rests on a few mathematical building blocks. Why can't a hash be forged? Why can only the key's owner produce a signature? The next stage starts with [[math-toolkit]] and takes those blocks apart one by one.
