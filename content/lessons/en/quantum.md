---
id: quantum
prereqs: elliptic-curves, hashing, signatures, address-types, taproot, forks, covenants
demo: quantum
---

# Quantum Computing: How Close Is the Threat, and How to Migrate

## @hook
A large enough quantum computer could turn a Bitcoin **public key into its private key**, yet it would barely dent SHA-256. So the real questions are which coins have a public key showing, how fast Mallory would need to be, and how Bitcoin could move millions of coins to new locks. As of Sept 2026 no such machine exists: the largest elliptic-curve key broken on quantum hardware has 15 bits.

## @bridge
[[covenants]] asked how to give Bitcoin's locks more power; this lesson asks what happens if the math under the locks breaks. In [[elliptic-curves]] the step from private to public key was a one-way street, because running it backwards takes about $2^{128}$ steps. In [[hashing]] a preimage cost $2^{256}$ tries. [[address-types]] showed which outputs put a key on chain and which only a hash, and [[taproot]] placed a key right in the output. This lesson asks what a quantum computer does to each of those assumptions. It stress-tests Key ① — Ownership (signatures), barely touches Key ② — Order (mining), and hands Key ③ — Rules its hardest governance problem yet ([[forks]], [[covenants]]).

## @intuition
### Two kinds of lock, two very different fates

Bitcoin leans on two kinds of cryptography, and it helps to keep them apart:

- **Hash functions** (SHA-256, RIPEMD-160) turn data into fingerprints. They protect addresses, block hashes and proof of work.
- **Signatures** (ECDSA and Schnorr on the curve secp256k1) prove “the owner of this public key approved this transaction”. They protect *spending*.

A quantum computer is not a faster laptop. It speeds up only a few problems with special structure, and it treats these two very differently. **Shor's algorithm** (1994) solves the elliptic-curve discrete logarithm efficiently: given a public key $Q = d \cdot G$, it finds $d$. **Grover's algorithm** (1996) speeds up blind search, but only by a square root: a search over $2^{256}$ possibilities still needs about $2^{128}$ steps.

<figure>
<svg viewBox="0 0 700 230" role="img" aria-label="Shor breaks elliptic-curve signatures; Grover only halves the exponent of hash security">
<defs><marker id="quantum-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="15" y="15" width="325" height="200" rx="12" class="fx-bad"/>
<text x="177" y="42" text-anchor="middle" class="fx-t-b">Signatures (secp256k1)</text>
<text x="177" y="64" text-anchor="middle" class="fx-t-sm">public key → private key</text>
<text x="177" y="98" text-anchor="middle" class="fx-t">classical: about 2¹²⁸ steps</text>
<line x1="177" y1="108" x2="177" y2="140" class="fx-line-bad" marker-end="url(#quantum-en-ah1)"/>
<text x="177" y="162" text-anchor="middle" class="fx-t-bad">Shor: about 10⁸ gates</text>
<text x="177" y="192" text-anchor="middle" class="fx-t-b">broken</text>
<rect x="360" y="15" width="325" height="200" rx="12" class="fx-ok"/>
<text x="522" y="42" text-anchor="middle" class="fx-t-b">Hashes (SHA-256)</text>
<text x="522" y="64" text-anchor="middle" class="fx-t-sm">find an input for a given output</text>
<text x="522" y="98" text-anchor="middle" class="fx-t">classical: about 2²⁵⁶ tries</text>
<line x1="522" y1="108" x2="522" y2="140" class="fx-line-ok" marker-end="url(#quantum-en-ah1)"/>
<text x="522" y="162" text-anchor="middle" class="fx-t-ok">Grover: about 2¹²⁸ steps</text>
<text x="522" y="192" text-anchor="middle" class="fx-t-b">still out of reach</text>
</svg>
<figcaption>Figure 1 · “Shor kills signatures, Grover scratches hashes.” The whole quantum story for Bitcoin follows from this asymmetry: what matters is whether a public key is visible, not whether a hash is.</figcaption>
</figure>

### The one question that matters: is a public key showing?

Most Bitcoin addresses do not show a public key. A P2WPKH address like Alice's commits only to HASH160 of the key ([[address-types]]). Mallory's quantum computer has nothing to work with: it cannot run Shor on a hash, and Grover against a 160-bit hash would still need about $2^{80}$ sequential steps.

The key appears when Alice **spends**. To prove ownership, the spending transaction's witness contains the full public key and a signature ([[signatures]]). From that moment the key is public forever.

> [!ALICE] Alice's payment to Bob, seen by Mallory
> When Alice's 209 vB transaction paying Bob is broadcast, its witness reveals Alice's two public keys, `02945066…5665e` and `0201cbf1…16e30`. Suppose Mallory had a machine that breaks a key in 10 minutes. Mallory could derive a private key while the transaction waits in the mempool, sign a competing transaction that pays Mallory with a higher fee, and hope it confirms first. Once Alice's transaction confirms, though, both old coins are spent; Bob's coin and Alice's 23,955-sat change sit at fresh, hash-only addresses. **Nothing is left to attack.** Alice's exposure lasted only as long as the wait for a block.

That gives three exposure classes:

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="Timeline of when the public key is visible for different output types">
<line x1="150" y1="40" x2="680" y2="40" class="fx-axis"/>
<text x="175" y="30" class="fx-t-sm">created</text><text x="380" y="30" text-anchor="middle" class="fx-t-sm">sitting in the wallet</text><text x="560" y="30" text-anchor="middle" class="fx-t-sm">spend broadcast</text><text x="660" y="30" text-anchor="middle" class="fx-t-sm">confirmed</text>
<text x="10" y="80" class="fx-t">Fresh P2WPKH</text><rect x="160" y="64" width="370" height="24" rx="5" class="fx-ok"/><rect x="530" y="64" width="110" height="24" rx="5" class="fx-hl"/>
<text x="345" y="81" text-anchor="middle" class="fx-t-sm">only a hash</text><text x="585" y="81" text-anchor="middle" class="fx-t-sm">race</text>
<text x="10" y="125" class="fx-t">Reused address</text><rect x="160" y="109" width="170" height="24" rx="5" class="fx-ok"/><rect x="330" y="109" width="310" height="24" rx="5" class="fx-bad"/>
<text x="485" y="126" text-anchor="middle" class="fx-t-sm">key public since the first spend</text>
<text x="10" y="170" class="fx-t">P2TR, P2PK</text><rect x="160" y="154" width="480" height="24" rx="5" class="fx-bad"/>
<text x="400" y="171" text-anchor="middle" class="fx-t-sm">key in the output itself, from day one</text>
<text x="10" y="215" class="fx-t">P2MR (proposed)</text><rect x="160" y="199" width="480" height="24" rx="5" class="fx-ok"/>
<text x="400" y="216" text-anchor="middle" class="fx-t-sm">only a Merkle root; safe while spending too, once leaves use post-quantum signatures</text>
</svg>
<figcaption>Figure 2 · Green: nothing to attack. Orange: a short window while a spend waits for a block. Red: a public key sits on chain and can be attacked at leisure. Address reuse turns a green row red.</figcaption>
</figure>

1. **Hidden:** only a hash is on chain (a fresh P2PKH, P2WPKH, P2SH or P2WSH that has never been spent from).
2. **Short exposure:** the key is visible only while a spend waits for confirmation, usually minutes. This is the **on-spend** attack.
3. **Long exposure:** the key sits on chain at rest, available for as long as the attacker needs. This covers old P2PK outputs, every **P2TR** output, and every address that was **reused** after its first spend.

> [!THINK] Taproot is Bitcoin's newest output type, with the best privacy and efficiency. Why is a P2TR output *more* exposed to Shor than an old P2WPKH output?
> Predict before opening.
> ---
> Because a P2TR output stores the 32-byte output key $Q$ itself, not a hash of it ([[taproot]]). Anyone can run Shor on $Q$ the moment the output exists. The private key for $Q$ is enough to sign a key-path spend, so the whole output is exposed, whatever scripts are hidden in its tree. Taproot's designers accepted this in exchange for smaller, more private spends, arguing that huge numbers of keys are exposed anyway through reuse and shared xpubs, and that a real quantum threat would need a new output type regardless.

### How close is the threat?

Two kinds of “qubit” get mixed up in headlines. **Physical qubits** are the noisy devices on a chip. **Logical qubits** are error-corrected qubits built from many physical ones. Breaking secp256k1 needs on the order of a thousand logical qubits kept stable through tens of millions of operations.

- Google's **Willow** chip (announced December 2024) has **105 physical qubits** and showed error correction that improves as the code grows.
- Google Quantum AI and co-authors estimated in March 2026 that breaking 256-bit elliptic-curve keys needs about **1,200–1,450 logical qubits**, which is **fewer than 500,000 physical qubits**, with a runtime of **minutes**.
- The largest elliptic-curve key actually broken on quantum hardware, as of Sept 2026, has **15 bits**. Bitcoin's keys have 256.

**No one knows when, or whether, a cryptographically relevant quantum computer (CRQC) will exist.** The honest summary: the estimates keep falling, the hardware is still thousands of times too small, and Bitcoin's migration would take years. That combination is why developers are working on it now, without panic. The demo under “Try it yourself” below lets you check which of your own coins would be exposed.

## @mechanics
### ① Grover and Shor, precisely

**Grover's algorithm** finds one marked item among $N$ possibilities with about

$$
T_{\text{Grover}} \approx \frac{\pi}{4}\sqrt{N}
$$

- $N$: the size of the search space, for example $2^{256}$ inputs for a SHA-256 preimage;
- $T_{\text{Grover}}$: the number of Grover iterations, which must run **one after another**. Each iteration evaluates the whole hash as a reversible quantum circuit.

For a SHA-256 preimage: $\frac{\pi}{4} \times 2^{128} \approx 2.7 \times 10^{38}$ iterations. Even at a fantasy speed of $10^9$ iterations per second, that is about $8.5 \times 10^{21}$ years. Grover also parallelizes badly: splitting the search over $M$ machines makes each one run about $\sqrt{N/M}$ iterations, so a million machines are only a thousand times faster, not a million. HASH160 addresses (160 bits) fall to about $2^{80}$ Grover steps: still far out of reach.

> [!EXAMPLE] Could a quantum computer out-mine the network?
> Today's target demands about $5.7 \times 10^{23} \approx 2^{79}$ hashes per block ([[difficulty]]). Grover would need about $\frac{\pi}{4}\sqrt{5.7 \times 10^{23}} \approx 5.9 \times 10^{11}$ sequential iterations, all within 600 seconds: roughly **one iteration per nanosecond**, where each iteration runs a full SHA256d circuit on error-corrected qubits. For comparison, Google's own elliptic-curve estimate implies about $10^8$ gates in minutes, on the order of microseconds per gate. And if quantum mining ever did become competitive, it would be just another kind of miner: the difficulty adjustment would absorb it.

**Shor's algorithm** attacks the structure that makes public-key cryptography work. For factoring, it turns “find the factors of $N$” into “find the period $r$ of $a^x \bmod N$”, and a quantum Fourier transform reads that period out of interference patterns. For elliptic curves, it finds a hidden period of the function $f(a, b) = aG + bQ$, and that period reveals $d$. The cost grows only polynomially with the key size $k$:

$$
\text{cost}_{\text{Shor}} \sim k^3 \qquad \text{versus} \qquad \text{cost}_{\text{classical}} \sim 2^{k/2}
$$

- $k$: the key size in bits (256 for secp256k1);
- $2^{k/2}$: the best classical attack (Pollard's rho) needs about the square root of the group size.

For $k = 256$: $256^3 \approx 1.7 \times 10^7$, the same order of magnitude as Google's 2026 estimate of about 70–90 million Toffoli gates, versus $2^{128} \approx 3.4 \times 10^{38}$ steps classically. That exponential-to-polynomial collapse is why signatures, not hashes, are the problem.

::demo[quantum-speedup]

### ② Exposure by output type

| Output type | What sits on chain at rest | Exposure |
|---|---|---|
| P2PK (2009–2010 era) | the full public key (65 or 33 bytes) | long |
| P2PKH, P2WPKH | HASH160 of the key (20 bytes) | short; long once the address is reused |
| P2SH, P2WSH (e.g. multisig) | a hash of the script | short; keys revealed at spend; long if reused |
| P2TR | the 32-byte output key $Q$ | long |
| P2MR (BIP360, Draft) | a Merkle root of scripts, no key | none at rest |

Two less obvious exposures matter too. An **xpub** shared with a server or a watch-only app reveals every non-hardened public key derived from it, even for addresses that have never been used ([[hd-wallets]]). Lightning channel peers know each other's funding keys ([[lightning]]).

> [!DEEP] Why breaking the tweaked key is enough
> A Taproot output key is $Q = P + t\,G$ with $t = \Hash_{\text{TapTweak}}(P \,\|\, m)$. Shor applied to $Q$ yields its discrete log $d_Q = d + t$ directly; nobody needs $d$ or the script tree. With $d_Q$, Mallory produces a valid key-path signature, which consensus accepts no matter what scripts the tree contains. A script-path spend reveals the internal key $P$ too, but $Q$ was already public.

> [!FACT] How much bitcoin has an exposed public key? (estimates, as of Sept 2026)
> - Chaincode Labs (May 2025): P2PK outputs alone hold about **1.72 M BTC**, around 8.7% of supply, and the overall vulnerable share is **20–50% (4–10 M BTC)** depending on method. The report cites Project Eleven at about **6.26 M BTC** and Deloitte at about **25% (about 4 M BTC)**.
> - The authors of BIP361 write that as of 1 March 2026, **over 34%** of all bitcoin had revealed a public key on chain (an author claim, roughly 6.8 M BTC).
> Methods differ (reused addresses, P2TR, exchange wallets), so treat these as a range, not a measurement.

### ③ The on-spend race

For coins with short exposure, Mallory has a deadline: the key appears when the spend is broadcast, and the chance is gone once it confirms. If the transaction would be included in the next block, the chance that it is still unconfirmed after Mallory's attack time $t_{\text{atk}}$ is

$$
P_{\text{race}} = e^{-t_{\text{atk}}/\bar t}
$$

- $t_{\text{atk}}$: how long Mallory needs to turn the public key into the private key;
- $\bar t$: the average block interval, 10 minutes; block arrivals are a Poisson process ([[block-timing]]).

With $t_{\text{atk}} = 10$ minutes, $P = e^{-1} \approx 37\%$. With 30 minutes, $e^{-3} \approx 5\%$. With 60 minutes, $e^{-6} \approx 0.25\%$. Two details make the real race worse for the victim. A low-fee transaction waits several blocks, which multiplies Mallory's chances. And Mallory's higher-fee replacement will be relayed: full replace-by-fee has been Bitcoin Core's default since 28.0, and the option to turn it off was removed in 29.0 ([[mempool]]). Google's March 2026 paper flagged exactly this: a runtime of minutes makes on-spend attacks on mempool transactions conceivable. There is no defense by fee alone. The real fix is not revealing a breakable key at all, which requires post-quantum signatures.

### ④ How far away is it?

| Estimate or record | Logical qubits | Physical qubits | Runtime |
|---|---|---|---|
| Google Quantum AI et al., Mar 2026 (secp256k1-size ECDLP) | about 1,200–1,450 | under 500,000 (error rate $10^{-3}$) | minutes |
| Chevignard, Fouque, Schrottenloher, EUROCRYPT 2026 | about 1,193 (was 2,124) | — | — |
| Gidney, May 2025 (RSA-2048, for comparison) | — | under 1 million | under a week |
| Google Willow chip, Dec 2024 (hardware today) | — | 105 | — |
| Largest EC key broken on quantum hardware, Apr 2026 | — | — | 15-bit key |

The Google team demonstrated its circuits with zero-knowledge proofs instead of publishing them, and its estimate is about ten times below earlier ones. The 15-bit record won Project Eleven's 1 BTC “Q-Day Prize” for Giancarlo Lelli on 2026-04-24; the previous record was 6 bits (Sep 2025).

How big is the hardware gap? Measured only in physical qubits:

$$
\text{doublings needed} = \log_2 \frac{Q_{\text{need}}}{Q_{\text{now}}} = \log_2 \frac{500{,}000}{105} \approx 12.2
$$

- $Q_{\text{need}}$: the physical qubits in the best 2026 estimate (under 500,000);
- $Q_{\text{now}}$: the physical qubits on a leading chip today (105).

About 12 doublings. That is arithmetic, **not a forecast**. Qubit count is only one hurdle. Error rates, gate speed, connectivity and running $10^8$ error-corrected operations without a fault are others, and no one can put a date on them. Planning documents exist on the government side: the US standards body NIST has proposed, in a 2024 draft (IR 8547), deprecating ECDSA and RSA at the 112-bit security level after 2030 and disallowing them after 2035. That is a timeline for US government systems, not a Bitcoin countdown.

> [!WARN] Treat quantum “countdowns” with suspicion
> Vendor roadmaps, advocacy sites and headlines often quote dates for “Q-day”. None is a measurement. Be equally wary of anyone who urges you to move coins in a hurry to a new “quantum-safe” service: that pitch is also a classic scam. A sound migration will come as open BIPs and wallet updates you can verify.

### ⑤ Post-quantum signatures and block space

NIST finalized its first post-quantum signature standards in August 2024: **ML-DSA** (FIPS 204, based on lattices) and **SLH-DSA** (FIPS 205, based only on hash functions; it descends from the Lamport one-time signatures in [[covenants]] via Merkle trees of one-time keys). A third, **FN-DSA** (Falcon), was still a draft standard at the time of writing. Their problem for Bitcoin is size:

| Scheme | Public key | Signature | Per input |
|---|---|---|---|
| Schnorr (P2TR key path, today) | 32 B (in the output) | 64 B | 57.5 vB |
| FN-DSA-512 (Falcon, draft) | 897 B | 666 B | 433.5 vB |
| ML-DSA-44 | 1,312 B | 2,420 B | 975.75 vB |
| ML-DSA-65 | 1,952 B | 3,309 B | 1,358 vB |
| SLH-DSA-128s | 32 B | 7,856 B | 2,014.25 vB |
| SLH-DSA-128f | 32 B | 17,088 B | 4,322.25 vB |

The “per input” column comes from a simple model in which the signature and public key both travel in the witness, where a byte weighs 1 WU instead of 4 ([[segwit]]):

$$
v_{\text{in}} = 41 + \frac{w_{\text{wit}}}{4}
$$

- $41$: the input's non-witness bytes (36-byte outpoint, 1-byte empty scriptSig length, 4-byte nSequence), each counted in full;
- $w_{\text{wit}}$: the witness bytes: an item count, two length prefixes, the signature and the public key.

For ML-DSA-44: $w_{\text{wit}} = 1 + 3 + 2{,}420 + 3 + 1{,}312 = 3{,}739$, so $v_{\text{in}} = 41 + 934.75 = 975.75$ vB, about **17 times** a Taproot key-path input. A one-input, two-output payment grows from 154 vB to about 1,072 vB, so a block holds about 930 of them instead of about 6,490, roughly 1.5 instead of 10.8 transactions per second. Alice's two-input payment to Bob would grow from 209 vB to about 2,024 vB, and its fee at 5 sat/vB from 1,045 to about 10,120 sats. (P2MR spends add a leaf script and a Merkle path on top.)

::demo[quantum-capacity]

### ⑥ Migration: new outputs, a deadline debate, and the hardest question

**BIP360, Pay-to-Merkle-Root (P2MR).** Draft, by Hunter Beast, Ethan Heilman and Isabel Foxen Duke, assigned 2024-12-18. It went through the names P2QRH and P2TSH before becoming P2MR in version 0.11.0 (2026-02-10). It defines a new SegWit **version 2** output (addresses start `bc1z…`) that works like Taproot **without the key path**: the output commits only to the Merkle root of a script tree.

<figure>
<svg viewBox="0 0 700 220" role="img" aria-label="Comparing a Taproot output, which contains a public key, with a P2MR output, which contains only a Merkle root">
<defs><marker id="quantum-en-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="22" text-anchor="middle" class="fx-t-b">P2TR (v1, bc1p…)</text>
<rect x="60" y="34" width="220" height="44" rx="8" class="fx-bad"/><text x="170" y="61" text-anchor="middle" class="fx-t">output key Q = P + tG</text>
<line x1="120" y1="78" x2="90" y2="118" class="fx-line-bad" marker-end="url(#quantum-en-ah3)"/><line x1="220" y1="78" x2="250" y2="118" class="fx-line" marker-end="url(#quantum-en-ah3)"/>
<rect x="20" y="122" width="140" height="40" rx="8" class="fx-bad"/><text x="90" y="147" text-anchor="middle" class="fx-t-sm">key path: 1 signature</text>
<rect x="180" y="122" width="140" height="40" rx="8" class="fx-box"/><text x="250" y="147" text-anchor="middle" class="fx-t-sm">script tree</text>
<text x="170" y="196" text-anchor="middle" class="fx-t-bad">Shor on Q breaks it at rest</text>
<text x="530" y="22" text-anchor="middle" class="fx-t-b">P2MR (v2, bc1z…, Draft)</text>
<rect x="420" y="34" width="220" height="44" rx="8" class="fx-ok"/><text x="530" y="61" text-anchor="middle" class="fx-t">Merkle root only</text>
<line x1="480" y1="78" x2="450" y2="118" class="fx-line" marker-end="url(#quantum-en-ah3)"/><line x1="580" y1="78" x2="610" y2="118" class="fx-line-ok" marker-end="url(#quantum-en-ah3)"/>
<rect x="380" y="122" width="140" height="40" rx="8" class="fx-box"/><text x="450" y="141" text-anchor="middle" class="fx-t-sm">Schnorr leaf</text><text x="450" y="155" text-anchor="middle" class="fx-t-sm">(usable today)</text>
<rect x="540" y="122" width="140" height="40" rx="8" class="fx-ok"/><text x="610" y="141" text-anchor="middle" class="fx-t-sm">post-quantum leaf</text><text x="610" y="155" text-anchor="middle" class="fx-t-sm">(future opcode)</text>
<text x="530" y="196" text-anchor="middle" class="fx-t-ok">no key to attack until a leaf is spent</text>
</svg>
<figcaption>Figure 3 · P2MR removes the always-visible key. It adds no post-quantum signature by itself; the idea is that coins can move into P2MR early, and a later soft fork can add post-quantum signature checks as new leaves.</figcaption>
</figure>

P2MR alone fixes long exposure but not short exposure: spending through a Schnorr leaf still reveals a key in the mempool. Full protection needs a second soft fork that adds a post-quantum signature opcode. Then there is the capacity bill. Moving every coin means spending every UTXO once:

$$
T_{\text{migrate}} = \frac{N_{\text{UTXO}} \times \bar v}{10^6\ \text{vB} \times s}\ \text{blocks}
$$

- $N_{\text{UTXO}}$: the number of unspent outputs, about 166 million as of Sept 2026;
- $\bar v$: the average virtual size spent per migrated UTXO, say 100 vB (a migration spends the old coin with its old signature, so this depends on the old input type);
- $10^6$ vB: one block's capacity; $s$: the share of each block used for migration.

With $s = 1$ (every block full of nothing but migrations): $166 \times 10^6 \times 100 / 10^6 = 16{,}600$ blocks, about **115 days**. With $s = 0.25$: about 66,400 blocks, roughly **15 months**. This is why many developers argue that the output type should be ready long before it is needed.

**BIP361, “Post Quantum Migration and Legacy Signature Sunset”** (Jameson Lopp and co-authors; Draft, Informational, assigned 2026-02-11) sketches a phased plan: first stop new payments to quantum-vulnerable output types, later make legacy ECDSA and Schnorr spends invalid, so that unmigrated coins become unspendable. It is not scheduled and not activated.

**The hardest question: what happens to coins nobody moves?** Early P2PK coins, including many attributed to Satoshi, and coins whose keys are simply lost can never migrate. When a CRQC arrives, whoever builds it first could take them. The strongest arguments:

- **Sunset (freeze) them:** otherwise millions of BTC flow to the first quantum attacker, a massive, sudden redistribution that rewards an attack and could shake confidence in the whole system. A known deadline also pushes everyone to migrate.
- **Leave them alone:** freezing coins that someone legitimately owns breaks “your keys, your coins”, sets a precedent for seizing coins by consensus, and punishes owners who miss the news (long-term cold storage, heirs). The CRQC might arrive much later or never, and a contested freeze could itself split the chain ([[governance]]).

There is no neutral option: doing nothing is also a decision about who ends up with those coins.

What can Alice do today, while all of this is proposal-stage? **Don't reuse addresses**, so keys stay hashed until spent. For long-term savings, prefer an output type that keeps the key hashed (P2WPKH or P2WSH) over one that publishes it (P2TR). Share xpubs only where necessary. Watch for migration BIPs and wallet support, and verify rather than trust anyone selling urgency.

## @analogy
Think of every bitcoin output as a **safe in a public square**. The combination is the private key.

A hash-locked output (P2WPKH) has a **blurred thumbnail of the combination** painted on its door. A thief with a quantum computer stares at the blur and learns nothing. Only when the owner opens the safe, by spending, do they have to read the combination aloud. For a few minutes, while the transaction waits for a block, a very fast thief could overhear it and race the owner to the safe.

A P2PK or Taproot output, or any address that has been reused, has the **combination printed in plain text** on the door, permanently. Today nobody can read that script: working out the combination from the printed code would take classical computers longer than the age of the universe. A quantum computer is a machine that can read exactly that script, and nothing else. It cannot un-blur thumbnails any better than before, which is why hashes survive.

Migration means building new safes whose doors show nothing readable, then asking everyone to move their valuables across before the reading machine exists. Owners who have lost their combinations cannot move theirs, and the square must decide whether to weld those doors shut or leave them to whoever builds the machine first.

The analogy breaks in one place: in a real square, the thief also has to walk to the safe. In Bitcoin, the attack runs remotely on data everyone already holds, and once a combination is printed, it can never be unprinted.

## @misconceptions
- **“Quantum computers will break SHA-256 and mining.”** — Grover's speed-up is only a square root: a SHA-256 preimage still needs about $2^{128}$ sequential steps. Signatures are the weak point, not hashes.
- **“A quantum computer could steal every bitcoin overnight.”** — Only coins with a visible public key are exposed at rest (estimates range from about 20% to 50% of supply, depending on method). Hash-locked coins are reachable only during the minutes a spend waits in the mempool.
- **“Bitcoin will be broken next year.”** — As of Sept 2026, the largest elliptic-curve key broken on quantum hardware has 15 bits, and the best estimates need hundreds of thousands of physical qubits against about 100 on today's leading chips. No one can give a date.
- **“Just switch to quantum-safe signatures; it's a simple upgrade.”** — It needs new consensus rules, much larger signatures (an ML-DSA-44 input is about 17 times a Taproot input), months of block space to move every coin, and an unresolved decision about coins nobody moves.
- **“BIP360 makes Bitcoin quantum-resistant.”** — BIP360 (P2MR) is a Draft that removes the always-visible key; it adds no post-quantum signature scheme itself. Neither it nor BIP361 is scheduled or activated.

## @takeaways
- Shor's algorithm turns a public key into its private key; Grover only square-roots brute-force search, so hashes (and mining) stay safe while signatures are the weak point.
- What matters is whether a public key is visible: never at rest for fresh hash-based addresses, briefly while spending, and permanently for P2PK, P2TR and reused addresses.
- The on-spend race succeeds with probability about $e^{-t_{\text{atk}}/10}$ (37% at 10 minutes, 5% at 30 minutes), and full RBF makes the replacement easy to relay.
- Post-quantum signatures are 10–270 times larger than Schnorr's 64 bytes; migrating about 166 M UTXOs takes on the order of 16,600 full blocks (about 115 days).
- As of Sept 2026, no CRQC is known; BIP360 (P2MR) and BIP361 (sunset) are Drafts. Today's best habit is simple: don't reuse addresses.

## @quiz
1. Which statement best describes what a large quantum computer would do to Bitcoin's cryptography?
   - [ ] It would break SHA-256 and signatures equally
   - [x] Shor would recover private keys from visible public keys, while Grover would only square-root the cost of hash attacks
   - [ ] It would break hashes but leave signatures intact
   - [ ] It would only speed up mining
   > Shor collapses the discrete-log problem from exponential to polynomial cost. Grover turns $2^{256}$ into about $2^{128}$ sequential steps, which remains infeasible.
2. Alice's savings sit at a P2WPKH address that has never been spent from. When can Mallory's quantum computer attack them?
   - [ ] Any time, because the address is public
   - [ ] Never, not even when Alice spends
   - [x] Only after Alice broadcasts a spend, until it confirms, because only then is the public key visible
   - [ ] Only if Alice's wallet uses Taproot internally
   > The address holds HASH160 of the key. The key appears in the witness of the spending transaction, so the attack window is the time between broadcast and confirmation.
3. Why is every P2TR output exposed at rest?
   - [ ] Because Taproot uses a weaker curve
   - [x] Because the output contains the output key $Q$ itself, and its private key can sign a key-path spend
   - [ ] Because script trees are published when the output is created
   - [ ] Because Schnorr signatures leak the private key
   > Shor on $Q$ gives $d_Q = d + t$ directly. A key-path signature with it is valid regardless of the scripts in the tree.
4. Mallory needs 30 minutes to break a key, and blocks arrive every 10 minutes on average. Roughly how often could Mallory race a spend that would confirm in the next block?
   - [ ] About 50% of the time
   - [ ] About 37% of the time
   - [x] About 5% of the time
   - [ ] Never
   > $P = e^{-30/10} = e^{-3} \approx 5\%$. At 10 minutes it would be $e^{-1} \approx 37\%$; the difference shows how strongly the risk depends on attack speed.
5. Replacing a Taproot key-path input by an ML-DSA-44 input (signature and public key in the witness) changes its size roughly how?
   - [ ] It stays about the same, thanks to the witness discount
   - [ ] About 2 times larger
   - [x] About 17 times larger (about 976 vB instead of 57.5 vB)
   - [ ] About 1,000 times larger
   > 3,739 witness bytes count as about 935 vB, plus 41 vB of non-witness data. Even with the discount, block capacity for simple payments falls from about 6,490 to about 930.
6. What does BIP360 (P2MR) actually do, as of Sept 2026?
   - [ ] It adds ML-DSA signatures to Bitcoin and is scheduled to activate
   - [x] It proposes a SegWit v2 output that commits only to a Merkle root of scripts (no key path); it is a Draft and adds no post-quantum signature by itself
   - [ ] It freezes all P2PK coins
   - [ ] It replaces SHA-256 with a quantum-safe hash
   > P2MR removes long exposure by keeping keys out of the output. Post-quantum signature checks would need a further soft fork; freezing legacy coins is the separate BIP361 proposal, also a Draft.

## @further
- [BIP360: Pay to Merkle Root (P2MR)](https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki) — the proposed quantum-resistant output type and its rationale.
- [BIP361: Post Quantum Migration and Legacy Signature Sunset](https://github.com/bitcoin/bips/blob/master/bip-0361.mediawiki) — the phased sunset plan, including its exposure claim.
- [Chaincode Labs: Bitcoin and Quantum Computing (2025)](https://chaincode.com/bitcoin-post-quantum.pdf) — the most thorough survey of exposure, estimates and migration options.
- [Google Quantum AI et al. (2026): resource estimates for breaking elliptic-curve cryptography](https://arxiv.org/abs/2603.28846) — the paper behind the “fewer than 500,000 physical qubits” figure.
- [Chevignard, Fouque, Schrottenloher (ePrint 2026/280)](https://eprint.iacr.org/2026/280) — fewer logical qubits for elliptic-curve discrete logs.
- [NIST Post-Quantum Cryptography project](https://csrc.nist.gov/projects/post-quantum-cryptography) — the ML-DSA, SLH-DSA and FN-DSA standards.
- [CoinDesk: 15-bit elliptic-curve key broken on quantum hardware (Apr 2026)](https://www.coindesk.com/tech/2026/04/24/researcher-wins-1-bitcoin-bounty-for-largest-quantum-attack-on-underlying-tech) — where today's hardware actually stands.

## @next
That closes the frontier: privacy, data, covenants and quantum are the open questions Bitcoin is still arguing about. The next stage turns from understanding to doing. [[run-node]] starts with the step that makes every argument in this course checkable by you: running your own full node.
