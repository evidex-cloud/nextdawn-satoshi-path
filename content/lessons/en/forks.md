---
id: forks
prereqs: consensus, fifty-one, policy-vs-consensus
demo: forks
---

# Soft Forks and Hard Forks: How the Rules Upgrade

## @hook
Every node must run identical consensus rules, yet Bitcoin's rules have changed more than a dozen times since 2009. The trick is to change them in a direction old software can live with. **A soft fork only forbids things that used to be allowed, so old nodes keep following the chain. A hard fork allows something that used to be forbidden, so old nodes will never follow it.**

## @bridge
In [[policy-vs-consensus]] we saw that consensus rules must be identical on every node. In [[consensus]] and [[fifty-one]] we saw that nodes follow the valid chain with the most work. Put the two together and a question follows: what happens when some nodes run new rules and others still run the old ones? This lesson answers it and shows the machinery (version bits, thresholds, deadlines) Bitcoin has used to switch rules on safely. It forges Key ③ — Rules, with a large dose of Key ④ — Incentives, because miners' choices decide whether a split heals or lasts.

## @intuition
### Two directions to change a rule

Take a real historical rule: *a block may be at most 1,000,000 bytes*. There are two ways to change it.

- **Tighten it**, say to "at most 500,000 bytes". Every block that obeys the new rule also obeys the old one. Old nodes, which know nothing about the change, still accept every new block. They keep following the same chain.
- **Loosen it**, say to "at most 2,000,000 bytes". The first 1.5 MB block is invalid to old nodes. They reject it, and every block built on top of it, forever, however much work piles up behind it. Upgraded and old nodes now follow different chains.

The first kind of change is a **soft fork**; the second is a **hard fork**. Write $V_{\text{old}}$ for the set of blocks the old rules accept and $V_{\text{new}}$ for the set the new rules accept:

$$
V_{\text{new}} \subseteq V_{\text{old}} \;\Rightarrow\; \text{soft fork}, \qquad V_{\text{new}} \not\subseteq V_{\text{old}} \;\Rightarrow\; \text{hard fork}
$$

- $V_{\text{old}}$: every block that an un-upgraded node considers valid;
- $V_{\text{new}}$: every block that an upgraded node considers valid;
- $\subseteq$: "is contained in" — every new-valid block is also old-valid.

> [!EXAMPLE] SegWit (2017) was a soft fork; a bigger block would not be
> Bob's P2WPKH address locks coins with the script `0 <20-byte hash>`. An old node spending it runs that script with an empty scriptSig: the 20-byte hash is left on the stack, it is non-zero, so the spend counts as valid. To an old node it looks like "anyone can spend this". SegWit nodes add a rule: the witness must contain a valid signature for that hash. Every block valid under SegWit rules is therefore valid under old rules: $V_{\text{new}} \subseteq V_{\text{old}}$. Raising the 4,000,000 WU weight limit to 8,000,000 would be the opposite: a 5,000,000 WU block sits in $V_{\text{new}}$ but not in $V_{\text{old}}$.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Valid-set diagrams for a soft fork and a hard fork">
<rect x="20" y="20" width="300" height="180" rx="14" class="fx-box2"/>
<text x="170" y="42" text-anchor="middle" class="fx-t-b">Soft fork</text>
<ellipse cx="170" cy="120" rx="130" ry="68" class="fx-blue"/>
<text x="170" y="74" text-anchor="middle" class="fx-t-blue">valid to old nodes</text>
<ellipse cx="190" cy="132" rx="70" ry="40" class="fx-hl"/>
<text x="190" y="128" text-anchor="middle" class="fx-t-hl">valid to new</text>
<text x="190" y="146" text-anchor="middle" class="fx-t-sm">(a subset)</text>
<text x="170" y="220" text-anchor="middle" class="fx-t-sm">old nodes accept every new block</text>
<rect x="360" y="20" width="300" height="180" rx="14" class="fx-box2"/>
<text x="510" y="42" text-anchor="middle" class="fx-t-b">Hard fork</text>
<ellipse cx="470" cy="122" rx="95" ry="62" class="fx-blue"/>
<text x="440" y="96" text-anchor="middle" class="fx-t-blue">valid to old</text>
<ellipse cx="560" cy="130" rx="85" ry="52" class="fx-hl"/>
<text x="585" y="124" text-anchor="middle" class="fx-t-hl">valid to new</text>
<text x="590" y="142" text-anchor="middle" class="fx-t-bad">sticks out</text>
<text x="510" y="220" text-anchor="middle" class="fx-t-sm">old nodes reject blocks in the part that sticks out</text>
</svg>
<figcaption>Figure 1 · A soft fork shrinks the valid set; a hard fork adds blocks the old rules never allowed. Everything else in this lesson follows from which of the two pictures a change looks like.</figcaption>
</figure>

### Which chain does each node follow?

Every node, old or new, uses the same simple procedure from [[consensus]]: **follow the valid chain with the most accumulated work**. The only difference is what "valid" means to it. That produces four cases.

<figure>
<svg viewBox="0 0 700 270" role="img" aria-label="Four outcomes of a rule change">
<rect x="130" y="10" width="280" height="30" rx="6" class="fx-box2"/><text x="270" y="30" text-anchor="middle" class="fx-t-b">Most hashrate runs NEW rules</text>
<rect x="415" y="10" width="280" height="30" rx="6" class="fx-box2"/><text x="555" y="30" text-anchor="middle" class="fx-t-b">Most hashrate runs OLD rules</text>
<rect x="10" y="50" width="115" height="100" rx="6" class="fx-box2"/><text x="67" y="96" text-anchor="middle" class="fx-t-b">Soft fork</text><text x="67" y="114" text-anchor="middle" class="fx-t-sm">rules tightened</text>
<rect x="10" y="160" width="115" height="100" rx="6" class="fx-box2"/><text x="67" y="206" text-anchor="middle" class="fx-t-b">Hard fork</text><text x="67" y="224" text-anchor="middle" class="fx-t-sm">rules loosened</text>
<rect x="130" y="50" width="280" height="100" rx="8" class="fx-ok"/>
<rect x="148" y="70" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="184" y="70" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="220" y="70" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="256" y="70" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="292" y="70" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="328" y="70" width="26" height="18" rx="3" class="fx-fill-orange"/>
<text x="270" y="112" text-anchor="middle" class="fx-t-ok">one chain</text>
<text x="270" y="132" text-anchor="middle" class="fx-t-sm">rule-breaking blocks get orphaned</text>
<rect x="415" y="50" width="280" height="100" rx="8" class="fx-bad"/>
<rect x="433" y="62" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="469" y="62" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="505" y="62" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="541" y="62" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="577" y="62" width="26" height="18" rx="3" class="fx-fill-muted"/>
<rect x="505" y="86" width="26" height="18" rx="3" class="fx-fill-orange"/>
<text x="555" y="124" text-anchor="middle" class="fx-t-bad">new-rule nodes split off</text>
<text x="555" y="142" text-anchor="middle" class="fx-t-sm">on a slow chain (BIP-110, 2026)</text>
<rect x="130" y="160" width="280" height="100" rx="8" class="fx-bad"/>
<rect x="148" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="184" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="220" y="172" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="256" y="172" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="292" y="172" width="26" height="18" rx="3" class="fx-fill-orange"/><rect x="328" y="172" width="26" height="18" rx="3" class="fx-fill-orange"/>
<rect x="220" y="196" width="26" height="18" rx="3" class="fx-fill-muted"/>
<text x="270" y="234" text-anchor="middle" class="fx-t-bad">two chains, two coins</text>
<text x="270" y="252" text-anchor="middle" class="fx-t-sm">unless every old node upgrades</text>
<rect x="415" y="160" width="280" height="100" rx="8" class="fx-bad"/>
<rect x="433" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="469" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="505" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="541" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/><rect x="577" y="172" width="26" height="18" rx="3" class="fx-fill-muted"/>
<rect x="505" y="196" width="26" height="18" rx="3" class="fx-fill-orange"/>
<text x="555" y="234" text-anchor="middle" class="fx-t-bad">new chain is a minority coin</text>
<text x="555" y="252" text-anchor="middle" class="fx-t-sm">Bitcoin Cash, 2017</text>
</svg>
<figcaption>Figure 2 · Grey blocks follow old rules, orange blocks use or enforce the new ones. Only the top-left case keeps a single chain: a soft fork enforced by most of the hashrate. Note the asymmetry: a hard fork splits no matter how much hashrate supports it.</figcaption>
</figure>

Why is the top-left case safe? Under a soft fork, the new-rule chain is valid to *everyone*. If it also has the most work, old nodes follow it too. Any block that breaks the new rule is ignored by the majority, falls behind, and old nodes abandon it in a short reorg. With a hard fork there is no such convergence: old nodes can never switch to a chain containing a block they consider invalid.

> [!THINK] A soft fork is active and 70% of the hashrate enforces it. An un-upgraded miner mines a block containing a transaction that breaks the new rule. What happens to that block, and what does an old node see?
> Predict it, then reveal.
> ---
> The 70% ignore the block and keep extending their own tip. Within a few blocks their branch is longer; old nodes, to whom both branches are valid, reorg onto it. The rule-breaking block goes stale and its miner loses the reward. For a few minutes an old node showed a "confirmed" transaction that later vanished. That is why soft forks want a large hashrate majority, and why un-upgraded users are told to wait for more confirmations around an activation.

## @mechanics
### ① Soft forks add features by redefining "anything goes"

It sounds paradoxical that a change which only *forbids* things can add new features. The trick is to take something old nodes treat as "always valid" and give it a meaning with conditions:

- `OP_NOP2` meant "do nothing". BIP65 redefined it as `OP_CHECKLOCKTIMEVERIFY`: "fail unless the spending transaction's locktime is at least X" ([[timelocks]]). Old nodes still see a no-op.
- P2SH (BIP16, 2012) made outputs of the form `OP_HASH160 <h> OP_EQUAL` also require that the revealed script runs successfully. Old nodes only check the hash.
- SegWit (2017) and Taproot (2021) used witness programs that look anyone-can-spend to old nodes, and put the real conditions in the witness ([[segwit]], [[taproot]]).

That is also why default policy refuses to relay spends through those "anything goes" slots ([[policy-vs-consensus]]): un-upgraded miners must not mine a transaction that a future soft fork will forbid.

Soft forks have a cost. An old node stays on the correct chain, but it no longer checks every rule. It would accept a block that breaks the new rule if the hashrate majority ever produced one. **Its security quietly drops to "trust that most miners enforce the new rule"**, until its operator upgrades.

Hard forks are needed for anything that makes the valid set bigger: raising the block-weight limit, changing the 21 M schedule, fixing the difficulty off-by-one error from [[difficulty]], reusing a disabled opcode in legacy script. By most counts Bitcoin has never deployed a deliberate hard fork of its main rules; the closest was the coordinated removal of an old database lock limit after the accidental split of 2013 (BIP50).

### ② A short history of rule changes

| When | Change | How it was switched on |
|---|---|---|
| 2010-08 | Value-overflow fix after block 74,638 minted ~184 billion BTC | Emergency release within hours; the fixed chain overtook the bad one at block 74,691 |
| 2010 | 1 MB block-size cap | Added to the code quietly, as a soft fork |
| 2012 | P2SH (BIP16) | Miners signaled support in the coinbase, then a switch-over date |
| 2013 | Block height in the coinbase (BIP34) | "Supermajority": enforce once 750 of the last 1,000 blocks use the new version, reject old versions at 950 |
| 2015 | Strict DER signatures (BIP66), CLTV (BIP65) | Same supermajority method |
| 2016 | CSV relative timelocks (BIP68/112/113) | The first BIP9 version-bits deployment |
| 2017 | SegWit (BIP141/143) | BIP9 at 95% stalled; the BIP148 UASF and BIP91 broke the deadlock; locked in at 479,808, active at 481,824 (2017-08-24) |
| 2021 | Taproot (BIP340–342) | Speedy Trial at 90%; locked in June 2021, active at block 709,632 (2021-11-14) |

Two splits belong on the same page. On **2013-03-11**, starting at block 225,430, nodes running v0.8 (with a new database) accepted a large block that pre-0.8 nodes could not process because of a Berkeley DB lock limit. An accidental hard fork: the network split for several hours until the big pools BTC Guild and Slush downgraded to 0.7 and the old side won. On **2017-08-01**, Bitcoin Cash split off deliberately: 478,558 is the last shared block and 478,559 the first BCH-only one. [[block-size-war]] tells that story in full.

> [!HISTORY] July 2015: the danger of old nodes after a soft fork
> Shortly after BIP66 activated, a miner that had not upgraded produced a block with the old version number, which the new rules made invalid. Some large pools were mining on top of new blocks *without validating them* ("SPV mining"), and they extended the invalid block into a chain of six. Upgraded nodes ignored all of it. Old nodes and light wallets briefly treated those blocks as confirmed. The lesson: a soft fork is only as safe as the hashrate that actually enforces it.

### ③ Activation: agreeing on *when*

A new rule only works if everyone who enforces it starts on the same block. Bitcoin has tried several ways to set that moment.

- **Flag day**: "from height $H$ (or time $t$), enforce". Simple, but everyone must have upgraded by then, and nobody can see in advance whether they have.
- **Supermajority** (BIP34 style): count block version numbers among the last 1,000 blocks.
- **BIP9 version bits** (2016–): the block header's version field (see [[block-header]]) starts with the bits `001`, which leaves 29 bits for up to 29 parallel deployments. Each proposal gets a bit, a start time and a timeout. In each 2016-block retarget window, nodes count blocks that set the bit. If the count reaches the threshold, the deployment locks in, waits one more window, and activates.

<figure>
<svg viewBox="0 0 700 170" role="img" aria-label="BIP9 deployment state machine">
<defs><marker id="forks-en-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="40" width="110" height="46" rx="10" class="fx-box2"/><text x="65" y="68" text-anchor="middle" class="fx-t-b">DEFINED</text>
<rect x="185" y="40" width="110" height="46" rx="10" class="fx-blue"/><text x="240" y="68" text-anchor="middle" class="fx-t-b">STARTED</text>
<rect x="385" y="40" width="120" height="46" rx="10" class="fx-hl"/><text x="445" y="68" text-anchor="middle" class="fx-t-b">LOCKED_IN</text>
<rect x="580" y="40" width="110" height="46" rx="10" class="fx-ok"/><text x="635" y="68" text-anchor="middle" class="fx-t-b">ACTIVE</text>
<rect x="185" y="115" width="110" height="40" rx="10" class="fx-bad"/><text x="240" y="140" text-anchor="middle" class="fx-t-b">FAILED</text>
<line x1="120" y1="63" x2="182" y2="63" class="fx-line" marker-end="url(#forks-en-ah)"/>
<line x1="295" y1="63" x2="382" y2="63" class="fx-line" marker-end="url(#forks-en-ah)"/>
<line x1="505" y1="63" x2="577" y2="63" class="fx-line" marker-end="url(#forks-en-ah)"/>
<line x1="240" y1="86" x2="240" y2="112" class="fx-line" marker-end="url(#forks-en-ah)"/>
<text x="151" y="30" text-anchor="middle" class="fx-t-sm">start time</text>
<text x="340" y="30" text-anchor="middle" class="fx-t-sm">≥ threshold in</text>
<text x="340" y="52" text-anchor="middle" class="fx-t-sm">one window</text>
<text x="541" y="30" text-anchor="middle" class="fx-t-sm">+1 window</text>
<text x="541" y="52" text-anchor="middle" class="fx-t-sm">(2,016 blocks)</text>
<text x="310" y="104" class="fx-t-sm">timeout reached first</text>
</svg>
<figcaption>Figure 3 · BIP9's states, evaluated once per 2016-block window. The extra LOCKED_IN window gives the last stragglers two weeks to upgrade before the rule is enforced.</figcaption>
</figure>

The threshold is a count of blocks in one window:

$$
k = \left\lceil \theta \times 2016 \right\rceil
$$

- $\theta$: the required fraction of signaling blocks;
- $2016$: blocks per window (the same windows as difficulty retargets);
- $\lceil \cdot \rceil$: round up to a whole block.

> [!EXAMPLE] Three thresholds from real deployments
> BIP9's mainnet default, $\theta = 95\%$: $\lceil 0.95 \times 2016 \rceil = \lceil 1915.2 \rceil = 1{,}916$ blocks.
> Speedy Trial (Taproot, and the 2026 CTV client), $\theta = 90\%$: $\lceil 1814.4 \rceil = 1{,}815$.
> BIP-110 (2026), $\theta = 55\%$: $\lceil 1108.8 \rceil = 1{,}109$.

Signaling is random, because blocks are. If a fraction $p$ of the hashrate signals, the number of signaling blocks $X$ in a window is binomially distributed:

$$
P(\text{lock-in}) = P(X \ge k) = \sum_{j=k}^{2016} \binom{2016}{j}\, p^{j} (1-p)^{2016-j}
$$

- $X$: signaling blocks in one window;
- $p$: the share of hashrate that signals;
- $\binom{2016}{j}$: the number of ways to place $j$ signaling blocks among 2016.

$X$ has mean $2016p$ and standard deviation $\sqrt{2016\,p(1-p)}$, only about 10 blocks at $p = 0.95$. So the threshold is a knife edge.

> [!EXAMPLE] How sharp is 95%?
> With exactly $p = 0.95$ signaling, the mean is 1,915.2, just under 1,916: a window locks in only about **49%** of the time. At $p = 0.96$ the chance is about 98.6%; at $p = 0.94$, about 2.5%; at $p = 0.93$, about 0.01%. In other words, **a bit over 5% of hashrate can veto a 95% deployment** simply by not signaling. That is what happened to SegWit in 2016–2017.

::demo[forks-signaling]

That veto led to two ideas. **BIP8** counts by block height rather than time and adds a flag, `lockinontimeout` (LOT). With LOT=true, the last window becomes *mandatory signaling*: nodes reject non-signaling blocks, so the deployment activates on time whatever miners do. A **UASF** (user-activated soft fork) is the same idea launched by users: BIP148 said that from 2017-08-01, its nodes would reject any block not signaling for SegWit. Miners avoided a split by adopting BIP91 (a miner-run shortcut at 80%), which locked SegWit in before the date. Taproot in 2021 used **Speedy Trial**: BIP9 with a 90% threshold, a short signaling period of about three months, and a minimum activation height (709,632) so that everyone had months to upgrade after lock-in.

Remember what signaling is: miners saying "I am ready to enforce". The rule is then enforced by every upgraded node. Miners can delay a soft fork by withholding signals; they cannot make an invalid block valid.

### ④ When a split survives: two coins, replay and wipeouts

One subtlety first. A hard fork that *only* loosens a rule does not by itself guarantee a split: upgraded nodes still accept old-style blocks, so if the upgraded side has less hashrate, its nodes simply follow the longer old chain and its own new-style blocks go stale. Bitcoin Cash avoided that on purpose: its rules required the first block after the fork to be larger than 1 MB, a deliberate "fork block" that old-rule blocks could never satisfy, so the two chains separated cleanly.

If both sides of a split keep mining, the coins that existed before the split now exist on both chains. Three problems follow.

- **Replay.** A transaction valid on both chains can be copied from one to the other. Alice pays Bob on chain A, and anyone can rebroadcast the same signed bytes on chain B, spending Alice's B-coins too. **Replay protection** makes the chains' transactions incompatible. Bitcoin Cash added it by requiring a new sighash flag (`SIGHASH_FORKID`), so its signatures are invalid on Bitcoin. BIP-110 had none.
- **Wipeout.** A soft-fork split is not symmetric. The chain that ignores the new rule is invalid to upgraded nodes, but the enforcing chain is valid to everyone. If the enforcing chain ever gets more work, old nodes and non-enforcing miners reorg onto it and their own branch is wiped out, along with any transactions that existed only there. That threat is what gave the 2017 UASF its teeth: miners who ignored it risked losing their blocks if the UASF chain ever pulled ahead.
- **Difficulty.** The minority chain inherits the old difficulty but has a fraction $h$ of the hashrate:

$$
t_{\text{block}} = \frac{10\ \text{min}}{h}, \qquad t_{\text{to retarget}} = 2016 \times \frac{10\ \text{min}}{h}
$$

- $h$: the minority chain's share of the original hashrate;
- $t_{\text{block}}$: its average block interval;
- $t_{\text{to retarget}}$: how long until its first difficulty adjustment (if the split starts at a window boundary).

> [!EXAMPLE] The BIP-110 chain in August 2026
> BIP-110's mandatory signaling began at block 961,632 on 2026-08-08, exactly at a retarget boundary. Peak signaling had been 2.53%. With $h = 0.025$, blocks would come every $10 / 0.025 = 400$ minutes, and the next retarget would need $2016 \times 400 = 806{,}400$ minutes, about **560 days**. In reality the chain produced exactly two blocks (961,632 and 961,633) and stalled; about 99.85% of hashrate stayed on Bitcoin, and the BIP was marked Closed on 2026-08-09. Bitcoin Cash, facing the same problem in 2017, changed its difficulty rules in its own hard fork.

### ⑤ State of play (Sept 2026): nothing since Taproot

As of Sept 2026, **Taproot (2021-11-14, block 709,632) is still the last soft fork**. Several candidates exist, and it helps to keep the vocabulary straight: a BIP marked "Complete" is not activated, an "activation client" is not activation, and a feature running on signet is not on mainnet.

- **BIP54 (Consensus Cleanup)** fixes the timewarp attack, worst-case validation time, 64-byte transactions and duplicate coinbases. Its text is Complete (2026-05-22), but it has no mainnet activation parameters; Core PR #35793 implements it on regtest only.
- **CTV (BIP119)** is Draft. A CTV-only activation client posted on 2026-02-09 uses version bit 5, a 90% threshold (1,815 of 2,016), a window from 2026-03-30 to 2027-03-30 and a minimum activation height of 1,001,952. Signaling has been 0.00% in every tracked period.
- **OP_CAT (BIP347)** is Complete, enabled on signet via Bitcoin Inquisition, with no activation client. Other covenant ideas and the quantum-migration drafts (BIP360, BIP361) are all Drafts.

[[covenants]] and [[quantum]] discuss what these would do; [[governance]], next, asks who decides whether any of them happens.

## @analogy
Think of a Scrabble league and its **official word list**.

A **soft fork** removes words from the list: from Monday, "qi" no longer counts. Every game played by the new list is still a legal game by the old list, so referees who never got the memo still sign off on every new game. As long as most referees enforce the shorter list, the whole league keeps one ranking table. Players who try "qi" have their games voided, and they quickly learn.

A **hard fork** adds words: from Monday, "yeet" counts. Old referees void every game that uses it. Unless every referee in the league updates, there are now two leagues with two ranking tables, both claiming to be the real one, and players must decide which one their past trophies count in.

Where the analogy breaks: in Scrabble the referees *are* the enforcers. In Bitcoin, an old node doesn't enforce the removed words at all. If the upgraded referees are a minority, old referees keep approving "qi" games, and it is the *enforcers* who end up in a league of their own. That is exactly what happened to BIP-110's nodes in 2026. There is also no Scrabble version of mining: in Bitcoin, which league's table grows fastest depends on where the hashrate goes.

## @misconceptions
- **"A soft fork doesn't need miners."** — Nodes enforce the rule, but if most hashrate ignores it, the enforcing nodes end up on a slow minority chain. A soft fork keeps one chain only when most hashrate enforces it.
- **"A hard fork is a failed upgrade."** — It is a change that loosens the rules. It splits the chain only if some participants keep the old rules; in practice, getting literally everyone to upgrade is so hard that Bitcoin has avoided deliberate hard forks.
- **"Miners vote on upgrades with version bits."** — Version bits signal readiness and coordinate timing. Nodes enforce the rules; miners can delay a miner-activated soft fork but cannot make invalid blocks valid.
- **"Old nodes are unaffected by a soft fork."** — They keep working, but they stop checking the new rule and can briefly show confirmations that later vanish, as in July 2015.
- **"After a split, the chain with more hashrate is Bitcoin."** — Hashrate decides which branch is longest *among blocks a node considers valid*. Which coin the economy calls Bitcoin is decided by the nodes and users who accept it; hashrate then tends to follow the price.
- **"Soft forks can only remove features."** — They add features by giving "anything goes" slots a real meaning: CLTV, P2SH, SegWit and Taproot were all soft forks.

## @takeaways
- A **soft fork** shrinks the valid set ($V_{\text{new}} \subseteq V_{\text{old}}$), so old nodes follow the new chain; a **hard fork** enlarges it, so old nodes never do.
- A soft fork keeps one chain only if most of the hashrate enforces it; otherwise the enforcing nodes split off (BIP-110, 2026).
- BIP9 counts signaling blocks per 2016-block window against a threshold $k = \lceil \theta \times 2016 \rceil$ (1,916 at 95%, 1,815 at 90%); near the threshold, lock-in is a coin flip, so a small minority can veto.
- UASFs and BIP8's LOT=true turn signaling mandatory; Speedy Trial combined a 90% threshold with a delayed activation height.
- A lasting split creates two coins and needs replay protection; a minority chain with hashrate share $h$ waits $2016 \times 10/h$ minutes for its first retarget.
- As of Sept 2026, Taproot (2021) is still the last soft fork; BIP54 and OP_CAT are "Complete" but not activated, and the CTV client shows 0% signaling.

## @quiz
1. Which of these changes would be a **soft fork**?
   - [ ] Raising the block-weight limit from 4,000,000 to 8,000,000 WU
   - [x] Lowering the block-weight limit from 4,000,000 to 3,000,000 WU
   - [ ] Allowing the total supply to exceed 21 million
   - [ ] Re-enabling a disabled opcode so that scripts using it can succeed
   > Lowering a limit only forbids blocks that were allowed before, so every new-valid block is still old-valid. The other three make previously invalid blocks valid, which old nodes would reject.
2. A soft fork's rules are enforced by nodes, but only 30% of the hashrate runs them. An un-upgraded miner mines a block that breaks the new rule. What most likely happens?
   - [ ] The block is orphaned and the network stays on one chain
   - [x] The majority keeps building on it, so enforcing nodes are left on a slower minority chain
   - [ ] Old nodes reject the block
   - [ ] The soft fork automatically turns off
   > The 70% who don't enforce see the block as valid and extend it; their chain grows fastest. Enforcing nodes reject it and follow the 30% chain. Old nodes follow the longer chain, so the enforcers split off.
3. Under BIP9 with a 95% threshold, exactly 95% of the hashrate signals. About how likely is a given 2016-block window to lock in?
   - [ ] Certain, because 95% ≥ 95%
   - [x] About 50%
   - [ ] About 95%
   - [ ] About 5%
   > The count of signaling blocks has mean $0.95 \times 2016 = 1915.2$, just below the 1,916 needed, with a standard deviation of about 10. Roughly half of all windows fall short.
4. Why does a hard fork split the chain even if 90% of the hashrate supports it?
   - [ ] Because the 10% can outvote them
   - [x] Because old nodes reject the new blocks no matter how much work is behind them, so any remaining old-rule miners keep a separate chain
   - [ ] Because hard forks reset the difficulty
   - [ ] Because exchanges must list the new coin
   > Validity comes before work. An old node never switches to a chain containing a block it considers invalid, so as long as anyone mines by the old rules, two chains exist.
5. A minority chain splits off at a retarget boundary with 5% of the original hashrate. Roughly how long until its first difficulty adjustment?
   - [ ] Two weeks
   - [ ] About 40 days
   - [x] About 280 days
   - [ ] It adjusts immediately
   > Blocks arrive every $10/0.05 = 200$ minutes, and a window needs 2016 of them: $2016 \times 200 = 403{,}200$ minutes, about 280 days. This is why tiny minority chains stall.

## @further
- [BIP9: Version bits with timeout and delay](https://github.com/bitcoin/bips/blob/master/bip-0009.mediawiki) — the signaling state machine, thresholds and windows.
- [BIP8: Version bits with lock-in by height](https://github.com/bitcoin/bips/blob/master/bip-0008.mediawiki) — mandatory signaling and the LOT parameter.
- [BIP50: March 2013 chain fork post-mortem](https://github.com/bitcoin/bips/blob/master/bip-0050.mediawiki) — how an accidental hard fork happened and was resolved.
- [BIP148: Mandatory activation of SegWit deployment](https://github.com/bitcoin/bips/blob/master/bip-0148.mediawiki) — the 2017 UASF in its own words.
- [Bitcoin Optech: soft fork activation](https://bitcoinops.org/en/topics/soft-fork-activation/) — a curated history of activation debates and methods.
- [BIP-110 text](https://github.com/bitcoin/bips/blob/master/bip-0110.mediawiki) — the 2026 UASF's parameters, including its closing note.
- [BIP-119 CTV activation client](https://delvingbitcoin.org/t/bip-119-ctv-activation-client/2242) — the 2026 client's parameters and the discussion around it.

## @next
Forks explain *how* a rule change can happen. They don't explain *who* gets to start one, or why so many proposals never activate. The next lesson, [[governance]], maps who holds which power (developers, miners, node operators, exchanges and holders) and replays three real fights to see who actually decided.
