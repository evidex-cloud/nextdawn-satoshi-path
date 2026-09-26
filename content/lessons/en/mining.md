---
id: mining
prereqs: ledger, tx-journey
demo: mining
---

# Mining: A Lottery You Enter with Computation

## @hook
Mining doesn't “dig up” hidden coins; it is a lottery. Every hash is a ticket, and a ticket wins when the block header's hash is below a target number. The winner writes the next page of the ledger and collects 3.125 BTC of new coins plus fees. The lottery burns real electricity — and that cost is exactly what makes rewriting history so expensive.

## @bridge
[[ledger]] showed that a fingerprint chain only makes tampering *visible*; something else has to make it *unaffordable*. In [[tx-journey]], Alice's transaction sat at station ⑥ waiting for some miner to “win”. This lesson answers what the lottery is, who can win, what the prize is, and why electricity must be burned. It forges Key ② — Order: who writes the next page, and how hard it is to write, decides how hard history is to change. It also forges Key ④ — Incentives: the reward is why strangers pay to maintain this ledger.

## @intuition
### A puzzle you can only guess at

A miner holds an assembled **block header**: 80 bytes containing the previous block's hash, a fingerprint of all this block's transactions, the time, and one number the miner may set freely, the **nonce**. The miner's job fits in one sentence:

> Find a nonce such that the SHA256d hash of these 80 bytes, read as a number, is **no greater than** the target $T$.

Hash functions have no exploitable pattern: change the nonce and the output looks completely different. No formula “computes” the answer; you can only try one value after another. Let's try it with a toy header (borrowing Alice's txid as the Merkle root):

| nonce | SHA256d hash (leading hex) | leading zero bits |
|---|---|---|
| 0 | `596b2a09f68e…` | 1 |
| 1 | `05058163b2d3…` | 5 |
| 2 | `02a9e2e866e4…` | 6 |
| 1,014 | `004a16accd26…` | 8 |
| 6,826 | `00092d337b80…` | 12 |
| 203,932 | `000058276214…` | 16 |
| 802,545 | `0000004c6338…` | 20 |

If the rule demands 16 leading zero bits, each try succeeds with probability $2^{-16}$, so it takes 65,536 tries on average. This time we were unlucky and needed 203,932. Twenty zero bits take about 1.05 million tries on average; this time it took about 800,000. **Each extra zero bit doubles the average number of tries.** As of Sept 2026, Bitcoin's target corresponds to roughly 79 leading zero bits.

<figure>
<svg viewBox="0 0 700 220" role="img" aria-label="The mining loop">
<defs><marker id="mining-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="70" width="140" height="60" rx="10" class="fx-box"/><text x="80" y="96" text-anchor="middle" class="fx-t-b">Assemble header</text><text x="80" y="116" text-anchor="middle" class="fx-t-sm">80 bytes incl. nonce</text>
<rect x="190" y="70" width="120" height="60" rx="10" class="fx-blue"/><text x="250" y="96" text-anchor="middle" class="fx-t-b">SHA256d</text><text x="250" y="116" text-anchor="middle" class="fx-t-sm">one try = one ticket</text>
<polygon points="410,55 480,100 410,145 340,100" class="fx-hl"/><text x="410" y="96" text-anchor="middle" class="fx-t-b">hash ≤ T?</text><text x="410" y="114" text-anchor="middle" class="fx-t-sm">compare</text>
<rect x="540" y="70" width="150" height="60" rx="10" class="fx-ok"/><text x="615" y="96" text-anchor="middle" class="fx-t-b">Win! Broadcast</text><text x="615" y="116" text-anchor="middle" class="fx-t-sm">3.125 BTC + fees</text>
<rect x="340" y="170" width="140" height="40" rx="10" class="fx-box2"/><text x="410" y="195" text-anchor="middle" class="fx-t">nonce + 1</text>
<line x1="150" y1="100" x2="188" y2="100" class="fx-line" marker-end="url(#mining-en-ah1)"/>
<line x1="310" y1="100" x2="338" y2="100" class="fx-line" marker-end="url(#mining-en-ah1)"/>
<line x1="480" y1="100" x2="538" y2="100" class="fx-line-ok" marker-end="url(#mining-en-ah1)"/><text x="508" y="92" text-anchor="middle" class="fx-t-ok">yes</text>
<line x1="410" y1="145" x2="410" y2="168" class="fx-line-bad" marker-end="url(#mining-en-ah1)"/><text x="424" y="160" class="fx-t-bad">no</text>
<path d="M340,190 C250,190 250,150 250,132" class="fx-line fx-dash" marker-end="url(#mining-en-ah1)"/>
<text x="250" y="40" text-anchor="middle" class="fx-t-sm">the network runs this loop about 9×10²⁰ times a second</text>
</svg>
<figcaption>Figure 1 · Mining is this loop. The only “clever” step is the comparison; everything else is brute force. Checking an answer takes one hash, while finding it takes hundreds of billions of trillions: hard to do, easy to verify — the heart of the design.</figcaption>
</figure>

::demo[mining-share]

### Who wins? A draw weighted by hashrate

Every hash has the same chance of winning, independent of every other. So your chance of winning equals your fraction of all the hashes being done. As of Sept 2026 the network runs about 0.9 ZH/s (roughly $9 \times 10^{20}$ hashes a second); it briefly passed 1 ZH/s in late 2025. A new mining machine does about 270 trillion hashes a second (270 TH/s) — about one three-millionth of the network.

<figure>
<svg viewBox="0 0 700 150" role="img" aria-label="Hashrate shares of mining pools">
<rect x="20" y="40" width="163" height="44" class="fx-hl"/><text x="101" y="67" text-anchor="middle" class="fx-t-b">Foundry 25%</text>
<rect x="183" y="40" width="139" height="44" class="fx-blue"/><text x="252" y="67" text-anchor="middle" class="fx-t-b">AntPool 21%</text>
<rect x="322" y="40" width="102" height="44" class="fx-purple"/><text x="373" y="67" text-anchor="middle" class="fx-t-b">F2Pool 16%</text>
<rect x="424" y="40" width="60" height="44" class="fx-teal"/><text x="454" y="67" text-anchor="middle" class="fx-t-sm">ViaBTC 9%</text>
<rect x="484" y="40" width="53" height="44" class="fx-ok"/><text x="510" y="67" text-anchor="middle" class="fx-t-sm">Spider 8%</text>
<rect x="537" y="40" width="143" height="44" class="fx-box2"/><text x="608" y="67" text-anchor="middle" class="fx-t-sm">other pools and solo</text>
<text x="350" y="112" text-anchor="middle" class="fx-t">the width of each cell = its chance of winning the next block</text>
<text x="350" y="134" text-anchor="middle" class="fx-t-sm">one-week block shares from mempool.space, as of 2026-09-26; the ranking shifts every week</text>
</svg>
<figcaption>Figure 2 · Tickets in the draw, allotted by hashrate. The top three pools together hold about 60%. These are pools' shares: behind each pool stand thousands of machines owned by many different miners ([[mining-pools]]).</figcaption>
</figure>

> [!THINK] Carol doubles the machines on the mining farm. Will Carol's daily bitcoin haul stay at double the old amount forever?
> First think: what will other miners do, and how will the difficulty change?
> ---
> In the short run, yes: Carol's share doubles and so do the wins. But if other miners also expand, total hashrate rises, and the difficulty adjustment every 2016 blocks ([[difficulty]]) pulls block times back to about 10 minutes. The network still produces only about 144 blocks and about 450 new bitcoins per day. What Carol actually gets is Carol's **share of the whole network**. If everyone adds machines together, nobody's share changes — they just burn more electricity.

## @mechanics
### ① The exact rule: hash ≤ target

Nodes read the header's SHA256d output as a 256-bit integer $h$ and check $h \le T$. Hashes are close to uniform, so one try succeeds with probability $p = (T+1)/2^{256}$ and it takes $1/p$ tries on average. Written with the difficulty $D$ (derived in [[difficulty]]):

$$
\mathbb{E}[\text{tries}] = \frac{2^{256}}{T+1} \approx D \times 2^{32}
$$

- $T$: the target, the 256-bit threshold encoded in the header's `bits` field;
- $D$: the difficulty, how many times harder today's target is than the easiest allowed one;
- $2^{32} \approx 4.3 \times 10^{9}$: the expected tries per block at difficulty 1.

> [!EXAMPLE] How many hashes does a block take today?
> As of Sept 2026, $D \approx 1.33 \times 10^{14}$:
> $$1.33 \times 10^{14} \times 4.3 \times 10^{9} \approx 5.7 \times 10^{23}\ \text{tries}$$
> The network completes those tries in about 600 seconds on average, so its hashrate is about $5.7 \times 10^{23} / 600 \approx 9.5 \times 10^{20}$ H/s. In zero bits: $\log_2(5.7 \times 10^{23}) \approx 79$.

Verifying, though, takes **one** hash: anyone who receives a new block does one SHA256d and one comparison and knows whether enough work was done. This asymmetry — hard to do, easy to verify — is why proof of work can be used among strangers.

### ② The lottery math: share sets the odds

Say your hashrate is $h$ and the network's is $H$. Every hash is an identical ticket, so

$$
P(\text{win the next block}) = \frac{h}{H}, \qquad \mathbb{E}[T_{\text{solo}}] = 10\ \text{min} \times \frac{H}{h}
$$

- $h$: the hashes you compute per second;
- $H$: the hashes the whole network computes per second;
- $\mathbb{E}[T_{\text{solo}}]$: how long, on average, you wait for a block when mining alone.

> [!EXAMPLE] How long does one machine wait alone?
> One 200 TH/s machine against a 900 EH/s network:
> $$\frac{H}{h} = \frac{900 \times 10^{18}}{200 \times 10^{12}} = 4.5 \times 10^{6}$$
> It waits $4.5 \times 10^{6}$ blocks on average; times 10 minutes, that is about 86 years. The chance of winning at least once in a year is only $1 - e^{-52{,}560/4.5 \times 10^6} \approx 1.2\%$. The average income isn't bad, but when it arrives is pure luck. That is why nearly every miner joins a pool, which combines tickets and splits the winnings by contribution ([[mining-pools]]).

There is also a property called **memorylessness**: after a trillion failed tries, the next try is no more likely to win. Mining doesn't accumulate progress; every attempt starts from zero. So per unit of hashrate, a giant farm and a small miner have exactly the same odds every second. That makes mining a fair contest: no queue, no seniority, and nobody can get the answer early through connections.

### ③ The search space: when the nonce runs out

The nonce is only 4 bytes, with at most $2^{32} \approx 4.3 \times 10^{9}$ values. A 270 TH/s machine tries them all in about 16 microseconds, while a block takes about $5.7 \times 10^{23}$ tries on average. So miners change other parts of the header to open new search space:

- **extranonce**: change some bytes in the coinbase transaction; its txid changes, so the Merkle root changes ([[coinbase]]);
- **the timestamp**: nudge it within the allowed range;
- **some bits of the version field**: BIP320 lets machines roll 16 of them, avoiding frequent Merkle-root recomputation.

The byte-level detail of each header field is in [[block-header]]. The machines themselves went through generations: CPUs → graphics cards → FPGAs → application-specific chips (ASICs). As of Sept 2026 the best new machines use about 10–13 joules per terahash; the fleet average is worse.

### ④ The prize: block reward = new coins + fees

The winning miner writes itself a reward in the block's first transaction, the **coinbase transaction**:

$$
\text{block reward} = \text{subsidy}(h) + \sum \text{fees}
$$

- $\text{subsidy}(h)$: the new coins allowed at height $h$ — 3.125 BTC as of Sept 2026, halving every 210,000 blocks ([[supply]]);
- $\sum \text{fees}$: the total of the fees of all transactions in the block, each being “inputs minus outputs”.

> [!EXAMPLE] A typical block's income in Sept 2026
> Over the last 1,008 blocks, fees averaged about 0.022 BTC per block — only about 0.7% of miners' total income.
> $$3.125 + 0.022 \approx 3.15\ \text{BTC per block}$$
> With about 144 blocks a day, the network issues about $144 \times 3.125 = 450$ new BTC per day. Alice's 1,045-sat fee is a tiny slice of one block's 0.022 BTC.

The reward can't be written at will. Nodes check that the coinbase outputs don't exceed “subsidy + fees”; claim one satoshi more and the whole block is invalid ([[consensus]]). New coins also can't be spent until 100 blocks later, in case their block is abandoned in a fork.

### ⑤ Why burn electricity: the cost is the security

Burning electricity looks wasteful, yet it is the source of security. First, a rough estimate of the network's power draw:

$$
\text{power} \approx H \times \varepsilon
$$

- $H$: network hashrate in TH/s;
- $\varepsilon$: the average energy per terahash, in joules (J/TH).

> [!EXAMPLE] Roughly how much power does the network use?
> $H \approx 9 \times 10^{8}$ TH/s. There is no reliable statistic for the fleet's average efficiency, so **assume** 15 J/TH, between the best new machines and older ones:
> $$9 \times 10^{8} \times 15 \approx 1.35 \times 10^{10}\ \text{W} \approx 13.5\ \text{GW}$$
> Assuming 10–20 J/TH gives 9–18 GW — the scale of a mid-sized country's electricity use. Each block corresponds to about $5.7 \times 10^{23}$ hashes, about 2.4 GWh under the same assumption.

The key point: this cost **can't be faked and can't be reused**. To rewrite the last 6 blocks you must burn those 6 blocks' electricity all over again, and faster than all honest miners combined. Why are miners willing to burn it? Because the reward is worth it: under competition, what the network is willing to spend approaches the value of the reward. The higher the reward, the more hashrate joins, and the higher the bar for rewriting history. How that math works, when miners switch off, and where the power comes from is in [[mining-economics]]; whether security holds up as the subsidy shrinks is in [[security-budget]].

The energy debate is heated. Critics argue the electricity could be used for other things; supporters point out that miners seek the cheapest, often wasted power (curtailed wind and solar, remote hydro, flared oil-field gas), and that their load can switch off at any moment, helping balance grids. Both sides have data. This course only asks you to see one thing clearly: **in proof of work, energy use is not a side effect but the security mechanism itself.**

### ⑥ Who mines in 2026

> [!FACT] As of Sept 2026
> Network hashrate is about 0.8–0.95 ZH/s (sources disagree); it briefly passed 1 ZH/s in late 2025. By blocks found, the top three pools produce about 55–60%, with Foundry alone at about 25%. Fees are under 1% of miner revenue (about 0.7%). Hashprice is about USD 30–40 per PH/s per day, historically low.

Pool concentration raises a real concern: pool operators decide which transactions go into the block template. Schemes that let miners choose transactions themselves have appeared: Stratum V2's Job Declaration produced its first mainnet block on 25 June 2026 (height 955,318), and OCEAN's DATUM protocol has let miners build templates on their own nodes since 2024. Both are still small.

But be clear about what miners **can** and **cannot** do. Miners decide which transactions go into a block and in what order; with a majority of the hashrate they can also delay certain transactions or reverse a payment they recently made themselves ([[fifty-one]]). Miners **cannot** spend other people's coins (no private key, no signature), **cannot** issue themselves extra coins, and **cannot** change the rules. A block that breaks the rules is rejected by nodes no matter how much electricity stands behind it. That is the subject of the next lesson, [[consensus]].

## @analogy
Mining is like **a citywide scratch-card lottery that never stops**.

Every card is identical and costs a little electricity; scratching one takes an instant, and the chance of winning is roughly one in hundreds of billions of trillions. Whoever buys more cards has a better chance, but each card is independent: after a whole day of losers, the next card is no more likely to win. Somewhere in the city, someone scratches a winner about every ten minutes. The winner gets to write a new page in the public ledger and collect the prize: freshly printed money plus the tips attached to every transaction on that page. The lottery also adjusts itself: when more people buy cards, it lowers the odds so that “one big prize every ten minutes” stays on schedule.

The best part is prize checking: anyone can glance at a winning card and confirm it is genuine, without trusting the lottery office.

The analogy fails in two places. First, there is no lottery office and nobody sells cards; miners generate their own “cards” with electricity. Second, the winner gets more than money — the right to write the next page. But that right is bound by rules: get one word wrong and the whole page is void, prize included.

## @misconceptions
- **“Mining means solving a complicated math problem.”** — There is no mathematical trick. Miners just hash and compare, over and over, by brute force and luck. The “difficulty” is the sheer number of tries, not the depth of the problem.
- **“Miners approve transactions.”** — Every node checks whether a transaction is valid by the rules. Miners decide which valid transactions go into a block first, and in what order.
- **“More hashrate means bitcoins are issued faster.”** — The difficulty adjustment pulls blocks back to about 10 minutes, and each block's new coins depend only on height. Extra hashrate just buys a higher difficulty.
- **“Burning electricity is merely a side effect of Bitcoin.”** — Energy use is the source of security: rewriting history means burning the same electricity again, faster than the whole network.
- **“Mining takes turns, so everyone gets a go.”** — There is no queue. Every hash is an independent draw; a single machine mining alone waits decades on average for a win, and may never win at all.

## @takeaways
- Mining = changing the nonce and computing SHA256d until the header's hash ≤ the target $T$; today that takes about $D \times 2^{32} \approx 5.7 \times 10^{23}$ tries per block.
- Hard to do, easy to verify: finding an answer takes hundreds of billions of trillions of hashes; checking it takes one.
- Your odds equal your share of hashrate, $P = h/H$; the expected solo wait is $10\ \text{min} \times H/h$ — about 86 years for a 200 TH/s machine.
- Reward = subsidy (now 3.125 BTC) + fees (about 0.02 BTC per block in Sept 2026, under 1% of revenue); claim one satoshi too many and the block is invalid.
- Burned electricity can't be faked or reused — that is the price of rewriting history. Miners order transactions but cannot change the rules.

## @quiz
1. Carol's mining operation has 2% of the network hashrate. What is Carol's chance of winning the next block?
   - [ ] It depends on how many blocks in a row Carol has just missed
   - [x] 2%, regardless of past luck
   - [ ] 0%, because the top three pools always win first
   - [ ] 50%, because there are only two outcomes
   > Every hash is an independent ticket, and the chance of winning equals the hashrate share $h/H$. This is memorylessness: missing before doesn't make the next block easier.
2. If Bitcoin's target went from “about 79 leading zero bits” to “about 80”, what would happen to the average number of hashes per block?
   - [ ] It rises by 1
   - [ ] It rises by about 1%
   - [x] It doubles
   - [ ] It rises 16-fold
   > Each extra zero bit halves the chance per try, so the expected count doubles. One extra hex zero (4 bits) would be 16-fold.
3. Why can proof of work be used among strangers who don't trust each other?
   - [ ] Because miners are identity-verified
   - [x] Because finding a valid block is extremely hard, yet anyone can verify one with a single hash
   - [ ] Because developers sign every block as a guarantee
   - [ ] Because most miners are nice, honest people
   > The “hard to do, easy to verify” asymmetry is the key: nobody has to believe a miner's claim; anyone can compute one hash and see whether the work was done.
4. A 200 TH/s machine mines alone against a 900 EH/s network. How long does it take, on average, to find a block?
   - [ ] About 10 minutes
   - [ ] About 3 months
   - [x] About 86 years
   - [ ] Never
   > $H/h = 4.5 \times 10^{6}$ blocks × 10 minutes ≈ 86 years. That is only the average — it could win tomorrow — which is why pools exist to smooth income.
5. A miner controls 60% of the network hashrate. Which of these can it **not** do?
   - [ ] Decide which transactions go into its own blocks
   - [ ] Refuse to include certain transactions, delaying them
   - [ ] Reverse a payment it made a little while ago
   - [x] Write 100 BTC to itself in the coinbase and have the network accept it
   > The reward limit, “subsidy + fees”, is checked by every node. An overpaying block is rejected no matter how much hashrate stands behind it. The first three are things a majority really can do — see [[fifty-one]].

## @further
- [The Bitcoin whitepaper](https://bitcoin.org/bitcoin.pdf) — section 4 (“Proof-of-Work”) and section 6 (“Incentive”) state mining's two roles clearly.
- [learnmeabitcoin: Mining](https://learnmeabitcoin.com/technical/mining/) — animated walkthrough of the mining process, including the target, nonce, and extranonce.
- [mempool.space mining dashboard](https://mempool.space/mining) — live network hashrate, pool shares, and each block's reward breakdown.
- [BIP320: nVersion bits for general purpose use](https://github.com/bitcoin/bips/blob/master/bip-0320.mediawiki) — the spec that lets miners roll version bits to widen the search space.
- [Hashrate Index](https://hashrateindex.com/) — industry data on hashprice and machine efficiency.

## @next
One miner has written a new page. But what if two miners win at the same moment and write two different pages? What if the winner writes 100 BTC in the prize field? With no boss, how do tens of thousands of nodes agree on which page counts? The next lesson, [[consensus]], answers that.
