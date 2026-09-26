---
id: fees
prereqs: utxo, address-types, raw-transaction
demo: fees
---

# Fees: Weight Units, vBytes and Coin Selection

## @hook
A Bitcoin fee has nothing to do with how much you send. It is rent for block space, priced per virtual byte. Alice paid 1,045 sats because the transaction weighs 833 weight units and the bid was 5 sat/vB. This lesson explains every part of that bill, how to rescue a payment that bid too little, and how a wallet keeps the bill small.

## @bridge
[[raw-transaction]] measured Alice's payment: 154 base bytes, 371 in total, 833 WU, 209 vB. [[utxo]] showed that the fee is simply what the inputs leave over after the outputs. Now the economic side: why is block space scarce, how is it priced, and what can you do about it? This lesson forges Key ④ — Incentives. Fees are how users compete for space, they pay miners to include transactions, and as the block subsidy halves they carry more and more of the chain's security ([[security-budget]]).

## @intuition
### Block space is the scarce thing

About every 10 minutes one block is found, and it can hold at most **4,000,000 weight units**. That is the whole supply. Everyone who wants a transaction confirmed is bidding for a slice of it, and a miner filling a block wants the most fees for the space. So miners rank waiting transactions by **fee rate**, fees per virtual byte, not by total fee and certainly not by amount.

Think of cargo space on a plane that leaves every 10 minutes. Freight is charged by weight, not by the value of what's inside. A box of diamonds and a box of paperbacks that weigh the same pay the same.

$$
\text{fee} = r \times \text{vsize}
$$

- $r$: the fee rate the sender bids, in sat/vB;
- $\text{vsize}$: the transaction's size in virtual bytes.

Alice's bill: $5\ \text{sat/vB} \times 209\ \text{vB} = 1{,}045$ sats, about USD 1.05 at the course's illustrative price of USD 100,000 per BTC. Had Alice sent 1 BTC instead of 100,000 sats from the same two coins, the transaction would have had exactly the same bytes and the same fee.

What makes a transaction heavier is **how many coins it spends** (each input needs its own signature), **how many outputs** it creates, and **which script types** those use.

### Why signatures are cheap: the witness discount

Not every byte weighs the same. Since SegWit, a byte in the witness area (signatures, public keys) counts **1 weight unit**, while every other byte counts **4**. Virtual bytes are weight divided by 4.

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="Alice's transaction: 371 bytes versus 833 weight units">
<text x="20" y="24" class="fx-t-b">Bytes on the wire: 371</text>
<rect x="20" y="34" width="249" height="34" rx="4" class="fx-blue"/>
<text x="144" y="56" text-anchor="middle" class="fx-t-b">base 154 B</text>
<rect x="269" y="34" width="351" height="34" rx="4" class="fx-purple"/>
<text x="444" y="56" text-anchor="middle" class="fx-t-b">witness 217 B</text>
<text x="20" y="104" class="fx-t-b">Weight: 833 WU</text>
<rect x="20" y="114" width="444" height="34" rx="4" class="fx-blue"/>
<text x="242" y="136" text-anchor="middle" class="fx-t-b">154 × 4 = 616 WU</text>
<rect x="464" y="114" width="156" height="34" rx="4" class="fx-purple"/>
<text x="542" y="136" text-anchor="middle" class="fx-t-b">217 × 1 = 217</text>
<text x="20" y="178" class="fx-t">vsize = 833 / 4 = 208.25 → rounded up to 209 vB</text>
<text x="20" y="196" class="fx-t-sm">58% of the bytes, but only 26% of the weight: that is the witness discount</text>
</svg>
<figcaption>Figure 1 · The same transaction measured two ways. The witness is most of Alice's bytes, but after the discount it is only about a quarter of the weight, and so only about a quarter of the fee.</figcaption>
</figure>

Why discount signatures? A node needs witness data only once, to validate the transaction, and may later prune it. The outputs, by contrast, enter the **UTXO set**, which every full node keeps in fast storage until the coins are spent. The weight rule charges more for the bytes that cost the network more over time ([[segwit]]).

> [!THINK] Alice's two inputs make up 136 of the 209 vB. Suppose Alice had held a single 125,000-sat coin instead of two. How much would that have saved at 5 sat/vB?
> Estimate it with the rule of thumb “68 vB per SegWit input” before opening the answer.
> ---
> One input fewer: $10.5 + 68 + 2 \times 31 = 140.5$, rounded up to 141 vB, so $141 \times 5 = 705$ sats instead of 1,045. Alice would save **340 sats**, a third of the fee, just by holding one coin instead of two. That is why wallets care about which coins they spend (section ⑤).

## @mechanics
### ① Weight, vsize and the exact fee formula

$$
\text{weight} = 4B + W, \qquad \text{vsize} = \left\lceil \frac{\text{weight}}{4} \right\rceil, \qquad \text{fee} = r \times \text{vsize}
$$

- $B$: base bytes, the transaction serialized without marker, flag and witness;
- $W$: witness bytes, marker and flag included;
- $\lceil\,\cdot\,\rceil$: round up to a whole virtual byte;
- $r$: the fee rate in sat/vB.

For Alice: $4 \times 154 + 217 = 833$ WU, $\lceil 208.25 \rceil = 209$ vB, fee $5 \times 209 = 1{,}045$ sats. A block's limit of 4,000,000 WU could hold about $4{,}000{,}000 / 833 \approx 4{,}800$ transactions shaped like this one.

There is no “fee” field anywhere in a transaction ([[raw-transaction]]). The wallet sets the fee **implicitly**: it sizes the change output so that inputs minus outputs equals the fee it wants. For Alice: $125{,}000 - 100{,}000 - 1{,}045 = 23{,}955$ sats of change.

> [!WARN] The forgotten change output
> Whatever the outputs don't claim goes to the miner. Build a transaction by hand from a 1 BTC coin, pay 0.01 BTC and forget the change output, and you have just paid a 0.99 BTC fee. The protocol will not stop you. Wallets guard against this; hand-rolled scripts often don't. Double-check any transaction whose fee rate looks absurdly high before signing.

Units vary between tools: 5 sat/vB is the same as 5,000 sat/kvB, or 0.00005 BTC/kvB in Bitcoin Core's RPC. Older tools also say “sat/B”, which for SegWit transactions should always mean per *virtual* byte.

### ② How big each piece is

Because every field has a fixed size ([[raw-transaction]]), you can add up a transaction's vsize from its parts. The numbers below assume the usual 72-byte signature (±1 byte in reality):

| Input type | vB | | Output type | vB |
|---|---|---|---|---|
| P2PKH (1…, legacy) | 148 | | P2PKH | 34 |
| P2SH-P2WPKH (3…, wrapped SegWit) | 91 | | P2SH | 32 |
| P2WPKH (bc1q…) | 68 | | P2WPKH | 31 |
| P2TR key path (bc1p…) | 57.5 | | P2WSH | 43 |
| P2WSH 2-of-3 multisig | 104.5 | | P2TR | 43 |

$$
\text{vsize} \approx 10.5 + \sum_{i} v_{\text{in},i} + \sum_{j} v_{\text{out},j}
$$

- $10.5$: fixed overhead: version 4 + locktime 4 + two 1-byte counts, plus 0.5 vB for the SegWit marker and flag (10 for a legacy transaction);
- $v_{\text{in},i}$, $v_{\text{out},j}$: the table values.

> [!EXAMPLE] The same payment, three ways
> - Alice's native SegWit: $10.5 + 2 \times 68 + 2 \times 31 = 208.5 \to 209$ vB, fee 1,045 sats.
> - The same shape with legacy addresses: $10 + 2 \times 148 + 2 \times 34 = 374$ vB, fee 1,870 sats, **79% more**.
> - All Taproot: $10.5 + 2 \times 57.5 + 2 \times 43 = 211.5 \to 212$ vB. The inputs are cheaper, but Taproot outputs are 12 vB larger. Taproot's real savings show up in multisig and complex scripts, which still look like a single 57.5 vB key-path spend ([[taproot]]).

The main demo at the end of this lesson builds these numbers from the actual field sizes, for any mix of types.

### ③ The fee market: estimation, floors and dust

Every node keeps its own **mempool**, a waiting room of valid unconfirmed transactions (300 MB by default). A miner builds the next block by taking the most profitable transactions first, roughly by fee rate, until 4 M WU are used up ([[mempool]]). So the question “what fee do I need?” really means “how high must I bid to land in the top 4 M WU within the next few blocks?”

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="Mempool waiting room sorted by fee rate, with the next block cut">
<line x1="60" y1="190" x2="660" y2="190" class="fx-axis"/>
<line x1="60" y1="20" x2="60" y2="190" class="fx-axis"/>
<text x="20" y="30" class="fx-t-sm">sat/vB</text>
<rect x="70" y="40" width="40" height="150" class="fx-fill-green"/>
<rect x="112" y="80" width="60" height="110" class="fx-fill-green"/>
<rect x="174" y="110" width="90" height="80" class="fx-fill-green"/>
<rect x="266" y="140" width="110" height="50" class="fx-fill-orange"/>
<rect x="378" y="160" width="130" height="30" class="fx-fill-muted"/>
<rect x="510" y="175" width="140" height="15" class="fx-fill-muted"/>
<line x1="320" y1="20" x2="320" y2="200" class="fx-line-hl fx-dash"/>
<text x="190" y="35" text-anchor="middle" class="fx-t-ok">fits in the next block (4 M WU)</text>
<text x="500" y="35" text-anchor="middle" class="fx-t-sm">waits for later blocks</text>
<text x="320" y="214" text-anchor="middle" class="fx-t-hl">cut-off fee rate ≈ what you must bid now</text>
<text x="580" y="150" text-anchor="middle" class="fx-t-sm">low bids wait,</text>
<text x="580" y="166" text-anchor="middle" class="fx-t-sm">or expire after ~2 weeks</text>
</svg>
<figcaption>Figure 2 · The mempool sorted by fee rate, highest on the left. Each block takes roughly the best 4 M WU. Fee estimators predict where the cut-off will be over the next few blocks; bidding just above it is enough.</figcaption>
</figure>

**Estimation.** Wallets estimate the cut-off from recent history and the current mempool. Bitcoin Core's `estimatesmartfee` tracks how quickly transactions at each fee rate actually confirmed; sites like mempool.space project the next few blocks directly. A longer confirmation target means a lower bid.

**How high are fees now?** As of Sept 2026, fees are under 1% of miner revenue (≈0.7%), about 0.02 BTC per block on average. Spread over roughly a million vB per full block, that is on the order of **2 sat/vB on average**. Fees spike when demand surges. On the halving day, 2024-04-20, when the Runes token protocol launched, block 840,000 alone paid 37.7 BTC in fees, and fees were about 75% of miners' revenue that day.

**The floor.** Nodes refuse to relay transactions below a minimum fee rate. For years Bitcoin Core's default was 1 sat/vB. It has been **0.1 sat/vB since Core 29.1** (September 2025), with the increment required for replacements also lowered to 0.1 sat/vB. This is **policy**, each node's local choice, not a consensus rule; a miner may still mine a zero-fee transaction ([[policy-vs-consensus]]). When a node's mempool is full, its effective floor rises above the default until space frees up. Transactions that sit unconfirmed are dropped after two weeks by default.

**Dust.** An output is “dust” if it would cost more to spend than it is worth. Core's relay policy computes the threshold with a dust-relay rate of 3 sat/vB:

$$
\text{dust}(o) = r_{\text{dust}} \times (v_{o} + v_{\text{spend}})
$$

- $r_{\text{dust}}$: 3 sat/vB by default;
- $v_{o}$: the output's own size; $v_{\text{spend}}$: the size of the input that would later spend it.

For a P2WPKH output: $3 \times (31 + 67) = 294$ sats. For a legacy P2PKH output: $3 \times (34 + 148) = 546$ sats. Outputs smaller than that are not relayed, with one narrow exception added in Core 29.0: a single “ephemeral” dust output in a zero-fee transaction that is spent within the same package.

> [!FACT] Fee policy as of Sept 2026
> Bitcoin Core's default minimum relay fee and incremental relay fee are 0.1 sat/vB (since 29.1). Full RBF has been the default since 28.0 and cannot be turned off since 29.0. Core 31.0 (April 2026) introduced the cluster mempool and removed the old CPFP carve-out. Fees are ≈0.7% of miner revenue. Latest release: 31.1; 32.0 is in release-candidate testing.

### ④ Rescuing a stuck payment: RBF and CPFP

Suppose Alice had bid only 1 sat/vB (209 sats) and fees then jumped to 20 sat/vB. The payment sits in mempools, unconfirmed. There are two ways out.

**Replace-by-fee (RBF): the sender re-signs.** Alice signs a new version of the payment that spends the same coins and pays more, taking the difference from the change. Nodes accept the replacement only if it pays for everything it evicts **plus** its own bandwidth:

$$
f_{\text{new}} \ge f_{\text{old}} + r_{\text{incr}} \times v_{\text{new}}
$$

- $f_{\text{old}}$: total fees of the transactions being replaced;
- $r_{\text{incr}}$: the incremental relay fee, 0.1 sat/vB by default;
- $v_{\text{new}}$: the replacement's vsize.

The floor here is $209 + 0.1 \times 209 \approx 230$ sats, but to reach 20 sat/vB Alice pays $20 \times 209 = 4{,}180$ sats, so the change shrinks by 3,971 sats. Since Core 31.0 a replacement must also leave the mempool's “feerate diagram” strictly better, which rules out replacements that pay more in total but make blocks worse.

**Child-pays-for-parent (CPFP): the receiver pulls.** Bob can't re-sign Alice's transaction, but Bob owns its 100,000-sat output and can spend it in a child transaction with a high fee. A miner can only take the child together with its parent, so it looks at the pair's combined rate:

$$
r_{\text{pkg}} = \frac{f_p + f_c}{v_p + v_c}
$$

- $f_p, v_p$: the parent's fee and vsize (209 sats, 209 vB);
- $f_c, v_c$: the child's fee and vsize (one P2WPKH input to one output: 110 vB).

> [!ALICE] Bob rescues the camera payment
> For a package rate of 20 sat/vB Bob needs $f_c = 20 \times (209 + 110) - 209 = 6{,}171$ sats. On its own, the child pays $6{,}171 / 110 \approx 56$ sat/vB, because it is also covering what the parent still owes. RBF would have cost Alice less (3,971 extra sats), but only Alice could do it; CPFP needs nobody's cooperation except the receiver's. Since Core 28.0, one-parent-one-child **package relay** lets such a pair travel together even when the parent alone is below a node's minimum fee.

::demo[fees-cpfp]

Both tools have been sharpened by years of “pinning” battles, where an attacker attaches junk to a shared transaction to block the other party's fee bump. That is why Core added **TRUC (version 3) transactions** in 28.0, small packages with strict limits, and why Lightning now relies on them. The details belong to [[mempool]].

### ⑤ Coin selection: which coins to spend

Every payment forces a choice: which of your UTXOs become inputs? The choice sets today's fee (more inputs, more vB), tomorrow's fee (a change output is a coin you must spend later), and your privacy (spending coins together tells the world they share an owner; see [[privacy]]).

A first useful number is a coin's **effective value**, what it adds after paying for its own input:

$$
e_i = \text{value}_i - r \times v_{\text{in}}
$$

At 40 sat/vB a P2WPKH input costs $40 \times 68 = 2{,}720$ sats to spend, so a 2,100-sat coin has an effective value of $-620$: spending it *loses* money. At 1 sat/vB the same coin is worth 2,032. Coins are not uneconomical forever; it depends on today's fee rate.

To compare whole selections, Bitcoin Core scores each candidate with a **waste metric**:

$$
\text{waste} = \sum_{i \in S} (r - r_{\text{LT}})\, v_{\text{in}} \;+\; \begin{cases} r\, v_{\text{out}} + r_{\text{LT}}\, v_{\text{in}} & \text{if there is change} \\ \text{excess} & \text{if there is no change} \end{cases}
$$

- $S$: the chosen inputs; $r$: today's fee rate; $r_{\text{LT}}$: a “long-term” fee rate, the wallet's guess of what spending will cost later;
- the first sum: spending an input today instead of later costs $(r - r_{\text{LT}})$ per vB, which is negative (a bonus) when fees are low today;
- the change term: creating a change output now plus spending it later; without change, the leftover “excess” goes to the miner.

> [!EXAMPLE] Scoring Alice's real choice
> With $r = 5$ and $r_{\text{LT}} = 10$ sat/vB, spending both coins with a change output scores
> $$2 \times (5 - 10) \times 68 + (5 \times 31 + 10 \times 68) = -680 + 835 = 155$$
> At a fee rate below the long-term rate, the metric even prefers adding *more* inputs: a cheap chance to consolidate small coins before fees rise.

Bitcoin Core runs several selection algorithms and keeps the lowest-waste result. **Branch-and-Bound** searches for a set of coins whose effective value lands just above the target, so no change output is needed at all; the idea comes from Mark Erhardt's 2016 thesis on coin selection. **CoinGrinder** minimizes input weight when fees are high. **Knapsack** is the older approach, and **Single Random Draw** picks coins at random until it has enough.

Two habits follow. **Consolidate when fees are low**: merging 20 small P2WPKH coins into one costs about 1,402 vB, so about 2,800 sats at 2 sat/vB but 70,100 sats at 50 sat/vB (at a real privacy cost). **Batch payments**: an exchange paying 50 people in one transaction uses about 1,660 vB, versus about 7,050 vB for 50 separate one-input, two-output payments, roughly a 76% saving.

::demo[fees-coinselect]

## @analogy
Think of Bitcoin's block space as **cargo space on a plane that departs every 10 minutes** and never waits for a full load.

Freight is billed by weight, not by value, so a box of diamonds costs the same as a box of paperbacks of the same size. Packing material that gets thrown away after inspection, the witness, is billed at a quarter rate, because it doesn't take up warehouse space afterwards. There is no price list: shippers write a bid per kilogram on each box, and the loaders simply take the highest bids first until the hold is full. Every other box waits at the gate for the next flight.

If your box has sat at the gate too long, you have two options. You can re-label it with a higher bid (RBF); only the sender can do that. Or the recipient can send a second box with a very generous bid and a note saying “only load this one together with the first” (CPFP). The loaders judge the two as one shipment.

Packing well matters too. One sturdy box ships cheaper than five small ones with the same contents (coin selection and consolidation), and a courier delivering to fifty addresses fills one crate instead of sending fifty vans (batching).

Where the analogy breaks: there is no airline. Every flight is loaded by a different, independent miner who may use slightly different rules. Nothing guarantees your bid will be accepted by any particular flight. And a box that never flies isn't lost: the coins never left Alice's wallet, and after about two weeks the gate simply forgets the box.

## @misconceptions
- **“Sending more bitcoin costs a bigger fee.”** — The fee depends on size in vB and the fee rate. A 0.001 BTC and a 10 BTC payment built from the same coins cost the same.
- **“The fee is a number I type into the transaction.”** — There is no fee field. The fee is inputs minus outputs; the wallet hits the target by adjusting the change output.
- **“vsize is just the number of bytes.”** — vsize is weight divided by 4, rounded up. Witness bytes count a quarter, so Alice's 371 bytes are only 209 vB.
- **“The minimum fee rate is 1 sat/vB.”** — That was Bitcoin Core's default for years. Since 29.1 the default relay floor is 0.1 sat/vB, and it is policy, not consensus.
- **“If my transaction is stuck, the money is gone.”** — It can be bumped with RBF (sender) or CPFP (receiver). If nobody does anything, it eventually drops out of mempools and the coins simply stay where they were.
- **“Consolidating coins is always smart.”** — It saves future fees only if done when fees are low, and merging coins links them publicly, which costs privacy.

## @takeaways
- Fee = fee rate × vsize; the amount sent is irrelevant.
- Weight = 4 × base + witness, vsize = ⌈weight/4⌉. Witness bytes are cheaper because they don't burden the UTXO set.
- Each input type has a known size (P2WPKH 68 vB, P2TR 57.5 vB, legacy 148 vB), so wallets can predict fees before signing.
- The fee market is an auction for 4 M WU per block. As of Sept 2026 fees are small (≈0.7% of miner revenue), but they spike with demand.
- Stuck payments are rescued with RBF ($f_{\text{new}} \ge f_{\text{old}} + r_{\text{incr}} v_{\text{new}}$) or CPFP ($r_{\text{pkg}} = \frac{f_p + f_c}{v_p + v_c}$).
- Coin selection trades fees today against fees later and privacy; Bitcoin Core picks the candidate with the lowest waste.

## @quiz
1. Two transactions each spend two P2WPKH coins and create two P2WPKH outputs. One sends 0.001 BTC, the other 10 BTC. At the same fee rate, how do their fees compare?
   - [ ] The 10 BTC one pays 10,000 times more
   - [ ] The 10 BTC one pays a little more because its value field is longer
   - [x] They pay the same, because their vsizes are the same
   - [ ] The 0.001 BTC one pays more, because small payments are spam
   > The fee is rate × vsize, and the value field is always 8 bytes. Same shape, same bytes, same fee.
2. A transaction has 200 base bytes and 120 witness bytes. What is its vsize?
   - [ ] 320 vB
   - [x] 230 vB
   - [ ] 200 vB
   - [ ] 260 vB
   > Weight $= 4 \times 200 + 120 = 920$ WU; $920 / 4 = 230$ vB. 320 is the raw byte count, which ignores the witness discount.
3. A parent of 200 vB paid 200 sats and is stuck. The receiver builds a 100 vB child. What must the child pay for the package to reach 10 sat/vB?
   - [ ] 1,000 sats
   - [ ] 2,000 sats
   - [x] 2,800 sats
   - [ ] 3,000 sats
   > $r_{\text{pkg}} = (200 + f_c) / (200 + 100) \ge 10$, so $f_c \ge 3{,}000 - 200 = 2{,}800$ sats, or 28 sat/vB on the child alone. 1,000 sats would only cover the child's own space.
4. Why do witness bytes weigh 1 WU instead of 4?
   - [ ] Signatures are compressed before they are stored
   - [x] Witness data is needed once, to validate, and never enters the UTXO set that every node keeps; outputs do
   - [ ] Miners prefer transactions with more signatures
   - [ ] It was a temporary discount to encourage SegWit and will expire
   > The discount reflects long-term cost: the UTXO set must stay in fast storage on every node, while witness data can be pruned after validation. It is a permanent consensus rule.
5. Today's fee rate is 3 sat/vB and your wallet's long-term estimate is 10 sat/vB. What does the waste metric tend to favor?
   - [ ] Spending as few inputs as possible, always
   - [x] Adding extra small inputs now, because spending them today is cheaper than later
   - [ ] Never creating change
   - [ ] Waiting until fees rise before paying
   > Each input adds $(r - r_{\text{LT}}) \times 68 = (3 - 10) \times 68 = -476$ to the waste, a bonus. When fees are below the long-term rate, consolidating is cheap, though it links coins together and costs some privacy.

## @further
- [mempool.space](https://mempool.space/) — live fee-rate estimates, projected blocks and the mempool's shape.
- [learnmeabitcoin: transaction size and weight](https://learnmeabitcoin.com/technical/transaction/size/) — weight, vsize and per-field sizes with examples.
- [Bitcoin Optech: replace-by-fee](https://bitcoinops.org/en/topics/replace-by-fee/) — the history and current rules of RBF.
- [Bitcoin Optech: CPFP](https://bitcoinops.org/en/topics/cpfp/) — child-pays-for-parent, package relay and pinning.
- [Bitcoin Optech: coin selection](https://bitcoinops.org/en/topics/coin-selection/) — Branch-and-Bound, the waste metric and related research.
- [Bitcoin Core 29.1 release notes](https://bitcoincore.org/en/releases/29.1/) — where the 0.1 sat/vB default minimum relay fee first shipped.

## @next
Alice's payment is signed, sized and priced. It sits in mempools, bidding 5 sat/vB. Then a miner picks it and starts hashing one tiny 80-byte structure over and over. What is in those 80 bytes? Stage 5 opens with [[block-header]].
