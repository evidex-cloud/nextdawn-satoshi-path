---
id: fifty-one
prereqs: consensus, difficulty, block-timing, mining-pools, mining-economics
demo: fifty-one
---

# Most Work Wins: Reorgs and the 51% Attack

## @hook
Bob hands over the camera once the payment has a few confirmations. But what if the buyer is Mallory, secretly mining a rival chain in which that payment never happened? Section 11 of the whitepaper computes the odds, and they shrink roughly exponentially with every confirmation, until the attacker controls half the hashrate. Past that line, confirmations only buy time. Even then, some things stay out of the attacker's reach.

## @bridge
[[consensus]] gave every node one rule for choosing between competing chains: follow the valid chain with the most accumulated work. [[block-timing]] showed that blocks arrive at random, and [[mining-economics]] put a price on hashrate. This lesson combines all three to answer the question every merchant asks: **how many confirmations make a payment safe, and against whom?** It completes Key ② — Order, by turning “confirmations” into a number with a probability attached, and it leans on Key ④ — Incentives, because the final defense is that attacking costs more than it pays.

## @intuition
### Natural reorgs: when two blocks tie

Every so often two miners find a block at almost the same moment. Half the network hears about one first, half about the other. For a few minutes there are two valid tips. Then the next block lands on one of them; that branch now has more work, and every node switches to it. The abandoned block is called **stale**, and switching branches is a **reorganization**, or **reorg**. Transactions from the stale block go back into the mempool, and almost always reappear in the next blocks of the winning branch.

One-block reorgs happen occasionally and are harmless. They are also why a transaction with one confirmation is not yet final: its block could, in principle, still lose a tie.

### A deliberate reorg: Mallory's double-spend

Now imagine the same mechanism used on purpose. Mallory wants Bob's camera for free.

1. Mallory pays Bob 100,000 sats. Call that transaction $T$. It gets mined into block 1 of the public chain.
2. At the same time, Mallory mines **in secret** on a private branch that forks just before block 1. The private branch contains a conflicting transaction $T'$ that sends the same coins back to Mallory's own address.
3. Bob waits for $z$ confirmations, then ships the camera.
4. Mallory keeps mining. If the private branch ever gets as long as the public one (in work), Mallory publishes it. Every node reorgs to the heavier branch. $T'$ is now confirmed, $T$ is invalid because its coins are already spent, and Bob has a missing camera and no payment.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="The public chain with Bob's payment racing Mallory's private chain">
<text x="20" y="26" class="fx-t-b">Public chain (honest miners)</text>
<rect x="20" y="40" width="56" height="36" rx="6" class="fx-box2"/><text x="48" y="63" text-anchor="middle" class="fx-t-sm">before T</text>
<rect x="100" y="40" width="56" height="36" rx="6" class="fx-ok"/><text x="128" y="63" text-anchor="middle" class="fx-t-sm">T → Bob</text>
<rect x="180" y="40" width="56" height="36" rx="6" class="fx-box"/><rect x="260" y="40" width="56" height="36" rx="6" class="fx-box"/><rect x="340" y="40" width="56" height="36" rx="6" class="fx-box"/><rect x="420" y="40" width="56" height="36" rx="6" class="fx-box"/><rect x="500" y="40" width="56" height="36" rx="6" class="fx-box"/>
<line x1="76" y1="58" x2="100" y2="58" class="fx-line"/><line x1="156" y1="58" x2="180" y2="58" class="fx-line"/><line x1="236" y1="58" x2="260" y2="58" class="fx-line"/><line x1="316" y1="58" x2="340" y2="58" class="fx-line"/><line x1="396" y1="58" x2="420" y2="58" class="fx-line"/><line x1="476" y1="58" x2="500" y2="58" class="fx-line"/>
<text x="128" y="92" text-anchor="middle" class="fx-t-sm">1</text><text x="208" y="92" text-anchor="middle" class="fx-t-sm">2</text><text x="288" y="92" text-anchor="middle" class="fx-t-sm">3</text><text x="368" y="92" text-anchor="middle" class="fx-t-sm">4</text><text x="448" y="92" text-anchor="middle" class="fx-t-sm">5</text><text x="528" y="92" text-anchor="middle" class="fx-t-sm">6</text>
<text x="528" y="110" text-anchor="middle" class="fx-t-ok">Bob ships</text>
<text x="620" y="63" text-anchor="middle" class="fx-t-b">z = 6</text>
<path d="M76,64 C88,120 88,150 100,158" class="fx-line-bad fx-dash"/>
<rect x="100" y="140" width="56" height="36" rx="6" class="fx-bad"/><text x="128" y="163" text-anchor="middle" class="fx-t-sm">T′ → self</text>
<rect x="180" y="140" width="56" height="36" rx="6" class="fx-bad"/><rect x="260" y="140" width="56" height="36" rx="6" class="fx-bad"/><rect x="340" y="140" width="56" height="36" rx="6" class="fx-bad"/>
<line x1="156" y1="158" x2="180" y2="158" class="fx-line-bad"/><line x1="236" y1="158" x2="260" y2="158" class="fx-line-bad"/><line x1="316" y1="158" x2="340" y2="158" class="fx-line-bad"/>
<text x="620" y="163" text-anchor="middle" class="fx-t-bad">k = 4</text>
<text x="20" y="200" class="fx-t-b">Mallory's private chain (hidden)</text>
<text x="660" y="200" text-anchor="end" class="fx-t">gap to close: z − k = 2</text>
<text x="660" y="220" text-anchor="end" class="fx-t-sm">publish only if the private chain catches up</text>
</svg>
<figcaption>Figure 1 · The double-spend race. When Bob ships after $z = 6$ confirmations, Mallory has secretly mined $k$ blocks (here 4). Mallory must close the remaining gap of $z - k$ while the honest network keeps extending its lead.</figcaption>
</figure>

### A race the slower runner rarely wins

Each new block goes to Mallory with probability $q$, Mallory's share of the hashrate, and to the honest miners with probability $p = 1 - q$. Every Mallory block shrinks the gap by one; every honest block grows it by one. It is a race between a slow runner and a fast one, where the slow runner starts behind.

If Mallory has 10% of the hashrate, honest blocks are nine times more common than Mallory's. To make up even one block, Mallory must win *two more races than they lose* before falling hopelessly behind. The whitepaper shows the chance of ever closing a gap of $z$ blocks is $(q/p)^z$: for $q = 10\%$ that is $(1/9)^z$, which shrinks by a factor of nine with each block of lead.

> [!THINK] With 10% of the hashrate and $z = 6$, the formula above gives $(1/9)^6 \approx 1$ in 530,000. Is that Mallory's real chance of fooling Bob, or is it too high or too low?
> Think about what Mallory was doing while Bob waited.
> ---
> **Too low**, by a factor of about 130. While Bob waited for six honest blocks, Mallory was mining too, so when Bob shipped, Mallory was usually fewer than six blocks behind, and sometimes already level. Averaging over every possible head start, which is exactly what the whitepaper's full formula does, gives about 0.024%, or 1 in 4,100. Still small, but 130 times bigger.

And with **half or more** of the hashrate, everything flips. The gap now drifts *toward* Mallory, who will catch up eventually with probability 1, no matter how many confirmations Bob waits for. That is the whole meaning of “51%”: not a magic percentage of power, but the point where the race's drift changes sign.

## @mechanics
### ① “Most work”, not “longest”, and what a reorg really does

Nodes compare chains by **accumulated work**, not by number of blocks. Each block's work is the expected number of hashes needed to find it:

$$
\text{work}(b) = \frac{2^{256}}{T_b + 1} \approx D_b \times 2^{32}, \qquad \text{chainwork} = \sum_{b \in \text{chain}} \text{work}(b)
$$

- $T_b$: the target that block $b$ had to meet;
- $D_b$: its difficulty (from [[difficulty]]);
- $\text{chainwork}$: the total over every block since genesis. The valid chain with the largest total wins.

> [!EXAMPLE] How much work is one block today?
> At $D \approx 1.33 \times 10^{14}$, one block represents about $1.33 \times 10^{14} \times 4.3 \times 10^{9} \approx 5.7 \times 10^{23}$ hashes. One week of blocks (1,008 of them) is about $5.7 \times 10^{26}$ hashes. Rewriting that week means redoing all of it, and doing it faster than the honest network adds more.

Counting work instead of blocks matters: a long chain of low-difficulty blocks, say one an attacker mined in private with a fake easy target, would lose to a shorter chain with more real work. And “valid” comes first: a chain containing even one invalid block is ignored however much work it has.

During a reorg a node **disconnects** blocks back to the fork point, returning their transactions to its mempool, then **connects** the new branch's blocks. Any returned transaction that conflicts with the new branch, such as Bob's $T$ after $T'$ is confirmed, is dropped for good.

> [!HISTORY] The deepest reorgs Bitcoin has seen were repairs
> On 2010-08-15 block 74,638 exploited a value-overflow bug and created about 184 billion BTC. A fixed client appeared within about five hours; upgraded nodes rejected the bad block and mined a new branch, which overtook the bad chain at block 74,691 on 2010-08-16, a reorg of roughly 50 blocks. In March 2013 an accidental split between version 0.8 and older nodes began at block 225,430; it ended when large pools downgraded to 0.7 so that one branch pulled ahead. Both times, most-work-wins was the mechanism that let the network converge again.

### ② What a majority attacker can and cannot do

A miner with more than half the hashrate can outpace everyone else, so it controls **which valid blocks** end up in the chain and in what order. Validity itself is checked by every node ([[consensus]]), and hashrate cannot change that.

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="What a majority attacker can and cannot do">
<rect x="10" y="10" width="325" height="200" rx="12" class="fx-bad"/>
<text x="172" y="38" text-anchor="middle" class="fx-t-b">With most of the hashrate, Mallory CAN</text>
<text x="26" y="72" class="fx-t">• reverse their own recent payments</text>
<text x="26" y="98" class="fx-t">• block or delay chosen transactions</text>
<text x="26" y="124" class="fx-t">• orphan other miners' blocks and</text>
<text x="38" y="142" class="fx-t">collect all the rewards themselves</text>
<text x="26" y="168" class="fx-t">• stall the chain with empty blocks</text>
<text x="26" y="194" class="fx-t-sm">all of it visible to every node</text>
<rect x="345" y="10" width="325" height="200" rx="12" class="fx-ok"/>
<text x="507" y="38" text-anchor="middle" class="fx-t-b">…but Mallory CANNOT</text>
<text x="361" y="72" class="fx-t">• spend coins without their keys</text>
<text x="361" y="98" class="fx-t">• pay themselves more than the subsidy</text>
<text x="361" y="124" class="fx-t">• change rules such as the 21 M cap</text>
<text x="361" y="150" class="fx-t">• cheaply rewrite old history: the</text>
<text x="373" y="168" class="fx-t">cost grows with every block of depth</text>
<text x="361" y="194" class="fx-t-sm">invalid blocks are rejected at any hashrate</text>
</svg>
<figcaption>Figure 2 · A 51% attack is an attack on recent ordering. Ownership is protected by signatures and the rules by every node's own validation; neither yields to hashrate.</figcaption>
</figure>

Censorship deserves a closer look. A minority miner can only leave a transaction out of *its own* blocks; someone else will include it. A majority miner can go further and refuse to build on any block that contains the transaction, orphaning those blocks until other miners give up. That is harder to prevent than double-spending, and it is visible to everyone, which is why the response to a sustained attack of this kind would ultimately be social and economic ([[game-theory]]).

### ③ The whitepaper's §11, part 1: gambler's ruin

Model the race as the whitepaper does. Let $p$ be the honest share of hashrate and $q = 1 - p$ Mallory's share. Each new block moves Mallory's gap one step: down (Mallory found it) with probability $q$, up (honest) with probability $p$. Let $q_z$ be the probability that Mallory **ever** closes a gap of $z$ blocks.

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="Random walk of the attacker's gap with an absorbing barrier at zero">
<defs><marker id="fifty-one-en-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="60" y1="190" x2="650" y2="190" class="fx-axis" marker-end="url(#fifty-one-en-ah3)"/>
<line x1="60" y1="200" x2="60" y2="16" class="fx-axis" marker-end="url(#fifty-one-en-ah3)"/>
<line x1="60" y1="180" x2="650" y2="180" class="fx-line-bad fx-dash"/>
<text x="646" y="174" text-anchor="end" class="fx-t-bad">gap 0: caught up, Mallory publishes</text>
<text x="52" y="134" text-anchor="end" class="fx-t-sm">2</text><text x="52" y="184" text-anchor="end" class="fx-t-sm">0</text><text x="52" y="84" text-anchor="end" class="fx-t-sm">4</text><text x="52" y="34" text-anchor="end" class="fx-t-sm">6</text>
<text x="66" y="14" class="fx-t-sm">Mallory's gap (blocks behind)</text>
<text x="646" y="210" text-anchor="end" class="fx-t-sm">new blocks after Bob ships →</text>
<polyline points="60,130 100,105 140,130 180,155 220,180" class="fx-line-hl"/>
<circle cx="220" cy="180" r="6" class="fx-fill-orange"/>
<polyline points="60,130 100,105 140,80 180,105 220,80 260,55 300,80 340,55 380,30 420,55 460,30" class="fx-line"/>
<polyline points="60,130 100,155 140,130 180,105 220,130 260,105 300,80 340,105 380,80 420,55 460,80 500,55 540,30" class="fx-line fx-dash"/>
<circle cx="60" cy="130" r="5" class="fx-fill-ink"/>
<text x="250" y="150" class="fx-t-hl">a lucky run: gap 2 → 0</text>
<text x="470" y="100" class="fx-t-sm">usual outcome: the gap drifts up</text>
<text x="470" y="116" class="fx-t-sm">and never comes back</text>
</svg>
<figcaption>Figure 3 · Each step is one block: the gap falls with probability $q$ and rises with probability $p$. With $p > q$ the walk drifts upward, so only an early lucky streak ever reaches zero. The chance of that is $(q/p)^z$.</figcaption>
</figure>

Two observations give the answer.

1. **Gaps are closed one at a time.** To close a gap of $z$, Mallory must first reach $z - 1$, then $z - 2$, and so on. The walk has no memory, so each of those steps is an independent copy of “close a gap of 1”. Hence $q_z = (q_1)^z$.
2. **First-step analysis for $q_1$.** From a gap of 1, the next block either goes to Mallory (probability $q$: level, done) or to the honest side (probability $p$: the gap becomes 2, which Mallory then closes with probability $q_2 = q_1^2$).

$$
\begin{aligned}
q_1 &= q \cdot 1 + p \cdot q_1^{\,2} \\
0 &= p\,q_1^{\,2} - q_1 + q = (q_1 - 1)(p\,q_1 - q) \\
q_1 &= 1 \quad \text{or} \quad q_1 = \frac{q}{p}
\end{aligned}
$$

- $q_1$: the probability of ever closing a gap of one block;
- the second line uses $p + q = 1$ to factor the quadratic.

When $q \ge p$ the only valid root is 1: Mallory catches up for certain. When $q < p$ the walk drifts away from Mallory, the probability must be below 1, and it is the smaller root $q/p$. So:

$$
q_z = \begin{cases} 1 & \text{if } p \le q \\[4pt] \left(\dfrac{q}{p}\right)^{z} & \text{if } p > q \end{cases}
$$

- $q_z$: the probability that an attacker $z$ blocks behind ever catches up;
- $q/p$: the attacker-to-honest hashrate ratio, below 1 for a minority attacker.

> [!EXAMPLE] Gambler's ruin with numbers
> $q = 10\%$: $q/p = 1/9$, so $q_1 \approx 11\%$, $q_3 \approx 0.14\%$ and $q_6 = (1/9)^6 \approx 1.9 \times 10^{-6}$.
> $q = 30\%$: $q/p = 3/7 \approx 0.43$, so $q_6 = (3/7)^6 \approx 0.62\%$. A bigger attacker's odds shrink much more slowly with each block.

::demo[fifty-one-ruin]

### ④ The whitepaper's §11, part 2: adding Mallory's head start

Gambler's ruin assumes Mallory starts a full $z$ blocks behind. That isn't so: Mallory has been mining since $T$ was broadcast. While the honest chain found $z$ blocks, taking about $z \times 10$ minutes, Mallory's expected progress was

$$
\lambda = z \times \frac{q}{p}
$$

- $z$: honest blocks Bob waited for;
- $q/p$: Mallory's blocks per honest block, on average.

For $q = 10\%$ and $z = 6$, $\lambda = 6 \times 1/9 \approx 0.67$ blocks. The whitepaper models Mallory's actual progress $k$ as Poisson with mean $\lambda$ ([[block-timing]]). If $k \ge z$ Mallory is already level; otherwise Mallory still has to close $z - k$ blocks, with probability $(q/p)^{z-k}$. Weighting each case by its Poisson probability:

$$
P = \sum_{k=0}^{\infty} \frac{\lambda^k e^{-\lambda}}{k!} \cdot \begin{cases} (q/p)^{z-k} & k \le z \\ 1 & k > z \end{cases}
\;=\; 1 - \sum_{k=0}^{z} \frac{\lambda^k e^{-\lambda}}{k!} \left(1 - \left(\frac{q}{p}\right)^{z-k}\right)
$$

- $\dfrac{\lambda^k e^{-\lambda}}{k!}$: the Poisson probability that Mallory mined exactly $k$ blocks while Bob waited;
- $(q/p)^{z-k}$: Mallory's chance of closing what remains, from ③;
- the second form subtracts the failure cases from 1, so the sum is finite and easy to compute.

> [!EXAMPLE] One confirmation, worked by hand
> $q = 0.1$, $z = 1$, so $\lambda = 1/9 \approx 0.111$ and $e^{-\lambda} \approx 0.8948$.
> $k = 0$: $0.8948 \times (1 - 1/9) \approx 0.7954$. $k = 1$: $0.111 \times 0.8948 \times (1 - 1) = 0$.
> $P = 1 - 0.7954 \approx 0.2046$: **about 20%**, twice the naive 11%. That matches the whitepaper's table entry 0.2045873.

The whitepaper gives this as C code; here is the same algorithm in JavaScript, as used by this course's demos:

```js
function attackerSuccess(q, z) {     // whitepaper §11
  const p = 1 - q;
  if (q >= p) return 1;
  const lambda = z * (q / p);
  let sum = 1, poisson = Math.exp(-lambda);
  for (let k = 0; k <= z; k++) {
    if (k > 0) poisson *= lambda / k;
    sum -= poisson * (1 - Math.pow(q / p, z - k));
  }
  return sum;
}
```

It reproduces the paper's table digit for digit:

| $z$ | $P$ at $q = 0.1$ | $z$ | $P$ at $q = 0.3$ |
|---|---|---|---|
| 0 | 1.0000000 | 0 | 1.0000000 |
| 1 | 0.2045873 | 5 | 0.1773523 |
| 2 | 0.0509779 | 10 | 0.0416605 |
| 3 | 0.0131722 | 15 | 0.0101008 |
| 4 | 0.0034552 | 20 | 0.0024804 |
| 5 | 0.0009137 | 25 | 0.0006132 |
| 6 | 0.0002428 | 30 | 0.0001522 |
| 7 | 0.0000647 | 35 | 0.0000379 |
| 8 | 0.0000173 | 40 | 0.0000095 |
| 9 | 0.0000046 | 45 | 0.0000024 |
| 10 | 0.0000012 | 50 | 0.0000006 |

And the confirmations needed to push $P$ below 0.1%: $q = 10\%$ → 5, 15% → 8, 20% → 11, 25% → 15, 30% → 24, 35% → 41, 40% → 89, 45% → 340. The last few numbers show the phase change coming: as $q$ approaches 50%, the required wait explodes, and at 50% no finite wait is enough.

> [!DEEP] Three simplifications in §11
> (1) Mallory's head start is really negative-binomial (Mallory's blocks before the honest side's $z$-th), not Poisson. Using the exact distribution shifts the numbers somewhat, and for the small attacker shares merchants worry about most it raises them: for $q = 0.1$, $z = 6$ about $5.9 \times 10^{-4}$ instead of $2.4 \times 10^{-4}$; for $q = 0.3$, $z = 6$ about 15.6% instead of 13.2%. Meni Rosenfeld's analysis and a 2017 closed-form treatment by Grunspan and Pérez-Marco work this out in detail. (2) The formula counts a *tie* as a win for Mallory, a slightly generous assumption; in practice nodes keep the branch they saw first. (3) It assumes a fixed hashrate split and no propagation delay. None of this changes the shape: exponential decay below 50%, certainty above.

### ⑤ Confirmations in practice, and the price of an attack

The formula needs $q$, and a merchant never knows Mallory's hashrate. So in practice the question becomes economic: *how much would an attack cost, compared with what it could steal?*

To hold a share $q$ of the total, an attacker must bring hashrate

$$
h_A = \frac{q}{1 - q} \times H_{\text{honest}}
$$

- $h_A$: the attacker's own hashrate;
- $H_{\text{honest}}$: everyone else's hashrate, about 900 EH/s as of Sept 2026.

> [!EXAMPLE] What a majority would take in 2026
> For $q$ just over 50%, $h_A \approx H_{\text{honest}} \approx 900$ EH/s. With 318 TH/s machines that is about 2.8 million machines drawing about 10 GW (at 11 J/TH). At an assumed USD 15 per TH/s the hardware alone would cost over USD 13 billion, and the machines would have to be built, because there is no market anywhere near that size to rent SHA-256 hashrate from. Even valued only at the going hashprice (about USD 40 per PH/s per day), running that much hashrate is worth about $900{,}000 \times 40 / 24 \approx$ USD 1.5 million per hour.

::demo[fifty-one-cost]

The same logic sets sensible waiting times. An attempt pays only if $P(q, z) \times V$ exceeds its cost, where $V$ is the value Mallory could double-spend.

> [!ALICE] How long should Bob wait for Alice's 100,000 sats?
> The camera is worth USD 100 at the course's illustrative price. Suppose the payer were Mallory with 10% of the hashrate, about 100 EH/s. Spending ten minutes of that hashrate on a secret branch gives up honest income worth about $100{,}000\ \text{PH/s} \times 40 / 144 \approx$ USD 28,000, to win a USD 100 camera with a 20% chance at $z = 1$. No rational attacker plays that game. One confirmation is plenty for a camera; with care even zero can be acceptable for small, face-to-face sales. An exchange crediting USD 10 million is a different story, which is why large deposits wait for more confirmations.

The chain's rule of thumb, six confirmations (about an hour), comes from this table: at $q = 10\%$ it leaves about a 0.02% chance. It is a convention, not a law; the right number depends on the amount and on who might be attacking.

> [!FACT] State of play, Sept 2026
> Network hashrate is about 0.9 ZH/s (it crossed 1 ZH/s in late 2025). The top three pools produce about 61% of blocks over a recent week (see [[mining-pools]]). That concentration is a coordination risk, not a hashrate ownership fact: pools route other people's machines, and those miners can switch in minutes. No majority attack on Bitcoin has ever happened.

Smaller proof-of-work chains show what happens when an attack *is* affordable. Bitcoin Gold (May 2018) suffered double-spends against exchanges reportedly worth around USD 18 million. Ethereum Classic was hit in January 2019 (about USD 1 million, as reported by Coinbase) and again in August 2020 with reorgs thousands of blocks deep. Those chains shared their mining algorithm with far bigger networks, so an attacker could rent more hashrate than their entire honest network for a few hours. Bitcoin is the largest SHA-256 network in existence; there is no bigger reservoir to rent from.

A majority attack is also not the only way miners can misbehave. Strategies such as selfish mining can pay off with *less* than half the hashrate, and some attacks target the network layer instead of hashrate. Those are the subject of [[mining-attacks]] and [[p2p]].

## @analogy
Think of a **tug-of-war where the rope keeps getting longer**.

The honest team and Mallory pull on the same rope. Every time a team wins a round, one metre of rope moves to its side. Bob decides that a payment is safe once the honest team is $z$ metres ahead. Mallory has been pulling in secret the whole time, so Mallory may already have clawed back a few metres; the whitepaper's Poisson term accounts for that head start. From there Mallory must win back every remaining metre, while the stronger team keeps winning more rounds. The further ahead the honest team is, the more consecutive lucky rounds Mallory needs, and the chance of that falls off exponentially.

If Mallory's team is the stronger one, the picture flips: no lead is safe, because every round Mallory is more likely to win than lose. That is the 51% line.

Where the analogy breaks: in a real tug-of-war, the winner can do anything with the rope. Here, the “rope” only decides the *order* of valid transactions. Mallory can pull their own payment back, but cannot pull anyone else's coins to their side, nor print new rope. Every spectator, which is to say every node, checks each round against the rules and ignores any round that breaks them.

## @misconceptions
- **“With 51% you can steal anyone's bitcoin.”** — Spending a coin requires a valid signature from its key. An attacker can only reverse payments they made themselves and censor others; nodes reject any block that spends coins without proper signatures.
- **“With 51% you can rewrite all of history.”** — In principle, yes; in practice the cost grows with depth. Replacing a week of blocks means redoing about $5.7 \times 10^{26}$ hashes faster than the honest network adds more.
- **“The chance of a reversal is $(q/p)^z$.”** — That ignores the attacker's head start while you waited. The whitepaper's full formula is much larger: for $q = 10\%$ and $z = 6$, about $2.4 \times 10^{-4}$ instead of $1.9 \times 10^{-6}$.
- **“Six confirmations make any payment perfectly safe.”** — Six is a convention. Below 50% of the hashrate the risk shrinks exponentially with $z$, but an attacker with 40% would still succeed about half the time against six confirmations, and above 50% no number is enough.
- **“49% and 51% are nearly the same threat.”** — Below 50% the race drifts against the attacker and each confirmation multiplies the attacker's odds by $q/p$. At 50% and above the drift reverses, and success becomes certain given enough time.
- **“Nodes follow the longest chain.”** — They follow the valid chain with the most accumulated work. A long chain of easy blocks, or a heavy chain containing one invalid block, loses.

## @takeaways
- Nodes follow the **valid** chain with the most **work**; a reorg swaps recent blocks and drops any transaction that conflicts with the winning branch.
- A majority attacker controls recent *ordering*: it can reverse its own payments and censor. It cannot forge signatures, mint extra coins or change the rules.
- Gambler's ruin: an attacker with share $q < p$ closes a $z$-block gap with probability $(q/p)^z$, from $q_1 = q + p\,q_1^2$.
- The whitepaper's full answer adds the head start: $P = 1 - \sum_{k=0}^{z} \frac{\lambda^k e^{-\lambda}}{k!}\left(1 - (q/p)^{z-k}\right)$ with $\lambda = zq/p$. At $q = 10\%$, $z = 6$ gives about 0.024%.
- In practice safety is economic: a Bitcoin majority means matching about 900 EH/s of real machines, while small chains with rentable hashrate have been attacked for real.

## @quiz
1. Mallory controls 30% of the hashrate. Bob waits for 6 confirmations. About how likely is Mallory's double-spend to succeed, according to the whitepaper's full formula?
   - [ ] About 0.6%, since $(3/7)^6 \approx 0.006$
   - [x] About 13%
   - [ ] Exactly 30%, Mallory's share of the hashrate
   - [ ] 0%, because six confirmations are final
   > The Poisson-weighted formula gives $P \approx 0.132$ at $q = 0.3$, $z = 6$. The naive $(q/p)^z \approx 0.6\%$ forgets that Mallory mined in secret while Bob waited.
2. Why does the probability of catching up become 1 when $q \ge 50\%$?
   - [ ] Because nodes automatically follow the miner with most hashrate
   - [ ] Because difficulty drops for the attacker
   - [x] Because the gap now drifts toward the attacker, so any finite lead is eventually erased
   - [ ] Because the attacker can create blocks without work
   > With $q \ge p$ each block is at least as likely to shrink the gap as to grow it. In first-step analysis the only valid root of $q_1 = q + p\,q_1^2$ is then 1.
3. A miner controls 60% of the hashrate. Which of these can it **not** do?
   - [ ] Reverse a payment it made an hour ago
   - [ ] Prevent a chosen transaction from ever being confirmed
   - [x] Move coins from someone else's address to its own
   - [ ] Collect nearly all block rewards by orphaning other miners' blocks
   > Moving someone else's coins requires their signature. Blocks containing unsigned or invalidly signed spends are rejected by every node, whatever the work behind them.
4. In the formula $P = 1 - \sum_{k=0}^{z} \frac{\lambda^k e^{-\lambda}}{k!}\left(1 - (q/p)^{z-k}\right)$, what does the Poisson term represent?
   - [ ] The chance that the honest network finds $k$ blocks
   - [x] The chance that the attacker secretly mined $k$ blocks while the merchant waited for $z$ confirmations
   - [ ] The chance of a natural one-block reorg
   - [ ] The number of nodes that see the attacker's chain
   > With $\lambda = zq/p$, the Poisson term weights each possible head start $k$; the factor $(q/p)^{z-k}$ is the chance of closing the remaining gap.
5. Two branches compete: branch A has 12 blocks at low difficulty; branch B has 10 blocks whose total work is higher. Both are valid. Which do nodes follow?
   - [ ] A, because it is longer
   - [x] B, because it has more accumulated work
   - [ ] Whichever arrived first, regardless of work
   - [ ] Neither; they wait for a developer decision
   > The rule is most accumulated work among valid chains. Block count only equals work when every block has the same difficulty.
6. Why have small proof-of-work coins suffered real 51% attacks while Bitcoin has not?
   - [ ] Bitcoin's code forbids reorgs deeper than six blocks
   - [ ] Small coins use weaker signatures
   - [x] Their whole hashrate could be rented or redirected for a few hours; Bitcoin's is the largest SHA-256 network, with no bigger pool of machines to rent
   - [ ] Bitcoin miners are legally bound not to attack
   > Attack cost scales with the honest hashrate. When an attacker can briefly buy more hashrate than a chain's entire network, confirmations stop protecting it.

## @further
- [Bitcoin whitepaper, §11 Calculations](https://bitcoin.org/bitcoin.pdf) — the original race model, the C code and the tables reproduced above.
- [Meni Rosenfeld: Analysis of Hashrate-Based Double Spending](https://arxiv.org/abs/1402.2009) — refines §11 with the exact negative-binomial model and discusses realistic confirmation policies.
- [Grunspan and Pérez-Marco: Double spend races](https://arxiv.org/abs/1702.02867) — a closed-form treatment of Satoshi's calculation and its corrections.
- [Bitcoin Wiki: Majority attack](https://en.bitcoin.it/wiki/Majority_attack) — what a majority can and cannot do, in plain terms.
- [Bitcoin Wiki: Value overflow incident](https://en.bitcoin.it/wiki/Value_overflow_incident) — the 2010 bug and the deepest intentional reorg in Bitcoin's history.
- [Bitcoin developer guide: Block chain](https://developer.bitcoin.org/devguide/block_chain.html) — proof of work, forks and how nodes choose between competing chains.

## @next
The whitepaper assumes the attacker's only goal is a double-spend and that honest miners simply keep mining. What if a miner with less than half the hashrate plays strategically instead, hiding blocks or bribing others? Stage 6 first shows how nodes and their network actually carry blocks around, starting with [[p2p]]; the strategic games come back in [[game-theory]] and [[mining-attacks]].
