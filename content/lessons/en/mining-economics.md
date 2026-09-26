---
id: mining-economics
prereqs: mining, difficulty, supply, mining-pools
demo: mining-economics
---

# Mining Economics: Machines, Power Prices and Hashprice

## @hook
A mining machine turns electricity into lottery tickets. Whether it makes money comes down to four numbers: what one terahash per second earns in a day (the *hashprice*), how many joules the machine burns per terahash, what the power costs, and what the machine cost. This lesson puts Sept 2026 numbers on all four, and shows why every halving squeezes the least efficient miners out.

## @bridge
[[mining-pools]] turned a miner's income from a lottery into a salary. Now the question is whether that salary beats the power bill. The answer sets how much hashrate the network attracts, and hashrate is exactly what makes history expensive to rewrite ([[fifty-one]]). So this lesson forges Key ④ — Incentives: why miners show up, how much they spend, and how the fixed issuance schedule from [[supply]] and the retarget from [[difficulty]] keep squeezing their margins.

## @intuition
### One pot of money, split by hashrate

Start with the whole industry. Every day the network makes 144 blocks. Each pays 3.125 BTC of new coins plus fees, which have averaged only about 0.022 BTC per block lately (as of Sept 2026). So all miners together earn

$$
144 \times (3.125 + 0.022) \approx 453\ \text{BTC per day}
$$

- $144$: blocks per day;
- $3.125$: the block subsidy in BTC;
- $0.022$: average fees per block in BTC.

That pot is fixed by the protocol, no matter how many machines are running. It is split in proportion to hashrate, which is about 900 EH/s (900,000 PH/s). So each PH/s earns about $453 / 900{,}000 \approx 0.0005$ BTC per day. Scale down by a thousand and one TH/s earns about 50 sats a day.

That per-unit daily income has a name: the **hashprice**. It is the single most-watched number in mining, because it tells every miner what their machines are worth right now. Our back-of-envelope figure matches the published one: Hashrate Index reported 0.000502 BTC per PH/s per day on 2026-08-31. In dollars it moves with the bitcoin price; published values were roughly USD 30–40 per PH/s per day in Aug–Sept 2026, which is historically low.

### Carol's machine, one day

Carol's newest machine hashes at 318 TH/s and draws about 11 joules per terahash. A joule per terahash is a watt per terahash-per-second, so the machine draws $318 \times 11 \approx 3{,}500$ W, which is 84 kWh a day.

- **Revenue:** 318 TH/s at USD 0.040 per TH/s per day ≈ USD 12.7 a day.
- **Power:** 84 kWh at USD 0.05 per kWh ≈ USD 4.2 a day.
- **Margin:** about USD 8.5 a day, before pool fees, cooling, rent and repairs.

Now move the same machine to a house paying USD 0.15 per kWh: power costs USD 12.6 a day, and the margin is gone. **Mining is a business of selling cheap electricity at the price of hashprice.** That is why miners chase the cheapest power on Earth: remote hydro, stranded gas, surplus wind and solar, and industrial contracts that pay them to switch off when the grid is stressed.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="Daily revenue per terahash versus electricity cost for four machine efficiencies">
<line x1="100" y1="220" x2="660" y2="220" class="fx-axis"/>
<line x1="100" y1="60" x2="660" y2="60" class="fx-line-ok"/>
<text x="660" y="52" text-anchor="end" class="fx-t-ok">revenue today ≈ USD 0.040 per TH/s per day</text>
<line x1="100" y1="140" x2="660" y2="140" class="fx-line-bad fx-dash"/>
<text x="105" y="132" class="fx-t-bad">after the 2028 halving (all else equal) ≈ USD 0.020</text>
<rect x="140" y="174" width="70" height="46" rx="3" class="fx-blue"/>
<rect x="260" y="167" width="70" height="53" rx="3" class="fx-blue"/>
<rect x="380" y="155" width="70" height="65" rx="3" class="fx-blue"/>
<rect x="500" y="76" width="70" height="144" rx="3" class="fx-bad"/>
<text x="175" y="168" text-anchor="middle" class="fx-t-sm">0.011</text>
<text x="295" y="161" text-anchor="middle" class="fx-t-sm">0.013</text>
<text x="415" y="149" text-anchor="middle" class="fx-t-sm">0.016</text>
<text x="535" y="92" text-anchor="middle" class="fx-t-sm">0.036</text>
<text x="175" y="238" text-anchor="middle" class="fx-t">9.5 J/TH</text>
<text x="295" y="238" text-anchor="middle" class="fx-t">11 J/TH</text>
<text x="415" y="238" text-anchor="middle" class="fx-t">13.5 J/TH</text>
<text x="535" y="238" text-anchor="middle" class="fx-t">30 J/TH</text>
<text x="175" y="256" text-anchor="middle" class="fx-t-sm">S23 Hydro</text>
<text x="295" y="256" text-anchor="middle" class="fx-t-sm">S23</text>
<text x="415" y="256" text-anchor="middle" class="fx-t-sm">S21 XP</text>
<text x="535" y="256" text-anchor="middle" class="fx-t-sm">older machine</text>
<text x="16" y="172" class="fx-t-sm">USD per</text>
<text x="16" y="188" class="fx-t-sm">TH/s per day</text>
<text x="16" y="204" class="fx-t-sm">at 0.05/kWh</text>
</svg>
<figcaption>Figure 1 · Bars: electricity cost per TH/s per day at USD 0.05 per kWh. Green line: today's revenue. Dashed red line: revenue if the subsidy halves and nothing else changes. Every new machine's cost bar stays under both lines. The old 30 J/TH machine's bar is under today's line but above the post-halving one: profitable today, underwater after the halving.</figcaption>
</figure>

### The feedback loop that eats margins

If mining is profitable, more people buy machines. More machines mean more hashrate. At the next retarget the difficulty rises ([[difficulty]]), so each machine's share of the fixed daily pot shrinks, and the hashprice falls. If mining turns unprofitable, the least efficient machines switch off, difficulty falls, and the survivors' hashprice recovers.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="The loop from bitcoin price to hashprice to hashrate to difficulty">
<defs><marker id="mining-economics-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="150" height="54" rx="10" class="fx-hl"/><text x="95" y="55" text-anchor="middle" class="fx-t-b">Price or fees ↑</text><text x="95" y="73" text-anchor="middle" class="fx-t-sm">the pot is worth more</text>
<rect x="265" y="30" width="150" height="54" rx="10" class="fx-ok"/><text x="340" y="55" text-anchor="middle" class="fx-t-b">Hashprice ↑</text><text x="340" y="73" text-anchor="middle" class="fx-t-sm">fat margins</text>
<rect x="510" y="30" width="150" height="54" rx="10" class="fx-blue"/><text x="585" y="55" text-anchor="middle" class="fx-t-b">Machines ordered</text><text x="585" y="73" text-anchor="middle" class="fx-t-sm">old ones switched on</text>
<rect x="510" y="150" width="150" height="54" rx="10" class="fx-blue"/><text x="585" y="175" text-anchor="middle" class="fx-t-b">Hashrate ↑</text><text x="585" y="193" text-anchor="middle" class="fx-t-sm">months later</text>
<rect x="265" y="150" width="150" height="54" rx="10" class="fx-purple"/><text x="340" y="175" text-anchor="middle" class="fx-t-b">Difficulty ↑</text><text x="340" y="193" text-anchor="middle" class="fx-t-sm">at the next retarget</text>
<rect x="20" y="150" width="150" height="54" rx="10" class="fx-bad"/><text x="95" y="175" text-anchor="middle" class="fx-t-b">Hashprice ↓</text><text x="95" y="193" text-anchor="middle" class="fx-t-sm">margins thin again</text>
<line x1="170" y1="57" x2="262" y2="57" class="fx-line" marker-end="url(#mining-economics-en-ah2)"/>
<line x1="415" y1="57" x2="507" y2="57" class="fx-line" marker-end="url(#mining-economics-en-ah2)"/>
<line x1="585" y1="84" x2="585" y2="147" class="fx-line" marker-end="url(#mining-economics-en-ah2)"/>
<line x1="510" y1="177" x2="418" y2="177" class="fx-line" marker-end="url(#mining-economics-en-ah2)"/>
<line x1="265" y1="177" x2="173" y2="177" class="fx-line" marker-end="url(#mining-economics-en-ah2)"/>
<text x="340" y="126" text-anchor="middle" class="fx-t-sm">the loop runs in reverse when price falls or the subsidy halves</text>
</svg>
<figcaption>Figure 2 · Difficulty follows price with a lag. The pot of new coins is fixed, so extra hashrate cannot mint extra bitcoin; it only raises the difficulty until margins are thin again.</figcaption>
</figure>

> [!THINK] The bitcoin price doubles overnight and stays there. What happens to Carol's profit this week, and one year later?
> Predict both before revealing.
> ---
> This week Carol's USD hashprice doubles: difficulty has not moved yet, so every machine earns twice as many dollars. Old, inefficient machines that were switched off become profitable and come back online within days. Over the following months, factories ship new machines, hashrate climbs and retargets raise the difficulty. A year later Carol's margin has been largely competed away; the network is more secure, but the typical miner is back to a thin profit.

## @mechanics
### ① Revenue: the hashprice formula

For a unit of hashrate, daily revenue is its share of the daily pot:

$$
\text{hashprice} = \frac{(\text{subsidy} + \bar f) \times 144 \times P}{H}
$$

- $\text{subsidy}$: new coins per block, 3.125 BTC until block 1,050,000 ([[supply]]);
- $\bar f$: average fees per block, in BTC;
- $144$: blocks per day;
- $P$: the bitcoin price in USD (set $P = 1$ to get the hashprice in BTC);
- $H$: network hashrate, in the unit you want to price (TH/s or PH/s).

> [!EXAMPLE] Hashprice in September 2026
> With $\bar f = 0.022$ BTC and $H = 900{,}000$ PH/s:
> $$\frac{3.147 \times 144}{900{,}000} \approx 5.0 \times 10^{-4}\ \text{BTC per PH/s per day}$$
> That is about 50 sats per TH/s per day. At the course's illustrative price of USD 100,000 per BTC it would be about USD 50 per PH/s per day. The published market figure was lower, roughly USD 30–40, because the real price at the time sat below that round illustration. The BTC figure, which does not depend on price, matches the published 0.000502 BTC per PH/s per day almost exactly.

A miner with hashrate $h$ earns $h \times \text{hashprice} \times (1 - f_{\text{pool}})$, where $f_{\text{pool}}$ is the pool fee from [[mining-pools]].

> [!DEEP] Pools price hashrate from difficulty, not from “H”
> Nobody can measure $H$ directly; it is estimated from block times, and estimates disagree (as of Sept 2026, about 0.8–0.95 ZH/s depending on the source). What pools actually use is the difficulty: one hash is a block with probability about $1/(D \times 2^{32})$. So the expected revenue per TH/s per day is $\dfrac{10^{12} \times 86{,}400 \times 3.147}{D \times 2^{32}}$ BTC. With $D = 1.3276 \times 10^{14}$ that gives about 48 sats, close to our 50-sat estimate. This is why FPPS payouts move in steps at each retarget.

::demo[mining-economics-hashprice]

### ② Costs: efficiency, electricity and the breakeven price

A machine's **efficiency** $\varepsilon$ is measured in joules per terahash (J/TH). Since a watt is a joule per second, $\varepsilon$ J/TH is also $\varepsilon$ watts per TH/s. As of Sept 2026:

| Machine (spec sheet) | Hashrate | Efficiency |
|---|---|---|
| Antminer S23 Hydro (water-cooled, shipping since Q1 2026) | 580 TH/s | about 9.5 J/TH |
| Antminer S23 (air-cooled) | 318 TH/s | about 11 J/TH |
| Antminer S21 XP (Oct 2024) | 270 TH/s | 13.5 J/TH |
| An older machine (illustration) | ~100 TH/s | ~30 J/TH |

The best new machines sit at roughly 10–13 J/TH. The fleet actually running is less efficient on average; no reliable figure exists for the fleet average.

One TH/s running a full day uses $\varepsilon \times 24 / 1000$ kWh. Setting that cost equal to the revenue gives the **breakeven electricity price**, the power price at which the machine only just covers its electricity:

$$
c^* = \frac{\text{revenue per TH/s per day}}{24 \times \text{kW per TH/s}} = \frac{\text{hashprice}_{\text{TH}}}{24 \times \varepsilon / 1000}
$$

- $c^*$: breakeven electricity price, in USD per kWh;
- $\text{hashprice}_{\text{TH}}$: USD earned per TH/s per day;
- $\varepsilon / 1000$: kilowatts drawn per TH/s ($\varepsilon$ in J/TH).

> [!EXAMPLE] Breakeven for four machines
> With a hashprice of USD 0.040 per TH/s per day, an 11 J/TH machine uses $24 \times 0.011 = 0.264$ kWh per TH/s per day, so $c^* = 0.040 / 0.264 \approx$ USD 0.15 per kWh. Repeating for the others:
>
> | Efficiency | $c^*$ today | $c^*$ if revenue halves |
> |---|---|---|
> | 9.5 J/TH | USD 0.175 | USD 0.088 |
> | 11 J/TH | USD 0.152 | USD 0.076 |
> | 13.5 J/TH | USD 0.123 | USD 0.062 |
> | 30 J/TH | USD 0.056 | USD 0.028 |

Another way to see the same thing is the **electricity cost to mine one bitcoin**: divide the daily power cost of 1 TH/s by the BTC it earns per day ($5.0 \times 10^{-7}$ BTC). At USD 0.05 per kWh, an 11 J/TH machine spends $0.264 \times 0.05 / (5.0 \times 10^{-7}) \approx$ USD 26,000 of electricity per bitcoin mined; a 30 J/TH machine spends about USD 71,000. Same coins, nearly three times the cost. Electricity is only the largest line; pool fees, cooling, hosting, repairs, staff and financing come on top.

### ③ Capex, payback and the hardware treadmill

Machines cost money up front (**capex**), while power, rent and repairs are running costs (**opex**). The simplest profitability test is the payback time:

$$
t_{\text{payback}} = \frac{\text{capex}}{\text{daily revenue} - \text{daily opex}}
$$

- $\text{capex}$: what the machine cost, installed;
- $\text{daily revenue}$: $h \times \text{hashprice}$, after pool fee;
- $\text{daily opex}$: electricity plus other running costs per day.

> [!EXAMPLE] Carol's S23-class machine, with an assumed price tag
> Assume, for illustration only, that the 318 TH/s machine cost USD 15 per TH/s, about USD 4,800. At USD 0.05 per kWh it clears about USD 8.5 a day (from the intuition section), so $t_{\text{payback}} \approx 4{,}800 / 8.5 \approx 560$ days, about 1.5 years. That assumes the hashprice stays flat. If difficulty keeps rising, or the halving arrives before payback (block 1,050,000, expected around April 2028), the daily margin drops to about USD 2 and the payback stretches much further.

This is the **hardware treadmill**. Every new generation of machines raises the difficulty for everyone, which pushes the least efficient machines below breakeven. Old machines do not break; they become uneconomic, get sold to places with cheaper power, and eventually turn into scrap. A mining business therefore bets on three uncertain things at once: the future bitcoin price, the future difficulty, and its own future power price.

> [!WARN] Not investment advice
> The prices and costs in this lesson are illustrations for understanding the mechanism. Real mining returns depend on hardware prices, contracts, taxes, downtime and above all on the future bitcoin price and difficulty, none of which anyone can predict. Mining has repeatedly bankrupted operators with expensive power or heavy debt.

### ④ Halvings and fees: the four-yearly squeeze

A miner's revenue per block is

$$
R_{\text{block}}(h) = \text{subsidy}(h) + F
$$

- $\text{subsidy}(h)$: set by the block height $h$, halving every 210,000 blocks;
- $F$: the fees of the transactions in that block.

With $\text{subsidy} = 3.125$ and $F \approx 0.022$ BTC, fees are $0.022 / 3.147 \approx 0.7\%$ of revenue. That matches the chain: over the 1,008 blocks up to height 968,645, fees were 22.19 BTC out of 3,172.19 BTC paid to miners, **0.70%**. Other trackers put the fee share at a 10-year low in 2026, with a low of 0.52% in April.

At block 1,050,000 the subsidy drops to 1.5625 BTC. If fees and price stayed the same, revenue per block would fall from 3.147 to 1.585 BTC, a cut of about **49.6%**. Every machine's breakeven power price halves overnight, as the right-hand column of the table in ② shows. The least efficient machines switch off, hashrate dips, the next retarget lowers the difficulty, and the survivors' hashprice partly recovers. How far hashrate falls depends on price and fees at the time, which no one knows in advance.

> [!HISTORY] The day fees beat the subsidy
> On 2024-04-20 the fourth halving hit at block 840,000, the same block in which the Runes token protocol launched. That single block paid **37.7 BTC in fees**, more than ten times its new 3.125 BTC subsidy, and for that day fees were about 75% of all miner revenue. It was a spike driven by a token launch, not a new normal: by 2026 fees had fallen back under 1% of revenue. Whether fees can eventually replace the subsidy is the subject of [[security-budget]].

### ⑤ Energy: how much, from where, and the debate

Total power follows from two numbers:

$$
\text{power} = H \times \bar\varepsilon
$$

- $H$: network hashrate in TH/s (900 EH/s = $9 \times 10^{8}$ TH/s);
- $\bar\varepsilon$: the fleet's average efficiency in J/TH, i.e. watts per TH/s.

> [!EXAMPLE] A floor and a range
> **Floor:** even if every machine were a best-in-class 10 J/TH unit, $9 \times 10^8 \times 10 = 9 \times 10^9$ W = 9 GW, or about $9 \times 8{,}760 / 1000 \approx 79$ TWh a year.
> **Range:** the real fleet is older. If its average is 15–25 J/TH, power is 13.5–22.5 GW, roughly 120–200 TWh a year. For scale, the world uses on the order of 30,000 TWh of electricity a year, so that is a few tenths of a percent. Each block, at 9–22.5 GW for 600 seconds, uses roughly 1.5–3.8 GWh.

::demo[mining-economics-energy]

The energy use is real and large, and people disagree strongly about what it means. Both sides have serious arguments.

**The critics' case.** The absolute number is comparable to the electricity use of a mid-sized country. Where miners use fossil-heavy grids, that means real emissions. Machines become uneconomic within a few years and cannot be repurposed, which creates electronic waste. Large sites can bring noise and strain local grids. And to a skeptic, spending that much energy on securing a ledger is simply not worth it.

**The defenders' case.** The energy *is* the security: it is what an attacker would have to outspend to rewrite history ([[fifty-one]]). Miners are unusually **flexible**: they can be built anywhere with a network connection and can switch off within minutes. So they gravitate to power nobody else wants: remote hydro in wet seasons, flared or stranded gas, and wind and solar surpluses that would otherwise be curtailed. Some grids pay large miners to shut down during demand peaks, turning them into a kind of shock absorber. Waste heat can be reused. And “energy per transaction” is a misleading metric: mining energy scales with miner *revenue*, not with the number of transactions, and one on-chain transaction can settle many off-chain payments.

**What is actually known.** The total follows from hashrate and efficiency, so its order of magnitude is solid. The energy *mix* is not: estimates of the renewable share vary widely between sources and methods, so treat any single percentage with caution. What economics does guarantee is the direction: as the subsidy halves, the revenue that pays for this energy halves too, unless price or fees rise.

## @analogy
Picture a **gold field where the river washes down exactly 450 ounces of gold a day**, no matter how many prospectors show up. The amount is written into the laws of the valley.

Every prospector brings pumps that run on fuel (electricity). Each prospector's share of the daily gold is proportional to how much water they sift (hashrate). When gold prices rise, newcomers flood in with bigger pumps. The daily 450 ounces don't grow; each prospector's slice just gets thinner. The prospectors with cheap fuel and efficient pumps keep going. Those paying top price for fuel pack up. Every four years the valley's law halves the daily gold, and another wave of prospectors leaves.

The analogy explains why margins stay thin, why efficiency and cheap power decide who survives, and why the halving is a stress test.

Where it breaks: in a real gold field, more prospectors eventually do find more gold, and gold can be mined out. Bitcoin's issuance is fixed by the protocol regardless of effort; extra effort only raises the difficulty. And the prospectors' spending is not wasted from the system's point of view: it is exactly what makes the gold's ownership records so costly to forge.

## @misconceptions
- **“More miners means more bitcoin gets created.”** — Issuance is fixed by block height: 3.125 BTC per block now. Extra hashrate only raises the difficulty so that blocks still come about every 10 minutes.
- **“Bitcoin's energy use grows with the number of transactions.”** — Energy use is driven by what miners are paid (subsidy plus fees, times the price) compared with their power costs. A block with 4,000 transactions takes the same hashing as an empty one.
- **“Miners get rich because they print money.”** — Competition pushes hashprice toward the costs of the marginal miner. Operators with expensive power or heavy debt are the first to go bust when price falls or the subsidy halves.
- **“The next halving will make all mining unprofitable and hashrate will collapse.”** — The halving pushes the least efficient machines below breakeven; they switch off, the difficulty adjusts downward, and the rest earn more per hash. The size of the dip depends on price and fees, which nobody can forecast.
- **“Mining is either pure waste or entirely green.”** — The total energy is large and solidly estimated; the mix is uncertain. Miners do seek stranded and curtailable power, and some still run on fossil-heavy grids. Both facts are true at the same time.

## @takeaways
- Miners share a daily pot of about $144 \times (\text{subsidy} + \text{fees})$, now ≈ 453 BTC. Split by hashrate, that is the **hashprice**: about 0.0005 BTC per PH/s per day (≈ 50 sats per TH/s) as of Sept 2026.
- Costs are mostly electricity: a machine at $\varepsilon$ J/TH uses $\varepsilon \times 24 / 1000$ kWh per TH/s per day. Breakeven power price $c^* = \text{hashprice}_{\text{TH}} / (24\,\varepsilon/1000)$: about USD 0.15/kWh for an 11 J/TH machine today.
- Difficulty follows price with a lag, so margins get competed away; efficiency and cheap power decide who survives.
- Fees are only ≈ 0.7% of revenue now, so the 2028 halving cuts miner revenue by about half unless price or fees rise.
- Energy use is roughly hashrate × fleet efficiency: at least ~9 GW, plausibly 13–23 GW. The debate over its value is real; the flexible, location-independent nature of mining load is a genuine part of it.

## @quiz
1. The network runs at 900,000 PH/s, and each block pays 3.125 BTC plus 0.022 BTC in fees. About how much does 1 PH/s earn per day?
   - [ ] About 0.05 BTC
   - [x] About 0.0005 BTC
   - [ ] About 3.147 BTC
   - [ ] About 0.000005 BTC
   > The whole network earns $144 \times 3.147 \approx 453$ BTC a day; one PH/s gets $1/900{,}000$ of it, about $5 \times 10^{-4}$ BTC.
2. A machine runs at 11 J/TH and the hashprice is USD 0.040 per TH/s per day. Roughly what electricity price makes it break even?
   - [ ] USD 0.04 per kWh
   - [ ] USD 0.44 per kWh
   - [x] USD 0.15 per kWh
   - [ ] USD 0.011 per kWh
   > Per TH/s it uses $24 \times 0.011 = 0.264$ kWh a day, so $c^* = 0.040 / 0.264 \approx 0.15$. Confusing J/TH with kWh leads to the wrong options.
3. Power costs USD 0.05 per kWh. After the next halving, with price, fees and difficulty unchanged, which machine stops covering its electricity?
   - [ ] The 9.5 J/TH machine
   - [ ] The 11 J/TH machine
   - [ ] The 13.5 J/TH machine
   - [x] The 30 J/TH machine
   > Halved revenue gives breakeven prices of about USD 0.088, 0.076, 0.062 and 0.028 per kWh. Only the 30 J/TH machine falls below USD 0.05.
4. The bitcoin price doubles and stays there. What is the most likely picture one year later?
   - [ ] Twice as many bitcoins are mined per day
   - [ ] Miners keep double profits forever, because difficulty only reacts to hashrate falls
   - [x] Hashrate and difficulty have risen, and the typical miner's margin has been largely competed away
   - [ ] Difficulty has halved to compensate
   > Higher hashprice attracts machines, hashrate rises with a lag, retargets raise the difficulty, and hashprice drifts back toward miners' costs. Issuance per day never changes.
5. Which change would, all else equal, increase Bitcoin's total mining energy use?
   - [ ] Blocks carrying more transactions at the same total fees
   - [x] Higher fees per block, or a higher bitcoin price
   - [ ] A difficulty adjustment
   - [ ] More users running full nodes
   > Energy use follows what miners are paid, in real terms, versus their power cost. More revenue attracts more hashrate; transaction count, retargets and full nodes do not.

## @further
- [Bitcoin whitepaper §6, Incentive](https://bitcoin.org/bitcoin.pdf) — Satoshi's two paragraphs on why rewards keep miners honest, and the idea of fees taking over.
- [Hashrate Index](https://hashrateindex.com/) — the hashprice chart and machine-price data that industry analysts use.
- [Hashrate Index roundup, 2026-08-10](https://hashrateindex.com/blog/hashrate-index-roundup-august-10-2026/) — a snapshot of the historically low hashprice of summer 2026.
- [mempool.space mining dashboard](https://mempool.space/mining) — live reward statistics, fee share and hashrate estimates.
- [Cambridge Bitcoin Electricity Consumption Index](https://ccaf.io/cbnsi/cbeci) — an academic estimate of mining's power draw, with its methodology and uncertainty bands.
- [learnmeabitcoin: Mining](https://learnmeabitcoin.com/technical/mining/) — a clear technical walkthrough of how mining works end to end.

## @next
Hashrate costs real money, so it can be measured in money. How much would it cost to outspend all honest miners and rewrite recent history, and what would it buy? The next lesson, [[fifty-one]], works out the attacker's odds with the whitepaper's own formula.
