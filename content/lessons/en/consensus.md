---
id: consensus
prereqs: ledger, mining
demo: consensus
---

# Consensus: Agreeing on One Ledger Without a Boss

## @hook
Nobody tells the roughly 25,000 nodes which ledger is the true one. Each node does just two things: **it checks every rule itself and discards any block that breaks one**, and **among the valid chains that remain, it follows the one with the most accumulated work**. With these two rules, accidental forks heal themselves within minutes — and a block in which a miner pays itself one coin too many is worth nothing.

## @bridge
[[ledger]] strung blocks into a chain, and [[mining]] decided who writes the next page. Two gaps remain: if two miners win at once and write two different next pages, which one counts? And if a winning miner writes something against the rules, who stops it? This lesson answers both. It forges Key ③ — Rules: what counts as valid, and who checks. It also completes Key ② — Order: when the chain forks, how the network picks one history again.

## @intuition
### Division of labor: miners propose, nodes decide

Start by separating two roles.

- **Miners propose**: they assemble a block, spend electricity to find a valid nonce, and broadcast it.
- **Nodes decide**: when a block arrives, they check it from top to bottom; if it passes, they attach it to their chain, and if not, they throw it away.

Anyone can run a node without anyone's permission; an ordinary computer is enough. The node Dave runs at home enforces exactly the same rules as the nodes of exchanges and pools, and has the same veto: **a block that breaks the rules simply doesn't exist as far as Dave's node is concerned.**

The heart of these rules is just two points:

1. **Validity**: the block and every transaction in it must satisfy every consensus rule. Fail even one and that block — along with every block built on top of it — is void;
2. **Most work**: among all valid chains, pick the one with the greatest accumulated work as “the real history”.

### What if two miners win at once?

Blocks are random, so now and then two miners find block 101 within a few seconds of each other. A new block takes a few seconds to cross the network, so some nodes receive A first and others receive B first. Each node follows whichever block it **saw first**, and the network is briefly split into two camps.

This usually lasts a single block. When the next miner finds block 102, it must build on either A or B. Say it builds on B: now the B branch has one more block's worth of work. Every node — including those that followed A — switches to the B branch automatically. A becomes a **stale block** (often loosely called an orphan); its transactions that B's branch didn't include return to the mempool to be mined again. Switching from one branch to another is called a **reorganization**, or reorg.

<figure>
<svg viewBox="0 0 700 230" role="img" aria-label="A temporary fork and how it heals">
<defs><marker id="consensus-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="95" width="90" height="46" rx="8" class="fx-ok"/><text x="65" y="123" text-anchor="middle" class="fx-t-b">#100</text>
<rect x="190" y="40" width="100" height="46" rx="8" class="fx-box2"/><text x="240" y="62" text-anchor="middle" class="fx-t-b">#101 A</text><text x="240" y="78" text-anchor="middle" class="fx-t-sm">Carol's pool</text>
<rect x="190" y="150" width="100" height="46" rx="8" class="fx-ok"/><text x="240" y="172" text-anchor="middle" class="fx-t-b">#101 B</text><text x="240" y="188" text-anchor="middle" class="fx-t-sm">another pool</text>
<rect x="380" y="150" width="100" height="46" rx="8" class="fx-ok"/><text x="430" y="178" text-anchor="middle" class="fx-t-b">#102</text>
<rect x="560" y="150" width="100" height="46" rx="8" class="fx-ok"/><text x="610" y="178" text-anchor="middle" class="fx-t-b">#103 …</text>
<line x1="110" y1="112" x2="188" y2="68" class="fx-line fx-dash" marker-end="url(#consensus-en-ah1)"/>
<line x1="110" y1="124" x2="188" y2="168" class="fx-line-ok" marker-end="url(#consensus-en-ah1)"/>
<line x1="290" y1="173" x2="378" y2="173" class="fx-line-ok" marker-end="url(#consensus-en-ah1)"/>
<line x1="480" y1="173" x2="558" y2="173" class="fx-line-ok" marker-end="url(#consensus-en-ah1)"/>
<text x="400" y="58" class="fx-t-sm">A goes stale: its transactions return to the mempool</text>
<text x="400" y="78" class="fx-t-sm">nodes that followed A reorganize onto B</text>
<text x="240" y="130" text-anchor="middle" class="fx-t-hl">found seconds apart</text>
<text x="430" y="216" text-anchor="middle" class="fx-t-sm">block 102 builds on B → B has more work → the network converges</text>
</svg>
<figcaption>Figure 1 · The life and death of a temporary fork. Nobody votes and nobody coordinates: each node independently applies the “most work” rule, and they all land on the same chain.</figcaption>
</figure>

> [!THINK] Dave's node saw A first, and Alice's payment to Bob happens to be in A. Minutes later the B branch wins, and B doesn't contain that transaction. What happened to Alice's money?
> Think: when A is abandoned, where do its transactions go?
> ---
> The money isn't lost. When Dave's node reorganizes, it puts A's transactions that aren't on the B branch back into its mempool. Alice's transaction is still valid and is usually picked up by the next block; its confirmation count simply starts over. That is why “1 confirmation is not final”. The real danger is different: if someone deliberately put a conflicting spend of the same coin on the other branch, only one of the two can survive the reorg ([[fifty-one]]).

### A rule-breaking block is worthless, however much work it has

Now let Mallory mine a block whose coinbase pays Mallory 100 BTC, when the rules allow only 3.125 BTC plus fees. Mallory's work is real, and so is the electricity bill. But every honest node checks the coinbase, spots the overpayment, and rejects the block. Even if Mallory mines ten more blocks on top, making that branch longer and heavier in accumulated work, honest nodes still ignore it, because **its foundation is invalid**.

<figure>
<svg viewBox="0 0 700 200" role="img" aria-label="A longer but invalid branch is ignored">
<defs><marker id="consensus-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="40" width="80" height="40" rx="8" class="fx-ok"/><text x="60" y="65" text-anchor="middle" class="fx-t-b">#100</text>
<rect x="130" y="40" width="80" height="40" rx="8" class="fx-ok"/><text x="170" y="65" text-anchor="middle" class="fx-t-b">#101</text>
<rect x="240" y="40" width="80" height="40" rx="8" class="fx-ok"/><text x="280" y="65" text-anchor="middle" class="fx-t-b">#102</text>
<rect x="350" y="40" width="80" height="40" rx="8" class="fx-ok"/><text x="390" y="65" text-anchor="middle" class="fx-t-b">#103</text>
<rect x="240" y="120" width="90" height="40" rx="8" class="fx-bad"/><text x="285" y="137" text-anchor="middle" class="fx-t-b">#102′</text><text x="285" y="152" text-anchor="middle" class="fx-t-bad">100 BTC</text>
<rect x="360" y="120" width="70" height="40" rx="8" class="fx-bad"/><text x="395" y="145" text-anchor="middle" class="fx-t-sm">#103′</text>
<rect x="460" y="120" width="70" height="40" rx="8" class="fx-bad"/><text x="495" y="145" text-anchor="middle" class="fx-t-sm">#104′</text>
<rect x="560" y="120" width="70" height="40" rx="8" class="fx-bad"/><text x="595" y="145" text-anchor="middle" class="fx-t-sm">#105′</text>
<line x1="100" y1="60" x2="128" y2="60" class="fx-line-ok" marker-end="url(#consensus-en-ah2)"/>
<line x1="210" y1="60" x2="238" y2="60" class="fx-line-ok" marker-end="url(#consensus-en-ah2)"/>
<line x1="320" y1="60" x2="348" y2="60" class="fx-line-ok" marker-end="url(#consensus-en-ah2)"/>
<line x1="210" y1="70" x2="238" y2="130" class="fx-line-bad fx-dash" marker-end="url(#consensus-en-ah2)"/>
<line x1="330" y1="140" x2="358" y2="140" class="fx-line-bad fx-dash" marker-end="url(#consensus-en-ah2)"/>
<line x1="430" y1="140" x2="458" y2="140" class="fx-line-bad fx-dash" marker-end="url(#consensus-en-ah2)"/>
<line x1="530" y1="140" x2="558" y2="140" class="fx-line-bad fx-dash" marker-end="url(#consensus-en-ah2)"/>
<text x="460" y="65" class="fx-t-ok">the chain honest nodes follow</text>
<text x="330" y="186" class="fx-t-bad">longer and heavier, but built on an invalid block → ignored</text>
</svg>
<figcaption>Figure 2 · “Most work” is compared only among **valid** chains. Rules come before hashrate: a rule-breaking block doesn't even get to compete.</figcaption>
</figure>

## @mechanics
### ① What a node checks: a validity checklist

Every full node checks every new block item by item. The important ones:

| Level | Checks (examples) | If violated |
|---|---|---|
| Header | hash ≤ target; `bits` equals the result of the difficulty formula; timestamp above the median of the previous 11 blocks and no more than 2 hours ahead of local time; the previous block exists and is valid | whole block invalid |
| Block as a whole | Merkle root matches the transaction list; weight ≤ 4,000,000 WU; the first transaction, and only the first, is a coinbase; the coinbase states the block height (BIP34) | whole block invalid |
| Each transaction | referenced coins exist and are unspent; signatures and scripts pass; inputs ≥ outputs; timelocks satisfied; coinbase outputs can't be spent for 100 blocks | whole block invalid |
| Coinbase | total outputs no more than “subsidy + this block's fees” | whole block invalid |

The last one is the rule Mallory ran into:

$$
\sum \text{coinbase outputs} \le \text{subsidy}(h) + \sum_{\text{txs in block}} \text{fee}
$$

- $\text{subsidy}(h)$: the new coins allowed at height $h$, 3.125 BTC as of Sept 2026 ([[supply]]);
- $\sum \text{fee}$: the total fees of all transactions in the block;
- the left side: all outputs of the coinbase transaction — what the miner pays itself.

> [!EXAMPLE] How far over was Mallory?
> A typical block's fees are about 0.022 BTC, so the limit is about $3.125 + 0.022 = 3.147$ BTC. Mallory wrote 100 BTC, about 96.85 BTC too much, and every node sees it at once. In fact claiming even 1 sat too many has the same result: the whole block is invalid, and the miner throws away about 3.15 BTC of legitimate income.

A key detail: these checks **don't care who mined the block or how much work it carries**. If a check fails, the node discards the block and may disconnect or penalize the peer that sent it.

### ② Most work, not “longest”

People say “the longest chain wins”, but what nodes actually compare is **accumulated work**. A block's “work” is defined as the average number of hashes it takes to mine it:

$$
\text{work}(b) = \frac{2^{256}}{T_b + 1} \approx D_b \times 2^{32}, \qquad \text{chainwork} = \sum_{b\ \in\ \text{chain}} \text{work}(b)
$$

- $T_b$: block $b$'s target;
- $D_b$: block $b$'s difficulty ([[difficulty]]);
- chainwork: the work of every block from genesis to the tip, added up. In Bitcoin Core this is the `GetBlockProof` function and the `nChainWork` field.

> [!EXAMPLE] One real block versus a thousand easy ones
> The genesis block has difficulty 1: $\text{work} = 2^{256}/(T_{\max}+1) = 4{,}295{,}032{,}833$, about 4.3 billion hashes.
> A block in Sept 2026 has difficulty about $1.33 \times 10^{14}$ and work about $5.7 \times 10^{23}$.
> A thousand difficulty-1 blocks total only $4.3 \times 10^{12}$ — less than a hundred-billionth of **one** of today's blocks. If nodes merely counted blocks, an attacker might “lengthen” a chain with a long run of low-difficulty blocks; comparing work closes that door.

Section 4 of the whitepaper already put it this way: the majority decision is represented by “the longest chain, which has the greatest proof-of-work effort invested in it”. In an ordinary fork within one difficulty window every block has the same difficulty, so “longest” and “most work” coincide. They diverge only across a difficulty adjustment boundary, or when someone forges a low-difficulty chain.

::demo[consensus-work]

### ③ Forks, stale blocks, and reorgs

**Why do forks happen?** Because blocks take time to spread. A block needs a few seconds to cross the network, and during that time another miner who hasn't received it yet may still find a block at the same height. Roughly:

$$
P(\text{stale}) \approx 1 - e^{-\tau/600}
$$

- $\tau$: the seconds a block needs to reach the whole network;
- 600: the average block interval in seconds;
- overall: the chance that someone else also finds a block during those $\tau$ seconds.

> [!EXAMPLE] With 2-second propagation, how many stale blocks?
> $\tau = 2$: $1 - e^{-2/600} \approx 0.33\%$, about one in 300 blocks. Compact block relay (BIP152) cut propagation to a matter of seconds, which is why stale blocks are rare today. With much bigger blocks or much slower propagation this rate would rise noticeably — one of the arguments in the block-size war ([[block-timing]] goes deeper).

**How are ties broken?** When two branches have equal work, a node keeps following the one it **saw first** and doesn't flip back and forth. As soon as one branch gains a block, the tie breaks by itself.

**What happens in a reorg?** The node “disconnects” the old branch's blocks one by one — undoing their changes to the UTXO set and putting their transactions back into the mempool — then “connects” and validates the new branch's blocks one by one. One-block reorgs happen occasionally; natural reorgs several blocks deep are extremely rare today.

**So finality is probabilistic.** Bitcoin has no moment after which a transaction is absolutely irreversible. The deeper a transaction is buried, the more hashrate and luck it takes to overturn it, and the odds fall exponentially. Section 11 of the whitepaper gives the exact calculation: an attacker with 10% of the hashrate catches up from 6 blocks behind with probability about 0.024%. The full derivation is in [[fifty-one]].

### ④ Who enforces the rules

A common misconception is that “miners decide everything”. Break it down:

- **What miners can do**: decide which transactions go into a block and in what order; with majority hashrate, refuse to include certain transactions, or reverse their own recent payments (double-spend).
- **What miners cannot do**: spend other people's coins (they can't produce the signatures); issue themselves extra coins; change any consensus rule. Nodes simply reject rule-breaking blocks.
- **Nodes**: every full node enforces all the rules independently. What really matters is the **economic majority** — the nodes that exchanges, custodians, merchants, and ordinary users' wallets rely on. Coins a miner mines are only worth something if these places accept them.

So changing the rules isn't up to miners; users must **switch to new node software**. If the new rules only tighten the old ones, old nodes can still follow along — a soft fork. If they loosen them, old nodes reject the new blocks and the chain splits — a hard fork ([[forks]]). Who gets to push such changes is the subject of [[governance]].

> [!HISTORY] Three real events where rules beat hashrate
> **15 August 2010**, block 74,638: a transaction exploited an integer-overflow bug to create about 184.467 billion BTC out of nothing. A fixed client was released within about 5 hours, and upgraded nodes treated the block as invalid; the chain mined under the fixed rules overtook the bad one at block 74,691 on 16 August, and the network switched over.
> **11–12 March 2013**, from block 225,430: new version 0.8 nodes (which had switched to LevelDB) accepted a large block that older nodes couldn't process because of a database lock limit, and the chain split in two. The big pools BTC Guild and Slush voluntarily downgraded to 0.7 so that the branch valid under the old rules would win, ending the split (BIP50). The lesson: consensus requires every node to **apply exactly the same rules, byte for byte** — even a database limit becomes a de facto rule.
> **8 August 2026**, block 961,632: nodes running the BIP-110 rules rejected a block that lacked their signal bit and followed their own rules onto a separate chain. That chain produced only two blocks (961,632 and 961,633) before stalling; signaling peaked at about 2.53% against a 55% threshold, and about 99.85% of hashrate stayed on the original Bitcoin chain. It shows two things: nodes really do recognize only chains that are valid under their own rules, and hashrate can't drag them elsewhere; and whether a rule set survives depends on how many miners and how much economic activity choose to follow it ([[policy-vs-consensus]] presents both sides of that debate).

### ⑤ Why Nakamoto consensus works

Computer science has an old puzzle called the Byzantine Generals Problem: how can a group of parties who don't fully trust each other, some of whom may be traitors, reach agreement by sending messages? Classic solutions (the various BFT protocols) require a fixed, known list of participants — say, “these 100 servers vote, and two-thirds agreement counts”.

Bitcoin faces a harder version: **anyone can join or leave at any time, and one person can pose as ten thousand** (a Sybil attack; see [[digital-cash]]). Voting by head count or by IP address simply doesn't work. Satoshi's answer was to replace heads with **work**: every “vote” must be paid for with real electricity, and no number of fake identities creates more hashrate. As a result:

- anyone can take part without permission;
- voting power is proportional to resources spent, so Sybil attacks are useless;
- the price is that finality can only be probabilistic: we can say “the chance of reversal is negligibly small”, never “absolutely impossible”.

Why is honesty the rational choice? Because rule-breaking blocks are rejected by nodes, a cheating miner just burns electricity for nothing, while mining honestly earns a steady reward. That incentive structure is the subject of [[game-theory]].

## @analogy
Picture Bitcoin's consensus as **a worldwide relay race with no referee**, where every spectator holds the same rulebook.

Each time a runner (a miner) finishes a leg, the baton (a block) is handed on. The spectators (nodes) don't care who the runner is or how hard they ran; they look at two things only. Was the leg run legally — no false start, no running out of lane, no extra medals engraved for oneself (validity)? And if two teams both claim to be on “the right track”, which one has covered more total distance (most work)? Occasionally two runners hit the line almost together, and each spectator first backs whichever one they saw first; after the next leg the gap appears, and every spectator naturally switches to the team in front. A team that broke the rules isn't counted as a team at all, however far it runs.

No referee announces a result, yet because every spectator's rulebook is identical, they always reach the same conclusion.

Where the analogy fails: a real relay has a finish line, and Bitcoin doesn't. “Winning” only means being buried under more and more later legs, ever harder to overturn.

## @misconceptions
- **“The longest chain always wins.”** — The winner is the **valid chain with the most accumulated work**. A chain with many low-difficulty blocks may carry trivial work, and a rule-breaking chain doesn't count however long it is.
- **“Miners decide the rules.”** — Miners can only order transactions within the rules. Every full node rejects a rule-breaking block no matter how much hashrate is behind it.
- **“A fork means Bitcoin broke.”** — Temporary forks from simultaneous blocks are normal; they usually heal within one block, and their transactions return to the mempool to be mined again.
- **“Once a transaction is in a block, it is absolutely irreversible.”** — Finality is probabilistic. Each confirmation makes reversal exponentially harder, but mathematically it never reaches zero.
- **“Running a node is pointless, since big pools hold all the power.”** — Nodes enforce the rules. If the nodes that exchanges, merchants, and wallets rely on won't accept a block, its coins are worthless, however it was mined.

## @takeaways
- Consensus = two rules: check validity first (a rule-breaking block and all its descendants are void), then follow the valid chain with the most accumulated work.
- Work is $\text{work}(b) = 2^{256}/(T_b + 1) \approx D_b \times 2^{32}$; a thousand difficulty-1 blocks are less than a hundred-billionth of one block today.
- Temporary forks come from propagation delay (about 0.33% stale blocks at 2-second propagation); ties go to the first-seen branch, and once one branch gains a block the network reorganizes and converges.
- Miners can order, censor, and — with majority hashrate — double-spend their own coins, but they can't steal, over-issue, or change the rules; full nodes enforce the rules.
- Replacing head-count votes with work lets anyone participate without fear of Sybil attacks, at the price of finality that is only probabilistic.

## @quiz
1. Two valid blocks, A and B, appear at the same height, and Dave's node receives A first. Until the next block appears, what does Dave's node do?
   - [ ] Follow both branches at once
   - [x] Keep following A, the one it saw first
   - [ ] Follow whichever has the numerically smaller hash
   - [ ] Pause and wait for developers to decide
   > When two branches have equal work, a node follows the first one it saw and doesn't flip back and forth. As soon as one branch gains a block, the branch with more work wins.
2. Mallory controls 40% of the hashrate, mines a block paying Mallory 100 BTC, then mines 5 more blocks on top, making that branch longer than the honest chain. What do honest nodes do?
   - [ ] Switch to it, because it is longer
   - [ ] Switch to it, because it has more accumulated work
   - [x] Ignore the whole branch, because it is built on an invalid block
   - [ ] Accept the earlier blocks and just delete the 100 BTC
   > Validity comes before work. An invalid block and every block built on it are excluded from the “most work” comparison. Nodes never “fix” a block; they accept it whole or reject it whole.
3. Why do nodes compare accumulated work rather than just counting blocks?
   - [ ] Because counting blocks is too slow
   - [x] Because blocks at different difficulties carry different weight; counting blocks would let a long run of low-difficulty blocks pose as the main chain
   - [ ] Because more work means higher fees
   - [ ] The two are always identical; it's just terminology
   > A thousand difficulty-1 blocks carry less than a hundred-billionth of one block's work today. Within one difficulty window the two measures agree, but not across a difficulty boundary or against a forged chain.
4. A block takes $\tau$ seconds to reach the whole network. If $\tau$ rose from 2 seconds to 30 seconds, roughly what would happen to the stale-block rate?
   - [ ] Almost no change
   - [x] It rises from about 0.3% to about 5%
   - [ ] It drops to 0
   - [ ] It rises to 50%
   > $1 - e^{-30/600} = 1 - e^{-0.05} \approx 4.9\%$. The slower the propagation, the more likely someone else finds a block in the meantime, and the more frequent forks become.
5. How did the March 2013 chain split end?
   - [ ] Developers deleted one of the chains
   - [ ] The branch with more hashrate won automatically, and nobody had to do anything
   - [x] Several large pools downgraded to the old software so that the branch valid under the old rules won, and all nodes converged on one chain again
   - [ ] The two chains still coexist today
   > Version 0.8 and older nodes judged the same block's validity differently — the rules were inconsistent. The split ended only when pools downgraded so the branch both sides accepted could win. Consensus requires every node to apply exactly the same rules.

## @further
- [The Bitcoin whitepaper](https://bitcoin.org/bitcoin.pdf) — section 4 links “longest chain” to proof of work, section 5 explains how nodes handle forks, and section 11 computes attack odds.
- [BIP50: March 2013 chain fork post-mortem](https://github.com/bitcoin/bips/blob/master/bip-0050.mediawiki) — a full review of a real consensus failure.
- [Bitcoin Wiki: Value overflow incident](https://en.bitcoin.it/wiki/Value_overflow_incident) — the 2010 bug that created 184 billion BTC out of nothing, and how it was fixed.
- [Bitcoin Core source: validation.cpp](https://github.com/bitcoin/bitcoin/blob/master/src/validation.cpp) — block and transaction validity checks and chain selection live here.
- [Lamport, Shostak, and Pease (1982): The Byzantine Generals Problem](https://lamport.azurewebsites.net/pubs/byz.pdf) — the original paper on the problem.

## @next
Consensus settles which ledger counts. But every new page adds 3.125 new bitcoins — where does that number come from? Why does it halve every four years, and why does it all add up to 21 million and not a coin more? The next lesson, [[supply]], works out this monetary policy written in code.
