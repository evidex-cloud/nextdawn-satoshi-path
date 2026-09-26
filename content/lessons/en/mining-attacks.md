---
id: mining-attacks
prereqs: game-theory, difficulty, mining-pools, timelocks
demo: mining-attacks
---

# Miner Games: Selfish Mining, Fee Sniping and Time Warps

## @hook
Without stealing a single coin, a pool with a third of the hashrate can earn more than its share: hide the blocks you find, and release them only when others catch up. This lesson derives the threshold for this “selfish mining”, $\alpha > \dfrac{1-\gamma}{3-2\gamma}$, from a state machine — then looks at two more miner games: fee sniping (re-mining a fat block) and the time warp (lying about time).

## @bridge
[[game-theory]] showed that when everyone else is honest, double-spending doesn't pay for a single miner. But double-spending isn't the only way to deviate. This lesson checks whether miners can bend the rules in subtler ways. It tests Key ② — Order (whose blocks stay on the chain) and Key ④ — Incentives (how the income is split), and it uses the retarget formula from [[difficulty]], nLockTime from [[timelocks]] and the share mechanics of [[mining-pools]].

## @intuition
### Mallory hides a block

Mallory runs a pool with 35% of the network's hashrate. One day it finds the block at height $h$ — and **doesn't broadcast it**. It quietly keeps mining on top. The rest of the network doesn't know that block exists and keeps working on height $h$ in vain.

From here, things can go several ways:

- Mallory gets lucky and finds another block: now it leads by 2. As soon as anyone else finds a block, Mallory releases both of its blocks at once. Its chain is longer, and the other miner's block is orphaned (thrown away).
- Someone else finds a block at height $h$ first. Mallory immediately releases its hidden block and the two compete across the network. Some fraction of honest miners — call it $\gamma$ — sees Mallory's block first and mines on top of it.

The key point: **honest miners waste more hashrate on doomed blocks than Mallory does.** Mallory doesn't find more blocks in total, but its *share* of the final main chain grows. Once the difficulty adjusts ([[difficulty]]), blocks come every 10 minutes again, and share equals income.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="Selfish-mining state machine">
<defs><marker id="mining-attacks-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<circle cx="80" cy="100" r="28" class="fx-ok"/><text x="80" y="105" text-anchor="middle" class="fx-t-b">0</text>
<circle cx="230" cy="100" r="28" class="fx-hl"/><text x="230" y="105" text-anchor="middle" class="fx-t-b">1</text>
<circle cx="380" cy="100" r="28" class="fx-hl"/><text x="380" y="105" text-anchor="middle" class="fx-t-b">2</text>
<circle cx="530" cy="100" r="28" class="fx-hl"/><text x="530" y="105" text-anchor="middle" class="fx-t-b">3</text>
<text x="630" y="105" text-anchor="middle" class="fx-t-b">…</text>
<circle cx="230" cy="215" r="28" class="fx-purple"/><text x="230" y="220" text-anchor="middle" class="fx-t-b">0′</text>
<path d="M104,86 Q155,55 206,86" class="fx-line-hl" marker-end="url(#mining-attacks-en-ah1)"/><text x="155" y="58" text-anchor="middle" class="fx-t-hl">α</text>
<path d="M254,86 Q305,55 356,86" class="fx-line-hl" marker-end="url(#mining-attacks-en-ah1)"/><text x="305" y="58" text-anchor="middle" class="fx-t-hl">α</text>
<path d="M404,86 Q455,55 506,86" class="fx-line-hl" marker-end="url(#mining-attacks-en-ah1)"/><text x="455" y="58" text-anchor="middle" class="fx-t-hl">α</text>
<path d="M554,86 Q590,62 615,88" class="fx-line-hl" marker-end="url(#mining-attacks-en-ah1)"/>
<path d="M506,114 Q455,140 404,114" class="fx-line" marker-end="url(#mining-attacks-en-ah1)"/><text x="455" y="148" text-anchor="middle" class="fx-t-sm">1−α: release 1</text>
<path d="M360,122 Q230,175 102,120" class="fx-line" marker-end="url(#mining-attacks-en-ah1)"/><text x="315" y="180" text-anchor="middle" class="fx-t-sm">1−α: release 2, win both</text>
<line x1="230" y1="128" x2="230" y2="185" class="fx-line" marker-end="url(#mining-attacks-en-ah1)"/><text x="222" y="174" text-anchor="end" class="fx-t-sm">1−α: tie</text>
<path d="M202,212 Q95,205 80,132" class="fx-line fx-dash" marker-end="url(#mining-attacks-en-ah1)"/><text x="270" y="252" class="fx-t-sm">all three race outcomes (α, γ(1−α), (1−γ)(1−α)) return to 0</text>
<path d="M58,118 C20,150 30,40 60,78" class="fx-line" marker-end="url(#mining-attacks-en-ah1)"/><text x="22" y="60" class="fx-t-sm">1−α</text>
</svg>
<figcaption>Figure 1 · The selfish-mining state machine. The number in each state is Mallory's private lead over the public chain; 0′ is a race between two equal branches. Orange arrows: Mallory finds a block (probability α). Grey arrows: honest miners find one (probability 1−α).</figcaption>
</figure>

> [!THINK] Once Mallory switches to selfish mining, does it find more blocks per day? If not, how can its income go up?
> Think it through before opening the answer.
> ---
> It doesn't find more — slightly fewer end up counting, since some of its own blocks die in races. But honest miners lose even more, so the main chain grows more slowly overall. Two weeks later the difficulty drops, the main chain is back to about 144 blocks a day, and Mallory's share of it has risen from 35% to about 36.7% (at $\gamma = 0$). Its income rises with it. Before that first retarget, selfish mining actually loses money.

### Two more miner games

- **Fee sniping**: if the previous block carried unusually large fees, a miner may skip building on it and instead re-mine that block to take its fees.
- **Time warp**: miners control timestamps and can fool the retarget formula into thinking time passes slowly, pushing difficulty down and down until blocks cost almost nothing.

None of the three **steals anyone's coins**, and full nodes don't reject these blocks: they break no consensus rule. They exploit gaps in **incentives and measurement**.

## @mechanics
### ① The selfish-mining rules (Eyal–Sirer, 2013)

Ittay Eyal and Emin Gün Sirer wrote the strategy down as a state machine in their 2013 paper “Majority is not Enough”. Let Mallory's hashrate share be $\alpha$. **$\gamma$ is the fraction of honest miners who, during a tie, mine on Mallory's branch** (it depends on whose block reaches them first; a better network position means a larger $\gamma$).

| Current state | Mallory finds a block (prob. $\alpha$) | Honest miners find one (prob. $1-\alpha$) |
|---|---|---|
| 0: no private blocks | hide it, go to state 1 | honest block joins the chain, stay at 0 |
| 1: lead of 1 | keep hiding, go to state 2 | release the private block at once, go to tie 0′ |
| 0′: tie race | mine one more on its own branch and release it; Mallory gets 2 | with prob. $\gamma$ it lands on Mallory's branch: 1 block each; otherwise honest miners get 2 |
| 2: lead of 2 | go to state 3 | release everything, orphan theirs; Mallory gets 2, back to 0 |
| $n \ge 3$ | go to $n+1$ | release 1 block (still ahead), go to $n-1$; that block ends up Mallory's |

Note the states $n \ge 3$: Mallory always stays at least one block ahead of the public chain, so all its blocks eventually land on the main chain, while every block honest miners find in the meantime is orphaned.

### ② Deriving the threshold: $\alpha > \dfrac{1-\gamma}{3-2\gamma}$

Solving for the stationary distribution of this Markov chain and counting Mallory's share of main-chain blocks, Eyal and Sirer obtained its **relative revenue**:

$$
R_{\text{pool}}(\alpha, \gamma) = \frac{\alpha(1-\alpha)^2\,\bigl(4\alpha + \gamma(1-2\alpha)\bigr) - \alpha^3}{1 - \alpha\,\bigl(1 + (2-\alpha)\,\alpha\bigr)}
$$

- $\alpha$: Mallory's hashrate share;
- $\gamma$: the fraction of honest hashrate that sides with Mallory in a tie, $0 \le \gamma \le 1$;
- $R_{\text{pool}}$: after the difficulty adjusts, Mallory's fraction of main-chain blocks — its share of income. For honest mining this is simply $\alpha$.

Selfish mining pays when $R_{\text{pool}} > \alpha$. Solve the equality first: multiply out the denominator, divide both sides by $\alpha$, expand and collect terms:

$$
\begin{aligned}
(1-\alpha)^2\bigl(4\alpha + \gamma(1-2\alpha)\bigr) - \alpha^2 &= 1 - \alpha - 2\alpha^2 + \alpha^3 \\
\underbrace{3\alpha^3 - 7\alpha^2 + 5\alpha - 1}_{(1-\alpha)^2(3\alpha - 1)} + \gamma\,\underbrace{(1 - 4\alpha + 5\alpha^2 - 2\alpha^3)}_{(1-\alpha)^2(1-2\alpha)} &= 0 \\
(1-\alpha)^2\,\bigl[\,3\alpha - 1 + \gamma(1 - 2\alpha)\,\bigr] &= 0
\end{aligned}
$$

For $\alpha < 1$, $(1-\alpha)^2 > 0$, so the bracket must vanish: $3\alpha - 1 + \gamma - 2\gamma\alpha = 0$, which gives

$$
\alpha^{*} = \frac{1-\gamma}{3-2\gamma}
$$

For $\alpha > \alpha^{*}$ the bracket is positive and selfish mining earns more than honest mining.

> [!EXAMPLE] Three typical values of $\gamma$
> - $\gamma = 0$ (no honest miner helps Mallory in a tie): $\alpha^* = \dfrac{1}{3}$. **Above a third of the hashrate, selfish mining pays.**
> - $\gamma = \tfrac12$ (half the honest miners see Mallory's block first): $\alpha^* = \dfrac{1/2}{2} = \dfrac14$.
> - $\gamma = 1$ (Mallory always wins ties): $\alpha^* = 0$ — it pays at any size.
>
> Plug in Mallory's 35%: at $\gamma = 0$, $R_{\text{pool}} \approx 36.7\%$, about 4.7% more income than honest mining; at $\gamma = \tfrac12$ it is about 41.6%, roughly 19% more. The main demo below reproduces these numbers block by block with a Monte-Carlo simulation; at $\alpha = 1/3, \gamma = 0$ and at $\alpha = 1/4, \gamma = 1/2$ the simulated revenue lands right on the “fair share” line.

| $\alpha$ | $\gamma = 0$ | $\gamma = 0.5$ | $\gamma = 1$ |
|---|---|---|---|
| 25% | 19.5% | 25.0% | 30.5% |
| 30% | 27.3% | 32.7% | 38.1% |
| 35% | 36.7% | 41.6% | 46.6% |
| 40% | 48.4% | 52.6% | 56.7% |

The lesson of this result: **Bitcoin's incentive compatibility is not “an honest majority is enough”; it also needs every single pool to stay well below a third.**

> [!DEEP] Real-world limits
> - **Difficulty lag.** Grunspan and Pérez-Marco (2018) showed that selfish mining loses money until the first difficulty adjustment; it only starts to pay after surviving at least one roughly two-week window.
> - **It's visible.** Selfish mining raises the stale-block rate noticeably. Bitcoin's public data have shown stale blocks to be rare, and there is no credible evidence of anyone doing this over a sustained period.
> - **$\gamma$ isn't fixed.** Nodes keep the first block they see (first-seen), and compact block relay (BIP152) spreads blocks in seconds. To raise $\gamma$, an attacker would need many well-placed nodes to win propagation races.
> - **Better strategies.** Sapirshtein, Sompolinsky and Zohar (2015) used Markov decision processes to find more aggressive variants than Eyal–Sirer's, lowering the threshold somewhat further.

### ③ Fee sniping and anti-fee-sniping nLockTime

Today every block pays a 3.125 BTC subsidy plus about 0.022 BTC in fees (as of Sept 2026), so blocks are worth nearly the same. Once fees dominate, blocks will differ a lot in value, which invites **fee sniping**: if the previous block is especially fat, a miner goes back and re-mines it.

A simplified comparison: let the sniper's hashrate share be $\alpha$, the fat block's reward $B_{\text{fat}}$, and an ordinary block's reward $\bar B$. To overtake, the sniper needs two blocks in a row, with probability about $\alpha^2$ (ignoring $\gamma$; give up on failure). Mining the next two blocks honestly earns about $2\alpha \bar B$ in expectation. Sniping pays when:

$$
\alpha^2\,(B_{\text{fat}} + \bar B) > 2\alpha\,\bar B
\quad\Longleftrightarrow\quad
B_{\text{fat}} > \bar B\left(\frac{2}{\alpha} - 1\right)
$$

- $B_{\text{fat}}$: the subsidy plus fees in the fat block being re-mined;
- $\bar B$: the subsidy plus fees of an ordinary next block;
- $\alpha$: the sniper's hashrate share.

> [!EXAMPLE] Why nobody sniped on halving day 2024
> For a pool with 25% of the hashrate the threshold is $\bar B \times (2/0.25 - 1) = 7\bar B$.
> - On an ordinary 2026 day, $\bar B \approx 3.147$ BTC, so the threshold is about 22 BTC.
> - At the fourth halving on 2024-04-20, block 840,000 paid about 37.7 BTC in fees; with the 3.125 BTC subsidy that's about 40.8 BTC — seemingly above 22 BTC.
> - But that day fees were about 75% of miner revenue, so an ordinary block that day averaged about $3.125 / 0.25 = 12.5$ BTC, and the threshold was $7 \times 12.5 = 87.5$ BTC. Mining honestly on top was lucrative too, and sniping didn't pay.

Wallets have a simple defense: set the transaction's **nLockTime to the current block height** ([[timelocks]]). Such a transaction can only enter the next block or a later one, so a sniper re-mining an old block can't stuff it in to grab its fee. Bitcoin Core and other wallets do this by default (occasionally choosing a slightly earlier height on purpose, so the wallet software isn't obvious). BIP326 proposes the same protection for Taproot spends using nSequence.

> [!ALICE] Alice's transaction lacks this protection
> The last 4 bytes of Alice's teaching transaction are `00000000`: nLockTime = 0, so any block at any height may include it. Had Alice used Bitcoin Core at height 968,645, the wallet would have written 968,645, and the transaction could only appear in block 968,646 or later. For a small transaction with a 1,045-sat fee it hardly matters; once whole blocks are made of such fees, it is the collective defense that keeps sniping unattractive.

::demo[mining-attacks-snipe]

### ④ The time-warp attack and BIP54

[[difficulty]] mentioned that the retarget formula only looks at the **first and last** timestamps of each 2016-block window, and that there is an unmeasured gap between windows (the off-by-one). The time warp exploits exactly this:

1. An attacker with majority hashrate sets every timestamp in a window except the last to the minimum allowed: just above the median of the previous 11 timestamps (median-time-past, MTP), barely moving forward.
2. The **last block** of each window gets the real time.
3. The **first block** of the next window drops back to the tiny fake time. So the measured duration of the window = real time − a fake time far in the past. It is hugely inflated, difficulty is cut, and it can be cut again every window, by up to ×¼ each time.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Timestamps during a time-warp attack">
<defs><marker id="mining-attacks-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="50" y1="210" x2="650" y2="210" class="fx-axis" marker-end="url(#mining-attacks-en-ah2)"/>
<line x1="50" y1="210" x2="50" y2="20" class="fx-axis" marker-end="url(#mining-attacks-en-ah2)"/>
<text x="640" y="230" text-anchor="end" class="fx-t-sm">block number</text>
<text x="58" y="30" class="fx-t-sm">timestamp</text>
<line x1="50" y1="200" x2="640" y2="40" class="fx-line fx-dash"/>
<text x="560" y="52" text-anchor="end" class="fx-t-sm">real time</text>
<line x1="340" y1="30" x2="340" y2="210" class="fx-grid"/>
<text x="195" y="232" text-anchor="middle" class="fx-t-sm">window k</text>
<text x="490" y="232" text-anchor="middle" class="fx-t-sm">window k+1</text>
<polyline points="60,196 330,190 332,118 350,189 620,184 622,42" class="fx-line-bad"/>
<circle cx="332" cy="118" r="5" class="fx-fill-red"/>
<circle cx="350" cy="189" r="5" class="fx-fill-red"/>
<circle cx="622" cy="42" r="5" class="fx-fill-red"/>
<text x="300" y="112" text-anchor="end" class="fx-t-bad">last block: real time</text>
<text x="360" y="176" class="fx-t-bad">next window's first block: fake time again</text>
<line x1="636" y1="182" x2="636" y2="46" class="fx-line-hl" marker-end="url(#mining-attacks-en-ah2)"/>
<text x="628" y="120" text-anchor="end" class="fx-t-hl">measured duration inflated</text>
<text x="360" y="140" class="fx-t-sm">BIP54: this drop may not exceed 2 hours</text>
</svg>
<figcaption>Figure 2 · The red line shows the attacker's timestamps. Blocks inside a window barely move forward; each window's last block jumps to real time, and the next window's first block jumps back. The retarget compares only the ends, so it “sees” every window taking a very long time.</figcaption>
</figure>

::demo[mining-attacks-timewarp]

Run it in the simulator above: hashrate stays constant, and the attack starts in window 1 (windows are numbered from 0). From window 2 on, the durations nodes measure come out at about 28 days, then 35, then 38… Each window cuts difficulty to about 0.36×, and windows get shorter and shorter. **About 40 days after the attack starts, difficulty is so low that the attacker can produce blocks almost at will**, mining years of future subsidy early. It needs majority hashrate and everyone can watch it happen, but once it starts it is very hard to unwind.

The **BIP54 Consensus Cleanup** (Poinsot, Corallo) patches it directly: the first block of a new window may not have a timestamp more than 2 hours earlier than the block before it. That jump is closed off; the measured duration can be overstated by at most about 2 hours, roughly 0.6% of a two-week window. As of Sept 2026, BIP54 has “Complete” status and also fixes worst-case validation time, 64-byte transactions and duplicate coinbases — but it has **no mainnet activation parameters**, and the Bitcoin Core implementation PR enables it only on regtest. It is not activated. Testnet4 already includes a similar time-warp protection.

### ⑤ Betrayal inside pools, and censorship

- **Block withholding**: a pool member keeps submitting shares (proof that it is working) but hides any solution that meets the full network target. The pool pays for those shares yet never receives the blocks that hashrate finds. The withholder earns less too, but it can bleed a rival pool. In “The Miner's Dilemma” (2015) Eyal showed that pools sending withholders into each other end up in a prisoner's-dilemma-like trap.
- **Censorship**: miners can refuse to include certain transactions. If only part of the hashrate censors, a transaction is merely **delayed**:

$$
\mathbb{E}[\text{wait}] \approx \frac{10\ \text{min}}{1 - c}
$$

- $c$: the fraction of hashrate that censors;
- the denominator $1 - c$: the fraction willing to include the transaction.

With $c = 50\%$ the average wait is about 20 minutes; with $c = 90\%$, about 100 minutes. To block a transaction completely, censors need a majority and must orphan every block that includes it. In 2021 a US pool briefly experimented with filtering transactions against a sanctions list, then stopped. Stratum V2's Job Declaration lets individual miners pick transactions themselves (as of Sept 2026 the first Job Declaration block on mainnet was 955,318, on 2026-06-25), moving that choice away from pool operators ([[mining-pools]]).

### ⑥ Why these attacks connect to the security budget

As of Sept 2026, fees are only about 0.7% of miner revenue, blocks are worth nearly the same, and fee sniping has almost no appeal. Selfish mining needs one pool to hold around a third of the hashrate for a long time and to sit out the difficulty lag; the largest pool has about 25%. The time warp needs a majority, and BIP54 is still waiting for activation.

But every input to these calculations drifts over time. The subsidy halves every four years, the fee share rises, block rewards become more uneven, and the pull toward sniping and cherry-picking grows. That is the question for the next lesson, [[security-budget]]; [[covenants]] also discusses why the road to activating BIP54 and other soft-fork proposals is so slow.

## @analogy
Selfish mining is like **a sneaky team in a relay race**.

Two teams race to finish each leg. When Mallory's team finishes a leg, it doesn't raise its flag; it quietly starts the next leg. The other team thinks the race is still on the old leg and keeps running a stretch that is already won. When the other team finally finishes that leg, Mallory raises two flags at once: it was ahead all along, and the rival's effort on that leg is wasted. If Mallory's team is strong enough, the gains from hiding its flag outweigh the occasional loss when it gets overtaken; whether the referee sees its flag first ($\gamma$) sets how strong it must be.

The time warp is like **a referee who checks the calendar once every two weeks** — and only looks at the page where two periods meet. A cheat tears out every page in between and writes the same day on all of them, putting the real date only on the last page of each period. The referee concludes that every period dragged on forever and keeps lowering the difficulty.

The analogy breaks in places: the real network has no referee, only nodes that each apply the same rules independently; the payoff from hiding flags only arrives after the difficulty adjusts; and the unusual stale-block rate would show everyone that someone is up to something.

## @misconceptions
- **“Attacking Bitcoin requires at least 51% of the hashrate.”** — Double-spending and the time warp need a majority, but selfish mining pays from about a third at $\gamma = 0$, and from less with a network advantage. It steals no coins, yet it earns extra income and pushes pools to consolidate.
- **“Selfish mining pays from day one.”** — Before the first difficulty adjustment it gets *fewer* main-chain blocks and loses money; it only starts to pay after surviving at least one roughly two-week window, during which its unusual stale-block rate can give it away.
- **“Fee sniping is a real threat today.”** — As of Sept 2026, fees are about 0.7% of miner revenue and blocks are worth almost the same, so sniping doesn't pay. It is a long-run risk as the subsidy shrinks, and wallets' anti-fee-sniping nLockTime is already preparing for it.
- **“The time-warp bug was fixed long ago.”** — BIP54 is “Complete”, meaning its specification is finished, not that it is active. As of Sept 2026 it has no mainnet activation parameters, so the hole still exists on mainnet — although exploiting it needs a majority of the hashrate.
- **“Miners can use these tricks to steal other people's coins.”** — None of them forges a signature; full nodes still check every rule. They change *who collects the rewards* and *how fast blocks come*, not who owns the coins.

## @takeaways
- Selfish mining hides blocks and releases them strategically so honest miners waste work; it pays when $\alpha > \dfrac{1-\gamma}{3-2\gamma}$ (1/3 at $\gamma = 0$, 1/4 at $\gamma = 1/2$).
- It only pays after the difficulty adjusts and it raises the stale rate; its real lesson is that no single pool should be too big.
- Fee sniping pays only when $B_{\text{fat}} > \bar B\,(2/\alpha - 1)$; wallets set nLockTime to the current height to discourage it.
- The time warp exploits the retarget's first-and-last timestamps and can drive difficulty down in about 40 days; BIP54 closes it with “a new window's first block may not be more than 2 hours earlier than the previous block”, not activated as of Sept 2026.
- None of these attacks steals coins, but all grow more tempting as fees become a larger share of miner revenue.

## @quiz
1. In the Eyal–Sirer model with $\gamma = 0$, what happens to a pool with 30% of the hashrate that mines selfishly?
   - [ ] Its income rises to about 38%, because it can orphan honest blocks
   - [x] Its income falls to about 27%, because it is below the 1/3 threshold
   - [ ] Its income is unchanged, because the difficulty adjustment cancels everything
   - [ ] It can double-spend any transaction
   > At $\gamma = 0$ the threshold is $\alpha^* = 1/3$. At 30% the pool loses more of its own blocks in races than it “steals” from honest miners, so its relative revenue is about 27.3% — worse than the 30% it gets by mining honestly.
2. Why does selfish mining only pay after a difficulty adjustment?
   - [ ] Because nodes reject its blocks until then
   - [x] Because it doesn't find more blocks; it makes honest miners waste more. Once the slower main chain triggers a difficulty cut, the larger share becomes larger rewards
   - [ ] Because the subsidy is only paid at difficulty adjustments
   - [ ] Because $\gamma$ only takes effect after an adjustment
   > Selfish mining makes both sides lose blocks, so the main chain grows more slowly and fewer rewards are paid per day. After difficulty drops, the chain is back to about 144 blocks a day, and Mallory's higher share turns into more income.
3. A pool has 20% of the hashrate and an ordinary block is worth about 3.15 BTC. In this lesson's simplified model, how much must the fat block be worth for sniping to pay?
   - [ ] About 6.3 BTC
   - [ ] About 15.8 BTC
   - [x] About 28.4 BTC
   - [ ] About 63 BTC
   > The threshold is $\bar B\,(2/\alpha - 1) = 3.15 \times (10 - 1) \approx 28.4$ BTC. The smaller the hashrate share, the lower the chance $\alpha^2$ of finding two blocks in a row, and the fatter the block must be.
4. What is the main reason wallets set nLockTime to the current block height?
   - [ ] To get the transaction confirmed faster
   - [ ] To allow replacing it later with RBF
   - [x] So it can't be stuffed into a re-mined old block, which shrinks the payoff of fee sniping
   - [ ] To stop selfish miners from double-spending it
   > A transaction with nLockTime equal to the current height can only enter the next block or a later one. A sniper re-mining the current height can't collect its fee, so sniping becomes a little less tempting.
5. Which statement about the time warp and BIP54 is correct as of Sept 2026?
   - [ ] A time warp needs only 1/3 of the hashrate
   - [ ] BIP54 is already active on mainnet
   - [x] It exploits the retarget's use of a window's first and last timestamps; BIP54 forbids a new window's first block from being more than 2 hours earlier than the previous block, but it is not activated
   - [ ] It drives difficulty up without limit and halts the network
   > The attacker must control almost every timestamp, i.e. hold a majority; it drives difficulty down, not up. BIP54's specification is “Complete”, but it has no mainnet activation parameters.

## @further
- [Eyal and Sirer: Majority is not Enough (arXiv 1311.0243)](https://arxiv.org/abs/1311.0243) — the original selfish-mining paper; the state machine and threshold come from here.
- [Sapirshtein et al.: Optimal Selfish Mining Strategies (arXiv 1507.06183)](https://arxiv.org/abs/1507.06183) — finds better deviations with Markov decision processes.
- [BIP54: Consensus Cleanup](https://github.com/bitcoin/bips/blob/master/bip-0054.md) — the specification that fixes the time warp and three other issues.
- [Bitcoin Optech: consensus cleanup soft fork](https://bitcoinops.org/en/topics/consensus-cleanup-soft-fork/) — history of the time-warp discussion and related fixes.
- [Carlsten et al.: On the Instability of Bitcoin Without the Block Reward](https://www.cs.princeton.edu/~arvindn/publications/mining_CCS.pdf) — fee sniping and block cherry-picking once fees dominate.

## @next
Every miner game in this lesson gets more tempting in the same direction: the smaller the subsidy, the more fees matter, and the more uneven block rewards become. The subsidy halves every four years, and fees are only about 0.7% of revenue today. The next lesson, [[security-budget]], asks: once the subsidy fades, who pays to keep this chain safe?
