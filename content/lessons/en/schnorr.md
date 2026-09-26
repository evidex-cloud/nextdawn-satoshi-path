---
id: schnorr
prereqs: elliptic-curves, signatures, segwit
demo: schnorr
---

# Schnorr Signatures: Signatures That Add Up

## @hook
ECDSA works, but it is awkward: it needs a modular inverse, it has a “twin” signature, and several signatures can't be merged into one. A Schnorr signature fits in one line: $s = k + e \cdot d$. Because it is **linear**, several people's signatures can simply be added into one that looks like a single signer's. That additivity is powerful, and it demands care: rogue keys and reused nonces can turn it into a trap.

## @bridge
In [[elliptic-curves]] we learned point addition and scalar multiplication, and in [[signatures]] we took apart ECDSA's equation $s = k^{-1}(z + r d)$. [[segwit]] left an empty slot, witness version 1. In 2021 the Schnorr signatures defined by BIP340 activated together with Taproot at block 709,632 and filled that slot. This lesson forges Key ① — Ownership: proving “I may spend this money” more compactly and more privately, including “the few of us together may spend it”.

## @intuition
### A signature in one line

A Schnorr signature takes three steps:

1. The signer picks a secret random number $k$ (the nonce) and publishes the point $R = k \cdot G$;
2. hashes $R$, the public key $P$ and the message $m$ together to get the “challenge” $e$;
3. computes $s = k + e \cdot d$. The signature is $(R, s)$.

The verifier knows only $P$, $m$ and $(R, s)$, and checks one equation:

$$
s \cdot G = R + e \cdot P
$$

- $G$: the curve's generator point; $d$: the private key; $P = d \cdot G$: the public key;
- $k$: the one-time secret; $R = k \cdot G$: its public version;
- $e$: the challenge, hashed from $R$, $P$ and $m$; $s$: the second half of the signature.

Why does it hold? Expand $s$: $s \cdot G = (k + e d) \cdot G = k \cdot G + e \cdot (d \cdot G) = R + e \cdot P$. “Multiply by $G$” is **linear** over addition, so the two sides match automatically. Only someone who knows $d$ can produce a valid $s$, and since $e$ depends on $R$, the signer can't look at the challenge first and then pick a convenient $R$.

> [!EXAMPLE] Working it through in a toy world
> To see the algebra, switch to a toy group where discrete logs are easy: addition of integers mod 97, with $G = 5$ (in real Bitcoin this step is elliptic-curve arithmetic and cannot be reversed).
> Take private key $d = 13$, so $P = 13 \times 5 \bmod 97 = 65$; nonce $k = 30$, so $R = 30 \times 5 \bmod 97 = 53$; pretend the hash gives $e = 7$.
> Sign: $s = 30 + 7 \times 13 = 121 \equiv 24 \pmod{97}$.
> Verify: on one side $s \cdot G = 24 \times 5 = 120 \equiv 23$; on the other $R + e \cdot P = 53 + 7 \times 65 = 508 \equiv 23$. They match, so the signature is valid.

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="The Schnorr signing and verification equations">
<defs><marker id="schnorr-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="160" y="24" text-anchor="middle" class="fx-t-b">Signer (knows d and k)</text>
<text x="540" y="24" text-anchor="middle" class="fx-t-b">Verifier (knows only P, m, R, s)</text>
<rect x="30" y="40" width="260" height="40" rx="8" class="fx-box2"/><text x="160" y="65" text-anchor="middle" class="fx-t">pick secret k, publish R = k·G</text>
<rect x="30" y="95" width="260" height="40" rx="8" class="fx-blue"/><text x="160" y="120" text-anchor="middle" class="fx-t">e = H(R ‖ P ‖ m)</text>
<rect x="30" y="150" width="260" height="40" rx="8" class="fx-hl"/><text x="160" y="175" text-anchor="middle" class="fx-t-b">s = k + e·d</text>
<rect x="410" y="95" width="260" height="40" rx="8" class="fx-blue"/><text x="540" y="120" text-anchor="middle" class="fx-t">recompute e = H(R ‖ P ‖ m)</text>
<rect x="410" y="150" width="260" height="40" rx="8" class="fx-ok"/><text x="540" y="175" text-anchor="middle" class="fx-t-b">s·G =? R + e·P</text>
<line x1="290" y1="170" x2="407" y2="170" class="fx-line-hl" marker-end="url(#schnorr-en-ah1)"/>
<text x="348" y="160" text-anchor="middle" class="fx-t-sm">multiply by G</text>
<line x1="290" y1="60" x2="407" y2="112" class="fx-line fx-dash" marker-end="url(#schnorr-en-ah1)"/>
<text x="350" y="222" text-anchor="middle" class="fx-t-sm">(k + e·d)·G = k·G + e·(d·G) = R + e·P — linearity makes the equation hold</text>
</svg>
<figcaption>Figure 1 · Multiply each term of the signing equation by $G$ and it becomes the matching term of the verification equation: $k \to R$, $d \to P$. The secrets appear only in the signer's column; the verifier's column holds only their public shadows.</figcaption>
</figure>

### Signatures that add

Linearity gives Schnorr a power ECDSA lacks. Alice and Bob hold private keys $d_A$ and $d_B$. Add their public keys, $P = P_A + P_B$, add their nonce points, $R = R_A + R_B$, let each compute a partial signature with the same challenge $e$, and add those:

$$
s = s_A + s_B = (k_A + e\,d_A) + (k_B + e\,d_B) \;\Rightarrow\; s \cdot G = R + e \cdot P
$$

- $s_A, s_B$: each person's partial signature;
- $P, R$: the sum of their public keys and of their nonce points;
- $e$: computed from the combined $R$, $P$ and $m$, shared by both.

> [!EXAMPLE] A two-person signature in the toy world
> Stay with mod 97 and $G = 5$. Alice: $d_A = 13$, $P_A = 65$, $k_A = 30$, $R_A = 53$. Bob: $d_B = 20$, $P_B = 100 \bmod 97 = 3$, $k_B = 11$, $R_B = 55$.
> Combined: $P = 65 + 3 = 68$, $R = 53 + 55 = 108 \equiv 11$; pretend $e = 7$.
> Partial signatures: $s_A = 30 + 7 \times 13 \equiv 24$ and $s_B = 11 + 7 \times 20 = 151 \equiv 54$, so $s = 78$.
> Verify: $78 \times 5 = 390 \equiv 2$ and $11 + 7 \times 68 = 487 \equiv 2$. An ordinary verification equation; the verifier cannot tell two people were involved.

On chain this is one 32-byte public key and one 64-byte signature, identical to a single person's payment: **smaller and more private**. Unfortunately “just add them” has a fatal hole; in section ④ Mallory demonstrates it, and then we see how MuSig patches it.

> [!THINK] A 64-byte Schnorr signature appears on chain. Can you tell how many people signed it?
> Think about what information the verifier has.
> ---
> No. The verifier has one public key, one $R$ and one $s$. One signer, or three signers combining with MuSig2, produce exactly the same format. This is the privacy foundation of Taproot: in the cooperative case, multisig wallets, Lightning channels and ordinary single-key wallets look the same on chain.

## @mechanics
### ① BIP340's exact definition

The Schnorr signatures Bitcoin uses are specified in BIP340. The curve is still secp256k1 ([[elliptic-curves]]), but a few details are carefully designed.

**x-only public keys.** A public key is written as its 32-byte $x$-coordinate only, by convention meaning the point with an even $y$. If the private key $d$ yields a point with odd $y$, the signer uses $n - d$ instead, whose point has the same $x$ and an even $y$. Every public key saves a byte. The nonce point $R$ is handled the same way.

**Tagged hashes.** Every hash is $\Hash_{\text{tag}}(x) = \SHA(\SHA(\text{tag}) \,\|\, \SHA(\text{tag}) \,\|\, x)$. Different uses get different tags (`BIP0340/challenge`, `BIP0340/nonce`, `TapTweak`…), so a hash of some data made in one context can never be passed off in another ([[hashing]]).

**Signing:**

$$
e = \Hash_{\text{BIP0340/challenge}}(R_x \,\|\, P_x \,\|\, m) \bmod n, \qquad s = k + e \cdot d \bmod n
$$

- $R_x, P_x$: the 32-byte $x$-coordinates of $R$ and $P$;
- $m$: the 32-byte message, in Bitcoin the signature hash defined by BIP341;
- signature $= R_x \,\|\, s$, always **64 bytes**.

**Verification:** recover the even-$y$ point $P$ from $P_x$, recompute $e$, compute $R' = s \cdot G - e \cdot P$, and require that $R'$ is not the point at infinity, has an even $y$, and $x(R') = R_x$.

The challenge $e$ includes the public key $P$ (“key prefixing”). Without it, an attacker could turn someone's signature for $P$ into a signature for “$P$ plus a known offset”, and Taproot deliberately offsets keys, so this step is essential.

**How the nonce is made.** BIP340 derives $k$ by hashing the private key, the message and 32 bytes of random auxiliary data together: if the random number generator fails, $k$ still differs for every message, and side-channel leaks are harder to exploit. Why such care? Because Schnorr is linear, using the same $k$ twice exposes the private key at once:

$$
s_1 - s_2 = (e_1 - e_2)\, d \;\Rightarrow\; d = \frac{s_1 - s_2}{e_1 - e_2} \bmod n
$$

- $s_1, s_2$: signatures on two different messages made with the same $k$; $e_1, e_2$: their challenges.

The two signatures share the same $R$, so anyone can spot them and compute the private key with that division. The main demo's “reusing a nonce” button recovers a private key this way on the real curve.

> [!EXAMPLE] Official BIP340 test vector #1
> Private key `B7E15162…5190CFEF`, message `243F6A88…EC4E6C89`, auxiliary randomness `00…01`. Following the steps above gives the signature `6896BD60…339E4B0A`, byte for byte the one in the BIP340 text. The demo in “Try it yourself” shows $P$, $k$, $R$, $e$ and $s$ step by step and compares the points on both sides of the verification equation.

### ② ECDSA and Schnorr side by side

| | ECDSA | Schnorr (BIP340) |
|---|---|---|
| Signing equation | $s = k^{-1}(z + r d)$, needs a modular inverse | $s = k + e d$, only multiplication and addition |
| Size | 70–72 bytes in DER, plus 1 sighash-type byte | always 64 bytes (plus 1 for a non-default sighash type) |
| Public key | 33-byte compressed key | 32-byte x-only key |
| Malleability | $(r, n-s)$ also valid; relies on low-S policy | unique signature; third parties can't rewrite it |
| Security proof | needs stronger, more idealized assumptions | reduces to the discrete-log problem in the random-oracle model |
| Linearity | none | yes: aggregation, adaptor signatures |
| Batch verification | not really | yes |

If Schnorr is so good, why did Satoshi use ECDSA? Schnorr proposed his scheme in 1989 and patented it; the patent only expired around 2008. There was no Schnorr standard for secp256k1, while ECDSA was standardized and supported by off-the-shelf libraries such as OpenSSL. **Both use the same curve, so private keys are equally strong, about 128 bits of security.** Schnorr's advantages are structural, not “harder to break”.

> [!ALICE] How much one of Alice's inputs would save
> Each of Alice's P2WPKH inputs carries about 72 bytes of ECDSA signature plus a 33-byte public key in its witness. With a Taproot address spent by key path, the witness is a single 64-byte signature and the key is already in the output. In fee terms an input drops from about 68 vB to about 57.5 vB ([[fees]]); at the same 5 sat/vB that saves about 50 sats per input.

### ③ Batch verification

A block holds thousands of signatures. Schnorr's linearity lets a verifier fold $u$ verification equations into one:

$$
\Big(\sum_{i=1}^{u} a_i\, s_i\Big) \cdot G = \sum_{i=1}^{u} a_i \cdot R_i + \sum_{i=1}^{u} (a_i\, e_i) \cdot P_i
$$

- $s_i, R_i, P_i, e_i$: the parts of the $i$-th signature;
- $a_i$: random coefficients chosen by the verifier ($a_1 = 1$), unknown to the signers in advance.

Why random coefficients? With a plain sum, an attacker could make one signature's $s$ too big by $\delta$ and another's too small by $\delta$, and the two errors of two invalid signatures would cancel. With random $a_i$, such cancelling only works by luck, with negligible probability. The second half of the equation is a “multi-scalar multiplication” that dedicated algorithms compute in one go, clearly faster than checking one at a time, and the bigger the batch the bigger the saving. If the batch fails, the verifier falls back to checking individually to find the bad signature. BIP340 is designed to allow batch verification; whether and when node software uses it is an implementation choice.

### ④ Key aggregation: the rogue-key attack and MuSig

The intuition section's “just add the public keys” has a fatal hole: **whoever announces a key last can cheat.**

Alice announces $P_A$ first. Mallory sees it, picks any $x$ whose private key Mallory knows, and announces

$$
P_M = x \cdot G - P_A \;\Rightarrow\; P_A + P_M = x \cdot G
$$

- $P_M$: what Mallory claims is “Mallory's key” (Mallory does not actually know its private key);
- $x$: the secret Mallory really holds.

The “jointly controlled” aggregate key is now $x \cdot G$, and Mallory can sign alone; Alice is never involved. This is the **rogue-key attack**.

**MuSig's patch:** multiply each key by a coefficient that depends on **the list of all the keys**:

$$
L = \Hash(P_1 \,\|\, P_2 \,\|\, \cdots \,\|\, P_u), \qquad a_i = \Hash(L \,\|\, P_i), \qquad P = \sum_{i=1}^{u} a_i \cdot P_i
$$

- $L$: a hash of the list of all participants' keys;
- $a_i$: the coefficient for the $i$-th key; each partial signature becomes $s_i = k_i + e\, a_i\, d_i$.

Every time Mallory changes $P_M$, both $L$ and $a_M$ change with it, so Mallory can no longer build a key that “cancels out” $P_A$. The demo below runs all three cases on real secp256k1 with the real BIP340 verifier: plain addition co-signs, the rogue key signs alone, and with coefficients the rogue key fails.

::demo[schnorr-aggregate]

> [!WARN] The demo is a teaching version: why real MuSig2 uses two nonces
> In the demo each signer uses a single nonce and runs one signing session at a time. In practice, if an attacker can open many concurrent sessions with you and choose their own nonces after seeing yours, a “generalized birthday” algorithm can be used to forge a signature. The original MuSig defended against this with an extra round in which nonces are committed first. MuSig2 (BIP327, by Nick, Ruffing and Seurin) instead has each signer provide two nonce points $R_{i,1}, R_{i,2}$, and the final $R = R_1 + b \cdot R_2$, where $b$ is a hash of all the nonces, the aggregate key and the message. That needs only two rounds, and the first can be done in advance. Also, in multi-party signing you must **not** derive nonces deterministically as a single signer can: the other party can change its own nonce and make you answer two different challenges with the same $k$, leaking your private key.

MuSig2 produces a completely ordinary BIP340 signature; verifiers need not know it exists, and it needs **no consensus change**. It suits $n$-of-$n$: everyone must be online to sign. A multisig wallet's everyday spend and a Lightning channel's cooperative close are exactly this situation ([[multisig]]).

### ⑤ Threshold signatures, adaptor signatures and the frontier

**FROST threshold signatures.** $n$-of-$n$ needs everyone present. If you want “any 3 of 5” and still one signature on chain, you need a threshold scheme. FROST (proposed by Komlo and Goldberg in 2020) has the participants first generate shares of a secret; any $t$ of them can then cooperate to produce an ordinary BIP340 signature. It needs no consensus change either; as of Sept 2026 some products use FROST, for example the Spark layer-two project. The price is more complex setup and share management, and standardization work for Bitcoin is ongoing. The other route is Taproot's script tree: put different 3-person combinations in leaves and check signatures one by one with `OP_CHECKSIGADD` ([[taproot]]).

**Adaptor signatures.** Linearity can also bind a signature to a secret. Let $T = t \cdot G$ be a public point for some secret $t$. The signer first hands over a “pre-signature” $s' = s - t$; anyone can check that $s' \cdot G = R + e \cdot P - T$, but it is not itself a valid signature. Once the real signature $s$ is published on chain, whoever saw both immediately gets

$$
t = s - s'
$$

- $s'$: the pre-signature (adaptor signature), exchanged off chain;
- $s$: the valid signature eventually made public; $t$: the secret it reveals.

These are “scriptless scripts”: atomic swaps, PTLCs (Lightning payments locked to points instead of hashes) and discreet log contracts (DLCs) can all be built this way, while on chain there is only an ordinary signature. PTLCs are a long-planned upgrade path for Lightning, meant to replace hash-based HTLCs and improve privacy ([[lightning]]).

**Cross-input signature aggregation** (a single signature for all of a transaction's inputs) remains at the research and proposal stage; it is not part of Taproot.

## @analogy
A Schnorr signature is like a **choir**.

Each singer (signer) sings their part from the score (the message and the challenge), and the voices add up in the air. The audience (the verifier) hears a single harmonious chord and can tell “this was sung correctly”, but can't tell how many people are on stage. One soloist, or three singers combining with MuSig2, sound the same to the audience.

But adding has a loophole. A troublemaker who waits until everyone else has sung, listens to their voices, and then deliberately sings an “inverted” note can cancel them out, leaving only the sound the troublemaker wants. That is the rogue-key attack. MuSig's fix is like the conductor multiplying each singer's volume by a factor that depends on the whole roster of singers; the troublemaker can't compute it in advance, so can't invert anyone exactly.

The analogy fails in two places. First, the mathematical addition is exact, with no “sounds about right”: one bit off and verification fails. Second, the choir has no counterpart to the nonce: a singer repeating a phrase leaks nothing, while a signer repeating a nonce hands over the private key.

## @misconceptions
- **“Schnorr is harder to break than ECDSA.”** — Both use the same curve, and private keys have about 128 bits of security either way. Schnorr's advantages are a cleaner security proof, linearity, fixed size and non-malleability, not “stronger encryption”.
- **“With Schnorr, multisig automatically becomes one signature.”** — The participants must run an interactive protocol such as MuSig2 or FROST. If they use `OP_CHECKSIGADD` in a Taproot script instead, several signatures still appear on chain.
- **“Adding public keys directly is a safe way to aggregate.”** — It falls to the rogue-key attack: whoever announces a key last can make the aggregate a key they control alone. You need coefficients that depend on all the keys (MuSig) or proofs that each party holds its private key.
- **“Every bitcoin address can use Schnorr signatures.”** — Only Taproot (SegWit version 1, `bc1p…`) outputs use BIP340; legacy and SegWit v0 outputs still use ECDSA.
- **“Batch verification lets bad signatures slip through.”** — Random coefficients stop errors from cancelling; if a batch fails, the node checks one by one to find the bad signature. Batching changes speed, not results.
- **“Schnorr is a 2021 invention.”** — Schnorr signatures were proposed in 1989; because of the patent and the lack of a standard, Bitcoin started with ECDSA. What activated in 2021 was BIP340, a specific specification for Bitcoin.

## @takeaways
- Schnorr signature: $s = k + e d$, verified by $s \cdot G = R + e \cdot P$; because multiplying by $G$ is linear, the equation holds automatically.
- BIP340 details: 32-byte x-only keys, tagged hashes, the public key inside the challenge, fixed 64-byte signatures, and nonces derived from the key, the message and randomness.
- Use a nonce twice and the private key falls out: $d = (s_1 - s_2)/(e_1 - e_2)$.
- Linearity makes signatures aggregatable, but adding keys directly falls to the rogue-key attack; MuSig patches it with coefficients depending on all keys, and MuSig2 (BIP327) uses two nonces for concurrency safety.
- Aggregated signatures are indistinguishable from single-signer ones on chain, the basis of Taproot's privacy and efficiency; FROST and adaptor signatures carry the same linearity into threshold signing and scriptless contracts.

## @quiz
1. Which equation does a BIP340 verifier use to check a signature $(R, s)$?
   - [ ] $s = k + e \cdot d$
   - [x] $s \cdot G = R + e \cdot P$
   - [ ] $x\big(s^{-1}(zG + rP)\big) = r$
   - [ ] $R = s \cdot P + e \cdot G$
   > The verifier doesn't know $k$ or $d$, so it can only check $s \cdot G = R + e \cdot P$ using the public $R$ and $P$. The first option is the signer's computation; the third is how ECDSA verifies.
2. Two Schnorr signatures by the same key on different messages contain the same $R$. What can an onlooker do?
   - [ ] Nothing; both signatures are valid
   - [ ] Only conclude that both messages came from the same person
   - [x] Compute the private key with $d = (s_1 - s_2)/(e_1 - e_2)$
   - [ ] Turn one of them into a signature on a third message, but not get the key
   > The same $R$ means $k$ was reused. Subtracting the two equations cancels $k$ and leaves $s_1 - s_2 = (e_1 - e_2)d$; divide and you have the key. Each signature on its own really is valid, which is exactly why this is dangerous.
3. Alice announces public key $P_A$ first; Mallory then announces $P_M = x \cdot G - P_A$, and they use $P_A + P_M$ as a “joint” key. What happens?
   - [ ] The aggregate key is invalid and nobody can spend from it
   - [ ] Both must sign to spend
   - [x] Mallory alone can sign with x
   - [ ] Alice alone can sign
   > $P_A + P_M = x \cdot G$, and the private key of that aggregate is Mallory's $x$. The fix is to multiply each key by a coefficient that depends on all keys, $a_i = \Hash(L \,\|\, P_i)$.
4. A Taproot key-path spend was actually co-signed by three people using MuSig2. What can an observer see?
   - [ ] The number of signers, from the signature's length
   - [ ] That it's an aggregate key, from the key's prefix
   - [x] No difference at all: like a single signer it is a 32-byte key and a 64-byte signature
   - [ ] That it's multisig, but not how many signers
   > MuSig2 outputs a standard BIP340 key and signature, in exactly the same format as a single signer's. That is the privacy Schnorr brings to Taproot.
5. In batch verification, why multiply each signature by a random coefficient $a_i$?
   - [ ] To make the computation faster
   - [x] Otherwise the errors of two invalid signatures could cancel exactly and the batch would “pass”
   - [ ] To hide the signers' identities
   - [ ] Because BIP340 signatures don't contain $e$
   > With a plain sum, an attacker could make one $s$ too big by $\delta$ and another too small by $\delta$. The verifier picks the random coefficients, unknown to the attacker in advance, so such cancelling almost never works.
6. Spending which kind of output uses BIP340 Schnorr signatures?
   - [ ] All SegWit outputs
   - [ ] P2PKH (`1…`) outputs
   - [x] Taproot (SegWit version 1, `bc1p…`) outputs
   - [ ] P2WPKH (`bc1q…`) outputs
   > BIP340 is enabled only inside Taproot (witness version 1). SegWit v0 P2WPKH and P2WSH, and legacy outputs, still use ECDSA.

## @further
- [BIP340: Schnorr signatures for secp256k1](https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki) — the specification, its design rationale (x-only keys, key prefixing, nonce generation) and test vectors.
- [BIP327: MuSig2](https://github.com/bitcoin/bips/blob/master/bip-0327.mediawiki) — an implementable two-round multisignature protocol with extensive security notes.
- [The MuSig paper (Maxwell, Poelstra, Seurin, Wuille)](https://eprint.iacr.org/2018/068) — the original paper on the rogue-key attack and aggregation with coefficients.
- [The MuSig2 paper (Nick, Ruffing, Seurin)](https://eprint.iacr.org/2020/1261) — why two nonces are enough.
- [The FROST paper (Komlo, Goldberg)](https://eprint.iacr.org/2020/852) — two-round Schnorr threshold signatures.
- [Bitcoin Optech: Schnorr signatures topic](https://bitcoinops.org/en/topics/schnorr-signatures/) — an index of the discussion from proposal to activation.

## @next
Schnorr lets “many people” look like “one person”. But real wallets also need fallbacks: what if one party disappears, or the coins must pass to heirs years later? The next lesson, [[taproot]], hides those fallback conditions in a Merkle tree and folds the tree into an ordinary public key: spend it like a single key day to day, and reveal only the one rule you need when something goes wrong.
