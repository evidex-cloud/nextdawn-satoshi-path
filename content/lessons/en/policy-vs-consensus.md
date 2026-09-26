---
id: policy-vs-consensus
prereqs: consensus, script, fees, mempool
demo: policy-vs-consensus
---

# Policy ≠ Consensus: Who Decides What Gets into a Block

## @hook
Your node refuses to relay a transaction. Does that make the transaction invalid? Usually not. Bitcoin nodes apply two very different rulebooks: **consensus rules**, which every node must share or the chain splits, and **policy**, which each node chooses for itself. Most arguments about "spam", filters and forks come from mixing the two up.

## @bridge
In [[mempool]] we saw that every node keeps its own waiting room and decides what to let in. In [[consensus]] we saw that every node checks every block against the same rules. This lesson separates those two gates: which rules decide whether a transaction may *travel* across the network, and which decide whether a block is *valid*. It forges Key ③ — Rules, and it sets up the next two lessons: [[forks]] (how consensus rules change) and [[governance]] (who gets to decide).

## @intuition
### Two kinds of "no"

Picture four transactions arriving at Dave's home node.

1. Alice's payment to Bob: 100,000 sats to Bob plus 23,955 sats of change, paying 5 sat/vB. Dave's node checks it, adds it to its mempool and passes it on to its peers. Nothing surprising.
2. Mallory tries to spend a coin that was already spent in a confirmed block. Dave's node drops it. If a miner ever put this transaction into a block, Dave's node would reject **the whole block**, however much work was behind it.
3. Carol sends a payment at a fee rate of 0.05 sat/vB. Dave's node drops this one too, because the default minimum relay fee is 0.1 sat/vB. But if some miner includes the transaction in a block anyway, Dave's node accepts that block without complaint.
4. Someone creates an output worth 200 sats. Dropped again, this time as "dust". And again, if it turns up inside a block, the block is fine.

Transactions 2, 3 and 4 all got the same answer, "no", but for different reasons. Transaction 2 broke a **consensus rule**. Consensus rules say what is *valid*, and every node enforces them the same way, because disagreeing about validity means disagreeing about which chain is real. Transactions 3 and 4 broke only **policy**: rules about what a node is willing to *relay and keep in its mempool* before a transaction is confirmed. Policy is local. Dave can change the policy on Dave's node, and you can change yours.

A transaction that passes a node's default policy is called **standard**. Standard transactions are a subset of valid ones.

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="Standard transactions are a subset of valid transactions">
<rect x="10" y="10" width="660" height="240" rx="12" class="fx-box2"/>
<text x="24" y="30" class="fx-t-sm">every possible transaction (any bytes)</text>
<ellipse cx="380" cy="140" rx="270" ry="100" class="fx-ok"/>
<text x="330" y="58" text-anchor="middle" class="fx-t-ok">consensus-valid: a block may contain it</text>
<ellipse cx="480" cy="152" rx="145" ry="62" class="fx-hl"/>
<text x="480" y="122" text-anchor="middle" class="fx-t-hl">standard: relayed by default</text>
<text x="480" y="152" text-anchor="middle" class="fx-t">• Alice → Bob at 5 sat/vB</text>
<text x="480" y="174" text-anchor="middle" class="fx-t">• 4 kB OP_RETURN (Core 30+)</text>
<text x="160" y="104" class="fx-t">• fee 0.05 sat/vB</text>
<text x="160" y="128" class="fx-t">• 200-sat output (dust)</text>
<text x="160" y="152" class="fx-t">• version 4</text>
<text x="160" y="176" class="fx-t">• 500,000 WU transaction</text>
<text x="24" y="54" class="fx-t-bad">✗ double spend</text>
<text x="24" y="236" class="fx-t-bad">✗ outputs exceed inputs</text>
<text x="656" y="30" text-anchor="end" class="fx-t-bad">✗ coinbase above subsidy + fees</text>
</svg>
<figcaption>Figure 1 · Three nested sets. Red items are invalid: no node accepts them, ever. Green-zone items are valid but non-standard: default nodes won't relay them, but they are fine inside a block. Only the orange zone travels the network by default.</figcaption>
</figure>

::demo[policy-vs-consensus-classify]

### Why two rulebooks?

Consensus rules must be the same on every node, in every version of the software, forever, or the network splits (the next lesson, [[forks]], is all about that). So they change rarely and carefully, and only through a soft or hard fork.

Policy works the other way. It is how a node protects itself and the network *before* anyone has paid for block space. An unconfirmed transaction has cost its sender nothing yet. If nodes relayed anything valid, an attacker could make every node in the world validate, store and forward junk for free. So nodes put stricter filters in front of the mempool, filters that are cheap to change. An operator can change policy with a config flag, and a new release can change the defaults, with no risk of splitting the chain.

> [!THINK] Suppose *every* relaying node refuses a certain valid transaction. Can it still end up in a block?
> Decide before revealing the answer.
> ---
> Yes. Relay is only one road to a miner. The sender can hand the transaction to a mining pool directly (some pools run public submission services for exactly this), and once it sits inside a valid block, every node must accept that block. Policy can make a valid transaction slower, costlier or more awkward to confirm. Only consensus can make it impossible.

## @mechanics
### ① Consensus: the rules that split the chain

Consensus rules define which blocks are valid, and so which transactions inside them are valid. Bitcoin Core applies them when it connects a block to its chain (`CheckBlock` and `ConnectBlock` in `validation.cpp`). A partial list:

| Rule | Example of a violation |
|---|---|
| Every input spends an existing, unspent output | Mallory's double spend |
| Signatures and scripts evaluate to true | a forged signature ([[signatures]]) |
| Inputs cover outputs: $\sum \text{in} \ge \sum \text{out}$ | a transaction that creates coins |
| The coinbase pays at most subsidy + fees | a miner paying itself 100 BTC |
| Coinbase outputs wait 100 blocks | spending a 50-block-old reward |
| Block weight ≤ 4,000,000 WU | a 4.1 M WU block |
| Header hash ≤ target, with the correct difficulty | see [[difficulty]] |
| Timelocks are satisfied | spending before the nLockTime height |

If your node and mine disagree about any row, one day we will disagree about which chain is valid. So what defines a consensus rule is not how important it is. It is that **it must be identical everywhere**.

A detail experts care about: Core runs script verification with two different sets of flags. Mempool acceptance uses `STANDARD_SCRIPT_VERIFY_FLAGS`, a superset of the consensus (`MANDATORY`) flags that block validation uses. A transaction that fails only the extra flags is "non-standard". One that fails a consensus flag is "invalid". The same interpreter answers both questions, only with different strictness.

### ② The policy toolbox (Bitcoin Core defaults, Sept 2026)

Policy is everything a node checks *on top of* consensus before accepting an unconfirmed transaction. The main defaults in Bitcoin Core as of Sept 2026 (latest release 31.1):

| Policy rule | Core default | What consensus allows |
|---|---|---|
| Minimum relay fee rate | 0.1 sat/vB (since 29.1, Sept 2025) | any fee, including zero |
| Dust outputs | rejected below a threshold (294 sats for P2WPKH) | any amount ≥ 0 |
| Transaction size | ≤ 400,000 WU (100 kvB) | the whole block, 4,000,000 WU |
| Output types | P2PKH, P2SH, P2WPKH, P2WSH, P2TR, P2A, OP_RETURN and a few legacy forms | any script |
| OP_RETURN data | up to 100,000 bytes in total, several outputs allowed (since 30.0) | limited only by block weight |
| Transaction version | 1, 2 or 3 (3 = TRUC) | any |
| Non-witness size | at least 65 bytes | any |
| Legacy signature operations | ≤ 2,500 per transaction (since 29.1) | 80,000 sigop cost per block |

Add the rules you met in [[mempool]]: full replace-by-fee, cluster limits, package relay. All of it is policy.

Dust makes a good worked example. An output counts as dust if spending it later would cost more in fees than it is worth. Core measures this with a fixed *dust relay fee* of 3 sat/vB:

$$
\text{dust threshold} = \left(s_{\text{out}} + s_{\text{in}}\right) \times r_{\text{dust}}
$$

- $s_{\text{out}}$: the size of the output itself, in bytes;
- $s_{\text{in}}$: the virtual size of the input that will one day spend it;
- $r_{\text{dust}}$: the dust relay fee rate, 3 sat/vB by default.

> [!EXAMPLE] Why Bob's address can't receive 200 sats by default
> A P2WPKH output is 31 bytes (8 for the amount, 1 for the script length, 22 for the script). Spending it later costs about 67 vB: 36 for the outpoint, 1 for the empty scriptSig, 4 for the sequence, and the ~107-byte witness counted at a quarter, rounded down to 26.
> $$(31 + 67) \times 3 = 294\ \text{sats}$$
> So a P2WPKH output below 294 sats makes the whole transaction non-standard. The same formula gives 330 sats for P2TR (a 43-byte output) and 546 sats for old P2PKH (34 + 148 bytes). Alice's outputs of 100,000 and 23,955 sats are nowhere near the line.

### ③ Why policy exists: denial of service and safe upgrades

Policy has two big jobs.

**Job 1: keep relay cheap for honest nodes.** Every relayed transaction costs every node bandwidth, CPU and memory, yet the sender pays nothing until a miner confirms it. Policy prices and caps that free service. A minimum fee rate makes flooding cost something. The 400,000 WU size cap and the 2,500 legacy sigops limit bound how long a single transaction can take to validate (legacy signature hashing grows with the square of the transaction's size, see [[sighash]]). The mempool's size limit and fee-rate eviction stop memory exhaustion.

**Job 2: keep future soft forks safe.** Script contains deliberately empty slots: the opcodes `OP_NOP1`…`OP_NOP10`, SegWit witness versions 2–16, and Tapscript's `OP_SUCCESSx` opcodes and unknown leaf versions. Today they mean "do nothing" or "succeed", which lets a future soft fork give them a stricter meaning. This has already happened twice: `OP_NOP2` became `OP_CHECKLOCKTIMEVERIFY` and `OP_NOP3` became `OP_CHECKSEQUENCEVERIFY` ([[timelocks]]). Policy makes *spending* through those slots non-standard (Core's `DISCOURAGE_UPGRADABLE_*` flags). The reason: when a future soft fork activates, un-upgraded miners running default policy will never accidentally mine a transaction that breaks the new meaning, which would make their blocks invalid to upgraded nodes.

<figure>
<svg viewBox="0 0 720 230" role="img" aria-label="Policy gates versus the consensus gate">
<defs><marker id="policy-vs-consensus-en-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="90" width="100" height="56" rx="10" class="fx-box"/><text x="60" y="114" text-anchor="middle" class="fx-t-b">Alice's</text><text x="60" y="132" text-anchor="middle" class="fx-t-b">wallet</text>
<rect x="140" y="90" width="130" height="56" rx="10" class="fx-hl"/><text x="205" y="114" text-anchor="middle" class="fx-t-b">Relay</text><text x="205" y="132" text-anchor="middle" class="fx-t-sm">each peer's policy</text>
<rect x="300" y="90" width="130" height="56" rx="10" class="fx-hl"/><text x="365" y="114" text-anchor="middle" class="fx-t-b">Miner</text><text x="365" y="132" text-anchor="middle" class="fx-t-sm">template policy</text>
<rect x="460" y="90" width="80" height="56" rx="10" class="fx-box2"/><text x="500" y="123" text-anchor="middle" class="fx-t-b">Block</text>
<rect x="570" y="90" width="140" height="56" rx="10" class="fx-ok"/><text x="640" y="114" text-anchor="middle" class="fx-t-b">Every node</text><text x="640" y="132" text-anchor="middle" class="fx-t-sm">consensus check</text>
<line x1="110" y1="118" x2="137" y2="118" class="fx-line" marker-end="url(#policy-vs-consensus-en-ah)"/>
<line x1="270" y1="118" x2="297" y2="118" class="fx-line" marker-end="url(#policy-vs-consensus-en-ah)"/>
<line x1="430" y1="118" x2="457" y2="118" class="fx-line" marker-end="url(#policy-vs-consensus-en-ah)"/>
<line x1="540" y1="118" x2="567" y2="118" class="fx-line" marker-end="url(#policy-vs-consensus-en-ah)"/>
<path d="M60,90 C60,28 365,28 365,87" class="fx-line-hl fx-dash" marker-end="url(#policy-vs-consensus-en-ah)"/>
<text x="212" y="40" text-anchor="middle" class="fx-t-hl">direct submission skips relay</text>
<line x1="140" y1="170" x2="430" y2="170" class="fx-line-hl"/>
<text x="285" y="190" text-anchor="middle" class="fx-t-hl">policy: local, adjustable, can be bypassed</text>
<line x1="460" y1="170" x2="710" y2="170" class="fx-line-ok"/>
<text x="585" y="190" text-anchor="middle" class="fx-t-ok">consensus: identical everywhere</text>
<text x="585" y="210" text-anchor="middle" class="fx-t-sm">no road around it</text>
</svg>
<figcaption>Figure 2 · The orange gates are policy: each node and each miner sets its own, and a sender can go around them. The green gate is consensus: every node applies the same check to every block, and nothing gets past it.</figcaption>
</figure>

Policy is also a proving ground for consensus. A transaction whose non-witness part is exactly 64 bytes can be mistaken for an inner node of a Merkle tree ([[merkle-trees]]). Core has refused to relay such transactions for years, and the proposed consensus cleanup, BIP54, would make them invalid outright. As of Sept 2026 BIP54 is marked "Complete" but has no mainnet activation parameters. Policy first, consensus later (maybe) is a common path.

### ④ The limits of policy: filters change the road, not the destination

Policy governs only *relay* and *your own mempool*. A miner decides what goes into its block, and every node then accepts any block that satisfies consensus. So a determined sender has other roads:

- **Direct submission.** Send the transaction straight to a pool. MARA's Slipstream service launched on 2024-02-22 for large or non-standard transactions, and on 2026-08-03 it opened to the public, permissionless and with no client code needed.
- **Permissive peers.** A small group of nodes with looser policy can carry a transaction to miners, as long as those nodes are connected to one another. Before full RBF became Core's default, replacements reached miners partly this way.
- **Changing the payload's shape.** If one kind of data is filtered, it can move somewhere else that is also consensus-valid (the witness, or fake public keys in outputs), sometimes at a higher cost to the network.

How much does a filter delay a transaction? Suppose a share $s$ of total hashrate will mine it and can receive it. Each block then contains it with probability $s$, so

$$
\mathbb{E}[\text{wait}] = \frac{10\ \text{min}}{s}, \qquad P(\text{not mined within } n \text{ blocks}) = (1 - s)^n
$$

- $s$: the fraction of hashrate that both accepts the transaction and can receive it;
- $10\ \text{min}$: the average block interval ([[block-timing]]);
- $n$: the number of blocks you are willing to wait.

> [!EXAMPLE] A filter that 95% of miners follow
> Say only a pool with 5% of the hashrate accepts some valid transaction, so $s = 0.05$. The expected wait is $10 / 0.05 = 200$ minutes, about 3.3 hours. The chance it is still unconfirmed after an hour (6 blocks) is $0.95^6 \approx 0.74$. After a day (144 blocks) it is $0.95^{144} \approx 0.0006$. Even a filter that 95% of miners follow delays the transaction; it does not stop it.

Divergent policies have costs too. A node that filtered a transaction has to fetch it when it arrives in a block, which slows compact block relay ([[p2p]]). Fee estimates get worse when mempools differ. And fees paid out of band go to pools big enough to run a submission service, which can favor large miners over small ones. Those costs sit at the heart of today's debate.

### ⑤ State of play (2026): Core 30, Knots and the failed BIP-110

The sharpest policy fight in years is about arbitrary data. For about a decade, Core relayed at most one OP_RETURN output carrying up to 80 bytes of data (an 83-byte script). **Bitcoin Core 30.0 (released 2025-10-10) raised the default `-datacarriersize` to 100,000 bytes and allowed several OP_RETURN outputs**, with the limit applied to their total; `-datacarriersize=83` restores the old behavior. The change came out of a public fight. Peter Todd's PR #32359 (April 2025) proposed removing both the limit and the option. It was closed in favor of #32406, which kept the option but raised the default.

The strongest case **for** the change: the filter was already failing. Data reached miners through direct submission, and much of it went into worse places, such as witness envelopes, or fake public keys that bloat the UTXO set forever. OP_RETURN outputs, by contrast, are provably unspendable and never enter the UTXO set. Real protocols need a little more room (Citrea's Clementine bridge needs about 144 bytes). And divergent mempools hurt block propagation and fee estimation and push fees toward large pools. On this view, policy should match what miners actually mine.

The strongest case **against**: Bitcoin is a monetary network, and its defaults say what it is for. Filters raise the cost and friction of non-monetary use even if they cannot stop it. Every node operator must store whatever gets mined, including content they may not want to host. A 100 kB default invites more of it. And the choice belongs to node operators, not developers. Many who held this view switched to **Bitcoin Knots**, a Core derivative maintained by Luke Dashjr that keeps restrictive defaults.

> [!FACT] As of Sept 2026
> Knots runs on roughly one in six reachable nodes (about 17% by user-agent counts on 2026-09-26). It peaked near 25% in mid-September 2025, and reported shares vary between about 15% and 25%. Core runs on about 83%. Both accept exactly the same blocks: running Knots changes what your node relays, not what it considers valid.

Some filter supporters went further and tried to turn the policy into consensus. **BIP-110**, the "Reduced Data Temporary Softfork", would for about a year have made several things invalid: new outputs over 34 bytes (OP_RETURN over 83), data pushes and witness items over 256 bytes, `OP_IF` and `OP_SUCCESS` in Tapscript, and the Taproot annex. It was a user-activated soft fork with a 55% threshold and **mandatory signaling for blocks 961,632–963,647**. On 2026-08-08, at block 961,632, BIP-110 nodes rejected a non-signaling block. Their chain produced exactly two blocks (961,632 and 961,633) and stalled. Peak miner signaling had been 2.53% against the 55% needed, and about 99.85% of hashrate stayed on Bitcoin. The BIP was marked Closed on 2026-08-09. [[forks]] explains the mechanics of that split, [[governance]] what it says about who decides, and [[data-on-chain]] returns to the data debate itself.

## @analogy
Think of consensus as **the law of the land** and policy as **each courier company's house rules**.

The law says what may be delivered at all: no stolen goods, proper postage. Every sorting office in the country checks it, and anything illegal is seized wherever it turns up, whoever carried it. That is consensus: a block with an invalid transaction is rejected by every node, whichever miner produced it.

On top of the law, each courier adds its own rules: a minimum fee, nothing oversized, perhaps no bulk advertising. Couriers differ, and can change their rules overnight. That is policy. If every courier you know turns your parcel away, the parcel still isn't illegal. You can drive it to the depot yourself (direct submission to a miner), or find the one small courier that takes it (permissive peers). Once it has been legally delivered, nobody can send it back.

Where the analogy breaks: in Bitcoin the "depot" is any miner, and once a transaction sits in a valid block, *every* node in the world has to keep a copy, including the couriers that refused to carry it. A real courier never has to store the parcels it turned away. That asymmetry is why node operators care so much about what their neighbors' policies let through.

## @misconceptions
- **"My node refused it, so the transaction is invalid."** — Usually it is only non-standard. Your node's policy is a local choice. The same transaction can be relayed by other nodes or handed to a miner and confirmed, and your node will then accept the block.
- **"Non-standard transactions can never be confirmed."** — They can. A miner may include any consensus-valid transaction. Non-standard means "not relayed by default", which in practice means slower and more awkward, not impossible.
- **"Anything valid can be mined anyway, so policy is pointless."** — Policy is what stops free relay from being a free denial-of-service weapon, and what keeps future soft forks safe for un-upgraded miners. It also sets the default route most transactions take.
- **"Core 30 changed Bitcoin's rules to allow data."** — Large OP_RETURN outputs have always been consensus-valid. Core 30 changed a default *relay* setting. Every block that was valid before is still valid, and vice versa.
- **"Running Knots makes my node reject blocks with big OP_RETURNs."** — No. Knots filters relay and its own mempool, but it accepts every consensus-valid block; otherwise it would fork itself off the network. BIP-110 was the attempt to turn such limits into consensus, and it failed.

## @takeaways
- **Consensus** decides validity and must be identical on every node. A block that breaks it is rejected however much work is behind it.
- **Policy** decides what a node relays and keeps in its mempool. It is local and adjustable, and "standard" transactions are a subset of valid ones.
- Policy exists for denial-of-service protection and to keep upgrade slots (NOPs, future witness versions, OP_SUCCESS) safe for future soft forks.
- Filters change the route, not the destination: if a share $s$ of hashrate will mine a transaction, it waits about $10/s$ minutes on average.
- As of Sept 2026, Core 30+ relays up to 100 kB of OP_RETURN data by default, Knots (about one in six reachable nodes) keeps strict defaults, and BIP-110's attempt to make data limits consensus failed in August 2026.

## @quiz
1. A transaction pays 0.05 sat/vB and your Core node refuses it. A week later it appears in a block. What does your node do with that block?
   - [ ] Rejects it, because the block contains a transaction below the minimum relay fee
   - [x] Accepts it, because the minimum relay fee is policy, not a consensus rule
   - [ ] Accepts it only if most miners signal support
   - [ ] Rejects it until you manually lower your minimum relay fee
   > The minimum relay fee only controls what your node relays and keeps in its mempool. Blocks are judged by consensus rules alone, and a low-fee or even zero-fee transaction is perfectly valid.
2. Which of these makes a *block* invalid, rather than just making a transaction non-standard?
   - [ ] An output of 200 sats to a P2WPKH address
   - [ ] A transaction with version number 4
   - [x] A coinbase that pays the miner more than the subsidy plus fees
   - [ ] An OP_RETURN output carrying 5,000 bytes
   > The coinbase limit is consensus, so every node rejects that block. Dust, unusual version numbers and large OP_RETURN outputs are policy matters: they are valid once a miner includes them.
3. Why does default policy refuse to relay transactions that spend through `OP_NOP4` or a witness version 2 program?
   - [ ] Because those scripts are invalid today
   - [ ] Because they take too long to validate
   - [x] So that un-upgraded miners won't mine transactions that a future soft fork gives a stricter meaning to
   - [ ] Because developers want to stop people using new features
   > Those slots are reserved for soft forks. If default policy already avoids them, then when a new meaning activates, old miners that follow default policy won't produce blocks that upgraded nodes reject.
4. A certain valid transaction is accepted by pools holding 10% of the hashrate, and they can receive it. Roughly how long does it take to confirm on average?
   - [ ] 10 minutes
   - [ ] 1 minute
   - [x] About 100 minutes
   - [ ] Never
   > Each block includes it with probability $s = 0.1$, so the expected wait is $10/s = 100$ minutes. A filter that 90% of miners follow delays the transaction; it doesn't stop it.
5. What did the August 2026 BIP-110 episode show about policy and consensus?
   - [ ] Knots nodes had already been rejecting data-carrying blocks for months
   - [x] Turning a filter into consensus only works if the chain follows it; with 2.53% signaling, the enforcing nodes split onto a chain that stalled after two blocks
   - [ ] Core 30 had changed consensus, so a fork was needed to undo it
   - [ ] Miners voted, and the majority chose to keep data limits
   > Filters are policy and never split the chain. BIP-110 tried to make similar limits consensus through mandatory signaling. Almost no hashrate followed, so its nodes rejected the main chain and were left on a two-block chain.

## @further
- [Bitcoin Core 30.0 release notes](https://bitcoincore.org/en/releases/30.0/) — the `-datacarriersize` change, in the project's own words.
- [Bitcoin Core source: policy/policy.cpp](https://github.com/bitcoin/bitcoin/blob/master/src/policy/policy.cpp) — `IsStandardTx`, `GetDustThreshold` and the other policy checks in a few hundred lines.
- [PR #32359: remove OP_RETURN limits](https://github.com/bitcoin/bitcoin/pull/32359) — the original proposal and the long public discussion around it.
- [The bitcoindev thread on the OP_RETURN change](https://groups.google.com/g/bitcoindev/c/d6ZO7gXGYbQ/m/mJyek28lDAAJ) — the motivations given for relaxing the limit.
- [BIP-110: Reduced Data Temporary Softfork](https://github.com/bitcoin/bips/blob/master/bip-0110.mediawiki) — the failed attempt to make data limits consensus, with its activation parameters.
- [Coin Dance node counts](https://coin.dance/nodes) — reachable-node shares by implementation, updated continuously.

## @next
Consensus rules must be the same everywhere, yet they have changed many times since 2009. How do you change a rule that every node has to share without splitting the network? The next lesson, [[forks]], compares soft and hard forks and the machinery used to activate them.
