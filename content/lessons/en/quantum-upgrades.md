---
id: quantum-upgrades
prereqs: quantum, quantum-exposure, quantum-hype, taproot, schnorr, forks, covenants, hd-wallets
demo: quantum-upgrades
---

# Quantum-Resistant Upgrade Proposals: P2MR, SHRINCS and P-521

## @hook
Making Bitcoin quantum-resistant takes three things: a lock that doesn't show a key, a signature a quantum computer can't forge, and a plan for the millions of coins that must move, including the ones nobody will. This lesson walks through the proposals as of 9 Dec 2026: BIP360's P2MR output, the SHRINCS hash-based signature, the 7 December design that combines them with an optional P-521 curve, and BIP361's sunset plan. None of them is active.

## @bridge
[[quantum-exposure]] showed that long exposure comes from keys sitting on chain, and short exposure from keys revealed at spend. [[quantum-hype]] showed that real upgrades arrive as named, public, slow proposals. Now we read those proposals. They reuse almost everything from earlier stages: [[taproot]]'s Merkle tree of scripts, the Lamport one-time signatures previewed in [[covenants]], [[schnorr]] signatures, [[hd-wallets]] key derivation, and the soft-fork process of [[forks]]. Key ① — Ownership gets a new kind of signature; Key ③ — Rules faces its hardest question in years: what to do about coins whose owners never act.

## @intuition
### Three jobs, three kinds of proposal

<figure>
<svg viewBox="0 0 700 200" role="img" aria-label="Three jobs of a quantum migration: a new output type, a new signature, and moving the coins">
<rect x="10" y="20" width="215" height="160" rx="12" class="fx-blue"/>
<text x="117" y="48" text-anchor="middle" class="fx-t-b">1 · A lock with no key</text>
<text x="117" y="74" text-anchor="middle" class="fx-t-sm">output shows only a</text>
<text x="117" y="92" text-anchor="middle" class="fx-t-sm">Merkle root of scripts</text>
<text x="117" y="130" text-anchor="middle" class="fx-t">BIP360 P2MR</text>
<text x="117" y="160" text-anchor="middle" class="fx-t-sm">removes long exposure</text>
<rect x="242" y="20" width="215" height="160" rx="12" class="fx-ok"/>
<text x="349" y="48" text-anchor="middle" class="fx-t-b">2 · A signature Shor</text>
<text x="349" y="66" text-anchor="middle" class="fx-t-b">can't forge</text>
<text x="349" y="92" text-anchor="middle" class="fx-t-sm">security from SHA-256 only</text>
<text x="349" y="130" text-anchor="middle" class="fx-t">SHRINCS (draft)</text>
<text x="349" y="160" text-anchor="middle" class="fx-t-sm">removes short exposure</text>
<rect x="474" y="20" width="215" height="160" rx="12" class="fx-hl"/>
<text x="581" y="48" text-anchor="middle" class="fx-t-b">3 · Moving the coins</text>
<text x="581" y="74" text-anchor="middle" class="fx-t-sm">block space, deadlines,</text>
<text x="581" y="92" text-anchor="middle" class="fx-t-sm">coins nobody moves</text>
<text x="581" y="130" text-anchor="middle" class="fx-t">BIP361 + debate</text>
<text x="581" y="160" text-anchor="middle" class="fx-t-sm">no consensus yet</text>
</svg>
<figcaption>Figure 1 · The migration splits into three jobs. The December 2026 design does jobs 1 and 2 together and deliberately leaves job 3 to a separate debate.</figcaption>
</figure>

**Job 1: a lock that doesn't show a key.** Taproot outputs carry a public key, so they are long-exposed from birth. BIP360 proposes **Pay-to-Merkle-Root (P2MR)**: an output that commits only to the root of a tree of scripts, like Taproot without the key path. Nothing breakable sits on chain until you spend.

**Job 2: a signature a quantum computer can't forge.** P2MR still lets you spend through a Schnorr leaf, which reveals a key in the mempool. To close that window, leaves need a **post-quantum signature**. Bitcoin's developers favor a hash-based scheme called **SHRINCS**, whose security rests only on SHA-256, a function Bitcoin already trusts for mining.

**Job 3: moving the coins.** Every owner has to spend each old coin once into the new type. That takes block space, time and attention, and some owners will never do it. BIP361 sketches deadlines; others want no deadlines at all.

### The December 2026 design in one picture

On 7 December 2026, ten Bitcoin Core contributors posted “Design for a Bitcoin cryptography upgrade”. In short: a P2MR-style tree of scripts, **SHRINCS as the cornerstone**, and a **P-521 option** to ease adoption. Each leaf is one way to spend; the coin can be spent through any leaf that is valid.

> [!ALICE] Alice's wallet in a future where this ships
> Suppose the design becomes a soft fork and Alice's wallet supports it. Her new receive address would encode a Merkle root of two leaves: a SHRINCS leaf (her hardware wallet signs with a compact stateful signature) and a P-521 leaf (smaller signatures, supported by ordinary security chips). Day to day, her wallet might use the P-521 leaf. If a quantum computer appeared, a later soft fork could switch the P-521 leaf off, and Alice would spend through the SHRINCS leaf instead. Her coins never show a breakable key at rest. All of this is a design on a forum as of 9 Dec 2026; nothing to do yet.

> [!THINK] The design says every wallet *must* include a SHRINCS leaf, even an owner who prefers P-521. Why insist?
> Predict before opening.
> ---
> Because P-521 is an elliptic curve, and Shor breaks every elliptic curve. If a quantum computer appeared, the network would want to disable P-521 leaves, and any output with *only* P-521 leaves would be stuck, or stealable if they stay on. A mandatory SHRINCS leaf means switching off elliptic curves never strands anyone's coins. Try it in the main demo: build an output with only a P-521 leaf, then tick “quantum computer” and “tripwire”.

## @mechanics
### ① P2MR (BIP360): Taproot without the key path

BIP360 (Draft; Hunter Beast, Ethan Heilman, Isabel Foxen Duke; version 0.12.1, 2026-07-24) defines a SegWit **version 2** output. The locking script is `OP_2 <32-byte Merkle root>`, and mainnet addresses start with `bc1z`. Spending works like a Taproot script-path spend: reveal one leaf script, satisfy it, and prove the leaf is in the tree. Because there is no internal key, the control block loses its 32-byte key:

$$
|\text{cb}_{\text{P2TR}}| = 33 + 32m \qquad\qquad |\text{cb}_{\text{P2MR}}| = 1 + 32m
$$

- $m$: the depth of the leaf in the tree (the number of sibling hashes in its Merkle proof, [[merkle-trees]]);
- the 1 byte carries the leaf version; P2TR's extra 32 bytes are the internal key, which P2MR has dropped.

For a leaf at depth $m = 3$: 129 bytes in P2TR, 97 bytes in P2MR. Leaves use Tapscript rules, and future soft forks can add new leaf versions or opcodes. The BIP is explicit about its limit: P2MR “does not, by itself, protect against short exposure” attacks. That is job 2.

### ② From Lamport to SHRINCS: signatures built only from hashes

Hash-based signatures are the oldest post-quantum idea. The **Lamport one-time signature** (1979), previewed in [[covenants]], works like this: for each of the 256 bits of a message hash, prepare two random secrets and publish both of their hashes; to sign, reveal one secret per bit. The sizes:

$$
|\text{sig}| = 256 \times 32\ \text{B} = 8{,}192\ \text{B}, \qquad |\text{pk}| = 2 \times 256 \times 32\ \text{B} = 16{,}384\ \text{B}
$$

- 256: one revealed secret per bit of a SHA-256 message hash;
- 32 B: each secret (and each published hash) is 32 bytes.

It is secure if SHA-256 is, but each key may sign **only once**: a second signature reveals more secrets and lets a forger mix them. Three decades of research shrank and extended this idea:

| Step | Idea | Typical size | Catch |
|---|---|---|---|
| Lamport | one secret per bit | 8 KB sig, 16 KB key | one signature per key |
| WOTS / WOTS+ | hash chains sign several bits at once | about 1–2 KB | still one-time |
| XMSS | a Merkle tree of $2^h$ one-time keys; the root is the public key | about 1–2.5 KB | **stateful**: never reuse a leaf |
| SPHINCS+ / SLH-DSA (FIPS 205) | a huge tree of few-time keys picked at random | 7,856 B (128s) | stateless but large |
| **SHRINCS** (draft) | small stateful path plus an SLH-DSA-style stateless fallback | 548–4,619 B stateful; 5,777 B fallback | state must be handled with care |

**SHRINCS** (“shrunken SPHINCS”) was sketched by Jonas Nick on Delving Bitcoin in December 2025, building on work with Mikhail Kudinov, and published as a first-draft specification on the bitcoin-dev mailing list on 26 Aug 2026 by a working group. Its public key is **48 bytes** (three 16-byte values). Its stateful signatures use an unbalanced tree of one-time keys, so the first signatures are small (**548 bytes**) and later ones grow, up to 4,619 bytes. Its stateless fallback is **5,777 bytes**, about 26% smaller than SLH-DSA-SHA2-128s. A signature from either part verifies. Security rests only on (truncated) SHA-256, at NIST category 1.

> [!WARN] The state problem
> A stateful scheme must never sign twice with the same one-time key. If a wallet reuses its state counter, for example after restoring a backup, anyone who saw both signatures can forge a new one. The SHRINCS draft's rule: if the state is lost or uncertain, the implementation **must refuse** stateful signing and use the stateless fallback. A seed restored on a new device signs stateless only. The draft also carries a plain warning: prototype cryptography, still in need of peer review, not for production.

Verification costs more than Schnorr but stays modest: about 255–509 SHA-256 compressions for a stateful signature and 467–2,792 for a stateless one, against about 127 for a BIP340 Schnorr check.

### ③ The 7 December 2026 design: leaves, hybrids and a tripwire

<figure>
<svg viewBox="0 0 700 260" role="img" aria-label="The proposed output: a Merkle root over PQC leaves and ECC leaves, with a tripwire that can disable ECC leaves">
<defs><marker id="quantum-upgrades-en-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="14" width="200" height="40" rx="8" class="fx-box"/><text x="350" y="39" text-anchor="middle" class="fx-t-b">Merkle root (in the output)</text>
<line x1="300" y1="54" x2="140" y2="74" class="fx-line-ok" marker-end="url(#quantum-upgrades-en-ah)"/><line x1="400" y1="54" x2="500" y2="74" class="fx-line" marker-end="url(#quantum-upgrades-en-ah)"/>
<text x="20" y="90" class="fx-t-ok">PQC leaf version (at least one, mandatory)</text>
<rect x="20" y="100" width="130" height="44" rx="8" class="fx-ok"/><text x="85" y="127" text-anchor="middle" class="fx-t">SHRINCS</text>
<rect x="160" y="100" width="150" height="44" rx="8" class="fx-ok"/><text x="235" y="127" text-anchor="middle" class="fx-t-sm">SHRINCS + P-521</text>
<rect x="20" y="152" width="290" height="44" rx="8" class="fx-ok"/><text x="165" y="179" text-anchor="middle" class="fx-t-sm">SHRINCS + P-521 + secp256k1 (added 8 Dec)</text>
<text x="400" y="90" class="fx-t">ECC leaf version (optional)</text>
<rect x="400" y="100" width="130" height="44" rx="8" class="fx-hl"/><text x="465" y="127" text-anchor="middle" class="fx-t">P-521</text>
<rect x="540" y="100" width="150" height="44" rx="8" class="fx-hl"/><text x="615" y="127" text-anchor="middle" class="fx-t-sm">P-521 + secp256k1</text>
<line x1="400" y1="210" x2="690" y2="210" class="fx-line-bad fx-dash"/>
<text x="545" y="232" text-anchor="middle" class="fx-t-bad">tripwire: a later soft fork may disable ECC leaves</text>
<text x="165" y="232" text-anchor="middle" class="fx-t-sm">“+” = every listed signature is required</text>
</svg>
<figcaption>Figure 2 · One output, several ways to spend it. Hybrid leaves need every listed signature, so a thief must break all of them. ECC leaves are cheaper but can be switched off later; the mandatory PQC leaf guarantees the owner a way out.</figcaption>
</figure>

As posted (and edited on 8 Dec 2026), the design specifies:

- **Output:** a P2MR-style Merkle tree of Tapscript-like scripts. It cannot be a Taproot output, because SegWit limits witness programs to 40 bytes and a 48-byte SHRINCS key, or a 67-byte P-521 key, does not fit as an output key.
- **PQC leaves:** SHRINCS alone, SHRINCS + P-521, or SHRINCS + P-521 + secp256k1. **ECC leaves:** P-521, or P-521 + secp256k1. Wallets must include a SHRINCS path.
- **Hybrids** require *all* listed signatures. The reason given: wallet bugs, especially in stateful signing, are a real risk; pairing SHRINCS with P-521 means a SHRINCS implementation mistake alone does not lose coins.
- **Tripwire:** ECC leaves may be disabled by a later soft fork if funds secured only by P-521 are at imminent risk. The authors call it not a security mechanism but a game-theoretic one: as sketched, it can only be triggered by someone able to break P-521 who chooses to warn rather than steal, so its main job is to set an unambiguous expectation in advance.
- **Scope:** only “making a new secure output type available”. Existing coins are out of scope, and the group takes no stance on freezing or burning vulnerable coins.

**Why P-521?** It is the largest standardized prime-field curve, so hardware security modules and smart cards already support it; it keeps small signatures and BIP32-style key derivation; and the origin of its parameters is now well understood. Most importantly, it answers the *classical* worry from [[quantum-hype]]: if some new mathematics weakened 256-bit curves, a 521-bit curve would very likely survive. It does **not** answer the quantum worry; as [[quantum]] showed, Shor costs only about $(521/256)^3 \approx 8$ times more. Hence the tripwire, and hence the mandatory SHRINCS leaf.

**Why not ML-DSA (lattices)?** The authors argue that picking lattice parameters today that stay secure for decades is impractical on a compressed timeline, citing recent lattice research; SHRINCS needs only SHA-256, which Bitcoin already depends on. Its signing paths also match FIPS 205 algorithms, so post-quantum HSMs could sign.

### ④ The debate so far (strongest arguments)

Within two days the forum thread drew dozens of replies. The main lines:

- **Keep secp256k1 as an option.** Many argued that a familiar curve hedges against bugs in brand-new code and new curves, and that users would hesitate to migrate without it. The authors' first version left secp256k1 out, reasoning that it might need disabling soon after introduction; on 8 Dec they added it, but only inside hybrids. Several news articles dated 8 Dec still say secp256k1 was dropped; that describes the original post.
- **Too complex.** Some reviewers called hybrids and the tripwire over-engineered and asked for just P2MR + SHRINCS. Others proposed a different large curve instead of P-521, noting that P-521 is slower in software and that nonce and key-derivation hashes would need widening.
- **Confiscation worries.** One reply put it as “too close to confiscation”: a soft fork that later disables leaves people use is a precedent, even if announced in advance. Supporters answer that the expectation is set before anyone deposits coins, so nobody is surprised.
- **Show the evidence.** One developer asked for a zero-knowledge proof that secp256k1 is actually broken, warning that unproven emergencies can be attacks on Bitcoin's social layer.

This is the normal, healthy shape of a Bitcoin design discussion ([[governance]]): public, named, argued on the merits, and nowhere near activation.

### ⑤ What the new signatures cost in block space

Every input carries its signatures and leaf script in the witness, where a byte counts 1 WU instead of 4 ([[segwit]]):

$$
v_{\text{in}} = 41 + \frac{w_{\text{wit}}}{4}
$$

- 41: the input's non-witness bytes (36-byte outpoint, 1-byte empty scriptSig length, 4-byte nSequence);
- $w_{\text{wit}}$: witness bytes: item count, signatures, leaf script, control block.

| Input type (this course's model, depth-1 leaf) | vB per input |
|---|---|
| Taproot key path (Schnorr, today) | 57.5 |
| SHRINCS leaf, stateful minimum (548 B) | 200.25 |
| SHRINCS + P-521 hybrid (P-521 encoding estimated) | 250.75 |
| ML-DSA-44 (FIPS 204) | 985.25 |
| SHRINCS leaf, stateless fallback (5,777 B) | 1,507.5 |
| SLH-DSA-128s (FIPS 205) | 2,023.25 |

> [!EXAMPLE] Alice's payment in the new world
> For a SHRINCS stateful leaf: witness $= 1 + (3 + 548) + (1 + 50) + (1 + 33) = 637$ bytes, so $v_{\text{in}} = 41 + 637/4 = 200.25$ vB. Alice's two-input, two-output payment would grow from 209 vB to $10.5 + 2 \times 200.25 + 2 \times 43 = 497$ vB, and its fee at 5 sat/vB from 1,045 to 2,485 sats. If both inputs had to use the stateless fallback: about 3,112 vB and 15,560 sats. Small stateful signatures are what make SHRINCS practical.

The calculator below uses an even simpler model (signature and key only, no leaf script or control block), so its per-input numbers run about 9–10 vB lower than the table; the comparison between schemes is the same.

::demo[quantum-capacity]

And the migration bill: moving about 166 million UTXOs at about 100 vB each fills $166 \times 10^6 \times 100 / 10^6 = 16{,}600$ full blocks, about 115 days if blocks carried nothing else, or about 15 months at a quarter of each block. Real migration inputs spend *old* coins with their old, small signatures; the post-quantum cost lands on later spends from the new outputs.

### ⑥ The hardest question: coins nobody moves

> [!FACT] Status of the proposals (as of 9 Dec 2026)
> - **BIP360 (P2MR):** Draft, v0.12.1. Not scheduled, not activated.
> - **SHRINCS:** draft specification, no BIP number; marked not for production.
> - **“Design for a Bitcoin cryptography upgrade”:** forum design (7 Dec, edited 8 Dec); BIP drafts with code intended, reportedly by the end of January 2027.
> - **BIP361 (sunset):** Draft, Informational. Not scheduled, not activated.
> - No quantum-related soft fork is active or scheduled.

**BIP361**, “Post Quantum Migration and Legacy Signature Sunset” (Jameson Lopp and five co-authors, assigned 2026-02-11), sketches deadlines. **Phase A**, about 160,000 blocks (about three years) after activation: no new payments to quantum-vulnerable output types. **Phase B**, two years later: spends signed with legacy ECDSA or Schnorr become invalid, so unmigrated coins freeze. It also discusses rescue paths researched for later, such as zero-knowledge proofs that you know the seed or BIP32 parent key behind a frozen coin. Other ideas keep arriving; a sketch posted on 8 Dec 2026, “contested recovery”, would let a post-deadline spend from a vulnerable address go through only after a public two-year waiting period, during which a conflicting signature for the same coin would trigger a burn.

The strongest arguments:

- **Sunset (freeze) them:** otherwise millions of BTC, including early P2PK coins often attributed to Satoshi, flow to whoever builds the first CRQC: a massive, sudden redistribution that rewards an attack and could shake confidence in the whole system. A known deadline also pushes everyone to migrate.
- **Leave them alone:** freezing coins that someone legitimately owns breaks “your keys, your coins”, sets a precedent for disabling coins by consensus, and punishes owners who miss the news (long-term cold storage, heirs). The threat may arrive much later or never, and a contested freeze could itself split the chain.

There is no neutral option: doing nothing is also a decision about who ends up with those coins. The December design's authors deliberately took no position on it.

## @analogy
Think of the migration as replacing the locks on every door in a city.

First the city needs a **new door frame** that doesn't display any combination: P2MR. Then it needs a **new kind of lock** that the code-reading machine can't open: SHRINCS, a lock made only of hash fingerprints. These locks are bulky (more block space) and have one quirk: some of them keep a little counter inside, and if you ever reset that counter from an old copy, the lock becomes pickable. So the rule is: when in doubt about the counter, use the bulkier backup mechanism instead.

The December design adds a **second, familiar lock** next to the new one: P-521, a much bigger version of today's number lock, made by the same factories that make bank-vault locks. It resists the rumored new lock-picking math, but not the code-reading machine. So the design wires a **tripwire** to it: if the machine ever appears, the city can switch those familiar locks off, and everyone will still get in through the new hash-based lock that every door is required to have.

Then comes the political part: some houses have owners who are gone, lost the keys, or never read the notices. Should the city weld those doors shut by a deadline, or leave them for whoever builds the machine first? Both answers hand someone the contents.

The analogy breaks in one place: no city council decides. In Bitcoin, the new lock is only used if users choose it, and a rule change only happens if users' nodes enforce it.

## @misconceptions
- **“BIP360 makes Bitcoin quantum-resistant.”** — BIP360 (P2MR) removes the always-visible key, but it adds no post-quantum signature; by its own text it does not stop short-exposure attacks. It is a Draft.
- **“The new design drops secp256k1 entirely.”** — The first version left it out; since the 8 Dec 2026 edit, secp256k1 is available inside hybrid leaves (with P-521, or with SHRINCS and P-521). Several news reports describe the earlier version.
- **“P-521 is a quantum-safe curve.”** — No elliptic curve is. P-521 hedges against a classical weakening of 256-bit curves; against Shor it costs only about eight times more. That is why the design pairs it with a mandatory SHRINCS leaf and a tripwire.
- **“Hash-based signatures are too big for Bitcoin.”** — Stateless ones are large (SLH-DSA-128s: 7,856 bytes), but SHRINCS's stateful path starts at 548 bytes, which makes a typical input about 200 vB instead of 57.5.
- **“The developers have decided to freeze Satoshi's coins.”** — The December design explicitly takes no stance on freezing. BIP361, which proposes a sunset, is a separate Draft and is neither scheduled nor activated.

## @takeaways
- A quantum migration has three jobs: an output that shows no key (P2MR), a signature Shor can't forge (SHRINCS), and moving the coins, including deciding about coins nobody moves.
- SHRINCS rests only on SHA-256: 48-byte keys, 548-byte stateful signatures that grow with use, and a 5,777-byte stateless fallback for lost or uncertain state.
- The 7 Dec 2026 design is a P2MR-style tree with a mandatory SHRINCS leaf, optional P-521 (and, since 8 Dec, secp256k1 inside hybrids), and a tripwire that can disable ECC leaves.
- P-521 hedges against a classical break of 256-bit curves, not against quantum computers.
- As of 9 Dec 2026 nothing is active: BIP360 and BIP361 are Drafts, SHRINCS has no BIP number, and the new design is a forum post.

## @quiz
1. What does P2MR (BIP360) change compared with a Taproot output?
   - [ ] It replaces Schnorr with ML-DSA
   - [x] It removes the key path, so the output commits only to a Merkle root of scripts and shows no public key at rest
   - [ ] It freezes P2PK coins
   - [ ] It makes every spend reveal no key, even through a Schnorr leaf
   > P2MR fixes long exposure. Spending through a Schnorr leaf still reveals a key in the mempool, so short exposure needs post-quantum signatures as well.
2. Why must a SHRINCS wallet that restored its seed on a new device sign only with the stateless path?
   - [ ] Because stateful signatures are larger
   - [x] Because the new device cannot know which one-time keys were already used, and reusing one lets an observer forge signatures
   - [ ] Because the stateless path is faster to verify
   - [ ] Because P-521 requires it
   > A one-time key used twice leaks enough secrets to forge. When state is lost or uncertain, the draft requires refusing stateful signing.
3. In the 7 Dec 2026 design, what is the main purpose of offering P-521?
   - [ ] It is quantum-safe, unlike secp256k1
   - [x] It offers small signatures and standard hardware support, and hedges against a classical weakening of 256-bit curves, while a mandatory SHRINCS leaf covers the quantum case
   - [ ] It replaces SHA-256 in mining
   - [ ] It lets existing UTXOs migrate automatically
   > Shor breaks P-521 too, at only about eight times the cost. That is why ECC leaves can be disabled by a tripwire and every wallet needs a SHRINCS path.
4. A quantum computer appears and the tripwire soft fork disables ECC leaves. Which output is still spendable by its owner and safe from theft?
   - [ ] One with only a P-521 leaf
   - [ ] One with only a P-521 + secp256k1 leaf
   - [x] One with a SHRINCS leaf and a P-521 leaf
   - [ ] None of them
   > ECC leaves are disabled, so outputs with only ECC leaves are stuck. The SHRINCS leaf remains enabled and cannot be forged by a quantum computer.
5. Alice's two inputs both spend through SHRINCS stateful leaves (about 200 vB each). About how large is her two-output payment, compared with 209 vB today?
   - [ ] About 250 vB
   - [x] About 500 vB
   - [ ] About 3,100 vB
   - [ ] About 20,000 vB
   > $10.5 + 2 \times 200.25 + 2 \times 43 \approx 497$ vB, about 2.4 times today. With the stateless fallback it would be about 3,112 vB.
6. Which statement about coins nobody moves is accurate as of 9 Dec 2026?
   - [ ] They will be frozen in 2027 under BIP361
   - [x] BIP361 proposes a phased sunset but is a Draft; the December design's authors take no stance on freezing
   - [ ] The December design burns all P2PK coins
   - [ ] Bitcoin's consensus already forbids spending them
   > Freezing versus leaving them alone is unresolved. Both sides have strong arguments, and doing nothing is also a choice about who ends up with those coins.

## @further
- [Delving Bitcoin: Design for a Bitcoin cryptography upgrade (7 Dec 2026)](https://delvingbitcoin.org/t/design-for-a-bitcoin-cryptography-upgrade/3338) — the design itself and the discussion that followed.
- [SHRINCS draft specification](https://github.com/SHRINCS/shrincs-bip) — the hash-based signature scheme, with sizes, state rules and the production warning.
- [Delving Bitcoin: SHRINCS, stateful post-quantum signatures with static backups (Dec 2025)](https://delvingbitcoin.org/t/shrincs-324-byte-stateful-post-quantum-signatures-with-static-backups/2158) — where the idea was first sketched (sizes have changed since).
- [BIP360: Pay to Merkle Root (P2MR)](https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki) — the output type without a key path.
- [BIP361: Post Quantum Migration and Legacy Signature Sunset](https://github.com/bitcoin/bips/blob/master/bip-0361.mediawiki) — the phased sunset plan and rescue ideas.
- [Delving Bitcoin: contested recovery (8 Dec 2026)](https://delvingbitcoin.org/t/contested-recovery-protecting-vulnerable-bitcoin-without-freezing-it/3374) — one sketch for protecting vulnerable coins without a hard freeze.

## @next
Proposals take years; your coins exist today. [[quantum-holder]] turns this whole chapter into a calm checklist: what to check, what to change now, what to ignore, and how to migrate safely when a real upgrade finally ships.
