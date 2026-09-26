---
id: block-size-war
prereqs: fees, forks, governance
demo: block-size-war
---

# The Block-Size War: The Fight That Set the Direction

## @hook
From 2015 to 2017 the Bitcoin community fought for three years over one number: should the 1 MB block limit go up? On the surface it was a technical parameter. Underneath were two questions: **what must Bitcoin protect first, and who has the right to change the rules?** It ended with SegWit activating as a soft fork and the big-block side splitting off as Bitcoin Cash.

## @bridge
[[multisig]] closed the wallet stage leaning on two upgrades: SegWit made it cheaper and Taproot made it more private. This stage asks how a system that is hard to change pulled those upgrades off, starting with the fight that came before them. In [[forks]] we saw how soft and hard forks work, and in [[governance]] we drew a map of who holds which powers. This lesson is the real-world exam for both: how a constant that looks like a one-line edit turned into a civil war. It forges Key ③ — Rules (who can change them and how a change takes effect), and it touches Key ④ — Incentives: scarce block space creates the fee market ([[fees]]), and fees decide miners' long-run income.

## @intuition
### How many of Alice's payments fit in a block?

Start with a concrete sum. Alice's payment to Bob is 209 vB. A block holds about 1,000,000 vB of transactions, so

$$
\text{txs per block} \approx \frac{1{,}000{,}000\ \text{vB}}{209\ \text{vB}} \approx 4{,}785, \qquad \text{throughput} \approx \frac{4{,}785}{600\ \text{s}} \approx 8\ \text{tx/s}
$$

- $1{,}000{,}000\ \text{vB}$: a block's capacity (since SegWit it is measured in weight; see [[segwit]]);
- $209\ \text{vB}$: one ordinary 2-input, 2-output payment like Alice's;
- $600\ \text{s}$: the average time between blocks.

Eight a second is about 250 million a year. If all ~8 billion people on Earth paid on chain directly, each would get **one transaction roughly every 32 years**. That is where the argument starts: on-chain space is scarce by nature.

> [!ALICE] When space is scarce, Alice has to bid
> When blocks can't fit everyone, miners take the highest bidders first ([[mempool]]). Today Alice pays 5 sat/vB, so the fee is $5 \times 209 = 1{,}045$ sats, about USD 1 at the course's illustrative price. If everyone is scrambling for space and the rate jumps to 100 sat/vB, the same payment costs 20,900 sats, about USD 21, a fifth of the price of a USD 100 camera. At the worst of the late-2017 congestion, ordinary transfers briefly cost tens of dollars.

### Two answers

Faced with “it doesn't fit”, the community gave two very different answers:

- **The big-block camp**: make the plate bigger. 1 MB was only an early, temporary limit. Raise it to 2 MB, 8 MB, or on a schedule that keeps doubling, and more transactions fit on chain while fees fall.
- **The small-block camp**: keep the plate small and light, so anyone can verify every rule on an ordinary computer. Move frequent small payments to a layer above (what became [[lightning]]) and use the chain for final settlement.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The block-size trade-off">
<defs><marker id="bsw-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="20" width="180" height="50" rx="10" class="fx-hl"/><text x="340" y="50" text-anchor="middle" class="fx-t-b">Raise the block limit</text>
<rect x="20" y="120" width="190" height="62" rx="10" class="fx-ok"/><text x="115" y="146" text-anchor="middle" class="fx-t-b">More txs per block</text><text x="115" y="166" text-anchor="middle" class="fx-t-sm">lower fees, smoother payments</text>
<rect x="245" y="120" width="190" height="62" rx="10" class="fx-bad"/><text x="340" y="146" text-anchor="middle" class="fx-t-b">Costlier nodes</text><text x="340" y="166" text-anchor="middle" class="fx-t-sm">storage, bandwidth, sync time</text>
<rect x="470" y="120" width="190" height="62" rx="10" class="fx-bad"/><text x="565" y="146" text-anchor="middle" class="fx-t-b">Slower propagation</text><text x="565" y="166" text-anchor="middle" class="fx-t-sm">more stale blocks, big pools gain</text>
<line x1="300" y1="70" x2="140" y2="117" class="fx-line-ok" marker-end="url(#bsw-en-ah1)"/>
<line x1="340" y1="70" x2="340" y2="117" class="fx-line-bad" marker-end="url(#bsw-en-ah1)"/>
<line x1="380" y1="70" x2="545" y2="117" class="fx-line-bad" marker-end="url(#bsw-en-ah1)"/>
<rect x="300" y="205" width="330" height="36" rx="8" class="fx-box2"/><text x="465" y="228" text-anchor="middle" class="fx-t">fewer independent verifiers, trust concentrates</text>
<line x1="340" y1="182" x2="400" y2="203" class="fx-line fx-dash" marker-end="url(#bsw-en-ah1)"/>
<line x1="565" y1="182" x2="530" y2="203" class="fx-line fx-dash" marker-end="url(#bsw-en-ah1)"/>
</svg>
<figcaption>Figure 1 · One knob pulls three things. The green benefit is visible and immediate; the red costs are spread across every node and every small miner and show up years later. The two camps mostly disagreed about how to weigh the two sides.</figcaption>
</figure>

Both camps wanted Bitcoin to succeed; they ranked success differently. One put **everyone can afford to use it** first, the other **everyone can afford to check it**. The “Try it yourself” sandbox later in this lesson lays out that ledger: drag the block size and watch throughput, chain growth, a new node's sync time and the stale rate move together.

> [!THINK] Make blocks 100 times bigger and fees fall to almost nothing. Who ends up paying?
> Think about whose costs went up before revealing the answer.
> ---
> The bill moves to someone else. Transactors save on fees, while everyone running a full node pays for 100 times the disk, bandwidth and sync time, and small miners earn less because their stale rate rises. The hidden cost: once fewer people can verify the rules themselves, everyone else has to trust a few big nodes when they say “the rules haven't changed”.

## @mechanics
### ① Where 1 MB came from: a temporary patch

Bitcoin started with no block size limit. In 2010 Satoshi quietly added a line of code capping blocks at 1,000,000 bytes. The reason was simple: coins were nearly worthless, stuffing a giant block with junk cost almost nothing, and a cap stopped that attack.

> [!HISTORY] “It can be phased in”
> In October 2010, answering a question about scaling on the forum, Satoshi wrote that the limit could later be raised in phases, for example switching to a larger limit after a given block height. The big-block camp quoted this for years: 1 MB was never a design goal. The small-block camp replied that Bitcoin was a small experiment when those words were written, and that the cost of changing a consensus constant is completely different today.

The key point is that **this constant is a consensus rule**. Old nodes reject any block over 1,000,000 bytes, so turning 1 MB into 2 MB loosens the rules. That is a hard fork ([[forks]]): nodes that don't upgrade stay on the old chain. Changing one number really means every node on the network switching code at the same time.

Bigger blocks also mean a faster-growing chain. There are about $365 \times 144 = 52{,}560$ blocks a year:

$$
G_{\text{yr}} = S \times 52{,}560
$$

- $S$: the average block size;
- $G_{\text{yr}}$: new block data added per year.

> [!EXAMPLE] Yearly growth at 1 MB, 8 MB and 32 MB
> With $S = 1$ MB, $G = 52{,}560$ MB, about 52.6 GB a year; with $S = 8$ MB about 420 GB a year; with $S = 32$ MB about 1.68 TB a year, a new large disk every year. For comparison, as of Sept 2026 raw block data is about 770 GB and grows about 7 GB a month, roughly 1.6 MB per block on average (since SegWit, blocks can exceed 1 MB; see [[segwit]]).

### ② The real bill for big blocks: storage, sync, propagation

**Storage and sync.** A new node must download and verify the entire history from the genesis block the first time it starts ([[node-types]]). The chain only grows. Double the block size and you double the data every future node must download and check each year. Pruning saves the disk space, but **verifying all of history once** cannot be skipped: that is the price of “don't trust, verify”.

**Worst-case validation time.** The legacy signature-hashing algorithm has a quadratic flaw: in a transaction with $n$ inputs, every signature re-hashes nearly the whole transaction, so total work grows like $n^2$ ([[sighash]]). The bigger the block limit, the bigger the “poison transaction” an attacker can fit into one block, and validation time grows with the square. In 2015 a block containing a single transaction of almost 1 MB took nodes close to half a minute to validate. SegWit's new signature hash (BIP143) later removed the problem.

**Propagation and stale blocks.** After a miner finds a block, it takes some time $\tau$ to reach most other miners. If someone else finds a block during that window, the two blocks compete and the loser becomes a stale block whose reward vanishes. Block discovery is close to a Poisson process ([[block-timing]]), so

$$
P_{\text{stale}} \approx 1 - e^{-\tau/600}
$$

- $\tau$: seconds for the block to reach most miners;
- $600$: the average block interval in seconds;
- it is an upper bound: it counts every collision with a competing block as a loss.

Here is the twist: **a pool never competes with its own blocks**. A pool with hashrate share $\alpha$ only fears the other $1 - \alpha$, so its stale rate is $1 - e^{-(1-\alpha)\tau/600}$. Divide the two, and the big pool's revenue edge per unit of hashrate is

$$
\frac{1 - P_{\text{stale}}(\alpha)}{1 - P_{\text{stale}}(0)} = e^{\alpha\tau/600} \approx 1 + \frac{\alpha\tau}{600}
$$

> [!EXAMPLE] Why a few percent matter
> A 2013 measurement found that each extra kilobyte slowed a block's propagation by about 80 milliseconds. Extrapolated, a 1 MB block has $\tau \approx 80$ s: a small miner's stale rate is about $1 - e^{-80/600} \approx 12.5\%$, and a pool with a 30% share has an edge of about $e^{0.3 \times 80/600} = e^{0.04} \approx 1.041$, roughly 4% more revenue per unit of hashrate. Mining margins are often only a few percent, so a 4% edge is enough to push small miners out and concentrate hashrate in big pools. If propagation takes only about 4 seconds, the edge shrinks to about 0.2%.

::demo[block-size-war-stale]

Propagation technology improved a lot afterwards. Compact block relay (BIP152, 2016) sends only short transaction IDs, and each node rebuilds the block from transactions already in its own mempool, so most blocks cross the network in seconds. The big-block camp concluded that propagation was an engineering problem with engineering fixes. The small-block camp pointed out that an attacker can stuff a block with transactions nobody has seen, defeating compact blocks, so the system must be designed for the worst case.

Throughput follows an equally simple formula:

$$
\text{TPS} = \frac{S}{\bar v \times 600}
$$

- $S$: the virtual bytes a block can hold;
- $\bar v$: the average transaction size (Alice's is 209 vB).

At $S = 1{,}000{,}000$ vB that is about 8 tx/s; at 32 MB about 255 tx/s. Even that is far below what large payment networks handle every day. So both camps actually agreed that **bigger blocks alone cannot carry the world's daily payments**; they disagreed about how far to go and in what order.

### ③ Each camp's strongest arguments

In fairness, both sides had solid reasons:

| | Big-block camp at its strongest | Small-block camp at its strongest |
|---|---|---|
| Vision | The whitepaper is titled “peer-to-peer electronic cash”; 1 MB was a temporary defense | Bitcoin's unique value is that nobody can change its rules at will, which rests on many independent verifiers |
| Cost | Disks and bandwidth get cheaper every year; 2–8 MB is affordable for ordinary people | The chain never shrinks; every block added today must be verified by every future node |
| Fees | High fees drive small users to custodial wallets, which is centralization too | Long-run miner income needs a fee market ([[security-budget]]) |
| Time | Delay has a cost: merchants and users were leaving, second layers weren't ready | A contentious hard fork splits the network and sets the precedent that a coalition of companies can change the rules |
| Power | A handful of developers held a de facto veto; hard forks are a legitimate way to upgrade | Rules are enforced by each node voluntarily; no group should bypass broad consensus |

The big-block camp's warnings about fees and user experience partly came true in the late-2017 congestion, when some merchants stopped accepting bitcoin, citing fees. The small-block camp's warnings about node costs and network splits were borne out by the later history of the forked coins.

### ④ Three years of war: from XT to SegWit2x

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="Timeline of the block-size war">
<line x1="40" y1="150" x2="680" y2="150" class="fx-axis"/>
<circle cx="60" cy="150" r="6" class="fx-fill-muted"/><text x="60" y="130" text-anchor="middle" class="fx-t-b">2010</text><text x="60" y="176" text-anchor="middle" class="fx-t-sm">1 MB limit</text>
<circle cx="150" cy="150" r="6" class="fx-fill-blue"/><text x="150" y="130" text-anchor="middle" class="fx-t-b">Aug 2015</text><text x="150" y="176" text-anchor="middle" class="fx-t-sm">XT / BIP101</text>
<circle cx="220" cy="150" r="6" class="fx-fill-orange"/><text x="220" y="112" text-anchor="middle" class="fx-t-b">Dec 2015</text><text x="220" y="94" text-anchor="middle" class="fx-t-sm">Hong Kong: SegWit plan</text>
<circle cx="290" cy="150" r="6" class="fx-fill-blue"/><text x="290" y="176" text-anchor="middle" class="fx-t-b">2016</text><text x="290" y="194" text-anchor="middle" class="fx-t-sm">Classic · HK roundtable</text>
<circle cx="360" cy="150" r="6" class="fx-fill-orange"/><text x="360" y="130" text-anchor="middle" class="fx-t-b">Nov 2016</text><text x="360" y="112" text-anchor="middle" class="fx-t-sm">SegWit signaling opens</text>
<circle cx="425" cy="150" r="6" class="fx-fill-orange"/><text x="425" y="176" text-anchor="middle" class="fx-t-b">Mar 2017</text><text x="425" y="194" text-anchor="middle" class="fx-t-sm">BIP148 UASF</text>
<circle cx="485" cy="150" r="6" class="fx-fill-blue"/><text x="485" y="130" text-anchor="middle" class="fx-t-b">May 2017</text><text x="485" y="94" text-anchor="middle" class="fx-t-sm">New York Agreement</text><text x="485" y="112" text-anchor="middle" class="fx-t-sm">SegWit2x</text>
<circle cx="545" cy="150" r="7" class="fx-fill-red"/><text x="545" y="176" text-anchor="middle" class="fx-t-b">Aug 1</text><text x="545" y="194" text-anchor="middle" class="fx-t-sm">BCH splits</text>
<circle cx="600" cy="150" r="7" class="fx-fill-green"/><text x="600" y="130" text-anchor="middle" class="fx-t-b">Aug 24</text><text x="600" y="112" text-anchor="middle" class="fx-t-sm">SegWit active</text>
<circle cx="655" cy="150" r="6" class="fx-fill-muted"/><text x="655" y="176" text-anchor="middle" class="fx-t-b">Nov 2017</text><text x="655" y="194" text-anchor="middle" class="fx-t-sm">2X called off</text>
<text x="40" y="250" class="fx-t-sm">blue: hard-fork attempts to raise the limit · orange: the SegWit route · red: chain split · green: activation</text>
<text x="40" y="272" class="fx-t-sm">heights: first BCH-only block 478,559; SegWit locked in at 479,808, active at 481,824</text>
</svg>
<figcaption>Figure 2 · The main milestones. Notice how crowded August 2017 is: in the same month one chain became two, and the original chain activated SegWit.</figcaption>
</figure>

- **August 2015, Bitcoin XT.** Gavin Andresen and Mike Hearn released an alternative client implementing BIP101: an 8 MB limit, doubling every two years. It needed 750 of 1,000 consecutive blocks to signal support and never got there.
- **December 2015, the Hong Kong scaling workshop.** Pieter Wuille proposed SegWit as a soft fork: move signatures out of the part of the block that old nodes see, fixing transaction malleability and raising capacity at the same time. Core developers then published a roadmap: SegWit first, then second layers.
- **2016, Bitcoin Classic and the Hong Kong roundtable.** Classic proposed going straight to 2 MB (BIP109). In February some miners and some Core developers met in Hong Kong and informally agreed: release SegWit first, then propose a hard fork to about 2 MB. The second half never materialized, and mistrust deepened.
- **From November 2016, SegWit waits for signals.** Under BIP9, 95% of the blocks in one 2016-block window must signal before lock-in:

$$
\lceil 0.95 \times 2016 \rceil = 1{,}916\ \text{blocks}
$$

  Here $0.95$ is the threshold and $2016$ the blocks in one difficulty period. Signaling hovered around 30% for months. With just 6% of hashrate refusing, that road was blocked.
- **March 2017, BIP148 user-activated soft fork (UASF).** Its proponents announced that from 1 August 2017, BIP148 nodes would reject every block not signaling for SegWit. This was users pushing back with “my node won't accept your blocks”. The risk was just as large: if most hashrate didn't follow, the chain would split.
- **May 2017, the New York Agreement (SegWit2x).** A group of companies and pools signed a deal: activate SegWit at an 80% threshold, then hard-fork to 2 MB (the implementation scheduled it for November 2017). BIP91 then set a threshold of 269 of 336 blocks (about 80%); once it locked in during July, miners began rejecting blocks that didn't signal for SegWit, so BIP148's and BIP91's demands now coincided.
- **1 August 2017, the Bitcoin Cash fork.** Those rejecting the SegWit route went their own way from block 478,559: an 8 MB limit, no SegWit, and added replay protection.
- **24 August 2017, SegWit activates at block 481,824** (locked in on 9 August at 479,808).
- **8 November 2017, the hard-fork half of SegWit2x is called off.** Its organizers conceded they lacked sufficient consensus.

### ⑤ Who decided the outcome?

There are several accounts of why SegWit finally activated, each with evidence:

1. **Users and economic nodes decided.** The BIP148 threat put miners in a bind: refuse to signal and they might mine, after 1 August, a chain that exchanges and users would not accept.
2. **Miner coordination decided.** What actually pushed the threshold over was BIP91, enforced by New York Agreement signatories; miners chose a compromise they could live with.
3. **The market decided.** Around the forks, exchanges priced the competing chains separately, and prices exposed everyone's real preferences; by November, SegWit2x's backers found they could not take users and exchanges with them.

All three can be true at once. The lasting consensus from the war: **miners signal, but cannot change the rules alone; a hard fork without broad consensus is not an “upgrade” but a new coin.** Names and code can be copied; the economic majority's acceptance cannot. For each side's own telling, read Jonathan Bier's *The Blocksize War* (2021), written from the small-block side, and Roger Ver and Steve Patterson's *Hijacking Bitcoin* (2024), written from the big-block side.

> [!FACT] As of Sept 2026
> Raw block data is about 770 GB and grows about 7 GB a month; no soft fork has activated since Taproot (November 2021). In August 2026 another user-activated soft fork, BIP-110 (which would have restricted on-chain data), drew only about 2.53% signaling during its mandatory-signaling window; its chain produced two blocks and stalled, while about 99.85% of hashrate stayed on Bitcoin. Set beside 2017, the lesson is that a UASF only has force when the economic majority genuinely backs it.

## @analogy
Think of Bitcoin as a small town's **public ledger**: every household keeps its own copy, and anyone can check it at any time.

One year trade picks up. A page can't hold all the entries, people queue to get recorded, and the recording fee climbs. Some propose making each page several times wider so more entries fit at once, and the queue disappears. Others object: wider pages mean every household copies several times more each year; poorer or busier households will stop keeping copies; eventually only a few wealthy households keep the full ledger, and everyone else must take their word that nothing was altered. Their plan is to keep the main ledger slim, record everyday small dealings in notebooks passed between neighbors, and settle up in the main ledger from time to time.

After three years of arguing, some residents take a widened ledger and move out to start their own, while the original ledger adopts a more compact way of writing (SegWit) that fits more on the same paper.

The analogy fails in two places. First, real disks and networks get cheaper every year, so the cost of “wider pages” falls over time, which is one of the big-block camp's strongest points. Second, the neighbors' notebooks are not free: they carry their own trust assumptions and technical limits, which [[l2-spectrum]] compares one by one.

## @misconceptions
- **“The small-block camp opposed any increase in capacity.”** — No. SegWit itself was a capacity increase: today's average block is about 1.6 MB, above the old 1 MB. The dispute was about how to increase it, who decides, and whether a hard-fork split was worth the risk.
- **“The big-block camp only cared about miners' profits.”** — Unfair. Many sincerely believed Bitcoin should be cash for everyday payments, and their warning that high fees would drive users away partly came true in the late-2017 congestion.
- **“Hashrate votes decided the upgrade.”** — Miner signaling is a coordination tool. New York Agreement signatories once claimed most of the hashrate, yet the SegWit2x hard fork still collapsed: a chain that users and exchanges don't follow is worthless.
- **“SegWit just raised the block limit to 4 MB.”** — The limit is 4 million weight units, not 4 MB. How many bytes fit depends on the share of witness data; real full blocks are roughly 1.6–2 MB ([[segwit]]).
- **“Code can prove which chain is the real Bitcoin.”** — Code can be copied and names reused. Which chain is called Bitcoin is decided by the choices of users, exchanges, merchants and node operators: it is a question of social consensus.

## @takeaways
- The block size is a consensus rule: raising it is a hard fork, and old nodes reject the new large blocks.
- Bigger blocks buy throughput and lower fees at the cost of pricier nodes, slower propagation and more concentrated mining, so fewer people can verify the rules themselves.
- The stale rate is about $1 - e^{-\tau/600}$ and a big pool's revenue edge is about $e^{\alpha\tau/600}$, so slow propagation systematically favors big pools.
- The 2017 outcome: SegWit activated as a soft fork, the big-block camp forked off BCH, and SegWit2x was called off.
- The war established a lesson: miners signal but cannot change rules alone; a hard fork without broad consensus only creates a new coin.

## @quiz
1. If the average block were 8 MB, roughly how fast would the chain grow per year?
   - [ ] about 52 GB
   - [ ] about 84 GB
   - [x] about 420 GB
   - [ ] about 4.2 TB
   > $G = S \times 52{,}560 = 8 \times 52{,}560 \approx 420{,}000$ MB, about 420 GB. 52 GB is the 1 MB figure, and 84 GB is close to today's actual growth.
2. When block propagation slows down, why do big pools gain over small miners?
   - [ ] Because big pools always have more bandwidth
   - [x] Because a pool never competes with its own blocks, it only fears the rest of the hashrate and has a lower stale rate
   - [ ] Because the protocol gives big pools' blocks priority
   - [ ] Because difficulty adjustment is easier on big pools
   > A pool with share $\alpha$ only fears the other $1-\alpha$ of hashrate; its stale rate $1 - e^{-(1-\alpha)\tau/600}$ is lower and its edge is about $e^{\alpha\tau/600}$. It may also have better bandwidth, but the structural edge remains even with equal bandwidth.
3. Why did going from 1 MB to 2 MB need a hard fork, while SegWit could be a soft fork?
   - [ ] Because SegWit added no capacity at all
   - [ ] Because miners agreed to SegWit but not to 2 MB
   - [x] Because blocks over 1 MB are invalid to old nodes, while SegWit puts witness data where old nodes don't see it, so the blocks they see still fit in 1 MB
   - [ ] Because soft forks need no node upgrades while hard forks need miner upgrades
   > Loosening a rule makes old nodes reject the new blocks, which is a hard fork. SegWit only tightens rules: old nodes receive blocks with the witness stripped, which still obey the old 1 MB rule.
4. What was the core mechanism of BIP148 (the UASF)?
   - [ ] Miners vote on the block size with hashrate
   - [x] From 1 August 2017, nodes running it rejected blocks that did not signal for SegWit
   - [ ] It raised the block limit straight to 2 MB
   - [ ] It discounted SegWit transactions to attract users
   > BIP148 was user nodes pressuring miners: blocks without the SegWit signal were invalid in their eyes. Its power depended on how many economic nodes truly ran it, which is also why BIP-110 failed in 2026.
5. How did the New York Agreement (SegWit2x) end?
   - [ ] Both SegWit and the 2 MB hard fork happened as planned
   - [ ] SegWit was dropped and the 2 MB hard fork happened
   - [x] SegWit activated in August 2017; the 2 MB hard-fork half was called off in November
   - [ ] It led to the creation of Bitcoin Cash
   > The SegWit half was carried out through BIP91 and activated in August; the hard-fork half was called off by its organizers on 8 November for lack of support from users, exchanges and developers. BCH was a separate fork launched by another group on 1 August.

## @further
- [BIP101: increase maximum block size (the XT proposal)](https://github.com/bitcoin/bips/blob/master/bip-0101.mediawiki) — the most complete technical plan of the big-block route: start at 8 MB, double every two years.
- [Bitcoin Core: capacity increases statement (2015)](https://bitcoincore.org/en/2015/12/21/capacity-increase/) — the small-block route's program: SegWit first, then second layers.
- [BIP148: mandatory SegWit signaling UASF](https://github.com/bitcoin/bips/blob/master/bip-0148.mediawiki) — the user-activated soft fork in its original words, just a few pages.
- [BIP91: locking in SegWit at an 80% threshold](https://github.com/bitcoin/bips/blob/master/bip-0091.mediawiki) — the mechanism the New York Agreement actually used.
- [BIP152: compact block relay](https://github.com/bitcoin/bips/blob/master/bip-0152.mediawiki) — the protocol change that cut block propagation times dramatically.
- [Bitcoin Wiki: block size limit controversy](https://en.bitcoin.it/wiki/Block_size_limit_controversy) — a collection of both sides' arguments and historical material.

## @next
The small-block camp won, but its plan was itself a delicate operation: how do you move signatures out of transactions without a hard fork, and fix a long-standing bug along the way? The next lesson, [[segwit]], reproduces that bug on the real block-170 transaction and then shows how SegWit fixes it.
