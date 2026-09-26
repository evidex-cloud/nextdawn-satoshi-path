---
id: l2-spectrum
prereqs: digital-cash, custody, multisig, lightning
demo: l2-spectrum
---

# The L2 Trust Spectrum: Sidechains, Ark, Ecash and BitVM

## @hook
The label "Bitcoin layer 2" gets stuck on very different things: some let you take your coins back on-chain by yourself at any time, some need a group of people to sign before you can withdraw, and with some, one company disappearing means your money is gone. This lesson doesn't memorize brands. It measures every system with three questions: **who can steal your money, who can freeze it, and can you leave on your own without anyone's permission?**

## @bridge
[[lightning]] showed one specific trade-off: you can exit unilaterally, at the price of watching the chain and managing liquidity. Earlier we compared exchanges, ETFs and self-custody in [[custody]], computed the theft and loss odds of m-of-n schemes in [[multisig]], and met DigiCash's 1990s blind signatures in [[digital-cash]]. This lesson combines those tools to line up today's self-described "Bitcoin layer 2s". It forges Key ① — Ownership: do you own the coins themselves, or someone's promise to pay you coins? It also touches Key ③ — Rules: are the rules enforced by every node, or by a federation?

## @intuition
### Why layer 1 can't fit everyone

Start with some arithmetic. A block holds at most 4,000,000 weight units, i.e. 1,000,000 vB; a plain payment is about 141 vB. Suppose all 8 billion people on Earth took turns making on-chain payments:

$$
\text{years between turns per person} = \frac{\text{population}}{52{,}560 \times \dfrac{10^6\ \text{vB}}{141\ \text{vB}}}
$$

- $52{,}560$ in the denominator: blocks per year ($6 \times 24 \times 365$);
- $10^6\ \text{vB} / 141\ \text{vB} \approx 7{,}092$: the most plain payments one block can hold;
- the numerator: the number of people who want to use bitcoin.

> [!EXAMPLE] How long is the queue for 8 billion people?
> A year holds at most about $52{,}560 \times 7{,}092 \approx 3.7 \times 10^8$ plain payments. $8 \times 10^9 / 3.7 \times 10^8 \approx 21$: **each person would get one on-chain transaction roughly every 21 years.** And that's the ideal case where blocks carry nothing but minimal payments.

So layer 1 is inherently a settlement layer, and most everyday payments must move elsewhere. Every layer 2 shares one idea: **let many people and many payments share a few on-chain UTXOs.** But once a UTXO is shared, someone else has a say over it. What differs is what kind of say.

### Three questions, one ruler

Whatever a system calls itself, ask it these three questions:

1. **Who can steal?** Can anyone other than you (or a group colluding) move your coins?
2. **Who can freeze?** Can anyone stop you from moving your money, temporarily or forever, for example by refusing to process, going offline, or obeying a court order?
3. **Can you exit unilaterally?** If every operator vanishes or turns malicious, can you get your money back to layer 1 with only your own signature and Bitcoin's rules? How long does it take, and what fee does it cost?

Plus two supporting questions: how often do you need to be online, and how much privacy do your payments have from the operator?

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="The layer-2 trust spectrum">
<defs><marker id="l2-spectrum-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="20" y1="125" x2="680" y2="125" class="fx-axis" marker-end="url(#l2-spectrum-en-ah1)"/>
<rect x="20" y="104" width="140" height="42" rx="6" class="fx-bad"/>
<rect x="160" y="104" width="160" height="42" rx="6" class="fx-hl"/>
<rect x="320" y="104" width="170" height="42" rx="6" class="fx-blue"/>
<rect x="490" y="104" width="180" height="42" rx="6" class="fx-ok"/>
<text x="90" y="130" text-anchor="middle" class="fx-t-b">trust one party</text>
<text x="240" y="130" text-anchor="middle" class="fx-t-b">trust a majority (m-of-n)</text>
<text x="405" y="130" text-anchor="middle" class="fx-t-b">trust one honest party</text>
<text x="580" y="130" text-anchor="middle" class="fx-t-b">trust Bitcoin + be online</text>
<text x="90" y="80" text-anchor="middle" class="fx-t">custodial wallets · exchanges</text>
<text x="90" y="62" text-anchor="middle" class="fx-t">Cashu mints</text>
<text x="240" y="80" text-anchor="middle" class="fx-t">Fedimint guardians</text>
<text x="240" y="62" text-anchor="middle" class="fx-t">Liquid federation (11-of-15)</text>
<text x="405" y="80" text-anchor="middle" class="fx-t">statechains · Spark</text>
<text x="405" y="62" text-anchor="middle" class="fx-t">BitVM2 bridges (1-of-N)</text>
<text x="580" y="80" text-anchor="middle" class="fx-t">Lightning · Ark</text>
<text x="580" y="62" text-anchor="middle" class="fx-t">layer-1 self-custody</text>
<text x="90" y="172" text-anchor="middle" class="fx-t-sm">one party can steal or freeze</text>
<text x="240" y="172" text-anchor="middle" class="fx-t-sm">m must collude to steal</text>
<text x="240" y="188" text-anchor="middle" class="fx-t-sm">n−m+1 refusing freezes</text>
<text x="405" y="172" text-anchor="middle" class="fx-t-sm">all must cheat to steal</text>
<text x="580" y="172" text-anchor="middle" class="fx-t-sm">nobody can steal; exit costs fees and time</text>
<text x="20" y="226" class="fx-t-sm">stronger trust assumptions</text>
<text x="680" y="226" text-anchor="end" class="fx-t-sm">closer to Bitcoin's own security</text>
</svg>
<figcaption>Figure 1 · The layer-2 trust spectrum (schematic). Systems in the same box differ a lot in detail: Ark exits must beat an expiry, statechains require trusting the operator to delete old keys. Get the position first, then read the details below.</figcaption>
</figure>

> [!THINK] A wallet advertises "built on Lightning, instant payments", but signing up takes an email and password, and password recovery goes through customer support. Where does it sit on the spectrum?
> Run the three questions.
> ---
> Most likely at the far left, "trust one party". Being able to reset your password by email means the company holds the keys, and your "balance" is a line in the company's ledger. The company may settle with others over Lightning, but between **you** and the company it's custody: the company can steal and freeze, and you can't exit on your own. The technology's name doesn't decide the trust model; who holds the keys does.

## @mechanics
### ① Custody and ecash: one party in charge, but blind to you

**Custodial wallets** are the simplest: the money sits in the operator's wallet, and what you own is an account balance, i.e. an IOU (see [[custody]]). Payments are fast and the experience is smooth, but the answer to all three questions is "the operator".

**Ecash** is the revival of DigiCash's 1990s ideas (see [[digital-cash]]): a **mint** takes your bitcoin and gives you a string of tokens; tokens can be passed peer-to-peer, even offline, and are eventually redeemed at the mint. It is still custody, but with one addition: **the mint doesn't know which token belongs to whom.** The trick is a blind signature. Cashu uses a "blind Diffie-Hellman key exchange" on the elliptic curve (NUT-00):

1. You pick a secret $x$, compute the curve point $Y = \text{hash\_to\_curve}(x)$, pick a random $r$, and send $B' = Y + rG$ to the mint;
2. The mint signs with its private key $k$ and returns $C' = kB'$; it has only ever seen $B'$;
3. You remove the "blinding factor":

$$
C = C' - rK = k(Y + rG) - r(kG) = kY
$$

- $k$: the mint's private key; $K = kG$ is its published public key (one per denomination);
- $r$: your own blinding factor, unknown to the mint;
- $B'$, $C'$: what the mint sees when signing; $(x, C)$: the actual token you hold.

To redeem, you hand over $(x, C)$; the mint checks $C = k \cdot \text{hash\_to\_curve}(x)$ and that $x$ hasn't been spent. Because $r$ is random, there's no computable link between $B'$ and $Y$, so the mint can't match a redeemed token to the moment it signed it.

::demo[l2-spectrum-ecash]

> [!EXAMPLE] How big is the anonymity set?
> Say a mint issued 10,000 tokens of 1,024 sats today. When someone redeems one, from the mint's point of view it could come from **any** of those 10,000 issuances, a 1-in-10,000 guess. That's where ecash privacy comes from: every token of one denomination looks identical.

But a blind signature protects privacy, not funds. **The mint can stop redeeming at any time, or run off with the money.** So Cashu suits small, everyday, privacy-minded use, ideally with money you can afford to lose.

**Fedimint** replaces the single mint with a **federation**: a few "guardians" jointly hold the bitcoin with threshold signatures, say 3-of-4, and issue the same kind of blind-signed ecash. It fits a community that wants shared custody. Stealing takes a threshold of guardians colluding; freezing takes enough of them refusing or going offline. As of Sept 2026, Cashu and Fedimint are both under active development, but no reliable usage statistics exist.

### ② Federated sidechains: Liquid

A **sidechain** is another blockchain connected to Bitcoin by a "peg": you send bitcoin to a multisig address controlled by a federation (peg-in), and the sidechain mints an equal amount of tokens for you; to get it back (peg-out), the federation signs to release the bitcoin.

**Liquid** (launched in 2018) is the best-known example. Its blocks and withdrawals are signed by 15 "functionaries" on an 11-of-15 basis; it produces a block about every minute; amounts are hidden by default with "Confidential Transactions"; and it can issue other assets. As of Sept 2026, about 4,200 BTC sits on Liquid as L-BTC. Its key limitation: **there is no unilateral exit.** Whether your L-BTC turns back into BTC depends on the federation agreeing to sign.

A federation's security can be computed with the binomial sums from [[multisig]]. Let $q$ be the chance each member is compromised or malicious and $u$ the chance each member refuses service or is offline, independently:

$$
P(\text{theft}) = \sum_{k=m}^{n} \binom{n}{k} q^k (1-q)^{n-k}
$$

$$
P(\text{freeze}) = \sum_{k=n-m+1}^{n} \binom{n}{k} u^k (1-u)^{n-k}
$$

- $n$: the number of members; $m$: signatures needed to move funds;
- theft: at least $m$ members must collude to sign a stealing transaction;
- freeze: if $n - m + 1$ members don't sign, the rest can't reach $m$ signatures.

> [!EXAMPLE] Both sides of 11-of-15
> Take $q = u = 10\%$. Theft needs 11 or more members cheating at once: $P \approx 9.3 \times 10^{-9}$, practically impossible. Freezing needs just $15 - 11 + 1 = 5$ members not cooperating: $P \approx 1.3\%$. **The higher the threshold, the harder to steal but the easier to get stuck.** And "independent" is the strongest assumption here: if most members sit in the same jurisdiction, one court order could hit them all at once, and the numbers above no longer apply.

::demo[l2-spectrum-trust]

**Things not to confuse:**

- **Drivechains (BIP300/301)** propose letting miners custody sidechain bitcoin by hashrate vote. As of Sept 2026 they are still drafts and not activated on Bitcoin.
- Many projects calling themselves "Bitcoin L2s" are really separate chains with their own consensus rules and tokens. Ask them the same three questions.
- **RGB** is a "client-side validated" asset protocol: Bitcoin only records commitments, and users validate an asset's history themselves. Tether announced USDT on RGB on 2025-08-28; as of Sept 2026 it is not yet live for users.

### ③ Statechains and Spark: handing over the key to a whole UTXO

The **statechain** idea is unusual: the on-chain UTXO never moves; what changes hands is **the key that controls it**.

1. The UTXO is locked to an aggregate public key whose private key is split in two shares: one held by the current owner, one by the operator (the "statechain entity"). Both are needed to sign.
2. On transfer, the new owner and the operator re-share the key so the two shares still combine to the same private key, but the operator's share is replaced. **The operator must delete its old share**, or it could collude with the previous owner to move the money.
3. Every owner holds a pre-signed "exit transaction" with an absolute timelock, and each newer owner's timelock expires earlier. So if the operator vanishes, the latest owner can be first to take the money back to layer 1.

A statechain therefore can't freeze you (you hold an exit transaction), but you must trust that the operator really deleted its old shares, and that can't be proven from outside. The limits are clear too: only whole UTXOs change hands, and the shrinking timelocks cap how many transfers and how long a statechain can live. Mercury Layer was released in 2024; there is no public usage data.

**Spark** (Lightspark) is a statechain-like design: the operator share is held jointly by a group of operators using FROST threshold signatures, and as long as **at least one** of them honestly deletes its old share, a previous owner can't cheat. According to its design documents, it also gives users pre-signed exit transactions, and it interoperates with Lightning. It launched as a mainnet beta in spring 2025.

This "safe if at least one party is honest" model is called **1-of-N trust**; theft requires everyone to cheat together:

$$
P(\text{theft}) = q^{N}
$$

- $N$: the number of parties that would all have to cheat to steal;
- $q$: each party's probability of cheating (again assumed independent).

> [!EXAMPLE] Five operators
> $q = 10\%$ and $N = 5$: $P = 0.1^5 = 10^{-5}$. Unlike the 11-of-15 federation, in a 1-of-N model **adding a participant only makes it safer**; the price is usually paid elsewhere, such as relying on operators to delete keys or needing someone online to watch.

### ④ Ark: share one UTXO, and refresh before it expires

**Ark** lets one server (the Ark server, or ASP) pack many users' balances into **one** on-chain output.

- The server runs periodic "rounds": each round puts one transaction on-chain, and one of its outputs is the root of a pre-signed **transaction tree** whose leaves are users' "virtual UTXOs", called **VTXOs**.
- You hold every transaction on the path from the root to your leaf, all signed in advance. If the server vanishes, you can broadcast that path one transaction at a time and take your money back to layer 1: a **unilateral exit**.
- But the tree has an **expiry** (typically a few weeks): after it, the server can sweep whatever hasn't exited. So you must come online before expiry, join a new round and swap your old VTXO for a new one ("refresh").
- Payments can happen atomically inside a round, with no extra trust; or instantly outside a round (out-of-round), which is faster, but until the next refresh the receiver must trust that the sender and the server won't collude to double-spend.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Ark's transaction tree and a unilateral exit path">
<rect x="270" y="14" width="140" height="40" rx="8" class="fx-hl"/><text x="340" y="32" text-anchor="middle" class="fx-t-b">Round output (on-chain)</text><text x="340" y="47" text-anchor="middle" class="fx-t-sm">expires in a few weeks</text>
<line x1="340" y1="54" x2="190" y2="94" class="fx-line-hl"/><line x1="340" y1="54" x2="490" y2="94" class="fx-line"/>
<rect x="130" y="94" width="120" height="34" rx="8" class="fx-box"/><text x="190" y="116" text-anchor="middle" class="fx-t">tree node tx</text>
<rect x="430" y="94" width="120" height="34" rx="8" class="fx-box"/><text x="490" y="116" text-anchor="middle" class="fx-t">tree node tx</text>
<line x1="190" y1="128" x2="110" y2="168" class="fx-line-hl"/><line x1="190" y1="128" x2="270" y2="168" class="fx-line"/><line x1="490" y1="128" x2="410" y2="168" class="fx-line"/><line x1="490" y1="128" x2="570" y2="168" class="fx-line"/>
<rect x="60" y="168" width="100" height="40" rx="8" class="fx-blue"/><text x="110" y="186" text-anchor="middle" class="fx-t-b">Alice</text><text x="110" y="201" text-anchor="middle" class="fx-t-sm">VTXO</text>
<rect x="220" y="168" width="100" height="40" rx="8" class="fx-box2"/><text x="270" y="193" text-anchor="middle" class="fx-t">VTXO</text>
<rect x="360" y="168" width="100" height="40" rx="8" class="fx-box2"/><text x="410" y="193" text-anchor="middle" class="fx-t">VTXO</text>
<rect x="520" y="168" width="100" height="40" rx="8" class="fx-box2"/><text x="570" y="193" text-anchor="middle" class="fx-t">VTXO</text>
<text x="340" y="238" text-anchor="middle" class="fx-t-hl">orange path = Alice's exit: broadcast about log₂N pre-signed transactions</text>
</svg>
<figcaption>Figure 2 · Ark packs many users into one on-chain output. Normally none of the tree touches the chain; if the server vanishes, Alice leaves by broadcasting the path from the root to Alice's own leaf, and everyone else's leaves are unaffected.</figcaption>
</figure>

Exiting isn't free. With $N$ leaves, the path holds about $\lceil \log_2 N \rceil$ transactions:

$$
v_{\text{exit}} \approx \lceil \log_2 N \rceil \times v_{\text{node}}
$$

- $N$: the number of VTXOs in the round;
- $v_{\text{node}}$: the size of one tree-node transaction, roughly 150 vB for a binary tree with Taproot key-path spends.

> [!EXAMPLE] A round of 1,024 users
> $\lceil \log_2 1{,}024 \rceil = 10$, so an exit is about $10 \times 150 = 1{,}500$ vB. At 5 sat/vB that's 7,500 sats; at 100 sat/vB it's 150,000 sats. **A 50,000-sat VTXO isn't worth exiting alone when fees are high.** Real sizes vary by implementation, and other users' exits may share part of the path, but that's the order of magnitude.

Ark's original design needed a covenant opcode; today's implementations instead have all participants pre-sign the whole tree, which works under current rules. If a covenant like CTV were ever activated, Ark could be simpler (see [[covenants]]). As of Sept 2026: Ark Labs' **Arkade** went live on mainnet as a public beta on 2025-10-21, and Second's **Bark** launched on mainnet on 2026-06-09.

### ⑤ BitVM bridges and rollups: optimistic verification, 1-of-N honesty

**BitVM** is not a soft fork. It uses today's Script plus off-chain "challenge-response" games so that Bitcoin can check the result of an arbitrary computation **when it is disputed**. Normally the computation stays off-chain; only if someone cheats does a challenger bring the one disputed step on-chain for judgment (mechanism details in [[covenants]]).

**BitVM2 bridges** use this to hold bitcoin for another system, such as a rollup:

- Deposited bitcoin is locked into transactions **pre-signed** by $n$ signers, so it can only leave along prescribed paths. As long as at least one signer deleted their key after setup, those pre-signed transactions can't be tampered with.
- When a user withdraws, an "operator" pays them first and then claims reimbursement from the bridge; anyone who spots a false claim can challenge it and have it rejected.
- Safety is therefore **1-of-N**: at least one honest signer at setup and at least one honest challenger during operation. **Liveness** depends on operators being willing to process withdrawals.

**Citrea**, a rollup using zero-knowledge proofs, launched on mainnet on 2026-01-27; its Clementine bridge uses the BitVM2 design. According to figures Citrea published on 2026-08-04, Clementine had been running for about six months and had bridged about 150 BTC cumulatively. These systems are young and their codebases large; the risk of untested code is itself part of the trust model.

### ⑥ Lining them up

| System | Who can steal | Who can freeze | Unilateral exit | Must be online | Status (as of Sept 2026) |
|---|---|---|---|---|---|
| Custodial wallet | the operator | the operator | none | no | widely used |
| Cashu | the mint | the mint | none | no | active development, no reliable usage data |
| Fedimint | a threshold of guardians | more than $n-m$ guardians | none | no | active development, no reliable usage data |
| Liquid | 11/15 functionaries colluding | 5/15 functionaries refusing | none | no | running since 2018, about 4,200 BTC |
| Statechain / Spark | the operator(s), all, with a previous owner | nobody (you hold an exit tx) | yes, bounded by timelocks | occasionally | Mercury 2024; Spark beta 2025 |
| Ark | nobody (exit or refresh before expiry) | the server can refuse service but can't block exits | yes, about $\log_2 N$ transactions | before each expiry | Arkade beta, Bark mainnet |
| BitVM2 bridge | all signers, with no honest challenger | operators can refuse withdrawals | depends on operators | no | Citrea/Clementine on mainnet |
| Lightning | nobody (if you watch within the delay) | not the counterparty; routing can fail | yes, force close | yes (or a watchtower) | about 3,700–3,800 BTC public capacity |
| Layer-1 self-custody | only you | nobody | already on layer 1 | no | — |

Keep two points in mind when reading this table. First, "has a unilateral exit" doesn't mean "free": an exit pays a layer-1 fee, waits for timelocks, and relies on layer-1 mempools accepting your transaction (see [[mempool]]). Second, the trust model is only half the answer; the other half is code quality and operating history. A brand-new bridge that is 1-of-N in theory isn't necessarily lower-risk than a federation that has run for eight years. As of Sept 2026, Bitcoin has activated no new soft fork since Taproot; the "ideal versions" of many layer-2 designs are waiting on covenant proposals like CTV or OP_CAT, none of which is active.

## @analogy
Think of these systems as the **different ways to store your belongings in a city**.

Layer-1 self-custody is **your own pocket**: nobody can take it, but pockets are small and the street is crowded. Lightning is **a two-lock locker shared with a friend**: while you're both around you can swap things freely; if your friend vanishes, you can have the notary open it, you just wait a day. A custodial wallet is **handing your things to the front desk**: convenient, but if the desk decides to keep them, you can do nothing. Cashu is **amusement-park tokens**: the park can't tell whose token is whose, but if the park closes, the tokens are scrap metal. Liquid and Fedimint are **a residents' committee vault**: most of a dozen-odd committee members must sign to open it, so one or two bad actors can't rob it, but if not enough members show up, you can't get your things out either. Ark and statechains are like **a self-pickup voucher from the storage company**: if the company goes bust, you take the voucher to the warehouse and collect your goods yourself; but the voucher expires and must be renewed on time, and you pay the moving costs.

Where the analogy breaks: real front desks and committees answer to courts, insurers and reputations; in layer-2 systems, whether a "voucher" pays out depends only on scripts and signatures, with nobody to appeal to. And the "moving costs" (layer-1 fees) float: when fee rates are high, a small voucher may not be worth redeeming at all.

## @misconceptions
- **"Every layer 2 inherits Bitcoin's security."** — Only designs with a unilateral exit enforced by Bitcoin Script come close. Federations, mints and custodians each add an assumption that certain people can be trusted.
- **"L-BTC is just like BTC; I can swap it back myself any time."** — Liquid has no unilateral exit. Turning L-BTC back into BTC takes federation signatures; if enough members don't cooperate, you can't withdraw.
- **"Ecash uses cryptography, so the mint can't run off."** — Blind signatures protect privacy: the mint can't tell whose token is whose. They don't protect funds: the mint can stop redeeming at any time.
- **"A unilateral exit makes it bulletproof."** — Exiting costs a layer-1 fee and requires coming online in time (Lightning's delay, Ark's expiry); when fees are high, exiting a small balance can cost more than the balance itself.
- **"BitVM is a soft fork that needs new opcodes."** — No. BitVM uses today's Script plus off-chain challenge-response games; covenant proposals would make it more efficient but aren't a prerequisite.
- **"Drivechains are already Bitcoin's sidechain solution."** — As of Sept 2026, BIP300/301 are still drafts and not activated on Bitcoin.

## @takeaways
- Layer 1 can give each person on Earth about one transaction every 21 years, so everyday payments must share on-chain UTXOs, and sharing means trusting some arrangement.
- Any layer 2 can be measured with three questions: who can steal, who can freeze, and can you exit unilaterally (and at what cost)?
- Custody and ecash trust one party (ecash adds privacy); federations trust m-of-n, where a higher threshold makes theft harder but freezing easier; 1-of-N designs are safe with a single honest party.
- Lightning and Ark allow unilateral exits, but both require coming online on time and paying layer-1 fees; statechains require trusting the operator to delete old keys.
- As of Sept 2026, Ark, Spark and BitVM bridges are all young; read the trust model and the operating history together.

## @quiz
1. You hold 20,000 sats of ecash tokens from a Cashu mint, and the mint's operator suddenly disappears. What's the most likely outcome?
   - [ ] You can use the token's secret $x$ to withdraw the bitcoin on-chain by yourself
   - [ ] The blind signature guarantees the tokens stay redeemable
   - [x] The tokens most likely can never be redeemed, so the money is effectively lost
   - [ ] Other mints automatically take over redemption
   > Ecash is custody: the bitcoin sits with the mint, and a token is only its promise. Blind signatures just stop the mint from telling whose token is whose; they give you no on-chain exit path.
2. Liquid's 15 functionaries sign withdrawals 11-of-15. What's the smallest number of functionaries who, by refusing to sign, can halt every peg-out?
   - [ ] 1
   - [ ] 4
   - [x] 5
   - [ ] 11
   > A withdrawal needs 11 signatures. If $15 - 11 + 1 = 5$ don't sign, the remaining 10 fall short. Four isn't enough: the other 11 could still sign.
3. What does a blind signature (Cashu's blind Diffie-Hellman) give the user?
   - [x] The mint can't match a redeemed token to the issuance it came from
   - [ ] The mint can't run off with the money
   - [ ] Tokens can be redeemed unilaterally on-chain
   - [ ] The token's denomination is hidden from the mint
   > The blinding factor $r$ means the mint signs only $B' = Y + rG$, while at redemption it sees $(x, C)$, and the two can't be linked. Custody risk and denominations are unaffected: each denomination uses a different mint key.
4. An Ark user's VTXO sits in a tree that expires in 4 weeks, and they plan to sail for 3 months completely offline. What should they do?
   - [ ] Nothing; VTXOs last forever
   - [x] Refresh into a new round before leaving, or exit to layer 1; otherwise the server can sweep the money in that tree after expiry
   - [ ] Give the VTXO's private key to the server for safekeeping
   - [ ] Just have a watchtower monitor for them
   > Ark's unilateral exit only works before expiry. After it, the round output's timelock branch lets the server sweep whatever remains, so before a long absence, refresh or exit.
5. On-chain fees hit 200 sat/vB. A unilateral exit of a 50,000-sat VTXO takes about 1,500 vB. Is exiting worth it?
   - [ ] Yes; exits are always free
   - [ ] Yes; it only costs 1,500 sats
   - [x] No; the fee is about 300,000 sats, far more than the balance
   - [ ] It's impossible; Ark has no unilateral exit
   > $1{,}500 \times 200 = 300{,}000$ sats, six times the balance. "Can exit" and "worth exiting" are different things: at high fee rates, small balances effectively depend on the operator's cooperation.
6. Which security assumption best describes a BitVM2 bridge such as Clementine?
   - [ ] One company guarantees redemption
   - [ ] 11 of 15 members are honest
   - [x] At least one honest participant (a signer who deletes their key at setup, a challenger during operation)
   - [ ] No trust in anyone at all, just like layer-1 self-custody
   > It's a 1-of-N model: a single honest party is enough to stop cheating. But withdrawal liveness depends on operators, and the system is young, so it isn't equivalent to layer-1 self-custody.

## @further
- [Bitcoin Optech: Ark](https://bitcoinops.org/en/topics/ark/) — the history of Ark's design and each implementation's progress.
- [Second: Bark is live on Bitcoin mainnet](https://second.tech/blog/bark-now-on-bitcoin-mainnet/) — the June 2026 mainnet launch notes.
- [Bitcoin Optech: statechains](https://bitcoinops.org/en/topics/statechains/) — key handover and exit-transaction designs for statechains.
- [Cashu protocol specs (NUTs)](https://github.com/cashubtc/nuts) — NUT-00 describes the blind Diffie-Hellman key exchange used in this lesson.
- [liquid.network explorer](https://liquid.network) — shows Liquid's peg-in totals and federation reserves.
- [The BitVM repository](https://github.com/BitVM/BitVM) — implementations of BitVM and BitVM2 plus links to the papers.
- [Citrea: six months of Clementine](https://www.blog.citrea.xyz/6-months-of-clementine-first-trust-minimized-bitcoin-bridge/) — first-hand mainnet data on a 1-of-N bridge.

## @next
Layer 2 saves on-chain space, but every design ultimately settles back to layer 1, and layer 1 is only as safe as its miners are honest. No line of code forbids a big pool from rewriting history, so why doesn't it? [[game-theory]] opens Stage 10 by doing the arithmetic.
