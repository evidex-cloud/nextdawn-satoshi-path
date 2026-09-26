---
id: security-budget
prereqs: supply, fees, mining-economics, fifty-one, game-theory, mining-attacks
demo: security-budget
---

# The Security Budget: When the Subsidy Fades, Can Fees Pay?

## @hook
Every block pays miners about 3.147 BTC, and that payment is what makes rewriting history expensive. But more than 99% of it is newly minted coins that halve every four years. **Once the subsidy fades, can fees carry the load?** Nobody knows. This lesson gives you the tools to reason about it: a few formulas and a few scenarios — not a forecast.

## @bridge
[[supply]] fixed the subsidy schedule; [[mining-economics]] showed that miner revenue sets the network's hashrate; [[fifty-one]] and [[game-theory]] tied hashrate to the cost of an attack; and [[mining-attacks]] warned that the larger the fee share, the more miner games appear. This lesson strings them into one ledger: **who pays for Bitcoin's security, how much, and for how long.** It forges Key ④ — Incentives, and it bears on how firmly Key ② — Order holds.

## @intuition
### Security is paid for block by block

Bitcoin has no security company and no annual budget. Its security comes from a chain of cause and effect:

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="How the security budget flows">
<defs><marker id="security-budget-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="130" height="50" rx="10" class="fx-hl"/><text x="75" y="42" text-anchor="middle" class="fx-t-b">Subsidy</text><text x="75" y="60" text-anchor="middle" class="fx-t-sm">new coins, halves / 4 yr</text>
<rect x="10" y="110" width="130" height="50" rx="10" class="fx-ok"/><text x="75" y="132" text-anchor="middle" class="fx-t-b">Fees</text><text x="75" y="150" text-anchor="middle" class="fx-t-sm">users bid for space</text>
<rect x="200" y="65" width="130" height="50" rx="10" class="fx-box2"/><text x="265" y="87" text-anchor="middle" class="fx-t-b">Miner revenue</text><text x="265" y="105" text-anchor="middle" class="fx-t-sm">~3.147 BTC / block</text>
<rect x="390" y="65" width="130" height="50" rx="10" class="fx-blue"/><text x="455" y="87" text-anchor="middle" class="fx-t-b">Hashrate</text><text x="455" y="105" text-anchor="middle" class="fx-t-sm">~0.9 ZH/s</text>
<rect x="560" y="65" width="110" height="50" rx="10" class="fx-bad"/><text x="615" y="87" text-anchor="middle" class="fx-t-b">Attack cost</text><text x="615" y="105" text-anchor="middle" class="fx-t-sm">rewrite k blocks</text>
<line x1="140" y1="45" x2="198" y2="80" class="fx-line" marker-end="url(#security-budget-en-ah1)"/>
<line x1="140" y1="135" x2="198" y2="100" class="fx-line" marker-end="url(#security-budget-en-ah1)"/>
<line x1="330" y1="90" x2="388" y2="90" class="fx-line" marker-end="url(#security-budget-en-ah1)"/>
<line x1="520" y1="90" x2="558" y2="90" class="fx-line" marker-end="url(#security-budget-en-ah1)"/>
<text x="360" y="150" text-anchor="middle" class="fx-t-sm">long run: miners keep joining until mining costs catch up with revenue</text>
<text x="360" y="170" text-anchor="middle" class="fx-t-sm">so “miner revenue” ≈ “what the network spends on security each day”</text>
</svg>
<figcaption>Figure 1 · How the security budget flows. Revenue sets hashrate; hashrate sets what it costs to rewrite history. The subsidy inlet is narrowing step by step.</figcaption>
</figure>

Miners keep expanding until the last machine just breaks even. So in the long run, **what miners are paid each day is roughly what the whole network spends each day guarding the ledger**, and an attacker who wants to match that hashrate has to spend about as much. That sum is called the **security budget**.

The ledger as of Sept 2026:

- Per block: 3.125 BTC of subsidy plus about 0.022 BTC of fees, about 3.147 BTC in total;
- Fees are only about **0.7%** of it;
- About 52,560 blocks a year, so about 165,400 BTC a year. At the course's illustrative price of 1 BTC = USD 100,000, that is about USD 16.5 billion a year.

### An inlet that is bound to narrow

The subsidy halves every 210,000 blocks ([[supply]]). The next halving is at block 1,050,000, around April 2028, when each block will pay only 1.5625 BTC.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Block subsidy in each halving era">
<line x1="50" y1="210" x2="660" y2="210" class="fx-axis"/>
<rect x="60" y="30" width="46" height="180" class="fx-hl"/><text x="83" y="24" text-anchor="middle" class="fx-t-sm">50</text><text x="83" y="228" text-anchor="middle" class="fx-t-sm">2009</text>
<rect x="126" y="120" width="46" height="90" class="fx-hl"/><text x="149" y="114" text-anchor="middle" class="fx-t-sm">25</text><text x="149" y="228" text-anchor="middle" class="fx-t-sm">2012</text>
<rect x="192" y="165" width="46" height="45" class="fx-hl"/><text x="215" y="159" text-anchor="middle" class="fx-t-sm">12.5</text><text x="215" y="228" text-anchor="middle" class="fx-t-sm">2016</text>
<rect x="258" y="187.5" width="46" height="22.5" class="fx-hl"/><text x="281" y="181" text-anchor="middle" class="fx-t-sm">6.25</text><text x="281" y="228" text-anchor="middle" class="fx-t-sm">2020</text>
<rect x="324" y="198.7" width="46" height="11.3" class="fx-hl"/><text x="347" y="192" text-anchor="middle" class="fx-t-hl">3.125</text><text x="347" y="228" text-anchor="middle" class="fx-t-hl">2024–</text>
<rect x="390" y="204.4" width="46" height="5.6" class="fx-box2"/><text x="413" y="198" text-anchor="middle" class="fx-t-sm">1.56</text><text x="413" y="228" text-anchor="middle" class="fx-t-sm">2028</text>
<rect x="456" y="207.2" width="46" height="2.8" class="fx-box2"/><text x="479" y="201" text-anchor="middle" class="fx-t-sm">0.78</text><text x="479" y="228" text-anchor="middle" class="fx-t-sm">2032</text>
<rect x="522" y="208.6" width="46" height="1.4" class="fx-box2"/><text x="545" y="202" text-anchor="middle" class="fx-t-sm">0.39</text><text x="545" y="228" text-anchor="middle" class="fx-t-sm">2036</text>
<rect x="588" y="209.3" width="46" height="0.7" class="fx-box2"/><text x="611" y="203" text-anchor="middle" class="fx-t-sm">0.20</text><text x="611" y="228" text-anchor="middle" class="fx-t-sm">2040</text>
<text x="420" y="70" text-anchor="middle" class="fx-t">subsidy per block (BTC); grey = future eras</text>
<text x="420" y="92" text-anchor="middle" class="fx-t-ok">today's average fees, ~0.022 BTC, would be thinner than a hairline here</text>
<text x="420" y="114" text-anchor="middle" class="fx-t-sm">on halving day 2024-04-20 fees briefly hit ~75% of revenue: a spike, not the norm</text>
</svg>
<figcaption>Figure 2 · The subsidy staircase. Each step is half the previous one; by around 2040 a block pays only about 0.2 BTC. The gap fees must fill is the difference between the orange bars and the grey ones.</figcaption>
</figure>

A halving of the subsidy is not a halving of the security budget, because the budget ultimately buys real resources (power, machines) — it is multiplied by the price. If the price doubles over four years, the budget in dollars stays the same. So there are really two questions: **can the price offset the halvings, and can fees grow?**

> [!THINK] On the day the subsidy drops from 3.125 to 1.5625 BTC, does the network's hashrate halve?
> Think it through before opening the answer.
> ---
> Not necessarily, and historically it hasn't. Hashrate depends on revenue in dollars and on machine efficiency. On halving day the least efficient machines switch off and hashrate usually dips for a while; then the difficulty drops ([[difficulty]]) and the remaining miners' income recovers. If the price or fees rose in the years before, a halving may barely show; if neither did, hashrate shrinks visibly — and attacks get cheaper with it.

## @mechanics
### ① Two formulas: revenue per block and annual security spend

$$
R(h) = \text{subsidy}(h) + F
\qquad\qquad
B_{\text{yr}} = 52{,}560 \times R \times P
$$

- $h$: block height; $\text{subsidy}(h) = \left\lfloor 50 \times 10^8 / 2^{\lfloor h/210000 \rfloor} \right\rfloor$ sats;
- $F$: the total fees of all transactions in a block (BTC);
- $R$: miner revenue per block (BTC);
- $52{,}560 = 144 \times 365$: roughly how many blocks a year;
- $P$: the price (USD per BTC); $B_{\text{yr}}$: annual security spend (USD).

> [!EXAMPLE] The ledger in Sept 2026
> At block 968,645, $\text{subsidy} = 312{,}500{,}000$ sats $= 3.125$ BTC. Fees over the last 1,008 blocks totaled 22.19 BTC, about 0.022 BTC per block, so
> $$R \approx 3.125 + 0.022 = 3.147\ \text{BTC},\qquad \frac{F}{R} \approx 0.70\%$$
> Per year: $52{,}560 \times 3.147 \approx 165{,}400$ BTC. At the illustrative $P = \text{USD } 100{,}000$, $B_{\text{yr}} \approx$ USD 16.5 billion.

> [!FACT] As of Sept 2026
> Fees are about 0.70% of miner revenue (blocks 967,638–968,645). Glassnode data put this at a 10-year low; the 2026 low was 0.52% in April. Hashprice is about USD 30–40 per PH/s per day, historically low. On halving day, 2024-04-20, fees were about 75% of that day's miner revenue — a spike driven by the launch of Runes.

### ② The subsidy clock, and the fees needed to fill the gap

To see how large fees would have to grow, convert the gap into something users feel: the **average fee rate**. A full block holds at most about 1,000,000 vB (4,000,000 WU ÷ 4, see [[fees]]):

$$
\bar r = \frac{F \times 10^8}{v_{\text{block}}}\ \ \text{sat/vB},\qquad v_{\text{block}} \approx 1{,}000{,}000\ \text{vB}
$$

- $\bar r$: the block's average fee rate;
- $F \times 10^8$: fees converted from BTC to sats;
- $v_{\text{block}}$: the total virtual size of the block's transactions.

| Goal | Fees needed per block | Average fee rate |
|---|---|---|
| Today's actual level | about 0.022 BTC | about 2.2 sat/vB |
| Replace the 1.5625 BTC cut in 2028 | 1.5625 BTC | about 156 sat/vB |
| Fully replace today's 3.125 BTC subsidy | 3.125 BTC | about 312.5 sat/vB |

> [!ALICE] At 312.5 sat/vB, what would Alice pay?
> Alice's transaction is 209 vB. Today Alice pays 5 sat/vB, i.e. 1,045 sats. For fees alone to carry today's 3.125 BTC subsidy, the average rate would have to be 312.5 sat/vB, and the same transaction would cost $209 \times 312.5 \approx 65{,}313$ sats — about USD 65 at the illustrative price, far too much for a USD 100 camera. That is why many expect small payments to move to layer 2 such as [[lightning]], with on-chain block space sold mainly to **large, settlement-type** transactions.

::demo[security-budget-cover]

### ③ Attack cost versus value secured

Divide the annual security spend by Bitcoin's total market value and the price cancels out:

$$
\rho = \frac{52{,}560 \times R \times P}{S \times P} = \frac{52{,}560 \times R}{S}
$$

- $\rho$: the share of total market value spent on security each year;
- $S$: circulating supply, about 20.09 million BTC (as of Sept 2026);
- the $P$ above and below cancel: **this ratio depends only on the protocol and on fees, not on the price.**

> [!EXAMPLE] The security-spend staircase
> - 2026: $52{,}560 \times 3.147 / 20{,}090{,}000 \approx 0.82\%$.
> - After the 2028 halving (fees unchanged): about 0.41%.
> - 2032: about 0.20%; 2036: about 0.10%.
>
> A higher price does not raise this ratio; only fees growing relative to market value can.

The economist Eric Budish built a sharp argument on this: **security is a flow, while the value it protects is a stock.** If hashrate could be rented at market prices, rewriting $k$ blocks would cost roughly those $k$ blocks' revenue:

$$
C_{\text{attack}}(k) \approx k \times R \times P
$$

- $k$: the number of blocks to rewrite; $R \times P$: the dollar value of one block's revenue.

Rewriting 6 blocks (about an hour) would cost about $6 \times 3.147 \approx 18.9$ BTC, about USD 1.9 million at the illustrative price — while a single cross-border settlement can be a thousand times larger.

The counterarguments are just as strong, and each rests on an earlier lesson:

- **Hashrate can't be rented.** No market rents anything close to 0.9 ZH/s; building it means about 2.8 million current machines ([[game-theory]]) — a stock cost, not a flow cost.
- **The stake loop.** ASICs can only mine bitcoin, so the devaluation an attack causes eats the attacker's own machines and coins. Budish's later work discusses this too, while noting that this extra security comes precisely from the threat that an attack would collapse the system's value.
- **Attacks are visible and can be answered.** Large settlements can wait for more confirmations; nodes and exchanges can coordinate to reject an attacking chain; and in extremis the threat of changing the mining algorithm would turn the attacker's machines into scrap overnight.

So the debate isn't really about whether the flow formula is right. It is about **whether the stock-type defenses still hold once the subsidy is small change.**

### ④ Scenarios, not forecasts

The future security budget depends on two unknowns: the price path and fee demand. Each has an optimistic and a pessimistic side:

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Four scenarios for price and fees">
<text x="370" y="22" text-anchor="middle" class="fx-t-b">Fee demand</text>
<text x="255" y="44" text-anchor="middle" class="fx-t">flat</text>
<text x="515" y="44" text-anchor="middle" class="fx-t">growing</text>
<text x="60" y="110" text-anchor="middle" class="fx-t-b">Price</text>
<text x="60" y="128" text-anchor="middle" class="fx-t">rising</text>
<text x="60" y="198" text-anchor="middle" class="fx-t-b">Price</text>
<text x="60" y="216" text-anchor="middle" class="fx-t">flat</text>
<rect x="130" y="56" width="250" height="88" rx="8" class="fx-hl"/>
<text x="255" y="88" text-anchor="middle" class="fx-t-b">Dollar budget holds, for now</text>
<text x="255" y="110" text-anchor="middle" class="fx-t-sm">each halving needs the price ~×2</text>
<text x="255" y="128" text-anchor="middle" class="fx-t-sm">the spend ratio ρ still falls</text>
<rect x="390" y="56" width="250" height="88" rx="8" class="fx-ok"/>
<text x="515" y="88" text-anchor="middle" class="fx-t-b">Most optimistic</text>
<text x="515" y="110" text-anchor="middle" class="fx-t-sm">settlement layer + L2 channel traffic</text>
<text x="515" y="128" text-anchor="middle" class="fx-t-sm">fills the subsidy's gap</text>
<rect x="130" y="150" width="250" height="88" rx="8" class="fx-bad"/>
<text x="255" y="182" text-anchor="middle" class="fx-t-b">Most dangerous</text>
<text x="255" y="204" text-anchor="middle" class="fx-t-sm">hashrate shrinks with each halving</text>
<text x="255" y="222" text-anchor="middle" class="fx-t-sm">big settlements need more confirmations</text>
<rect x="390" y="150" width="250" height="88" rx="8" class="fx-blue"/>
<text x="515" y="182" text-anchor="middle" class="fx-t-b">Fees slowly take over</text>
<text x="515" y="204" text-anchor="middle" class="fx-t-sm">users pay higher fee rates</text>
<text x="515" y="222" text-anchor="middle" class="fx-t-sm">block space becomes a scarce good</text>
</svg>
<figcaption>Figure 3 · Two unknowns, four scenarios. The main demo lets you set an assumption for each and see which box the security budget lands in around 2040. These are scenarios, not predictions.</figcaption>
</figure>

Several forces that would push fee demand up are already visible: layer-2 channel opens and closes, Ark rounds, bridge and rollup settlement transactions, occasional data-inscription waves ([[data-on-chain]]), and the hard cap on block space itself. Forces pushing it down are just as real: batching, the savings from SegWit and Taproot, and more payments moving off chain.

> [!WARN] This is not investment advice
> This lesson and the demo below only explore scenarios; the price and fee growth rates are assumptions you enter yourself. Nobody can predict Bitcoin's price or fees, and any claim that it “must reach X by year Y” deserves no trust.

### ⑤ Stability in a fee-only era

Even if total fees were large enough, **their volatility** would change miner behavior. Carlsten, Kalodner, Weinberg and Narayanan (2016) analyzed a world with fees and no subsidy:

- **The gap after a block.** Right after a block is found, much of the mempool's fees have just been collected, so the next block is worth little; some miners may pause, temporarily lowering hashrate.
- **Cherry-picking and undercutting.** When the previous block was fat, re-mining it and “leaving” part of its fees for whoever builds next can beat building on top — a generalization of the fee sniping in [[mining-attacks]].
- **Higher income variance.** Small miners depend more on pools to smooth their income, so pool concentration may rise.

Buffers are being studied too: a mempool that always has a backlog (so every block has steady “inventory” to mine), wallets' default anti-fee-sniping nLockTime, pools' FPPS payouts that average fees out for their miners, and so on.

### ⑥ The positions in the debate

| Position | Strongest argument | Main objection |
|---|---|---|
| Fees will eventually suffice | Block space is hard-capped; if Bitcoin becomes a high-value settlement layer, scarce space will be valuable | The fee rates needed are two orders of magnitude above today's, on an uncertain timeline |
| Price growth will offset it | After past halvings, miner revenue in dollars recovered | The spend ratio $\rho$ ignores price and keeps halving |
| Add a tail emission | A permanent base salary for security; Monero adopted a small perpetual issuance in 2022 | Requires a hard fork and breaks the “21 million” Schelling point; most Bitcoin users clearly oppose it |
| The worry is overstated | Attacks need special hardware; stock costs dwarf flow costs; social consensus is the last line | Whether those defenses suffice once the subsidy is gone has never been tested |

Those who have argued for a tail emission include Bitcoin developer Peter Todd, who wrote in 2022 that a small perpetual issuance would merely offset lost coins. Opponents answer that the 21 million cap *is* Bitcoin's core promise, and changing it would cost more than the security-budget risk it addresses ([[governance]]). The debate is unresolved — but the subsidy halves every four years, and time will be its best test.

## @analogy
Picture Bitcoin as **an old walled town that hires night watchmen**.

The watchmen's wages come from two sources: money the lord pays out of an ancestral treasury, and tolls paid by passing caravans. The more watchmen, the bigger the gang an intruder must bring to scale the walls. But ancestral law says the treasury may only pay out half as much each four-year term as in the last, so in a little over a century it will be empty. Today more than 99% of the wages still come from the treasury; the tolls are pocket change.

The townsfolk argue endlessly. Some say that once this becomes the most important trade route, tolls will rise on their own. Others say that if tolls get too high, merchants will take side roads (layer 2). A few want to change the ancestral law so the treasury pays a little forever — and most townsfolk object, because “the treasury is finite” is exactly what drew people to this town.

The analogy has limits. Bitcoin's watchmen aren't hired: they buy their own gear and live on their own profit and loss. And an intruder must raise a gang of the same size, whose gear becomes worthless once the town falls. Those two facts make “lower wages, therefore a fallen town” a less direct conclusion than it sounds.

## @misconceptions
- **“Bitcoin stops working when the subsidy hits zero.”** — The subsidy only truly reaches zero around 2140, and it shrinks in halvings, not overnight. As long as transactions pay fees, miners have income; the question is whether it is high enough, not whether it exists.
- **“A rising price solves the security budget.”** — A rising price can keep the dollar budget constant, but the spend ratio $\rho = 52{,}560 R / S$ ignores price and keeps halving every four years. Only fees can change that ratio.
- **“Fees already took over after the 2024 halving.”** — That was a spike on halving day, driven by the Runes launch; the ~75% share lasted a very short time. As of Sept 2026, fees are about 0.7% of miner revenue, a 10-year low.
- **“A bigger security budget is always better.”** — Security spending is a real cost borne by users and holders, via issuance and fees. What matters is not size for its own sake but whether it is large relative to what an attacker could take.
- **“Bitcoin developers can add a tail emission whenever they like.”** — Extra issuance needs a hard fork that every node must choose to adopt. It would move 21 million, the strongest Schelling point Bitcoin has, and it lacks broad support in today's Bitcoin community.

## @takeaways
- The security budget is miner revenue: per block $R = \text{subsidy}(h) + F$, per year $52{,}560 \times R \times P$; as of Sept 2026 about 3.147 BTC per block, with fees only about 0.7%.
- The subsidy halves about every four years; for fees alone to replace today's 3.125 BTC, the average fee rate would need to be about 312.5 sat/vB.
- The spend ratio $\rho = 52{,}560 R / S$ doesn't depend on price; it steps down by half from today's ~0.82%, and only fees can change that trend.
- Budish's flow-versus-stock argument names the risk; specialized hardware, the stake loop and social consensus are the main rebuttals.
- It is an open question: reason about it with scenarios, not forecasts; tail emission and other fixes each have a price.

## @quiz
1. Suppose that from 2026 to just after the 2028 halving the price exactly doubles and the fee share is unchanged. Which is true?
   - [ ] The dollar security budget doubles and so does the spend ratio
   - [x] The dollar security budget stays about the same, but the spend ratio $\rho$ roughly halves
   - [ ] Both the budget and the spend ratio stay the same
   - [ ] The budget halves while the spend ratio stays the same
   > The subsidy halves and the price doubles, so dollar revenue is roughly flat. But $\rho = 52{,}560 R / S$ contains no price: $R$ halves, so $\rho$ halves too — relative to the value it protects, less is spent on security.
2. As of Sept 2026, what average fee rate in a full block would fees alone need to deliver 3.125 BTC per block?
   - [ ] About 3 sat/vB
   - [ ] About 31 sat/vB
   - [x] About 312 sat/vB
   - [ ] About 3,125 sat/vB
   > 3.125 BTC = 312,500,000 sats; divided by about 1,000,000 vB that is about 312.5 sat/vB — two orders of magnitude above today's average of about 2.2 sat/vB.
3. Budish's “security is a flow, value is a stock” argument depends most on which assumption?
   - [ ] Fees are always zero
   - [x] An attacker can rent enough hashrate at market prices without bearing the loss on machines
   - [ ] Bitcoin's price will fall
   - [ ] Full nodes accept invalid blocks
   > If hashrate can be rented briefly, the attack costs only $k$ blocks' revenue. That is exactly where critics push back: no market rents anything near the network's hashrate, and buying it means bearing the stock loss on the machines.
4. What is the most accurate reading of “fees were ~75% of miner revenue on 2024-04-20”?
   - [ ] Since then fees have been miners' main income
   - [ ] It was a statistical error
   - [x] It was a short spike driven by the Runes launch; by Sept 2026 fees were only about 0.7%
   - [ ] It shows the subsidy no longer matters
   > The spike shows that demand can push fees very high at particular moments, but it didn't last. The security budget depends on long-run averages, which are still dominated by the subsidy.
5. Why is adding a tail emission to Bitcoin so hard?
   - [ ] It is technically impossible
   - [ ] Miners would refuse extra income
   - [x] It needs a hard fork and would move “21 million”, the Schelling point nearly every user relies on
   - [ ] It was activated in 2024 and failed
   > Extra issuance makes old nodes reject the new blocks, so it is a hard fork. The bigger obstacle is social: the 21 million cap is Bitcoin's strongest shared expectation, and moving it carries enormous coordination and trust costs.

## @further
- [Budish: The Economic Limits of Bitcoin and the Blockchain (NBER)](https://www.nber.org/papers/w24717) — the original flow-versus-stock security argument.
- [Carlsten et al.: On the Instability of Bitcoin Without the Block Reward](https://www.cs.princeton.edu/~arvindn/publications/mining_CCS.pdf) — why miner behavior can become unstable when only fees remain.
- [mempool.space mining dashboard](https://mempool.space/mining) — live block rewards, fee share and pool shares.
- [Hashrate Index](https://hashrateindex.com/) — hashprice and other miner-economics data.
- [Bitcoin whitepaper, §6 Incentive](https://bitcoin.org/bitcoin.pdf) — Satoshi's own words: once coins are issued, the incentive can transition entirely to fees.

## @next
The security budget is ultimately settled in dollars, which takes us outside the protocol: who holds bitcoin, how much sits with ETFs, companies and governments, where regulation is heading, and why the price swings so violently. The next lesson, [[bitcoin-world]], draws that map with dated data.
