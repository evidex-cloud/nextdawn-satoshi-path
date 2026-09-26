---
id: game-theory
prereqs: consensus, mining-economics, fifty-one
demo: game-theory
---

# Game Theory: Why Honesty Is the Best Strategy

## @hook
No line of code forbids Carol's mining pool from quietly rewriting history. What stops it is arithmetic: **for a miner holding lots of hardware and bitcoin, honest mining pays more in expectation than cheating.** This lesson does that arithmetic — and then shows exactly where it stops working.

## @bridge
[[l2-spectrum]] closed Stage 9 with one fact: every layer 2 settles back to layer 1, and layer 1 is only as safe as its miners are honest. In [[fifty-one]] we saw what an attacker with more hashrate can and cannot do; in [[mining-economics]] we worked out what a miner earns per day. One question is left: **if miners *can* attack, why don't they usually do it?** This lesson answers with game theory. It forges Key ④ — Incentives, and it reinforces Key ② — Order: the order of transactions is hard to change mainly because changing it doesn't pay.

## @intuition
### Three ingredients: players, strategies, payoffs

Game theory studies situations where your best move depends on what others do. A game needs only three things:

- **Players**: here, the individual miners and pools — Carol's pool, for instance;
- **Strategies**: for every block, Carol can build on the latest block like everyone else (honest), or secretly start a fork to undo some payment (attack);
- **Payoffs**: how much bitcoin each choice earns in the end.

When every player has already chosen the move that is best for them *given what everyone else does*, nobody gains by changing alone. That situation is called a **Nash equilibrium**. Bitcoin is designed so that “everyone mines honestly” is such an equilibrium.

### Carol's ledger, worked out

Suppose Carol's pool has 10% of the network's hashrate. As of Sept 2026 each block pays miners about 3.125 BTC of subsidy plus about 0.022 BTC of fees — about 3.147 BTC in total.

- **Honest mining**: the network finds about 144 blocks a day, so Carol averages $0.1 \times 144 \times 3.147 \approx 45.3$ BTC. Low risk, every single day.
- **Attack**: Carol wants to reverse a payment that already has 6 confirmations. By the formula in section 11 of the whitepaper, 10% of the hashrate catches up from 6 blocks behind only about 0.024% of the time (see [[fifty-one]]). Every block Carol mines during the attempt sits on the secret fork and is thrown away if the attempt fails.

Over the same 7 blocks, honest mining earns Carol about $0.1 \times 7 \times 3.147 \approx 2.2$ BTC on average. For the attack to merely match those 2.2 BTC in expectation, the reversed payment would have to be worth **about 9,000 BTC** — and that is before counting what a visible attack would do to the price of everything Carol owns.

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="Carol's payoff matrix">
<defs><marker id="game-theory-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="420" y="24" text-anchor="middle" class="fx-t-b">What the other miners do</text>
<text x="310" y="52" text-anchor="middle" class="fx-t">Honest</text>
<text x="530" y="52" text-anchor="middle" class="fx-t">Collude to attack</text>
<text x="60" y="118" text-anchor="middle" class="fx-t">Carol</text>
<text x="60" y="136" text-anchor="middle" class="fx-t">honest</text>
<text x="60" y="218" text-anchor="middle" class="fx-t">Carol</text>
<text x="60" y="236" text-anchor="middle" class="fx-t">attacks</text>
<rect x="200" y="68" width="220" height="96" rx="8" class="fx-ok"/>
<text x="310" y="108" text-anchor="middle" class="fx-t-b">+10</text>
<text x="310" y="132" text-anchor="middle" class="fx-t-sm">normal block income (Nash equilibrium)</text>
<rect x="420" y="68" width="220" height="96" rx="8" class="fx-box2"/>
<text x="530" y="108" text-anchor="middle" class="fx-t-b">+4</text>
<text x="530" y="132" text-anchor="middle" class="fx-t-sm">others cheat, price falls, income shrinks</text>
<rect x="200" y="164" width="220" height="96" rx="8" class="fx-bad"/>
<text x="310" y="204" text-anchor="middle" class="fx-t-b">−5</text>
<text x="310" y="228" text-anchor="middle" class="fx-t-sm">fork never catches up, power wasted</text>
<rect x="420" y="164" width="220" height="96" rx="8" class="fx-box2"/>
<text x="530" y="204" text-anchor="middle" class="fx-t-b">+2</text>
<text x="530" y="228" text-anchor="middle" class="fx-t-sm">a share of the loot, holdings crash</text>
<line x1="310" y1="192" x2="310" y2="170" class="fx-line-hl" marker-end="url(#game-theory-en-ah1)"/>
<line x1="530" y1="192" x2="530" y2="170" class="fx-line-hl" marker-end="url(#game-theory-en-ah1)"/>
<text x="340" y="280" text-anchor="middle" class="fx-t-sm">orange arrows = Carol's best response: whatever the others do, “honest” wins</text>
</svg>
<figcaption>Figure 1 · A payoff matrix (only Carol's payoffs shown; illustrative units). In each column Carol prefers the top cell, so honesty is Carol's dominant strategy. The inline demo below lets you change the inputs and see when the equilibrium flips.</figcaption>
</figure>

### The stake locked inside the system

Why would Carol lose even more once an attack becomes visible? Because Carol's wealth is bet on bitcoin itself:

- **Carol's machines can only mine SHA-256.** An ASIC is useless for anything else; its value depends entirely on what bitcoin is worth and what mining it earns.
- **The coins Carol has mined and kept are priced in BTC.** An attack makes people doubt whether confirmed transactions still count. The price falls, and Carol's hardware and coins lose value together.

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="The loop through which an attack hurts the attacker">
<defs><marker id="game-theory-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="140" height="54" rx="10" class="fx-bad"/><text x="90" y="62" text-anchor="middle" class="fx-t-b">Attack</text>
<rect x="270" y="30" width="140" height="54" rx="10" class="fx-hl"/><text x="340" y="55" text-anchor="middle" class="fx-t-b">Trust damaged</text><text x="340" y="73" text-anchor="middle" class="fx-t-sm">confirmations look unsafe</text>
<rect x="520" y="30" width="140" height="54" rx="10" class="fx-hl"/><text x="590" y="62" text-anchor="middle" class="fx-t-b">Price falls</text>
<rect x="270" y="140" width="140" height="54" rx="10" class="fx-bad"/><text x="340" y="165" text-anchor="middle" class="fx-t-b">ASICs, coins lose value</text><text x="340" y="183" text-anchor="middle" class="fx-t-sm">the attacker pays</text>
<line x1="160" y1="57" x2="267" y2="57" class="fx-line" marker-end="url(#game-theory-en-ah2)"/>
<line x1="410" y1="57" x2="517" y2="57" class="fx-line" marker-end="url(#game-theory-en-ah2)"/>
<path d="M590,84 C590,150 480,167 413,167" class="fx-line" marker-end="url(#game-theory-en-ah2)"/>
<path d="M270,167 C170,167 90,140 90,87" class="fx-line fx-dash" marker-end="url(#game-theory-en-ah2)"/>
<text x="112" y="132" class="fx-t-sm">attack again?</text>
</svg>
<figcaption>Figure 2 · The backfire loop. The bigger the attacker's stake, the harder the loop bites. Rented hashrate or a short position breaks it (see mechanics ④).</figcaption>
</figure>

> [!THINK] Suppose Carol doesn't mine with owned machines but rents hashrate for a day to attack. Does the argument above still hold?
> Think it through before opening the answer.
> ---
> Much less so. Rented hashrate isn't tied to Carol's wealth; if the price falls, the owner of the machines takes the loss. So the question becomes whether that much hashrate can be rented at all. Bitcoin's network runs at about 0.9 ZH/s (as of Sept 2026) — roughly 3 million current-generation machines — and no public rental market comes anywhere near that scale. Smaller proof-of-work coins, whose majority hashrate *can* be rented, have indeed been 51%-attacked repeatedly (see [[fifty-one]]).

> [!ALICE] How many confirmations should Bob wait for the camera?
> Alice pays Bob 100,000 sats (about USD 100 at the illustrative price). To reverse it, an attacker must at least risk giving up one block's income, about 3.147 BTC — 314,700,000 sats, more than 3,000 times the payment. At that size no rational attacker bothers, and one confirmation is plenty for Bob. Only as the prize grows do you need more confirmations.

## @mechanics
### ① The attacker's income statement

Now write the intuition as a formula. During an attack, the attacker gives up honest mining income and instead takes a gamble that succeeds with probability $P$:

$$
\begin{gathered}
\mathbb{E}[\text{attack}] = P_{\text{success}} \cdot V - C
\\ \text{versus} \\
\mathbb{E}[\text{honest}] = s \times (\text{subsidy} + \text{fees}) \times n
\end{gathered}
$$

- $P_{\text{success}}$: the chance the attack succeeds. For a hashrate share $q < 50\%$ it is the whitepaper's $P(q, z)$, where $z$ is the number of confirmations the merchant waited for; for $q \ge 50\%$ it is 1;
- $V$: everything the attacker gains on success — the reversed payment plus the block rewards on the winning secret branch;
- $C$: the extra cost of attacking, here mainly the expected loss on the attacker's holdings once the attack is visible: $C = P_{\text{success}} \cdot \delta \cdot W$, where $W$ is the attacker's stake in bitcoin (machines plus coins, valued in BTC) and $\delta$ is the fraction by which the price falls;
- $s$: the attacker's hashrate share (here $s = q$); $n$: the comparison period, taken as $n = z + 1$ blocks.

> [!EXAMPLE] Mallory, with 30% of the hashrate, wants to reverse a 1,000 BTC payment
> The merchant waited for 6 confirmations. $P(0.3, 6) \approx 13.2\%$, the window is $n = 7$ blocks, and each block pays $R \approx 3.147$ BTC.
> - Honest: $0.3 \times 7 \times 3.147 \approx 6.6$ BTC.
> - Attack, ignoring devaluation: $0.132 \times (1{,}000 + 7 \times 3.147) \approx 135$ BTC. **The attack is worth 20 times as much as honesty.**
> - Attack, counting devaluation: if Mallory has a stake of $W = 10{,}000$ BTC in machines and coins, and a successful attack knocks the price down by $\delta = 20\%$, then $C = 0.132 \times 0.2 \times 10{,}000 \approx 264$ BTC, and the expected payoff becomes $135 - 264 = -129$ BTC.
>
> Conclusion: **whether an attack pays depends half on the prize and half on how much the attacker has at stake.** It is also why large payments wait for more confirmations: at $z = 12$, $P(0.3, 12)$ drops to about 2.4%.

### ② Nash equilibrium and best responses

Section 6 of the whitepaper (“Incentive”) already states the heart of this game: someone with lots of hashrate ought to find it “more profitable to play by the rules” than to attack. In game-theory terms:

- In the column where everyone else is honest, Carol's honest payoff beats the attack payoff, so honesty is Carol's **best response**;
- If honesty is every miner's best response, then “everyone honest” is a **Nash equilibrium**: nobody can profit by deviating alone.

Be clear about the **assumptions** it rests on:

1. Miners are profit-seeking and have no other goal;
2. Payoffs are ultimately valued at bitcoin's market price, which an attack pushes down;
3. Miners' stakes are long-lived (hardware, coins), not one-off;
4. Attacks are visible: a reorg leaves traces on chain;
5. Other miners don't collude with the attacker.

::demo[game-theory-matrix]

The inline demo reveals something easy to miss: if two large pools together exceed 50%, they don't need to double-spend anyone. **By simply refusing to build on other miners' blocks, they could collect 100% of the block rewards once difficulty has adjusted.** The only thing stopping them is that doing so would drive down the price and eat their stake. So “everyone honest” is an equilibrium, but **not necessarily the only one**: when stakes are small enough, “collude” can become an equilibrium too.

### ③ A majority attacker: how big is the bill?

For an attacker with more than half the hashrate, the chance of success is 1 and only the cost question remains. A rough estimate with Sept 2026 numbers:

$$
\text{machines needed} \approx \frac{H_{\text{network}}}{h_{\text{machine}}} = \frac{9 \times 10^{20}\ \text{H/s}}{3.18 \times 10^{14}\ \text{H/s}} \approx 2.8 \times 10^{6}
$$

- $H_{\text{network}}$: the network hashrate, about 0.9 ZH/s, i.e. $9 \times 10^{20}$ H/s;
- $h_{\text{machine}}$: one current air-cooled machine, e.g. the Antminer S23 at about 318 TH/s, i.e. $3.18 \times 10^{14}$ H/s.

Matching the network means building a second Bitcoin mining industry: about 2.8 million top machines. At about 11 J/TH they would draw about $9 \times 10^{8}\ \text{TH/s} \times 11\ \text{J/TH} \approx 10$ GW — the output of roughly ten large power plants. Those machines can't be bought off the shelf; chip-fabrication capacity is itself a bottleneck.

There is also the **opportunity cost**: someone who already owns that much hashrate earns about $144 \times 3.147 \approx 453$ BTC a day by mining honestly. An attack puts that income, and the value of the machines, on the table.

> [!HISTORY] GHash.io, 2014
> In mid-2014 the pool GHash.io came close to half of the network's hashrate for a while. It did not attack. Instead miners moved to other pools, and the pool publicly promised not to grow to that share again. It is incentives at work: everyone understood that merely *looking able* to attack would hurt the price — and the price pays every miner's bills.

### ④ Where the argument breaks

A game-theory conclusion is only as good as its assumptions. Known ways it fails:

- **Outside motives (a “Goldfinger attack”).** Some attackers don't care about profit; they want Bitcoin to fail — a hostile state agency, say. Kroll, Davey and Felten named this the “Goldfinger attack” in 2013. For such a player, $V$ is a political goal and the devaluation $\delta$ is the point.
- **Short selling.** If the attacker first builds a large short position in derivatives, a falling price turns from a cost into income, and the sign of $C$ flips.
- **Rented hashrate and bribes.** If the stake $W$ belongs to someone else, the loop is broken. Bonneau analyzed “bribery attacks” in 2016: the attacker posts large fees on the fork to lure profit-seeking miners into mining it.
- **A fee-dominated future.** Today the subsidy is over 99% of miner income, which keeps income smooth. Once fees dominate, a single unusually “fat” block may be worth re-mining on its own (see fee sniping in [[mining-attacks]] and [[security-budget]]).
- **Deviations short of 51%.** Even with no double-spend at all, a large pool may earn more than its share through “selfish mining”. So honesty is *not* the best response for miners of every size — the next lesson's topic.

> [!DEEP] The arithmetic of bribery
> To undo a transaction buried $z$ blocks deep, an attacker needs miners to produce $z+1$ blocks on a fork. Paying each fork block a fee slightly above a normal block's income makes following the fork look better on a narrow, short-term ledger. The total is about $(z+1) \times R$ — around 22 BTC for 6 confirmations, far below the prize of a large double-spend. It is hard to pull off in practice because miners don't only look at one block's ledger: joining a bribed fork hurts the price (the stake loop), and everyone can see it happening.

### ⑤ Focal points, costly signals and social consensus

Two more ideas explain how Bitcoin coordinates millions of strangers:

- **A Schelling point (focal point)** is the choice people converge on without talking. “21 million”, “the valid chain with the most work” and “the current consensus rules” are all Schelling points. Everyone expects everyone else to stick to them, so sticking to them is safest. Moving a Schelling point is enormously costly, which is one reason upgrades are slow (see [[governance]]).
- **A costly signal** can't be faked. Proof of work is exactly that: a block proves that someone really paid for about $D \times 2^{32}$ hashes of electricity (see [[difficulty]]). No one gets that weight just by claiming it.

If every economic incentive failed, the last line of defense is **social consensus**: node operators, exchanges and users can jointly reject an attacking chain, and in an extreme case even hard-fork to a different mining algorithm — turning the attacker's billions of dollars of SHA-256 machines into scrap overnight. It is a sword that is rarely drawn, but its existence lowers the expected payoff of a large attack. It is also a reminder that users running nodes enforce the rules ([[consensus]]); miners only order transactions.

## @analogy
Bitcoin's miners are like **bank guards who each own a large block of the bank's shares**.

Any guard could open the vault; stealing once is technically easy. But the guards' salaries, bonuses and life savings are all in the bank's stock. The moment news of a theft gets out, the stock crashes, and the cash a guard could grab would never cover the loss on that guard's own shares. So the guards not only don't steal — they keep an eye on each other. Nobody has to trust the guards' character, only their arithmetic.

The analogy breaks in instructive ways. A guard who has quietly shorted the bank's stock profits twice from a theft. A guard planted by a rival bank doesn't care about the stock at all. A temp worker with no shares isn't scared by a falling price. Bitcoin's security rests on the fact that most guards are large shareholders — which is why people watch so closely whether hashrate can be rented at scale and whether pools are too concentrated.

## @misconceptions
- **“Bitcoin's security rests on cryptography alone.”** — Cryptography stops others from stealing your coins. The safety of transaction *order* rests on economics: rewriting history costs real money and mostly backfires on the attacker.
- **“With 51% of the hashrate you can take anyone's coins.”** — No. A majority can double-spend its own coins, censor transactions and orphan others' blocks, but it cannot forge signatures or mint extra coins; full nodes reject such blocks.
- **“Game theory proves attacks will never happen.”** — It shows attacks don't pay *under specific assumptions*. Outside motives, short positions, rented hashrate and bribes all change the answer — which is why large payments wait for more confirmations and why hashrate concentration is watched.
- **“Honest mining is the best strategy for every miner.”** — No. Selfish mining shows that a large enough pool can earn more than its share by deviating. “Everyone honest” is an equilibrium, but how stable it is depends on the parameters.
- **“Bigger payments don't need more confirmations.”** — The prize $V$ grows with the amount, and so does the cost an attacker is willing to bear. Waiting longer for a large payment pushes $P_{\text{success}}$ down until the prize no longer justifies the cost.

## @takeaways
- Bitcoin makes “everyone mines honestly” a Nash equilibrium: when others are honest, a single miner who deviates only loses.
- The attacker's math is $\mathbb{E}[\text{attack}] = P_{\text{success}} V - C$, compared with honest income $s \times R \times n$ over the same period; more confirmations push $P_{\text{success}}$ down.
- ASICs can only mine bitcoin and income is priced in BTC, so an attack eats the attacker's own stake — the pivot of the whole argument.
- Outside motives, short selling, rented hashrate and bribes break that loop; a fee-dominated future changes the incentive structure.
- Schelling points and costly signals let strangers coordinate without talking; social consensus is the last line of defense after economics.

## @quiz
1. Carol's pool has 10% of the hashrate and the merchant waited for 6 confirmations. Which best explains why Carol usually doesn't attack?
   - [ ] A protocol rule forbids reorgs by miners with less than 50%
   - [x] Success is only about 0.02% likely, so the payment would have to be worth about 9,000 BTC to match honest income
   - [ ] Carol's machines cannot produce a fork longer than the current chain
   - [ ] Full nodes reject every block mined on a secret fork
   > No rule forbids reorgs; blocks from a secret fork are valid if that fork has more work. The real reason is expected value: $P(0.1, 6) \approx 0.024\%$, so for $P \cdot V$ to beat the ~2.2 BTC of honest income over the same period, $V$ must be about 9,000 BTC — before counting devaluation.
2. Two large pools together have 55% of the hashrate. They double-spend nothing; they just refuse to build on other miners' blocks. What happens?
   - [ ] Full nodes reject their blocks, since this breaks a consensus rule
   - [ ] Their income is unchanged, because difficulty adjusts instantly
   - [x] Everyone else's blocks get orphaned and the two pools collect nearly all block rewards; the main restraint is what this could do to the price
   - [ ] They lose income, because a chain with 55% of the hashrate is always shorter
   > Refusing others' blocks breaks no consensus rule, and the majority's chain becomes the chain with the most work. So a majority coalition has a direct incentive to squeeze others out; what restrains it is the damage to the price and to its own stake.
3. Which change most directly weakens the argument that an attack backfires on the attacker?
   - [ ] Merchants raise their confirmation count from 3 to 6
   - [ ] Network difficulty rises
   - [x] The attacker can rent a majority of the hashrate for a short time on a large market while shorting bitcoin
   - [ ] The subsidy halves from 3.125 BTC to 1.5625 BTC
   > The backfire loop depends on the attacker's long-lived stake in bitcoin. Rented hashrate puts the stake in someone else's hands, and a short position turns a falling price into income, so the loop breaks completely. More confirmations strengthen the defense instead.
4. Why is “21 million” called a Schelling point?
   - [ ] Because it is the only mathematically possible supply
   - [x] Because everyone expects everyone else to hold to it, people converge on it without talking, and moving it would take enormous coordination
   - [ ] Because miners voted for it
   - [ ] Because Bitcoin Core developers enforce it
   > A Schelling point is a natural focus when people can't coordinate directly. Nothing about 21 million is sacred in itself, but everyone's expectations rest on it, so leaving it would mean re-coordinating millions of people — which is exactly what makes it stable.
5. Bob sells the camera for 100,000 sats. Is waiting for just one confirmation reasonable?
   - [x] Yes: the prize for reversing it is tiny compared with the block income an attacker would at least have to risk
   - [ ] No: every payment needs at least 6 confirmations
   - [ ] No: a transaction with one confirmation isn't in a block yet
   - [ ] Yes: transactions under 100,000 sats cannot be double-spent
   > Small payments can technically be double-spent too, but the attacker must gamble at least one block's income of about 3.147 BTC — more than 3,000 times the payment. Confirmations should match the amount: the bigger the prize, the longer you wait.

## @further
- [Bitcoin whitepaper, §6 Incentive and §11 Calculations](https://bitcoin.org/bitcoin.pdf) — the original “playing by the rules pays more” argument.
- [Eyal and Sirer: Majority is not Enough (arXiv)](https://arxiv.org/abs/1311.0243) — shows honesty is not the best response for every miner; the star of the next lesson.
- [Budish: The Economic Limits of Bitcoin and the Blockchain (NBER)](https://www.nber.org/papers/w24717) — the classic economist's critique framed as attack cost versus attack gain.
- [Wikipedia: Focal point (Schelling point)](https://en.wikipedia.org/wiki/Focal_point_(game_theory)) — definition and classic examples.
- [Wikipedia: Nash equilibrium](https://en.wikipedia.org/wiki/Nash_equilibrium) — the formal definition and how to read best responses.

## @next
This lesson assumed that “deviating” means double-spending. But a pool with a third of the hashrate can steal nothing at all — just hide its blocks for a while and release them later — and still earn more than its share. The next lesson, [[mining-attacks]], takes apart selfish mining, fee sniping and the time warp with a state machine and a Monte-Carlo simulation.
