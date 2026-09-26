---
id: lightning
prereqs: payment-channels, timelocks, hashing, mempool
demo: lightning
---

# The Lightning Network: Multi-Hop Routing, HTLCs and Liquidity

## @hook
Alice and Bob have no channel between them, but Alice has one with Carol, and Carol has one with Bob. Can the money be relayed through Carol, with Carol unable to steal it or hold it hostage? The answer is a 32-byte secret plus a chain of timelocks that shrink hop by hop: **either the whole route settles together, or the whole route refunds together.**

## @bridge
[[payment-channels]] gave two people a private ledger, but it can only pay the one person on the other end. This lesson wires channels into a network: the one-way property of [[hashing]] builds a "pay against a preimage" conditional payment, and the absolute timelocks from [[timelocks]] give each hop a refund deadline. It keeps forging Key ① — Ownership (an HTLC spells out under which condition the money belongs to whom) and Key ④ — Incentives (routing fees make Carol willing to help, the penalty mechanism keeps Carol from misbehaving), and it lays the groundwork for the side-by-side comparison in [[l2-spectrum]].

## @intuition
### Why relay at all

Suppose 1,000 people all want to pay each other. If every pair opened a channel, the number of channels needed would be

$$
N_{\text{full mesh}} = \frac{n(n-1)}{2}
$$

- $n$: the number of people;
- $N$: the number of channels, each needing at least two on-chain transactions (open and close).

> [!EXAMPLE] How many channels for 1,000 people?
> $1{,}000 \times 999 / 2 = 499{,}500$ channels, which means close to a million on-chain transactions. If each person opens channels with just one or two well-connected nodes, a thousand or two channels in total will do. The price: payments have to be relayed through other people's channels.

So the Lightning Network looks more like an airline route map: most people connect to a few hubs, and a payment travels channel by channel, one hop at a time.

### The relay problem: why won't the middleman just keep the money?

This time Alice pays Bob's shop 100,000 sats for the camera over Lightning (about USD 100 at the illustrative 1 BTC = USD 100,000). Alice and Bob have no channel, but Alice has one with Carol, a routing node, and Carol has one with Bob.

The naive approach: Alice pays Carol 100,011 sats in their channel and **trusts** Carol to pay Bob 100,000 sats in the other one. But Carol could simply pocket the money and do nothing. We need a payment where Carol gets Alice's money **only after** Bob has been paid.

### One secret unlocks the whole route

Lightning does it in five steps:

1. **Bob sets the puzzle.** Bob's wallet picks a random 32-byte secret $R$, called the **preimage**, computes its hash $H = \SHA(R)$, and puts $H$ in an invoice for Alice. Only Bob knows $R$.
2. **Alice tells Carol:** "These 100,011 sats are yours **provided** you show me a number whose hash is $H$ before block 969,120; after that deadline, the money comes back to me."
3. **Carol tells Bob the same thing,** except the amount is 11 sats smaller (Carol's fee) and the deadline is earlier: block 969,040.
4. **Bob reveals $R$** and collects 100,000 sats from Carol. At that moment Carol learns $R$ too.
5. **Carol takes $R$ to Alice** and collects 100,011 sats. Carol nets 11 sats.

This "pay against a preimage, refund automatically after a deadline" conditional payment is an **HTLC** (Hashed Time-Locked Contract).

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The HTLC chain for Alice paying Bob through Carol">
<defs><marker id="lightning-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="92" width="110" height="56" rx="12" class="fx-blue"/><text x="75" y="118" text-anchor="middle" class="fx-t-b">Alice</text><text x="75" y="136" text-anchor="middle" class="fx-t-sm">payer</text>
<rect x="285" y="92" width="110" height="56" rx="12" class="fx-purple"/><text x="340" y="118" text-anchor="middle" class="fx-t-b">Carol</text><text x="340" y="136" text-anchor="middle" class="fx-t-sm">routing node</text>
<rect x="550" y="92" width="110" height="56" rx="12" class="fx-ok"/><text x="605" y="118" text-anchor="middle" class="fx-t-b">Bob</text><text x="605" y="136" text-anchor="middle" class="fx-t-sm">payee, knows R</text>
<line x1="132" y1="104" x2="282" y2="104" class="fx-line-hl" marker-end="url(#lightning-en-ah1)"/>
<line x1="397" y1="104" x2="547" y2="104" class="fx-line-hl" marker-end="url(#lightning-en-ah1)"/>
<text x="207" y="60" text-anchor="middle" class="fx-t-hl">② HTLC 100,011 sats</text><text x="207" y="78" text-anchor="middle" class="fx-t-sm">preimage of H · expires 969,120</text>
<text x="472" y="60" text-anchor="middle" class="fx-t-hl">③ HTLC 100,000 sats</text><text x="472" y="78" text-anchor="middle" class="fx-t-sm">preimage of H · expires 969,040</text>
<line x1="547" y1="138" x2="397" y2="138" class="fx-line-ok" marker-end="url(#lightning-en-ah1)"/>
<line x1="282" y1="138" x2="132" y2="138" class="fx-line-ok" marker-end="url(#lightning-en-ah1)"/>
<text x="472" y="170" text-anchor="middle" class="fx-t-ok">④ reveal R, take 100,000</text>
<text x="207" y="170" text-anchor="middle" class="fx-t-ok">⑤ reveal R, take 100,011</text>
<rect x="470" y="200" width="200" height="38" rx="8" class="fx-hl"/><text x="570" y="224" text-anchor="middle" class="fx-t">① invoice: H = SHA256(R)</text>
<line x1="470" y1="219" x2="80" y2="219" class="fx-line fx-dash" marker-end="url(#lightning-en-ah1)"/>
</svg>
<figcaption>Figure 1 · One secret R binds two channels into a single atomic trade. Orange arrows "lock" (from payer toward payee); green arrows "unlock" (the preimage travels back from the payee). Note the deadlines: the farther a hop is from Bob, the later its deadline.</figcaption>
</figure>

Why can't Carol steal? Without $R$, Carol can't collect Alice's money; the only way to get $R$ is from Bob, and Bob reveals $R$ exactly when collecting Carol's money. Why can't Carol hold it hostage? Even if Carol or Bob goes silent forever, every HTLC refunds automatically at its deadline. **The payment either succeeds along the whole route or refunds along the whole route; the middleman gets no third option.**

A neat side effect: $R$ is Alice's **receipt**. Only Bob knew $R$, so once Alice holds it, Alice has proof that Bob was paid.

> [!THINK] Why must Alice's deadline to Carol (969,120) be later than Carol's deadline to Bob (969,040)? What goes wrong if they're equal?
> Put yourself in Carol's shoes.
> ---
> Suppose both deadlines are 969,040. Bob can wait until the last moment and reveal $R$ on-chain at block 969,039, collecting Carol's money. By the time Carol reads $R$ from the chain and turns to Alice, Alice's HTLC has also expired and Alice can take the refund. Carol paid Bob but can't collect from Alice. **The upstream deadline must exceed the downstream one by a buffer, so the middleman has time to catch the preimage and pass it back.** That buffer is the `cltv_expiry_delta` each node publishes.

## @mechanics
### ① The HTLC: a hashlock plus a timelock

The textbook HTLC script (the one Carol offers Bob) looks like this:

```
OP_IF
    OP_SHA256 <H> OP_EQUALVERIFY
    <Bob's pubkey>
OP_ELSE
    <969040> OP_CHECKLOCKTIMEVERIFY OP_DROP
    <Carol's pubkey>
OP_ENDIF
OP_CHECKSIG
```

Two paths: Bob shows the preimage and signs, at any time; or, after block 969,040, Carol signs and takes the money back (`OP_CHECKLOCKTIMEVERIFY`, the BIP65 absolute timelock, see [[timelocks]]). Here is that script, run with real SHA-256 and real signatures:

::demo[lightning-htlc]

> [!EXAMPLE] A real preimage and its hash
> Suppose Bob's wallet draws the preimage
> `e67638e6166b5d3b0e0afff53c506861ffc0b46d039a6614ce652034263fa45d`
> Then the payment hash written into the invoice is $H = \SHA(R) =$
> `9e8f1a3f7332a582c32cbbe2451d0251b10f0b73d116e8115fbb03db5d95ec36`
> Working backwards from $H$ to $R$ takes about $2^{256}$ tries (see [[hashing]]), so Carol has to wait for Bob to reveal it.

Real channel HTLCs are a bit more involved:

- **An HTLC is an extra output of the commitment transaction.** Each HTLC in flight takes one more output in both parties' commitments, next to to_local and to_remote, so it carries a revocation branch as well: whoever broadcasts a revoked state loses their side of the HTLCs too. Each HTLC adds 172 WU to the commitment's weight; to keep commitments within standard size, at most 483 HTLCs can be in flight in each direction.
- **A byte-saving form.** The BOLT 3 script checks `OP_HASH160 <RIPEMD160(H)>` instead of comparing the 32-byte $H$. Since $\HASHONE(R) = \text{RIPEMD160}(\SHA(R))$, the check is equivalent and 12 bytes shorter.
- **Second-stage transactions.** When the broadcaster claims its own HTLC, it goes through a pre-signed HTLC-success or HTLC-timeout transaction whose output carries the `to_self_delay`. That keeps the revocation mechanism working for HTLCs too.
- **Normally nothing touches the chain.** When all goes well, an HTLC is just a channel state update: added with `update_add_htlc`, removed with `update_fulfill_htlc` (carrying $R$) or `update_fail_htlc`, each followed by a round of `commitment_signed` / `revoke_and_ack`. HTLCs only need to be enforced on-chain when someone vanishes or misbehaves.

### ② Shrinking timelocks: an escape window for the middleman

Number the nodes on the route from the payer: $0, 1, \dots, n$ (Alice is 0, Bob is $n$), and let $T_i$ be the expiry height of the HTLC that node $i$ receives. Counting back from the payee:

$$
T_n = h + \Delta_{\text{final}}, \qquad T_i = T_{i+1} + \Delta_i
$$

- $h$: the block height when the payment starts;
- $\Delta_{\text{final}}$: the minimum deadline the payee asks for in the invoice (`min_final_cltv_expiry_delta`);
- $\Delta_i$: the `cltv_expiry_delta` published by routing node $i$, i.e. the buffer it demands;
- $T_i$: the height after which the HTLC node $i$ receives can be refunded.

> [!EXAMPLE] The deadlines for Alice → Carol → Bob
> In late Sept 2026 the block height is about 969,000, so take $h = 969{,}000$. Bob's invoice asks for $\Delta_{\text{final}} = 40$, and Carol publishes $\Delta_{\text{Carol}} = 80$:
> $$T_{\text{Bob}} = 969{,}000 + 40 = 969{,}040, \qquad T_{\text{Carol}} = 969{,}040 + 80 = 969{,}120$$
> In the worst case Bob only reveals $R$ on-chain at 969,039, and Carol still has about 81 blocks (about 13 hours) to enforce $R$ in the Carol–Alice channel. Conversely, Alice's 100,011 sats could be locked for up to 120 blocks (about 20 hours) before a refund.

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="HTLC deadlines shrinking hop by hop">
<defs><marker id="lightning-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="130" x2="650" y2="130" class="fx-axis" marker-end="url(#lightning-en-ah2)"/>
<text x="60" y="152" text-anchor="middle" class="fx-t-sm">969,000</text><text x="60" y="168" text-anchor="middle" class="fx-t-sm">payment starts</text>
<line x1="60" y1="122" x2="60" y2="138" class="fx-axis"/>
<rect x="60" y="86" width="240" height="24" rx="4" class="fx-ok"/><text x="180" y="103" text-anchor="middle" class="fx-t">Carol → Bob HTLC live</text>
<rect x="60" y="50" width="480" height="24" rx="4" class="fx-blue"/><text x="300" y="67" text-anchor="middle" class="fx-t">Alice → Carol HTLC live</text>
<line x1="300" y1="40" x2="300" y2="138" class="fx-line-bad fx-dash"/><text x="300" y="152" text-anchor="middle" class="fx-t-bad">969,040</text>
<line x1="540" y1="40" x2="540" y2="138" class="fx-line-bad fx-dash"/><text x="540" y="152" text-anchor="middle" class="fx-t-bad">969,120</text>
<rect x="300" y="86" width="240" height="24" rx="4" class="fx-hl"/><text x="420" y="103" text-anchor="middle" class="fx-t-hl">Carol's buffer: 80 blocks</text>
<text x="620" y="152" text-anchor="middle" class="fx-t-sm">block height</text>
</svg>
<figcaption>Figure 2 · Deadlines grow hop by hop back from the payee. The orange stretch is Carol's `cltv_expiry_delta`: downstream must reveal the preimage before 969,040 at the latest, while upstream only refunds at 969,120, so Carol, in the middle, always has time.</figcaption>
</figure>

The longer the route, the longer the payer's money might be locked, so wallets reject routes whose total deadline is too far out (typical caps are on the order of two weeks, about 2,016 blocks). To stop intermediate nodes from guessing their distance to the destination from the deadlines, payers also add a random "shadow" offset to the final hop.

### ③ Routing fees and invoices

Routing nodes charge according to the fee policy they publish (the BOLT 7 `channel_update` message):

$$
\text{fee} = \text{base} + \frac{\text{ppm} \times \text{amount}}{10^6}
$$

- $\text{base}$: a fixed base fee per payment;
- $\text{ppm}$: a proportional rate in parts per million;
- $\text{amount}$: the amount this node **forwards onward**.

Lightning amounts are denominated in **millisatoshis** (msat, 1 sat = 1,000 msat), so a fee can be a fraction of a sat.

> [!EXAMPLE] How much does Carol charge?
> Carol's policy: base 1 sat (1,000 msat), 100 ppm. Carol forwards 100,000 sats to Bob:
> $$\text{fee} = 1 + \frac{100 \times 100{,}000}{10^6} = 1 + 10 = 11\ \text{sats}$$
> So Alice sends 100,011 sats. For comparison, the same amount on-chain at 5 sat/vB costs a 1,045-sat fee plus the wait for confirmations.

With several hops, fees are computed **backwards from the payee**, just like deadlines: each node charges on the amount it forwards, $A_i = A_{i+1} + \text{fee}_{i}(A_{i+1})$, where $A_i$ is the amount node $i$ receives. The payer ends up paying $A_0$, and the difference is the total routing fee.

An expert detail tied to millisatoshis: the chain only handles whole sats and has a dust limit. An HTLC too small to deserve its own output is "trimmed" and simply added to the commitment's fee. Such tiny in-flight payments rest on the fact that the counterparty won't destroy a whole channel over a few sats, not on an enforceable script.

**The invoice (BOLT11)** is a bech32 string Bob gives Alice; it's what the QR code contains. Its prefix names the network and the amount: 100,000 sats = 0.001 BTC = 1 milli-BTC, so Bob's invoice starts `lnbc1m1p…` (`lnbc` means Bitcoin mainnet, `1m` is the amount, the next `1` is the separator). Inside are the payment hash $H$, a "payment secret" (which stops intermediate nodes from impersonating the destination to probe it), a description, an expiry (3,600 seconds by default), the deadline required for the final hop, optional route hints, and finally a signature from Bob's node.

**An invoice is single-use.** After a payment, every node on the route has seen $R$; if Alice paid the same invoice again, any intermediate node that saw $R$ could simply claim the money.

::demo[lightning-fees]

### ④ Onion routing and pathfinding: the payer picks the route but can't see the balances

Lightning uses **source routing**: Alice's node chooses the entire route itself. It works from the channel graph that the network "gossips" (BOLT 7): each public channel's two ends, its capacity, its fees and its deadline requirements.

Once the route is chosen, Alice wraps each hop's instructions in layers of encryption, making an **onion packet** (BOLT 4, the Sphinx format). Each node can peel only its own layer, reads "forward this much, out through this channel, with this deadline", and passes the rest along. The onion has a fixed size of 1,366 bytes (1 version byte + 33-byte ephemeral key + 1,300-byte payload + 32-byte HMAC) and is re-padded to the same size after each layer is removed. So Carol doesn't know which hop of the route this is, whether Alice is the real payer, or whether Bob is the real payee. Errors travel back along the route, encrypted the same way.

The hard part is **liquidity**. A channel's **capacity** is public, but how it is split between the two ends is known only to them. For a payment to succeed, every hop needs enough balance on the sending side:

- in the Alice → Carol channel, Alice's side needs at least 100,011 sats: Alice's **outbound liquidity**;
- in the Carol → Bob channel, Carol's side needs at least 100,000 sats, which from Bob's point of view is **inbound liquidity**.

Alice can't see Carol's balance in the other channel, only estimate it. A common model (from research by Pickhardt and colleagues) assumes each balance is uniformly distributed between 0 and the capacity, giving the probability that a route succeeds:

$$
P(\text{success}) = \prod_{i} \frac{c_i + 1 - a_i}{c_i + 1}
$$

- $c_i$: the capacity of the $i$-th channel on the route;
- $a_i$: the amount that must pass through it;
- $\prod$: the per-hop probabilities multiplied, since every hop must succeed.

> [!EXAMPLE] Bigger payments are harder to deliver
> Say Alice–Carol has capacity 1,000,000 sats and Carol–Bob 500,000 sats. Paying 100,000 sats: $0.9 \times 0.8 \approx 0.72$. Paying 400,000 sats: $0.6 \times 0.2 = 0.12$. That's why wallets split large payments into parts sent along different routes (**multi-path payments**, MPP): all parts share one payment hash and Bob only reveals $R$ once every part has arrived, so the payment stays atomic as a whole.

Failure is routine in Lightning: if a hop lacks the balance, it returns `temporary_channel_failure`, the HTLCs unwind along the route, and the wallet tries another path. Users usually just see a second or two of waiting.

### ⑤ Lightning in 2026: LSPs, splicing, BOLT12 and known weaknesses

**Inbound liquidity and LSPs.** A new user who funds their own channel has all the money on their side: they can pay but can't receive. **Lightning Service Providers** (LSPs) solve this: when your first payment arrives, the LSP opens a channel to you "just in time" (JIT), and often lets you use it before the funding transaction confirms (a **zero-conf channel**, where you trust the LSP not to double-spend that funding transaction). Phoenix (ACINQ) is the flagship self-custodial wallet built this way; it left US app stores in May 2024 and, as of Sept 2026, is listed on the US App Store again.

**Splicing** resizes a channel without closing it: a new funding transaction spends the old funding output while the channel keeps working. Splicing was merged into the BOLT spec on 2026-03-23; Core Lightning v26.04 (2026-04-20) moved it out of experimental status; Eclair/Phoenix and LDK support it too, and LND reportedly has not shipped it yet.

**BOLT12 offers** were merged into the spec on 2024-09-24. Unlike single-use BOLT11 invoices, an offer is a static, reusable code (starting with `lno1…`); the payer uses onion messages to request a fresh invoice from the payee, and with **blinded paths** the payee need not reveal its own node. Core Lightning, LDK and Eclair support it natively; LND needs the external LNDK daemon.

> [!FACT] Network size as of Sept 2026
> mempool.space's latest snapshot (2026-08-30): about **3,754 BTC** of public capacity, roughly 16,200 nodes and 32,500 channels. Capacity peaked around 5,852 BTC on 2025-12-28 and fell about 21% over two months in summer 2026. Different trackers count very differently (1ML shows only about 2,680 BTC), so don't mix sources. Public capacity is a **lower bound**, since unannounced private channels aren't counted, and it is **not throughput**: the same liquidity can be reused many times a day.

**Known weaknesses** are worth remembering too:

- **Receiving requires being online.** The payee must be online to sign and reveal $R$; mobile wallets lean on their LSP to coordinate.
- **Channel jamming:** an attacker sends payments that never settle, filling a node's 483 HTLC slots or locking up its liquidity at almost no cost. Mitigations are still being researched.
- **Replacement cycling** (disclosed in 2023): the attacker exploits mempool replacement rules to keep pushing a routing node's HTLC-timeout transaction out of mempools, and so steals the HTLC. Implementations have deployed mitigations; it's another reminder that layer-2 security leans on layer-1 mempool policy (see [[mempool]]).
- **Privacy is imperfect.** A payment uses the same $H$ at every hop, so someone controlling two nodes on the route can link them; balances can also be probed out by repeated attempts. Future **PTLCs** (point time-locked contracts), built on Schnorr adaptor signatures, would give each hop a different lock (see [[schnorr]]). More on privacy in [[privacy-tools]].
- **Small channels break down when fees are high.** When on-chain fee rates spike, force-closing a small channel can cost more than the channel holds.

## @analogy
A Lightning payment is like a chain of **parcel lockers with pickup codes**.

Bob thinks of a pickup code $R$ and tells Alice only the code's "fingerprint", $H$. Alice puts 100,011 sats in a locker outside Carol's door with a note: "Whoever enters a code with fingerprint $H$ may open this; after Thursday, the money goes back to Alice." Carol turns around and puts 100,000 sats in a locker outside Bob's door with the same fingerprint, but a refund date of **Wednesday**.

Bob opens the locker at Bob's door with $R$ and takes the money. The locker's log now shows the code; Carol sees it and, before Thursday, uses it to open the locker Alice left at Carol's door. Carol's extra 11 sats are the delivery fee. If Bob never opens that locker, no harm done: after Wednesday and Thursday the money goes back where it came from. The deadlines move later, day by day, from Bob back toward Alice, so Carol always has time to pass the code along.

The analogy breaks in three places. First, with real lockers you drop the goods and then they're picked up; in Lightning, Carol must **already** have enough money on Carol's side of the channel to Bob, which is the liquidity problem, invisible in the picture. Second, a real courier knows where a parcel comes from and where it goes, while onion routing tells Carol only the previous and next stop. Third, lockers have an owner who could open them; Lightning's "lockers" are Bitcoin scripts with no administrator and no way to pry them open.

## @misconceptions
- **"Routing nodes can intercept my payment."** — They can't. An intermediate node can't collect upstream without the preimage, and it only gets the preimage at the moment it has already paid downstream; if it stalls, every HTLC refunds at its deadline.
- **"Lightning is a different coin."** — The channels lock real on-chain bitcoin, and every state can be enforced on-chain. Lightning just moves the updates of "who owns how much" off-chain.
- **"Public capacity is all the money in Lightning, and also its throughput."** — Public capacity is only a lower bound (private channels aren't counted), and it isn't throughput: the same liquidity can be reused many times a day. It stood around 3,700–3,800 BTC at the end of Aug 2026.
- **"Once I open a channel I can receive payments."** — A channel you fund yourself has all the money on your side: outbound liquidity only. Receiving needs money on the other side, i.e. inbound liquidity, often supplied by an LSP.
- **"Lightning payments are fully anonymous."** — Onion routing hides most of the route, but the same payment hash runs through every hop, balances can be probed, and an LSP sees a lot. It's more private than on-chain payments, but it isn't anonymous.
- **"Lightning fees are always close to zero."** — Routing fees are usually tiny, but opening and closing channels, LSP services and force closes during fee spikes all cost real on-chain money.

## @takeaways
- Lightning wires payment channels into a network: a payment is forwarded hop by hop through channels, and intermediate nodes need not be trusted.
- HTLC = hashlock + timelock: show the preimage of $H$ to collect, or get refunded after the deadline; the preimage travels back from the payee, unlocking each hop and doubling as the payment receipt.
- Deadlines grow hop by hop back from the payee ($T_i = T_{i+1} + \Delta_i$), giving every intermediate node time to catch the preimage; that's what makes the route "all or nothing".
- Routing fee $= \text{base} + \text{ppm} \times \text{amount} / 10^6$, also computed backwards from the payee; Lightning amounts are in millisatoshis.
- Balances are private, so pathfinding is inherently probabilistic; inbound liquidity, the online requirement, channel jamming and privacy leaks are live problems in 2026, and LSPs, splicing and BOLT12 are the main lines of improvement.

## @quiz
1. The current height is 969,000. Bob's invoice asks for a final deadline of 40 blocks, and Carol's `cltv_expiry_delta` is 80. At what height should Alice's HTLC to Carol expire?
   - [ ] 969,040
   - [ ] 969,080
   - [x] 969,120
   - [ ] 969,200
   > Count back from the payee: $T_{\text{Bob}} = 969{,}000 + 40 = 969{,}040$ and $T_{\text{Carol}} = 969{,}040 + 80 = 969{,}120$. 969,080 adds Carol's buffer to the current height and ignores the downstream deadline.
2. Carol charges base 2 sats and 500 ppm. Bob must receive 200,000 sats. How much must Alice hand Carol?
   - [ ] 200,002 sats
   - [x] 200,102 sats
   - [ ] 200,500 sats
   - [ ] 201,000 sats
   > $\text{fee} = 2 + 500 \times 200{,}000 / 10^6 = 2 + 100 = 102$ sats. ppm means parts per million, so 500 ppm is 0.05%.
3. After a successful payment, what is the preimage $R$ in Alice's hands good for?
   - [ ] It can close Alice's channel with Carol
   - [x] It proves Bob was paid, because only Bob knew $R$ beforehand
   - [ ] Alice can use it to pay the same invoice again without fees
   - [ ] Nothing; it's void once the payment completes
   > Only Bob knew $R$; if it has traveled back, Bob must have revealed it to collect, so it serves as a receipt. Paying the same invoice again would be dangerous: every node on the route saw $R$ and could claim the money directly.
4. What happens if Carol, after getting $R$ from Bob, decides not to collect from Alice?
   - [ ] Alice loses 100,011 sats
   - [ ] Bob's payment gets reversed
   - [x] Only Carol loses: Carol already paid Bob 100,000 sats, and Alice's HTLC refunds to Alice at its deadline
   - [ ] The whole network pauses the payment until Carol acts
   > HTLCs are designed so each participant can only hurt themselves. If Carol sits on $R$, Alice's HTLC refunds at expiry and Bob has already been paid, so the loss falls entirely on Carol.
5. A new user funds a 1,000,000-sat channel entirely with their own money, then asks a friend to pay them 50,000 sats. The payment fails. What's the most likely reason?
   - [ ] The channel's capacity is too small
   - [x] All the money in the channel is on their own side, so there is no inbound liquidity
   - [ ] Lightning can't handle amounts as small as 50,000 sats
   - [ ] The funding transaction needs 100 confirmations
   > Capacity is ample, but it's all on their side: they can pay out, yet nobody can pay in. Fixes include spending some first, having someone open a channel to them, using an LSP, or rebalancing with tools like splicing.
6. A route crosses two channels with capacities of 1,000,000 and 200,000 sats. Under the uniform-balance model, roughly how likely is a 100,000-sat payment to succeed?
   - [ ] 90%
   - [ ] 72%
   - [x] 45%
   - [ ] 10%
   > $P \approx \dfrac{900{,}000}{1{,}000{,}000} \times \dfrac{100{,}000}{200{,}000} = 0.9 \times 0.5 = 0.45$. The narrowest channel accounts for most of the failure risk.

## @further
- [BOLT 11: invoice format](https://github.com/lightning/bolts/blob/master/11-payment-encoding.md) — the `lnbc` prefix, amount units, and every field.
- [BOLT 4: onion routing](https://github.com/lightning/bolts/blob/master/04-onion-routing.md) — the Sphinx packet layout and per-hop processing rules.
- [The Lightning Network whitepaper (Poon & Dryja)](https://lightning.network/lightning-network-paper.pdf) — the original design of HTLCs and multi-hop payments.
- [Bitcoin Optech: offers (BOLT12)](https://bitcoinops.org/en/topics/offers/) — reusable payment codes, blinded paths, and each implementation's progress.
- [Bitcoin Optech: splicing](https://bitcoinops.org/en/topics/splicing/) — the design and deployment history of resizing channels without closing them.
- [mempool.space Lightning dashboard](https://mempool.space/lightning) — live statistics on public nodes, channels and capacity (remember: a lower bound).
- [Mastering the Lightning Network (open-source book)](https://github.com/lnbook/lnbook) — chapters on routing, onions and pathfinding.

## @next
Lightning is one specific trust model: you can exit unilaterally, but you must watch the chain and manage liquidity. Other "layer 2s" make very different trade-offs: federated sidechains, ecash mints, Ark, statechains, BitVM bridges. [[l2-spectrum]] measures them all with one ruler: who can steal your money, who can freeze it, and can you leave on your own without anyone's permission?
