---
id: mempool
prereqs: fees, tx-journey, p2p, node-types
demo: mempool
---

# The Mempool: Waiting Room, Fee Bumping and Block Building

## @hook
Between “sent” and “confirmed”, Alice's payment sits in a waiting room — in fact in tens of thousands of them, one inside every node, and no two exactly alike. The room has limited seats, so the cheapest transactions get pushed out when it fills. Miners empty it by fee rate, which turns block building into a knapsack puzzle. **Who gets the next block, and how do you jump the queue once you're already in line?**

## @bridge
In [[fees]] we priced Alice's transaction: 209 vB at 5 sat/vB. In [[p2p]] it spread across the network in seconds, and in [[node-types]] we saw that every full node checks it independently. Now we follow it into each node's **mempool**, the pool of valid transactions waiting for a block — station four of [[tx-journey]]. This lesson forges Key ④ — Incentives (a fee market for scarce block space) and Key ② — Order (which transaction goes first). It also shows Key ③ — Rules at the level of local **policy**, which [[policy-vs-consensus]] develops next.

## @intuition
### A waiting room, sorted by what you paid

Imagine the departure lounge of an airline that flies one plane every ten minutes, on average. Passengers wait, and at boarding time the crew seats them in order of **price per seat**. Nobody is served first-come-first-served, and nobody's status matters — only the bid.

That's the **mempool** (memory pool): the set of transactions a node has checked and accepted, but that aren't in a block yet. When Dave's node receives Alice's payment, it verifies it fully, stores it in memory, and relays it. The payment then waits until a miner includes it.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The mempool as a waiting room sorted by fee rate">
<text x="20" y="24" class="fx-t-b">fee rate (sat/vB)</text><text x="330" y="24" class="fx-t-b">waiting transactions (millions of vB, illustrative)</text>
<text x="96" y="54" text-anchor="end" class="fx-t">above 50</text><rect x="110" y="40" width="11" height="20" rx="3" class="fx-hl"/>
<text x="96" y="80" text-anchor="end" class="fx-t">20–50</text><rect x="110" y="66" width="29" height="20" rx="3" class="fx-hl"/>
<line x1="104" y1="92" x2="660" y2="92" class="fx-line-hl fx-dash"/><text x="660" y="87" text-anchor="end" class="fx-t-hl">≈ next block (1,000,000 vB)</text>
<text x="96" y="106" text-anchor="end" class="fx-t">10–20</text><rect x="110" y="96" width="44" height="20" rx="3" class="fx-box2"/>
<text x="96" y="132" text-anchor="end" class="fx-t">5–10</text><rect x="110" y="122" width="73" height="20" rx="3" class="fx-box2"/>
<circle cx="195" cy="132" r="6" class="fx-fill-orange"/><text x="208" y="136" class="fx-t-hl">Alice, 5 sat/vB: about 4 blocks' worth pay more</text>
<text x="96" y="158" text-anchor="end" class="fx-t">2–5</text><rect x="110" y="148" width="128" height="20" rx="3" class="fx-box2"/>
<text x="96" y="184" text-anchor="end" class="fx-t">1–2</text><rect x="110" y="174" width="220" height="20" rx="3" class="fx-box2"/>
<text x="96" y="210" text-anchor="end" class="fx-t">0.1–1</text><rect x="110" y="200" width="440" height="20" rx="3" class="fx-box2"/>
<line x1="104" y1="228" x2="660" y2="228" class="fx-line-bad fx-dash"/><text x="660" y="244" text-anchor="end" class="fx-t-bad">dynamic minimum fee: when the room is full, the cheapest are evicted</text>
</svg>
<figcaption>Figure 1 · A mempool drawn as a histogram. The top slice (about 1 M vB, since a block holds 4 M WU) leaves with the next block; everything below waits. If new, better-paying transactions keep arriving, Alice's position doesn't improve.</figcaption>
</figure>

Three things make this waiting room unusual.

**There isn't one.** Each node keeps its own mempool. Transactions reach nodes in different orders, nodes have different settings, and some transactions reach only a few of them. What mempool.space shows you is one well-connected node's view — useful, not official.

**The room has a size limit.** Bitcoin Core allows 300 MB of memory by default. When it's full, the node evicts the lowest-paying transactions and raises its entry price, the **minimum mempool fee**. A transaction evicted from most nodes isn't invalid — it simply isn't being carried anymore.

**You can change your bid after joining the line.** Alice can re-sign the payment with a higher fee (**replace-by-fee**, RBF), or anyone who receives money from that transaction can spend it in a new, generously paying “child” transaction (**child-pays-for-parent**, CPFP) that miners can only collect by including both.

> [!THINK] Alice's 1 sat/vB transaction disappears from mempool.space after two weeks. Are Alice's coins lost?
> Predict before you reveal.
> ---
> No. Nothing moved on-chain. Nodes drop transactions that have waited 14 days (Core's default expiry of 336 hours) or that are too cheap for a full mempool. Alice's two coins are still unspent in the UTXO set. Alice can rebroadcast the same transaction, or better, sign a new one with a higher fee that spends the same coins. A payment only “happens” when it's in a block.

## @mechanics
### ① Getting in: consensus checks, then policy checks

When a transaction arrives, a node asks two kinds of questions:

1. **Would it be valid in the next block?** Its inputs exist and are unspent (in the chain or in the mempool), scripts and signatures pass, it doesn't spend more than it has, and its timelocks allow it. These are consensus rules.
2. **Is it the kind of transaction this node wants to relay?** This is **policy**, set locally: the feerate must be at least `-minrelaytxfee` (0.1 sat/vB by default since Core 29.1) and at least the current minimum mempool fee; outputs must be standard script types and not dust; the transaction can't be too big; and it can't make its group of related unconfirmed transactions too big (see ④).

Only if both pass does the transaction enter the mempool and get relayed. Policy exists to protect nodes from denial-of-service and to keep future upgrades safe; different software (for example Bitcoin Core and Bitcoin Knots) sets it differently. That is the subject of [[policy-vs-consensus]].

A transaction can also *spend outputs of other unconfirmed transactions*. If Bob spends the 100,000 sats before Alice's payment is mined, Bob's transaction is a **child** of Alice's, and the two form a family that must be mined in order: parent first.

### ② A full room: eviction, a rising floor, and expiry

The 300 MB limit counts **memory used**, which is several times the transactions' serialized size. When the pool exceeds it, the node evicts the group of transactions with the lowest feerate (with descendants, since children can't stay without their parents) and sets

$$
r_{\min} = r_{\text{evicted}} + r_{\text{inc}}
$$

- $r_{\text{evicted}}$: the feerate of what was just thrown out;
- $r_{\text{inc}}$: the incremental relay feerate, 0.1 sat/vB by default;
- $r_{\min}$: the new entry price; nothing cheaper gets in.

The floor then decays so that it doesn't stay high forever after a spike. Roughly,

$$
r_{\min}(t) \approx r_{\min}(0) \times 2^{-t/12\ \text{h}}
$$

with a faster decay when the pool is less than half full.

> [!EXAMPLE] A fee spike and its aftermath
> After a burst of demand, Dave's full node evicts transactions paying 4 sat/vB, so its floor becomes $4 + 0.1 = 4.1$ sat/vB. Alice's 5 sat/vB payment is still in, but a 3 sat/vB one would be refused (by this node; it is still valid). If demand calms down, after 12 hours the floor is about $4.1 \times 2^{-1} \approx 2.05$ sat/vB, and after 24 hours about $4.1 \times 2^{-2} \approx 1.0$ sat/vB.

Transactions also leave the room when they're mined, when a block includes a conflicting transaction (a double-spend of the same coins — the loser is dropped), when they're replaced (⑤), or when they expire after 14 days.

### ③ Building a block: a knapsack, solved greedily

A miner (or pool) wants the most fees that fit in one block. Write $x_i = 1$ if transaction $i$ goes in:

$$
\begin{aligned}
\max \quad & \sum_i f_i\,x_i \\
\text{subject to} \quad & \sum_i w_i\,x_i \le 4{,}000{,}000, \\
& x_{\text{child}} \le x_{\text{parent}},\qquad x_i \in \{0, 1\}
\end{aligned}
$$

- $f_i$: the fee of transaction $i$, in sats;
- $w_i$: its weight in WU (4 × vsize);
- $4{,}000{,}000$: the consensus block weight limit (minus a small reserve the software keeps for the coinbase);
- $x_{\text{child}} \le x_{\text{parent}}$: a child can't be included without its parent.

This is the **0/1 knapsack problem**, which is hard to solve exactly for thousands of items. Miners don't try. They sort by **feerate** ($f_i / v_i$) and fill the block from the top. Why is that nearly optimal? If you could take fractions of transactions, greedy by feerate would be exactly optimal. With whole transactions, you lose at most the part of the first transaction that didn't fit:

$$
F_{\text{opt}} - F_{\text{greedy}} \le f_{\text{first skipped}}
$$

How much does greedy leave on the table? Suppose the first transaction that doesn't fit is 500 vB at 3 sat/vB, so $f = 1{,}500$ sats. A typical block in Sept 2026 collects about 0.02 BTC — 2,000,000 sats — in fees. Greedy can lose at most $1{,}500 / 2{,}000{,}000 \approx 0.08\%$, and in practice it keeps filling the leftover space with smaller transactions, so the real gap is smaller still. Transactions are tiny compared with a block, which is why the greedy answer is good enough.

Families complicate the sort. Alice's 5 sat/vB payment might be below the cut, but if Bob attaches a child paying 48.5 sat/vB, the miner can only earn the child's fee by also taking the parent. So block builders rank **packages**: a transaction together with its unconfirmed ancestors, at their combined feerate ([[fees]]):

$$
r_{\text{pkg}} = \frac{f_p + f_c}{v_p + v_c}
$$

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="Child pays for parent: a package lifts a low-fee parent">
<defs><marker id="mempool-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="30" y="30" width="620" height="120" rx="14" class="fx-ok fx-dash"/>
<rect x="60" y="55" width="230" height="70" rx="10" class="fx-hl"/><text x="175" y="80" text-anchor="middle" class="fx-t-b">Parent: Alice → Bob</text><text x="175" y="102" text-anchor="middle" class="fx-t">209 vB · 1,045 sat · 5 sat/vB</text>
<rect x="390" y="55" width="230" height="70" rx="10" class="fx-blue"/><text x="505" y="80" text-anchor="middle" class="fx-t-b">Child: Bob spends it</text><text x="505" y="102" text-anchor="middle" class="fx-t">110 vB · 5,335 sat · 48.5 sat/vB</text>
<line x1="290" y1="90" x2="386" y2="90" class="fx-line" marker-end="url(#mempool-en-ah1)"/><text x="338" y="82" text-anchor="middle" class="fx-t-sm">spends</text>
<text x="340" y="172" text-anchor="middle" class="fx-t-ok">package: 319 vB · 6,380 sat · 20.0 sat/vB — mined together or not at all</text>
</svg>
<figcaption>Figure 2 · CPFP. Neither transaction's own feerate matters to a package-aware miner; the combined 20 sat/vB does. A naive miner sorting by individual feerate would skip the child (its parent isn't in yet) and later skip the parent (too cheap).</figcaption>
</figure>

> [!ALICE] Bob speeds up Alice's payment
> The next-block feerate jumps to 20 sat/vB, and Alice's payment is stuck at 5. Bob doesn't want to wait and controls the 100,000-sat output, so Bob spends it in a 1-input, 1-output transaction of 110 vB, back to Bob's own wallet. For the package to reach 20 sat/vB: $20 \times (209 + 110) = 6{,}380$ sats in total, so the child must pay $6{,}380 - 1{,}045 = 5{,}335$ sats — 48.5 sat/vB on its own. Alice could do the same with the 23,955-sat change output. The main demo below shows the difference between a naive and a package-aware block builder.

### ④ Cluster mempool: chunks and feerate diagrams (Core 31.0)

Packages get messy: a parent with several children, a child with two parents, grandchildren. Older Bitcoin Core versions tracked each transaction's ancestors and descendants (up to 25 in each direction) and mined by “ancestor feerate”. That worked for mining, but eviction used a different score, so the node could evict a transaction that a miner would have taken soon.

**Bitcoin Core 31.0 (April 2026) replaced this with cluster mempool.** A **cluster** is a group of unconfirmed transactions connected by parent–child links (limit: 64 transactions and 101 kvB). For each cluster the node computes a **linearization** — an order that respects parents-before-children — and splits it into **chunks**: walking the order, it merges the newest chunk into the previous one whenever the newer one has the higher feerate. Each chunk's feerate is

$$
r(C) = \frac{\sum_{i \in C} f_i}{\sum_{i \in C} v_i}
$$

Plotting cumulative size against cumulative fee, chunk by chunk, gives the cluster's **feerate diagram**. A better linearization has a diagram that is higher everywhere.

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="A four-transaction cluster, its chunks and feerate diagram">
<defs><marker id="mempool-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="110" y="20" width="90" height="34" rx="8" class="fx-box2"/><text x="155" y="42" text-anchor="middle" class="fx-t">P · 2</text>
<rect x="30" y="90" width="90" height="34" rx="8" class="fx-hl"/><text x="75" y="112" text-anchor="middle" class="fx-t">C1 · 20</text>
<rect x="190" y="90" width="90" height="34" rx="8" class="fx-box2"/><text x="235" y="112" text-anchor="middle" class="fx-t">C2 · 2</text>
<rect x="190" y="160" width="90" height="34" rx="8" class="fx-blue"/><text x="235" y="182" text-anchor="middle" class="fx-t">G · 25</text>
<line x1="140" y1="54" x2="90" y2="88" class="fx-line" marker-end="url(#mempool-en-ah2)"/><line x1="170" y1="54" x2="220" y2="88" class="fx-line" marker-end="url(#mempool-en-ah2)"/><line x1="235" y1="124" x2="235" y2="158" class="fx-line" marker-end="url(#mempool-en-ah2)"/>
<text x="155" y="214" text-anchor="middle" class="fx-t-sm">numbers = own feerate (sat/vB); arrows point parent → child</text>
<line x1="360" y1="190" x2="650" y2="190" class="fx-axis"/><line x1="360" y1="190" x2="360" y2="30" class="fx-axis"/>
<text x="505" y="210" text-anchor="middle" class="fx-t-sm">cumulative size (vB) → 700</text><text x="372" y="40" class="fx-t-sm">cumulative fee → 6,400 sat</text>
<line x1="360" y1="190" x2="620" y2="50" class="fx-line fx-dash"/>
<polyline points="360,190 490,116 620,50" class="fx-line-hl"/>
<circle cx="490" cy="116" r="4" class="fx-fill-orange"/><circle cx="620" cy="50" r="4" class="fx-fill-orange"/>
<text x="425" y="140" text-anchor="end" class="fx-t-hl">{P, C1} 9.71</text><text x="560" y="72" text-anchor="end" class="fx-t-hl">{C2, G} 8.57</text>
<text x="600" y="120" text-anchor="middle" class="fx-t-sm">arrival order:</text><text x="600" y="136" text-anchor="middle" class="fx-t-sm">one chunk, 9.14</text>
</svg>
<figcaption>Figure 3 · The best linearization P, C1, C2, G makes two chunks: {P, C1} at 3,400 sat / 350 vB ≈ 9.71 sat/vB, then {C2, G} at 3,000 / 350 ≈ 8.57. Its diagram (solid) lies above the arrival order's single 9.14 chunk (dashed) everywhere except the endpoints.</figcaption>
</figure>

::demo[mempool-chunks]

The payoff is **symmetry**: block building takes the highest-feerate chunks first, and eviction removes the lowest-feerate chunks first, both using the same numbers. What a miner would take last is exactly what a full mempool throws out first. The release also added the `getmempoolcluster` and `getmempoolfeeratediagram` RPCs, and removed the old “CPFP carve-out” exception, since contract protocols now have TRUC (⑥).

### ⑤ Replace-by-fee: the rules for jumping your own queue

A **replacement** is a new transaction that spends at least one of the same inputs as a transaction already in the mempool. A node can keep only one of them. Since Bitcoin Core 28.0 (October 2024) any unconfirmed transaction can be replaced (“full RBF”), and 29.0 removed the option to turn that off, so the old BIP125 opt-in signal no longer decides anything. Bitcoin Core 31.x accepts a replacement only if, in essence:

1. it pays at least the total fees of everything it evicts (the original and all its descendants);
2. the extra amount also pays for the replacement's own relay bandwidth:

$$
F_{\text{new}} \ge F_{\text{evicted}} + r_{\text{inc}} \times v_{\text{new}}
$$

3. it doesn't evict too much (a cap of 100);
4. the mempool's **feerate diagram strictly improves** — the cluster-mempool condition that replaced several older, ad-hoc feerate rules.

> [!EXAMPLE] Alice bumps their own payment
> Alice re-signs the same payment at 20 sat/vB. The size stays 209 vB, so $F_{\text{new}} = 20 \times 209 = 4{,}180$ sats. Check: $4{,}180 \ge 1{,}045 + 0.1 \times 209 = 1{,}065.9$ ✓. The extra 3,135 sats come out of Alice's change, which drops from 23,955 to 20,820 sats. Bob still receives 100,000. The old version is evicted from every node that accepts the new one, and it can never confirm, because both spend the same coins.

::demo[mempool-rbf]

> [!WARN] Unconfirmed means replaceable
> Because any unconfirmed transaction can be replaced by a higher-paying one that sends the money elsewhere, a payment with zero confirmations is a promise, not a settlement. Merchants who hand over goods at “0-conf” are accepting that risk; for anything valuable, wait for confirmations ([[send-receive]], [[fifty-one]]).

### ⑥ Packages, TRUC and pinning: the 2024–2026 upgrades

Two problems drove the recent changes, both sharp for Lightning ([[lightning]]), whose channel transactions are signed long before they're broadcast, at a fee guessed in advance.

**Getting a cheap parent in at all.** If a pre-signed parent pays less than a node's minimum mempool fee, the node rejects it, and a child that would pay for it has nothing to attach to. **Package relay** lets a node evaluate parent and child together. Since Core 28.0, one-parent-one-child (**1p1c**) packages are relayed opportunistically, and **31.0** allowed any parent in such a package to be below the minimum, even at zero fee.

**Pinning.** An adversary who can spend an output of your transaction attaches a huge, low-feerate child. Now rule 1 forces your replacement to outbid the whole family: with a 50,000 vB child at 1 sat/vB, Alice's replacement of a 209 vB transaction must pay over 51,000 sats — about 244 sat/vB — which is absurd. The demo above lets you try it.

**TRUC** (“topologically restricted until confirmation”, BIP431, version 3 transactions) fixes this by limiting what a transaction family may look like while unconfirmed: a TRUC transaction is at most 10 kvB, it may have at most one unconfirmed child, and that child is at most 1,000 vB. A pin can then cost at most about 1,000 vB of fees. A newcomer child can also replace an existing one (“sibling eviction”). Lightning's newer channel designs pair TRUC with **Pay-to-Anchor** (P2A), a tiny keyless output anyone can spend to attach a fee-paying child, and with **ephemeral dust**, which lets a zero-fee parent carry one dust output as long as the same package spends it.

> [!FACT] As of Sept 2026
> In Bitcoin Core: full RBF by default since 28.0 (Oct 2024), with the option removed in 29.0 (Apr 2025); TRUC, 1p1c package relay and P2A standard since 28.0; ephemeral dust since 29.0; minimum relay feerate 0.1 sat/vB since 29.1 (Sep 2025); **cluster mempool** — 64-transaction / 101 kvB clusters, diagram-based RBF, carve-out removed — since **31.0 (Apr 2026)**. The latest release is 31.1; 32.0 is in release-candidate testing. Separately, some pools accept transactions directly, bypassing the public mempool: MARA's Slipstream opened to the public on 2026-08-03. That's why a node's policy decides what *it* relays, not what can be mined.

## @analogy
The mempool is an **auction house's waiting room**, copied in thousands of towns.

Every bidder (a transaction) walks in with a sealed bid per square meter of floor space (the feerate). Every ten minutes or so, one auctioneer somewhere (a miner) clears a hall of fixed size, taking bids from the top down until the hall is full. It isn't perfectly efficient — a big bidder might not fit the last corner — but with thousands of small bids the waste is tiny.

Each town's waiting room has its own doorman (the node's policy) and its own capacity. When it's crowded, the doorman raises the minimum bid and shows the cheapest bidders out; they haven't lost anything, they're just not being held anymore. Families arrive together: a parent who bid little can bring a child who bids a lot, and the auctioneer weighs them as one household (CPFP). A bidder can walk back in with a higher bid on the same lot, but only if it beats everything it displaces (RBF). And some bullies block the door by bringing enormous, cheap families (pinning); the new house rules cap family size (TRUC).

The analogy breaks in one place. In a real auction house there is one official waiting room and the auctioneer must take the top bids. In Bitcoin every node's room is a little different, and a miner may pick any valid transactions it likes — even ones handed over privately. The waiting rooms only predict what miners will do; they don't bind them.

## @misconceptions
- **“There is one global mempool, and mempool.space shows it.”** — Every node has its own mempool, and they differ in timing, policy and size. An explorer shows its own node's view.
- **“A transaction dropped from the mempool is gone and the money is lost.”** — Nothing happened on-chain. The coins are still unspent; rebroadcast or replace the transaction with a higher fee.
- **“Miners take transactions first-come, first-served.”** — They maximize fees by ranking transactions and packages by feerate; arrival time doesn't matter.
- **“A higher total fee always gets in first.”** — Block space is sold by weight, so feerate is what counts. A 50,000-sat fee on a 10,000 vB transaction (5 sat/vB) loses to a 2,000-sat fee on a 100 vB one (20 sat/vB).
- **“RBF only works if the original transaction signaled it.”** — That was BIP125's opt-in rule. Bitcoin Core has replaced any unconfirmed transaction by default since 28.0, and the switch was removed in 29.0.
- **“If my node refuses a transaction, it can't be mined.”** — Your node's policy decides what it relays and keeps. A miner can still include any valid transaction, including one submitted privately ([[policy-vs-consensus]]).

## @takeaways
- The mempool is each node's own waiting room of valid, unconfirmed transactions; there is no global one.
- It is capped (300 MB of memory by default): when full, the lowest-feerate chunks are evicted and the entry floor rises to evicted rate + 0.1 sat/vB, then decays; transactions expire after 14 days.
- Block building is a knapsack problem; filling by feerate is near-optimal because each transaction is tiny, and packages let a high-fee child pull its parent in (CPFP).
- Since Core 31.0, cluster mempool linearizes related transactions into chunks, so mining and eviction use the same ranking and RBF requires a strictly better feerate diagram.
- Replacement must pay for everything it evicts plus its own relay; TRUC, 1p1c package relay and P2A bound pinning and help pre-signed (Lightning) transactions get mined.

## @quiz
1. Two block explorers show slightly different sets of unconfirmed transactions. Why?
   - [ ] One of them is faulty, because consensus requires a single mempool
   - [x] Each runs its own node with its own mempool, which depends on arrival timing, policy settings and size limits
   - [ ] Miners assign transactions to different explorers
   - [ ] Unconfirmed transactions are encrypted differently for each explorer
   > Mempools are local. Consensus is only about blocks, so nodes can disagree about unconfirmed transactions without any problem.
2. Dave's node is full and its minimum mempool fee is 4.1 sat/vB. A valid transaction paying 2 sat/vB arrives on its own. What happens?
   - [ ] It's invalid and can never be mined
   - [ ] It evicts the cheapest transaction to make room
   - [x] Dave's node doesn't accept or relay it, although a miner could still include it
   - [ ] It's held in a separate queue until it confirms
   > The minimum mempool fee is a local policy floor. The transaction is still valid; if its creator attaches a fee-paying child (a package) or raises the fee, or a miner receives it another way, it can still be mined.
3. Why do block builders use a greedy fill by feerate rather than solving the knapsack problem exactly?
   - [ ] Because the consensus rules require greedy ordering
   - [x] Because each transaction is tiny compared with the block, so greedy loses at most about the fee of the first transaction that didn't fit
   - [ ] Because exact solutions would produce invalid blocks
   - [ ] Because miners are paid per transaction, not per fee
   > With fractional items, greedy by value density is exactly optimal. With whole items, the loss is bounded by one skipped transaction's fee — a few thousand sats out of millions.
4. Alice's parent transaction is 209 vB paying 1,045 sats. Bob's 110 vB child should lift the package to 20 sat/vB. How much must the child pay?
   - [ ] 2,200 sats
   - [ ] 4,180 sats
   - [x] 5,335 sats
   - [ ] 6,380 sats
   > The package must pay $20 \times (209 + 110) = 6{,}380$ sats; the parent already pays 1,045, so the child pays 5,335 (48.5 sat/vB on its own). 6,380 is the package total, 4,180 is what an RBF to 20 sat/vB would pay, and 2,200 only covers the child's own size.
5. Alice wants to replace their own transaction, which has a 110 vB child paying 220 sats. The replacement is 209 vB. What is the minimum fee it must pay?
   - [ ] 1,045 sats, the same as the original
   - [ ] 1,066 sats
   - [x] About 1,286 sats
   - [ ] 2,090 sats
   > It must cover everything it evicts, 1,045 + 220 = 1,265 sats, plus its own relay at 0.1 sat/vB: $1{,}265 + 20.9 \approx 1{,}286$ sats. Forgetting the child gives 1,066.
6. What does TRUC (v3) change to fight transaction pinning?
   - [ ] It makes unconfirmed transactions impossible to replace
   - [ ] It encrypts transactions until they're mined
   - [x] It limits an unconfirmed TRUC transaction to one child of at most 1,000 vB, capping how much a pin can cost the victim
   - [ ] It lets Lightning nodes submit transactions directly to miners
   > Pinning works by attaching a large, cheap child so that replacement must outbid it. With the child capped at 1,000 vB, the worst case is bounded, and sibling eviction lets an honest child displace a hostile one.

## @further
- [Bitcoin Core 31.0 release notes](https://bitcoincore.org/en/releases/31.0/) — cluster mempool, the new limits and RPCs, and the diagram-based RBF rule.
- [Bitcoin Core 28.0 release notes](https://bitcoincore.org/en/releases/28.0/) — full RBF by default, TRUC, 1p1c package relay and Pay-to-Anchor.
- [BIP431: Topologically Restricted Until Confirmation](https://github.com/bitcoin/bips/blob/master/bip-0431.mediawiki) — the TRUC rules and the pinning problems they address.
- [Bitcoin Optech: cluster mempool](https://bitcoinops.org/en/topics/cluster-mempool/) — linearization, chunks and feerate diagrams, with the history of the design.
- [Bitcoin Optech: transaction pinning](https://bitcoinops.org/en/topics/transaction-pinning/) — the family of attacks and the fixes, from carve-out to TRUC.
- [Bitcoin Optech: package relay](https://bitcoinops.org/en/topics/package-relay/) — why pre-signed transactions need parent and child evaluated together.
- [mempool.space](https://mempool.space/) — a live view of one node's mempool, its feerate histogram and projected blocks.

## @next
The mempool runs on rules each node chooses for itself — minimum fees, standard scripts, size limits — while blocks run on rules everyone must share. What happens when those two sets disagree, and who decides what gets into a block? [[policy-vs-consensus]] draws the line.
