---
id: payment-channels
prereqs: multisig, timelocks, segwit, sighash
demo: payment-channels
---

# Payment Channels: A Private Ledger for Two

## @hook
Every on-chain payment waits for a block and pays a fee. If Alice shops at Bob's store every week, could the two of them touch the chain only twice and still pay each other a thousand times? Yes: lock the money in an output they control jointly, then privately keep rewriting how it is split. The one hard part: **how do you stop anyone from showing the blockchain an old, outdated bill?**

## @bridge
[[taproot]] just showed how one output can hold both a cooperative ending and a fallback. Earlier, in [[multisig]] we built a lock that needs two keys; in [[timelocks]] we made coins that can only move later; in [[segwit]] we saw that once transaction malleability was fixed, unbroadcast transactions could safely build on each other. This lesson snaps those three pieces together into Bitcoin's first real layer-2 structure: the **payment channel**. It forges Key ① — Ownership (a 2-of-2 plus revocation keys decides, at every moment, who may spend which part) and Key ④ — Incentives (cheating gets you wiped out), with the blockchain appearing only at the start and the end as the final judge (Key ② — Order). The next lesson, [[lightning]], wires many channels into a network.

## @intuition
### One deposit, one ledger with only two readers

Bob runs a second-hand camera shop and Alice is a regular. Paying on-chain for every purchase means waiting for confirmations and paying a fee each time: a payment like Alice's 209 vB transaction costs 1,045 sats at 5 sat/vB.

So they try something else. Alice sends one on-chain transaction that locks **500,000 sats** (about USD 500 at the course's illustrative price of 1 BTC = USD 100,000) into a **2-of-2 multisig output**: the money can only move if both Alice and Bob sign. This is the **funding transaction**; its output is the channel's "deposit", and its amount is the channel's **capacity**.

From then on, no payment goes on-chain. For each payment, the two of them privately sign a new "split sheet" saying how the deposit is divided right now:

| State | What happened | Alice | Bob |
|---|---|---|---|
| 0 | Channel just opened | 500,000 | 0 |
| 1 | Alice buys the camera | 400,000 | 100,000 |
| 2 | Bob refunds 5,000 sats for a missing lens cap | 405,000 | 95,000 |

Each split sheet is a **complete Bitcoin transaction, signed by both sides**, spending that 2-of-2 deposit output, and it could be broadcast at any time. It is called a **commitment transaction**. Normally it just sits on each party's computer. Paying means swapping a fresh set of signatures: tens of milliseconds, no miner involved, no on-chain fee.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="The life of a payment channel: two on-chain transactions around any number of off-chain updates">
<defs><marker id="payment-channels-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="34" class="fx-t-sm">On-chain (visible to the world)</text>
<line x1="20" y1="60" x2="660" y2="60" class="fx-axis"/>
<rect x="30" y="40" width="140" height="42" rx="8" class="fx-hl"/><text x="100" y="60" text-anchor="middle" class="fx-t-b">Funding tx</text><text x="100" y="76" text-anchor="middle" class="fx-t-sm">2-of-2, 500,000 sats</text>
<rect x="510" y="40" width="140" height="42" rx="8" class="fx-hl"/><text x="580" y="60" text-anchor="middle" class="fx-t-b">Closing tx</text><text x="580" y="76" text-anchor="middle" class="fx-t-sm">pays the latest split</text>
<text x="20" y="130" class="fx-t-sm">Off-chain (known only to Alice and Bob)</text>
<rect x="60" y="150" width="84" height="44" rx="8" class="fx-box2"/><text x="102" y="170" text-anchor="middle" class="fx-t">State 0</text><text x="102" y="186" text-anchor="middle" class="fx-t-bad">revoked</text>
<rect x="170" y="150" width="84" height="44" rx="8" class="fx-box2"/><text x="212" y="170" text-anchor="middle" class="fx-t">State 1</text><text x="212" y="186" text-anchor="middle" class="fx-t-bad">revoked</text>
<rect x="280" y="150" width="84" height="44" rx="8" class="fx-box2"/><text x="322" y="170" text-anchor="middle" class="fx-t">State 2</text><text x="322" y="186" text-anchor="middle" class="fx-t-bad">revoked</text>
<text x="400" y="177" text-anchor="middle" class="fx-t-b">…</text>
<rect x="430" y="150" width="96" height="44" rx="8" class="fx-ok"/><text x="478" y="170" text-anchor="middle" class="fx-t">State n</text><text x="478" y="186" text-anchor="middle" class="fx-t-ok">only valid one</text>
<line x1="144" y1="172" x2="168" y2="172" class="fx-line" marker-end="url(#payment-channels-en-ah1)"/>
<line x1="254" y1="172" x2="278" y2="172" class="fx-line" marker-end="url(#payment-channels-en-ah1)"/>
<line x1="100" y1="84" x2="100" y2="148" class="fx-line fx-dash" marker-end="url(#payment-channels-en-ah1)"/>
<line x1="500" y1="148" x2="560" y2="86" class="fx-line fx-dash" marker-end="url(#payment-channels-en-ah1)"/>
<text x="340" y="110" text-anchor="middle" class="fx-t-sm">each payment = both sign a new commitment + revoke the last one</text>
</svg>
<figcaption>Figure 1 · The life of a channel. Only two transactions ever reach the chain: open and close. However many payments happen in between, the blockchain never sees them; each old state has to be "revoked", which we explain below.</figcaption>
</figure>

Either of them can "settle up" at any time by turning the latest split sheet into an on-chain transaction. **The chain sees two transactions, open and close; the thousand payments in between never touch it.**

However many payments happen, money only moves between the two of them and the total never changes:

$$
a_k + b_k = C
$$

- $C$: the channel capacity, i.e. the amount locked in the funding output, here 500,000 sats;
- $a_k$, $b_k$: Alice's and Bob's shares in state $k$.

When Alice pays Bob $x$ sats, state $k$ becomes state $k+1$: $a_{k+1} = a_k - x$ and $b_{k+1} = b_k + x$.

> [!EXAMPLE] Check the table
> State 1: $400{,}000 + 100{,}000 = 500{,}000$. State 2: Bob refunds 5,000 sats, $405{,}000 + 95{,}000 = 500{,}000$. Money flows both ways, but not a single sat appears or disappears. Strictly speaking, the commitment transaction's own on-chain fee and two 330-sat "anchor" outputs also come out of $C$, paid by whoever opened the channel (Alice here); the mechanics section covers them.

> [!ALICE] This time, the camera is paid through the channel
> In the course's running example Alice paid for the camera with a 209 vB on-chain transaction, a 1,045-sat fee and a wait for confirmations. With this channel in place, the same 100,000 sats is just the state 0 → state 1 signature swap: no on-chain fee, done in the blink of an eye. The price: a funding transaction up front, and Alice can only pay Bob.

### The catch: old bills are still valid transactions

Here's the problem. Both parties signed the state 0 split sheet too, and it **is still a valid Bitcoin transaction**. After getting the camera, Alice could broadcast state 0 and take back all 500,000 sats, getting the camera for free. The blockchain has no idea which sheet is the "latest"; it only checks that the signatures are correct.

Once a Bitcoin transaction is signed, you can't take the signature back. So channels flip the problem around: **don't try to stop old bills from reaching the chain; make whoever broadcasts one lose everything.** Two tools make that work:

1. **A delay.** In the commitment transaction you hold, **your own share** must wait a while (say 144 blocks, about one day) before you can take it; the other side's share is available almost immediately.
2. **A revocation key.** Each time you move to a new split sheet, you hand the other side the "self-destruct switch" for the old one. With it, they can sweep your entire share during that delay.

So if Alice really did broadcast state 0: the 500,000 sats in Alice's output are locked for 144 blocks by the delay; Bob sees a revoked sheet on the chain, pulls out the revocation secret Alice handed over when they moved to state 1, and sweeps all 500,000 sats. Alice could have closed honestly with 405,000 sats; after cheating, Alice has nothing. Bob's sweeping transaction is called the **penalty transaction** (also the "justice transaction").

> [!THINK] Bob isn't cheating, just traveling and offline for a whole week. On Bob's first day away, Alice broadcasts state 0. What happens?
> Think about how long the delay is.
> ---
> The delay is only 144 blocks, about a day. Bob misses the window, so Alice legitimately collects the 500,000 sats from state 0; the penalty never fires. **A channel is safe only if you (or someone on duty for you) check the chain at least once per delay period.** That is exactly why "watchtowers" exist; the mechanics section covers them.

## @mechanics
### ① Opening: get the refund ticket before you lock the deposit

The funding output is a P2WSH 2-of-2 multisig (see [[multisig]]) with witness script `OP_2 <pubkey1> <pubkey2> OP_2 OP_CHECKMULTISIG`, the two keys sorted lexicographically. The message order for opening (BOLT 2) is careful:

1. Alice sends `open_channel`, Bob replies `accept_channel`; they exchange keys and parameters.
2. Alice builds the funding transaction but **does not broadcast it**. Alice tells Bob only its txid and output index, plus Alice's signature on Bob's version of the state 0 commitment (`funding_created`).
3. Bob replies `funding_signed`: Bob's signature on Alice's version of state 0.
4. **Only once Alice holds a signed refund ticket** is the funding transaction broadcast. After a few confirmations both sides send `channel_ready`.

Why not broadcast first? If Alice locked the money into the 2-of-2 and Bob then vanished, the funds would be stuck forever. The state 0 commitment transaction is Alice's refund ticket.

This step depends on [[segwit]]. The refund ticket spends the funding transaction's output, and its signature commits to the funding txid. Before SegWit, anyone could tweak a transaction's bytes without invalidating its signatures (malleability); a changed txid would invalidate the pre-signed refund and make the deposit a hostage. SegWit removed signatures from the txid calculation, which made "sign the child first, broadcast the parent later" safe.

One more detail is the **channel reserve**: each side must keep a small part of the channel on its own side, usually 1% of capacity, 5,000 sats here. So in state $k$ the most Alice can pay is

$$
x \le a_k - r_A
$$

- $x$: the payment amount;
- $a_k$: Alice's current share;
- $r_A$: the reserve the other side requires Alice to keep.

Section ④ shows why the reserve matters: it guarantees a cheater always has something to lose.

### ② Anatomy of a commitment: two mirror-image bills

Each state actually has **two** commitment transactions. The one Alice holds is signed by Bob; the one Bob holds is signed by Alice. They are mirror images: **in the one you hold, your own money is delayed and revocable, and the other side's money is available right away.** The point is to make the penalty land on whoever broadcasts. You can only broadcast the one you hold, and in that one it's your own money that sits behind the lock.

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="Structure of Alice's state 2 commitment transaction">
<defs><marker id="payment-channels-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="96" width="150" height="66" rx="10" class="fx-hl"/><text x="91" y="120" text-anchor="middle" class="fx-t-b">Funding output</text><text x="91" y="138" text-anchor="middle" class="fx-t-sm">2-of-2 · 500,000 sats</text><text x="91" y="153" text-anchor="middle" class="fx-t-sm">confirmed on-chain</text>
<line x1="166" y1="129" x2="222" y2="129" class="fx-line" marker-end="url(#payment-channels-en-ah2)"/>
<rect x="224" y="70" width="170" height="118" rx="10" class="fx-box"/><text x="309" y="98" text-anchor="middle" class="fx-t-b">Alice's commitment</text><text x="309" y="118" text-anchor="middle" class="fx-t">state 2</text><text x="309" y="140" text-anchor="middle" class="fx-t-sm">signed by Bob</text><text x="309" y="156" text-anchor="middle" class="fx-t-sm">Alice can add a sig</text><text x="309" y="174" text-anchor="middle" class="fx-t-sm">normally unbroadcast</text>
<line x1="394" y1="100" x2="440" y2="46" class="fx-line" marker-end="url(#payment-channels-en-ah2)"/>
<line x1="394" y1="129" x2="440" y2="129" class="fx-line" marker-end="url(#payment-channels-en-ah2)"/>
<line x1="394" y1="160" x2="440" y2="214" class="fx-line" marker-end="url(#payment-channels-en-ah2)"/>
<rect x="442" y="12" width="226" height="70" rx="10" class="fx-blue"/><text x="555" y="34" text-anchor="middle" class="fx-t-b">to_local · ≈ 405,000</text><text x="555" y="52" text-anchor="middle" class="fx-t-sm">Alice: only after 144 blocks</text><text x="555" y="70" text-anchor="middle" class="fx-t-bad">or: revocation key (Bob) now</text>
<rect x="442" y="98" width="226" height="62" rx="10" class="fx-ok"/><text x="555" y="122" text-anchor="middle" class="fx-t-b">to_remote · 95,000</text><text x="555" y="142" text-anchor="middle" class="fx-t-sm">Bob: spendable after 1 block</text>
<rect x="442" y="182" width="226" height="62" rx="10" class="fx-box2"/><text x="555" y="206" text-anchor="middle" class="fx-t-b">2 anchors · 330 each</text><text x="555" y="226" text-anchor="middle" class="fx-t-sm">either side can CPFP-bump</text>
</svg>
<figcaption>Figure 2 · The state 2 commitment transaction Alice holds. Blue is Alice's own money: delayed and revocable. Green is Bob's money: available almost at once. The one Bob holds is the reverse. "≈ 405,000" because Alice, who opened the channel, pays the commitment fee and the anchors.</figcaption>
</figure>

The to_local output's witness script (BOLT 3) is just a few lines:

```
OP_IF
    <revocationpubkey>
OP_ELSE
    <to_self_delay> OP_CHECKSEQUENCEVERIFY OP_DROP
    <local_delayedpubkey>
OP_ENDIF
OP_CHECKSIG
```

How to read it: either the **revocation pubkey** signs via the IF branch, which Bob can only do after Alice has handed over this state's secret; or Alice's delayed key signs via the ELSE branch, but `OP_CHECKSEQUENCEVERIFY` demands that the output has already aged `to_self_delay` blocks (a BIP112 relative timelock, see [[timelocks]]). The small demo below runs every way of spending it through a script interpreter with real secp256k1 signatures:

::demo[payment-channels-script]

A few expert details:

- **Anchor outputs.** The commitment fee is fixed when it is signed, but when the transaction is finally broadcast months later, fee rates may be ten times higher. So modern channels (`option_anchors`) add two 330-sat anchor outputs that either side can spend with CPFP (child pays for parent) to raise the fee on the spot; the counterparty's to_remote output also gains a 1-block CSV delay so it can't be used to interfere with that bumping.
- **What the signatures cover.** Signatures on commitment transactions use SIGHASH_ALL; in anchor channels, the counterparty's signatures on second-stage HTLC transactions use SIGHASH_SINGLE|ANYONECANPAY, so fee-paying inputs can be added later (see [[sighash]]).
- **The hidden state number.** The 48-bit commitment number is XORed with a hash of both parties' basepoints and split into two halves, one stuffed into nLockTime (top byte fixed at `0x20`) and one into the input's nSequence (top byte fixed at `0x80`). As an nLockTime, `0x20…` is above 500,000,000, so it reads as a timestamp in 1987 and is always satisfied; an nSequence of `0x80…` has the "relative lock disabled" bit set. Neither locks anything. They just let the victim recognize at a glance which state number appeared on-chain, so the matching revocation secret can be found.

### ③ Revocation: handing over the self-destruct switch

The revocation pubkey is built so that, until the secret is handed over, **nobody knows its private key**. For Alice's state $k$, Alice generates a "per-commitment secret" $s_k$ with point $S_k = s_k G$; Bob already has a revocation basepoint $R = rG$ whose secret $r$ only Bob knows. BOLT 3 defines:

$$
\text{revocationpubkey}_k = R \cdot \SHA(R \,\|\, S_k) + S_k \cdot \SHA(S_k \,\|\, R)
$$

- $R$: Bob's revocation basepoint; its secret $r$ is known only to Bob;
- $S_k$: Alice's per-commitment point for state $k$; its secret $s_k$ is known only to Alice;
- $\SHA(\cdot \,\|\, \cdot)$: SHA-256 of the two compressed public keys concatenated, used as a scalar;
- the $+$ is elliptic-curve point addition (see [[elliptic-curves]]).

Bob knows only $r$ and Alice knows only $s_k$, so for now nobody can use this key. When they move to state $k+1$, Alice sends $s_k$ to Bob inside a `revoke_and_ack` message. Now Bob has both pieces and can compute the private key:

$$
\text{revocationprivkey}_k = r \cdot \SHA(R \,\|\, S_k) + s_k \cdot \SHA(S_k \,\|\, R) \pmod n
$$

> [!DEEP] Why not simply use $R + S_k$?
> If the revocation pubkey were a plain sum of points, Alice could cheat the setup: pick a point whose key Alice knows, $X = xG$, and announce $S_k = X - R$. Then $R + S_k = X$ and the whole revocation key belongs to Alice, so the penalty never works. Multiplying each point by a hash of both public keys stops that kind of cancellation. It's the same family of defense as MuSig's protection against rogue keys in [[schnorr]].

A full payment handshake is four messages: Alice sends `commitment_signed` (Alice's signature on Bob's new commitment) → Bob replies `revoke_and_ack` (revealing the secret for Bob's old state) → Bob sends `commitment_signed` → Alice replies `revoke_and_ack`. **Only once both sides' old states are revoked is the payment irreversible.**

Does a channel with millions of updates force Bob to store millions of secrets? No. The per-commitment secrets are derived from a seed using the "shachain" scheme, where a later secret lets you derive earlier ones. BOLT 3 shows the receiver needs at most **49** stored secrets to cover $2^{48}$ states.

### ④ Three endings: cooperative close, force close, penalty

| Ending | Who starts it | What goes on-chain | How long to wait | Cost |
|---|---|---|---|---|
| Cooperative close | both sides, online, agree | 1 closing tx paying each side directly | just confirmation, no timelock | lowest, about 169 vB |
| Force close | one side alone broadcasts the **latest** commitment | the commitment tx, then each side's sweep | the broadcaster waits `to_self_delay` | higher, and may hit a fee spike |
| Penalty | the victim, against a **revoked** state | the old commitment, then the penalty tx | must happen inside the delay | the cheater loses their entire balance in that bill |

**A force close is not a penalty.** Force-closing is a perfectly legitimate unilateral exit: the other side is offline or uncooperative, so you broadcast the latest state and collect your money when the delay expires. The penalty only hits someone who broadcasts a **revoked** state.

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="Timeline of cheating and punishment">
<defs><marker id="payment-channels-en-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="30" y1="110" x2="660" y2="110" class="fx-axis" marker-end="url(#payment-channels-en-ah3)"/>
<rect x="90" y="92" width="480" height="36" rx="4" class="fx-hl"/>
<text x="330" y="115" text-anchor="middle" class="fx-t-hl">delay window: 144 blocks (about 1 day)</text>
<circle cx="90" cy="110" r="7" class="fx-fill-red"/>
<text x="90" y="72" text-anchor="middle" class="fx-t-bad">block h: Alice broadcasts revoked state 0</text>
<circle cx="150" cy="110" r="7" class="fx-fill-green"/>
<text x="170" y="160" text-anchor="middle" class="fx-t-ok">h+3: Bob's penalty tx</text>
<text x="170" y="178" text-anchor="middle" class="fx-t-sm">sweeps 500,000 with the revocation key</text>
<line x1="150" y1="118" x2="160" y2="146" class="fx-line-ok"/>
<circle cx="570" cy="110" r="7" class="fx-fill-muted"/>
<text x="570" y="160" text-anchor="middle" class="fx-t-sm">h+144: earliest Alice could claim</text>
<text x="570" y="178" text-anchor="middle" class="fx-t-bad">the money is already gone</text>
<text x="620" y="135" text-anchor="middle" class="fx-t-sm">block height</text>
</svg>
<figcaption>Figure 3 · The penalty race. Whoever broadcasts an old state has their own money locked by the delay, while the victim wins by acting at any point inside the window. A longer window gives the victim more slack, but an honest force close then waits longer too.</figcaption>
</figure>

Whether cheating pays is an expected-value question. Say the cheater's balance in the old state exceeds their latest balance by $\Delta$, and the chance of getting caught is $p$:

$$
\mathbb{E}[\text{gain from cheating}] = (1-p)\,\Delta - p\,a_{\text{new}}
$$

- $\Delta = a_{\text{old}} - a_{\text{new}}$: the extra money if the cheat succeeds;
- $a_{\text{new}}$: what an honest close would have paid, all of it confiscated if caught;
- $p$: the chance the other side (or a watchtower) spots it and acts within the delay.

Setting this below zero gives the condition for cheating to be a losing bet: $p > \dfrac{\Delta}{\Delta + a_{\text{new}}}$.

> [!EXAMPLE] Is it worth the risk for Alice?
> The latest state is 2 (Alice 405,000), and Alice's best old state is state 0 (500,000). $\Delta = 95{,}000$ and $a_{\text{new}} = 405{,}000$, so the threshold is
> $$p^* = \frac{95{,}000}{95{,}000 + 405{,}000} = 19\%$$
> As long as Bob is more than 19% likely to glance at the chain within a day, cheating is a losing trade. But if Alice later spent almost everything, down to the 5,000-sat reserve, then $\Delta = 495{,}000$ and the threshold climbs to $495{,}000 / 500{,}000 = 99\%$: **the smaller one side's balance, the more reliable the other side's monitoring must be.** The reserve pins that threshold below 100%; without it, a side with a zero balance could cheat at no risk at all.

::demo[payment-channels-penalty]

### ⑤ Watchtowers, choosing the delay, and a channel's limits

A **watchtower** stands guard for you. After each state update you hand it an encrypted package: "if you see old state $k$ on-chain, broadcast this penalty transaction". It is indexed only by a prefix of that old commitment's txid, and the decryption key is the full txid. Day to day the tower can't read anything, knows neither your balance nor who your channel is with; only if the old state really lands on-chain can it decrypt the matching package and act for you. A tower can be your own server, a friend's node, or a service from your wallet provider.

**Choosing the delay.** `to_self_delay` is a trade-off: longer gives the victim more slack, so a few days offline is fine; but an honest force close waits longer too, with money locked longer. Common values run from 144 blocks (about a day) to 2,016 blocks (about two weeks). A counterintuitive detail: this number is **set for you by the other side**. The `to_self_delay` you put in `open_channel` governs how long the *other* party must wait for its own share when it broadcasts.

**Fee risk.** Nobody knows the fee rate on closing day. Bitcoin Core 28 made TRUC (v3) transactions, one-parent-one-child package relay and keyless P2A anchors standard; Core 31, with the cluster mempool, removed the CPFP carve-out rule that older anchor channels relied on. These changes (see [[mempool]]) swapped the toolkit for bumping commitment fees, and they show that layer-2 security always leans on layer-1 mempool policy.

**On-chain cost.** However many payments you make, the chain only sees the open and the close. Spread their fees over $n$ payments:

$$
\text{on-chain cost per payment} = \frac{(v_{\text{open}} + v_{\text{close}}) \times r}{n}
$$

- $v_{\text{open}}$: size of the funding transaction (one P2WPKH input, one P2WSH output plus change), about 153 vB;
- $v_{\text{close}}$: the cooperative close (spends the 2-of-2 input, pays two P2WPKH outputs), about 169 vB;
- $r$: the fee rate (sat/vB); $n$: the number of payments made through the channel.

> [!EXAMPLE] What do 100 payments cost each?
> At 5 sat/vB: $(153 + 169) \times 5 / 100 \approx 16$ sats per payment. The plainest on-chain payment (1-in, 2-out P2WPKH, about 141 vB) costs 705 sats at the same rate. After 1,000 payments, each one carries just 1.6 sats.

**A channel's limits** are just as clear:

- there are only two parties, so Alice can only pay Bob;
- capacity is fixed at opening (the next lesson's "splicing" resizes a channel without closing it);
- both sides must be online for each update, and a receiver must be online to sign;
- the penalty only works if someone watches the chain.

> [!DEEP] Channels without penalties: LN-Symmetry (eltoo)
> If Bitcoin supported SIGHASH_ANYPREVOUT (BIP118), a newer state could simply override any older one: if someone broadcast an old state, the other side would just publish the latest, with no fine and no need to store a revocation secret per old state; multi-party channels would also become much easier. As of Sept 2026, BIP118 is still a draft and not activated. Going further, "channel factories" (many channels opened inside one shared on-chain output) also need some covenant capability; see [[covenants]].

## @analogy
A payment channel is like a **two-lock safe** shared by two partners.

On opening day, Alice puts 500,000 sats in the safe, and it only opens when both keys turn at once (the 2-of-2 funding output). On the desk lies an "opening agreement", signed by both: when the safe is opened, Alice gets this much and Bob gets that much. Every deal they strike produces a new agreement, signed by both.

The trouble is that old agreements can't be shredded; their signatures stay valid forever. So the partners adopt a rule: each time you sign a new agreement, you hand the other person a "confession" for the old one. And they agree that when the safe is opened with an agreement, **the share of whoever presented it sits at the notary for a day** before it can be collected; during that day, the other partner can present the matching confession and collect that whole share. So nobody dares open the safe with an old agreement. If the partnership ends amicably, they open it together and split by the last agreement (cooperative close); if one vanishes, the other opens it with the latest agreement and waits a day (force close).

The analogy breaks in places. A real notary checks records and may even call you; the blockchain "notary" asks nothing and mechanically runs the script: **you** must deliver the confession within the day, or it's too late. That's why real channels need stand-ins like watchtowers. And a real safe holds only two people's money, which the analogy gets exactly right: to do business with a third person, you have to link safes together, and that is the next lesson.

## @misconceptions
- **"Channel money is off-chain, so it isn't real bitcoin."** — The deposit is a real on-chain UTXO, and every commitment transaction is a real transaction signed by both sides that can be broadcast at any time. Only the record of how the money is currently split lives off-chain.
- **"A force close is the penalty."** — No. A force close unilaterally broadcasts the **latest** state and collects your money after the delay; it's completely legitimate. The penalty only hits someone who broadcasts a **revoked** state.
- **"If the other side stops cooperating, my money is trapped in the multisig."** — You always hold the latest commitment, already signed by the other side, and can broadcast it on your own. The cost is waiting out `to_self_delay` and paying the on-chain fee.
- **"Once the channel is open I can forget about it."** — The penalty only works inside the delay window. You or your watchtower must check the chain regularly, or the other side can broadcast a favorable old state while you're offline.
- **"More payments mean higher on-chain fees."** — Only the open and the close hit the chain; one payment or ten thousand costs the same on-chain, and the more payments, the less each one carries.
- **"Channel balances are public on the blockchain."** — At most the funding amount, i.e. the capacity, is visible, and only if the channel is announced. How it is split is known only to the two parties.

## @takeaways
- A payment channel = one on-chain 2-of-2 funding output + a stream of mutually signed, normally unbroadcast commitment transactions; the chain only sees the open and the close.
- Every state satisfies $a_k + b_k = C$, so money only moves between the two; the reserve keeps something at stake for each side.
- Old states can't be deleted, only neutralized by "delay + revocation key": whoever broadcasts a revoked state can lose their whole balance to the other side within the delay.
- A force close is a legitimate unilateral exit and the penalty is for cheating only; both involve waiting `to_self_delay` blocks.
- Security requires someone to watch the chain within each delay period (you or a watchtower); a channel only pays one counterparty, which is why the next lesson needs routing.

## @quiz
1. The latest channel state is Alice 405,000 / Bob 95,000. Bob broadcasts the state 1 commitment in Bob's hands (when Bob had 100,000), and Alice spots it inside the delay. What's the final outcome?
   - [ ] Bob gets 100,000 and Alice 400,000, because state 1's signatures are valid
   - [ ] Nodes reject the transaction because a newer state exists
   - [x] Alice ends up with all 500,000 and Bob gets nothing
   - [ ] Each side gets back what they originally deposited
   > State 1's signatures really are valid, and nodes will accept it; the blockchain doesn't know it was revoked. But in Bob's own commitment, Bob's 100,000 is locked by the delay, and Alice holds state 1's revocation secret, so Alice can sweep it within the delay; Alice's own 400,000 was paid out directly anyway.
2. When opening a channel, why must Alice get Bob's signature on the state 0 commitment before broadcasting the funding transaction?
   - [ ] Because nodes reject funding transactions with no child
   - [x] Otherwise, if Bob vanished, the money would be stuck in the 2-of-2 forever with no way to get a refund
   - [ ] Because state 0 has to confirm first
   - [ ] So that Bob can pay the reserve first
   > A 2-of-2 needs both signatures to move. Getting a signed state 0 first is getting the refund ticket first; only then is it safe for Alice to lock the money in.
3. In the commitment transaction Alice holds, which share carries the CSV delay and can be taken with the revocation key?
   - [ ] Bob's share
   - [x] Alice's own share
   - [ ] Both shares
   - [ ] Neither; the delay only exists in the penalty transaction
   > Only the holder can broadcast their own commitment. Putting the penalty on the holder's own output is what guarantees "whoever broadcasts an old state gets punished". The one Bob holds is the reverse.
4. In some channel, a cheater's old state pays them 50,000 sats more than the latest state, in which they have 200,000 sats. How likely must the other side be to notice in time for cheating to be a losing bet?
   - [ ] 5%
   - [x] 20%
   - [ ] 25%
   - [ ] 80%
   > $p^* = \Delta / (\Delta + a_{\text{new}}) = 50{,}000 / 250{,}000 = 20\%$. Above that, the expected gain is negative. 25% comes from wrongly dividing by $a_{\text{new}}$ alone.
5. Why were payment channels hard to build safely before SegWit?
   - [ ] There was no multisig before SegWit
   - [ ] There were no timelocks before SegWit
   - [x] Malleability could change the funding transaction's txid and invalidate the pre-signed commitment transactions
   - [ ] SegWit increased block capacity
   > A commitment's signature commits to the funding txid. Malleability let third parties change the signature encoding and thus the txid, which would void the pre-signed refund. SegWit moved witness data out of the txid calculation and fixed this for good.

## @further
- [The Lightning Network whitepaper (Poon & Dryja, 2016)](https://lightning.network/lightning-network-paper.pdf) — the original design of revocation and penalties.
- [BOLT 3: transaction and script formats](https://github.com/lightning/bolts/blob/master/03-transactions.md) — the to_local script, revocation key derivation, the hidden commitment number and shachain are all here.
- [BOLT 2: peer protocol](https://github.com/lightning/bolts/blob/master/02-peer-protocol.md) — every message for opening, updating and closing.
- [Mastering the Lightning Network (open-source book)](https://github.com/lnbook/lnbook) — its payment-channel chapter has clear diagrams that pair well with this lesson.
- [Bitcoin Optech: watchtowers](https://bitcoinops.org/en/topics/watchtowers/) — watchtower designs and the discussions around them.
- [Bitcoin Optech: anchor outputs](https://bitcoinops.org/en/topics/anchor-outputs/) — why commitments need fee bumping after the fact, and how anchors evolved.

## @next
A channel can only pay one person, and Alice can't open a channel with every shop. Could the money be relayed along two channels, Alice → Carol → Bob, with Carol in the middle unable to steal it or hold it hostage? [[lightning]] makes that work with a hash preimage and a chain of timelocks that shrink hop by hop.
