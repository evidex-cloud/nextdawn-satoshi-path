---
id: hashing
prereqs: math-toolkit, ledger, mining
demo: hashing
---

# Hash Functions: Bitcoin's Fingerprint Machine

## @hook
Feed any data into SHA-256 and out comes a 256-bit “fingerprint”. The same input always gives the same fingerprint, a one-bit change makes it unrecognizable, and nobody can run it backwards. This lesson asks what those promises really mean — and why the number that matters is $2^{128}$, not $2^{256}$.

## @bridge
In [[ledger]] every block records the hash of the block before it, so editing old history breaks every later link; in [[mining]] miners hunt for a hash that is small enough. Both treated the hash as a black box. This lesson opens the box and uses the $2^n$ and probability tools from [[math-toolkit]] to measure its safety margin. Hashing is raw material for Key ② — Order (chained blocks and proof of work), and it also supports Key ① — Ownership: an address is the hash of a public key, and a signature signs a hash.

## @intuition
### A fingerprint machine that only runs one way

Picture a machine that accepts a letter, a sentence or a whole movie, and always spits out a result of **fixed length**. For SHA-256, Bitcoin's workhorse, the output is always 32 bytes, written as 64 hex characters.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="A hash function is a one-way funnel">
<defs><marker id="hashing-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker><marker id="hashing-en-ah1b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>
<rect x="14" y="24" width="190" height="36" rx="8" class="fx-box"/><text x="109" y="47" text-anchor="middle" class="fx-mono">"abc" (3 bytes)</text>
<rect x="14" y="80" width="190" height="36" rx="8" class="fx-box"/><text x="109" y="103" text-anchor="middle" class="fx-mono">Alice pays Bob 100000 sat</text>
<rect x="14" y="136" width="190" height="36" rx="8" class="fx-box"/><text x="109" y="159" text-anchor="middle" class="fx-t">a whole block (megabytes)</text>
<line x1="204" y1="42" x2="262" y2="88" class="fx-line" marker-end="url(#hashing-en-ah1)"/>
<line x1="204" y1="98" x2="262" y2="98" class="fx-line" marker-end="url(#hashing-en-ah1)"/>
<line x1="204" y1="154" x2="262" y2="108" class="fx-line" marker-end="url(#hashing-en-ah1)"/>
<path d="M266,40 L380,78 L380,118 L266,156 Z" class="fx-hl"/>
<text x="318" y="103" text-anchor="middle" class="fx-t-b">SHA-256</text>
<line x1="380" y1="98" x2="430" y2="98" class="fx-line-hl" marker-end="url(#hashing-en-ah1b)"/>
<rect x="434" y="72" width="232" height="52" rx="8" class="fx-ok"/>
<text x="550" y="94" text-anchor="middle" class="fx-t-b">a 32-byte fingerprint</text>
<text x="550" y="113" text-anchor="middle" class="fx-mono">134cf5e2a1b5cd1a…468e</text>
<path d="M550,130 C550,200 330,210 212,170" class="fx-line-bad fx-dash" marker-end="url(#hashing-en-ah1)"/>
<text x="400" y="206" text-anchor="middle" class="fx-t-bad">✗ no way back from fingerprint to input</text>
</svg>
<figcaption>Figure 1 · Inputs can be any length; the output is always 256 bits. The arrows point one way only: computing a fingerprint takes microseconds, while recovering the input means guessing one candidate at a time.</figcaption>
</figure>

Two real examples you can check yourself in the demo below:

- SHA-256(`Alice pays Bob 100000 sat`) = `134cf5e2a1b5cd1a…838a468e`
- SHA-256(`Alice pays Bob 100001 sat`) = `482e64d2cf7b63ca…7efa53e8`

The inputs differ in one character. Compare the fingerprints bit by bit and **127** of the 256 bits differ — almost exactly half. This is the **avalanche effect**: any tiny change in the input spreads, like an avalanche, across the entire output.

### Five promises

A cryptographic hash function $H$ must deliver all five of these before Bitcoin can bet its ledger on it:

1. **Deterministic**: the same input gives the same output on every computer, every time — so every node computes the same txid on its own.
2. **Fast**: one hash takes microseconds; nodes verify thousands of them per second.
3. **Preimage resistant**: given a fingerprint $y$, you can't find any input $x$ with $H(x) = y$.
4. **Second-preimage resistant**: given an input $x_1$, you can't find a different $x_2 \ne x_1$ with the same fingerprint.
5. **Collision resistant**: you can't find *any* pair of different inputs with the same fingerprint, even if you get to choose both.

“Can't find” is not “doesn't exist”. There are infinitely many inputs but only $2^{256}$ outputs, so by the pigeonhole principle matching inputs must exist — infinitely many pairs of them. **Security means: they exist, but nobody can compute one.**

> [!THINK] Promises 4 and 5 sound alike. Which one is harder to keep — in other words, which job is easier for an attacker?
> Guess first, then reveal.
> ---
> Collisions (promise 5) are easier to attack, so they are harder to guarantee. In a second-preimage attack the target is fixed, and every try has only a $2^{-256}$ chance. For a collision, any two results that match will do, and after $k$ tries there are about $k^2/2$ pairs to compare. That is the “birthday paradox”, and it cuts the cost from $2^{256}$ to about $2^{128}$. Section ② below derives that number.

## @mechanics
### ① What security means precisely: three attacks, three prices

For an $n$-bit hash function with no known weakness, the best attack is plain guessing, at these prices:

| Attack | What the attacker has | Goal | Expected tries | SHA-256 ($n = 256$) |
|---|---|---|---|---|
| Preimage | a fingerprint $y$ | find $x$ with $H(x) = y$ | $2^n$ | $2^{256}$ |
| Second preimage | an input $x_1$ | find $x_2 \ne x_1$ with the same fingerprint | $2^n$ | $2^{256}$ |
| Collision | nothing | find any matching pair | about $2^{n/2}$ | about $2^{128}$ |

Each row maps onto a use in Bitcoin:

- **Preimage**: an address is the hash of a public key. Working back from address to public key is a preimage attack.
- **Second preimage**: Mallory wants a different transaction with the same txid as Alice's, to swap it inside a block. That is a second-preimage attack.
- **Collision**: an attacker who can craft two files with the same fingerprint can get one signed and then swap in the other. Whenever two parties jointly build a script, security must be measured against the collision cost.

How expensive is $2^{128}$? As of Sept 2026 the whole Bitcoin network does about $9.2 \times 10^{20}$ hashes per second, about $2^{94.5}$ per year. Even if the entire network hunted for a SHA-256 collision, it would need

$$
\frac{2^{128}}{2^{94.5}\ \text{per year}} = 2^{33.5}\ \text{years} \approx 1.2 \times 10^{10}\ \text{years}
$$

- $2^{128}$: the expected number of tries for a collision;
- $2^{94.5}$: the network's hashes per year (see [[math-toolkit]]);
- the result, about 12 billion years, is on the order of the age of the universe (about 13.8 billion years).

### ② The birthday bound: why collisions need only $\sqrt{N}$

Start with a classic puzzle: how many people must be in a room for a 50% chance that two share a birthday? Just 23 — far fewer than half of 365. The reason is that the number of *pairs* grows fast: 23 people form $23 \times 22 / 2 = 253$ pairs.

Now generalize to hashes. There are $N$ possible outputs and we hash $k$ random inputs. The $i$-th result avoids all earlier ones with probability $1 - \frac{i}{N}$; multiply them all:

$$
\begin{aligned}
P(\text{no collision}) &= \prod_{i=1}^{k-1}\left(1 - \frac{i}{N}\right) \approx \prod_{i=1}^{k-1} e^{-i/N} = e^{-\frac{k(k-1)}{2N}} \\
P(\text{at least one collision}) &\approx 1 - e^{-k^2/2N}
\end{aligned}
$$

- $N$: the size of the output space, $2^n$ for an $n$-bit hash;
- $k$: how many inputs have been hashed;
- the first step uses $1 - x \approx e^{-x}$ (valid for small $x$);
- $k(k-1)/2$: exactly the number of pairs.

Setting the probability to 50% gives $k \approx 1.18\sqrt{N}$; on average the first collision arrives at $k \approx \sqrt{\pi N / 2} \approx 1.25\sqrt{N}$.

> [!EXAMPLE] Three numbers through the formula
> - Birthdays: $N = 365$, $k = 23$, $1 - e^{-23^2/730} \approx 52\%$ (exactly 50.7%).
> - SHA-256 truncated to 24 bits: $N = 2^{24} \approx 16.8$ million, and $k = 1.18 \times 4{,}096 \approx 4{,}823$ inputs give an even chance of a collision. Hitting one **specific** 24-bit fingerprint instead takes 16.8 million tries on average — about 3,500 times more.
> - Full SHA-256: $N = 2^{256}$, so $\sqrt{N} = 2^{128}$. After $2^{128}$ inputs the collision chance is about $1 - e^{-1/2} \approx 39\%$.

The demo below truncates real SHA-256 to 12–32 bits so you can find collisions yourself and compare against $\sqrt{N}$.

::demo[hashing-birthday]

### ③ Inside SHA-256: padding, blocks, 64 rounds, chained compression

SHA-256 belongs to the SHA-2 family that NIST published in 2001; its specification is FIPS 180. It works in three steps.

**Step 1: padding.** Append a single `1` bit (the byte `0x80`), then zeros, then the original length as a 64-bit number, so that the total is an exact multiple of 512 bits. For a message of $L$ bits the number of blocks is

$$
\text{blocks} = \left\lceil \frac{L + 65}{512} \right\rceil
$$

- $L$: the message length in bits;
- $65$: the mandatory `1` bit plus the 64-bit length field;
- $512$: bits per block (64 bytes).

An 80-byte block header has $L = 640$, so $\lceil 705/512 \rceil = 2$ blocks; the 154 bytes of Alice's transaction without witness data have $L = 1{,}232$ and need 3.

**Step 2: compress block by block.** The internal state is eight 32-bit words — 256 bits — starting from $H_0$, taken from the fractional parts of the square roots of the first 8 primes. For each 512-bit block $M_i$, the compression function $f$ stirs block and state together for 64 rounds (each round uses rotations, XORs, bitwise choice and majority, and a constant $K_t$ from the cube roots of the first 64 primes), producing a new state:

$$
H_i = f(H_{i-1},\ M_i), \qquad \SHA(M) = H_m
$$

- $H_{i-1}$: the 256-bit state after the previous block;
- $M_i$: the $i$-th 512-bit message block;
- $m$: the number of blocks; the final state is the output.

This “chain the blocks together” design is the **Merkle–Damgård construction**.

<figure>
<svg viewBox="0 0 690 200" role="img" aria-label="The Merkle–Damgård chain">
<defs><marker id="hashing-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="100" width="70" height="40" rx="6" class="fx-box2"/><text x="45" y="125" text-anchor="middle" class="fx-t-b">H₀ (IV)</text>
<rect x="130" y="95" width="60" height="50" rx="8" class="fx-hl"/><text x="160" y="125" text-anchor="middle" class="fx-t-b">f</text>
<rect x="290" y="95" width="60" height="50" rx="8" class="fx-hl"/><text x="320" y="125" text-anchor="middle" class="fx-t-b">f</text>
<rect x="450" y="95" width="60" height="50" rx="8" class="fx-hl"/><text x="480" y="125" text-anchor="middle" class="fx-t-b">f</text>
<rect x="580" y="100" width="100" height="40" rx="6" class="fx-ok"/><text x="630" y="125" text-anchor="middle" class="fx-t-b">output H₃</text>
<rect x="115" y="18" width="90" height="36" rx="6" class="fx-blue"/><text x="160" y="41" text-anchor="middle" class="fx-t">block M₁</text>
<rect x="275" y="18" width="90" height="36" rx="6" class="fx-blue"/><text x="320" y="41" text-anchor="middle" class="fx-t">block M₂</text>
<rect x="415" y="18" width="130" height="36" rx="6" class="fx-purple"/><text x="480" y="41" text-anchor="middle" class="fx-t">M₃ + pad + length</text>
<line x1="80" y1="120" x2="127" y2="120" class="fx-line" marker-end="url(#hashing-en-ah2)"/>
<line x1="190" y1="120" x2="287" y2="120" class="fx-line" marker-end="url(#hashing-en-ah2)"/><text x="238" y="112" text-anchor="middle" class="fx-t-sm">H₁</text>
<line x1="350" y1="120" x2="447" y2="120" class="fx-line" marker-end="url(#hashing-en-ah2)"/><text x="398" y="112" text-anchor="middle" class="fx-t-sm">H₂</text>
<line x1="510" y1="120" x2="577" y2="120" class="fx-line" marker-end="url(#hashing-en-ah2)"/>
<line x1="160" y1="54" x2="160" y2="92" class="fx-line" marker-end="url(#hashing-en-ah2)"/>
<line x1="320" y1="54" x2="320" y2="92" class="fx-line" marker-end="url(#hashing-en-ah2)"/>
<line x1="480" y1="54" x2="480" y2="92" class="fx-line" marker-end="url(#hashing-en-ah2)"/>
<text x="345" y="178" text-anchor="middle" class="fx-t-sm">each f = 64 rounds of mixing; the in-between states H₁, H₂ are “midstates”</text>
</svg>
<figcaption>Figure 2 · SHA-256 cuts the message into 512-bit blocks and updates a 256-bit state one block at a time with the compression function f. The last block always carries the padding and the message length.</figcaption>
</figure>

> [!DEEP] Why miners only hash “half” a header
> The 80-byte header splits neatly into two blocks. The first holds the version, the previous block hash and the first 28 bytes of the Merkle root; the second holds the last 4 bytes of the Merkle root, the time, the bits, the nonce and the padding. Changing the nonce leaves the first block untouched, so miners compute $H_1$ (the midstate) once and store it; each nonce then costs only two compressions — the second block, plus one for the outer SHA-256. The lesson: **a hash function's internal structure shapes the design of mining hardware** ([[block-header]]).

::demo[hashing-padding]

### ④ Length extension and SHA256d

The Merkle–Damgård design has a side effect: the output $H_m$ *is* the full internal state. Knowing $\SHA(m)$ and the length of $m$, an attacker **who doesn't know $m$ at all** can keep the state running and compute $\SHA(m \,\|\, \text{pad} \,\|\, m')$. This is the **length-extension attack**. Anyone who uses $\SHA(\text{secret} \,\|\, \text{message})$ as an authentication code gets broken by it.

Most places in Bitcoin use SHA-256 applied twice, written SHA256d:

$$
\HASH(x) = \SHA\big(\SHA(x)\big)
$$

- inner: SHA-256 over an input $x$ of any length, giving 32 bytes;
- outer: SHA-256 over those 32 bytes.

The outer input is always exactly 32 bytes, so there is nothing for an attacker to extend. Satoshi never explained the choice of SHA256d; defending against length extension is one of the most commonly cited reasons. Note that SHA256d does **not** raise security to 512 bits: the output is still 256 bits and a collision still costs about $2^{128}$.

### ⑤ Bitcoin's family of hashes

| Name | Definition | Output | Where it's used |
|---|---|---|---|
| SHA256d | $\SHA(\SHA(x))$ | 32 bytes | txid, wtxid, block hash, Merkle trees ([[merkle-trees]]), the 4-byte Base58Check checksum |
| HASH160 | $\operatorname{RIPEMD160}(\SHA(x))$ | 20 bytes | P2PKH, P2WPKH and P2SH addresses ([[address-types]]) |
| SHA-256 | single | 32 bytes | P2WSH script hashes, the BIP39 checksum, parts of the signature hash |
| Tagged hash | see below | 32 bytes | Schnorr signatures, Taproot (BIP340/341) |
| HMAC-SHA512 | keyed SHA-512 | 64 bytes | BIP32 hierarchical wallets ([[hd-wallets]]) |

> [!ALICE] Two hashes in Alice's transaction
> Alice's transaction without witness data is 154 bytes. Hash it with SHA256d, reverse the bytes, and you get its txid `b8f86e95…a99b`. Inside Alice's first receive address `bc1qt4ymv86…` sit 20 bytes, `5d49b61f…a6f6`: the HASH160 of Alice's public key `02945066…665e`.

**Are 20 bytes enough?** HASH160 has 160 bits, so a collision costs about $2^{80}$. The Bitcoin network computes $2^{80}$ SHA256d hashes in about 22 minutes. Those machines can't compute HASH160 directly, but the comparison shows that 80 bits is not a comfortable margin. That is why, for scripts built jointly by several parties, SegWit's P2WSH and Taproot use 32-byte hashes or keys, pushing the collision cost back up to $2^{128}$.

The **tagged hash** was introduced by BIP340:

$$
\Hash_{\text{tag}}(x) = \SHA\big(\SHA(\text{tag}) \,\|\, \SHA(\text{tag}) \,\|\, x\big)
$$

- $\text{tag}$: a string naming the purpose, such as `BIP0340/challenge` or `TapLeaf`;
- $\|$: byte concatenation;
- the prefix is exactly 64 bytes — one full block — so its midstate can be precomputed and the tag costs almost nothing.

Its job is **domain separation**: a hash computed for one purpose can never be reinterpreted as a hash for another. Taproot's leaf hashes and branch hashes use different tags, for instance, so an attacker can't pass off a leaf as a branch ([[taproot]]).

### ⑥ State of play: fallen predecessors, an intact SHA-256, and quantum

> [!HISTORY] How MD5 and SHA-1 fell
> In 2004 Wang Xiaoyun and colleagues published practical MD5 collisions; MD5 collisions were later used to forge certificates. In 2017 Google and the Dutch institute CWI published the first SHA-1 collision (SHAttered): two different PDF files with the same fingerprint, at a cost of about $2^{63}$ computations. The pattern in both cases: **first a proof that attacks cost less than $2^{n/2}$, then a real attack.**

SHA-256 has no such crack. The best published attacks only work against versions with reduced rounds: practical collisions reach only about half of the 64, and the full function still leaves nothing but guessing. Bitcoin mining itself is a huge public bounty that has run for more than a decade: anyone who could find small hashes faster than by guessing would collect block rewards.

A quantum computer running Grover's algorithm takes the square root of a guessing search, cutting SHA-256's preimage cost from $2^{256}$ to about $2^{128}$ — still safe. **What Bitcoin has to worry about from quantum computers is its elliptic-curve signatures, not its hashes** ([[quantum]]).

## @analogy
A hash function is like a **juicer**.

The same fruit in the same amounts always makes exactly the same juice: that's “deterministic”. Add one strawberry and the whole glass changes color and taste: that's the avalanche. You can't pour juice back into fruit or work out from a glass what was in the basket: that's “one-way”. Assembling two different baskets that make juice identical down to the last molecule is next to impossible: that's collision resistance. And whether you put in one grape or a crate of watermelons, the result fills the same size glass: that's “fixed length”.

The analogy breaks in one place. Real juice still *resembles* its ingredients — more oranges, more orange flavor — while a good hash has **no visible relationship** between input and output: flip one bit and the output looks like a fresh random number. And while making two identical glasses of juice is merely hard, the difficulty of a hash collision can be computed exactly: $2^{128}$ tries, not one fewer.

## @misconceptions
- **“Hashing is encryption; with the key you can decrypt it.”** — A hash has no key and no decryption. It is one-way compression that throws information away, so nobody can restore the input.
- **“SHA-256 has no collisions.”** — They must exist, because there are infinitely many inputs and only $2^{256}$ outputs. Security means nobody can find one: it takes about $2^{128}$ tries on average.
- **“Similar inputs give similar hashes.”** — The opposite. Change one bit and about half the output bits flip; the result looks like an unrelated random number.
- **“Hashing twice doubles security to 512 bits.”** — The output is still 256 bits and collisions still cost about $2^{128}$. SHA256d guards against length extension; it doesn't add bits.
- **“Mining solves a hard math problem.”** — There is no solution to work out, only guessing. Mining is hard precisely because the hash function offers no shortcut: nonce after nonce must simply be tried ([[mining]]).
- **“Once quantum computers arrive, SHA-256 and mining are finished.”** — Grover's algorithm only takes the square root of a search, leaving SHA-256 about 128 bits of preimage security. Public-key cryptography is the more fragile part ([[quantum]]).

## @takeaways
- A cryptographic hash squeezes any data into a fixed-size fingerprint: deterministic, fast, preimage-, second-preimage- and collision-resistant, with an avalanche effect.
- Preimage and second-preimage attacks cost $2^n$; thanks to the birthday paradox a collision costs only about $2^{n/2}$, so SHA-256's safety margin is $2^{128}$.
- The birthday bound $P \approx 1 - e^{-k^2/2N}$ reaches 50% at about $k \approx 1.18\sqrt{N}$ inputs.
- SHA-256 is a Merkle–Damgård design — padding, 512-bit blocks, 64-round compression, chained updates — and SHA256d blocks length extension.
- Bitcoin picks a hash per job: SHA256d for txids and blocks, HASH160 for older addresses, tagged hashes for domain separation in Schnorr and Taproot.

## @quiz
1. A hash has only 32 output bits. About how many random inputs give a 50% chance of finding a collision?
   - [x] About 77,000
   - [ ] About 2.1 billion (half of $2^{32}$)
   - [ ] About 4.3 billion
   - [ ] Exactly 65,537
   > The birthday bound: $k \approx 1.18\sqrt{N} = 1.18 \times 2^{16} \approx 77{,}000$. “Half of $2^{32}$” is the intuition for hitting a **specific** fingerprint; a collision only needs any two to match. And 65,537 is wrong too: the pigeonhole principle only **guarantees** a collision at $2^{32} + 1$ inputs.
2. Mallory wants a transaction with different contents but exactly the same txid as Alice's, to swap it inside a block. Which property must Mallory break?
   - [ ] Determinism
   - [ ] Preimage resistance
   - [x] Second-preimage resistance
   - [ ] The avalanche effect
   > The target input (Alice's transaction) is fixed and Mallory needs another input with the same fingerprint: a second-preimage attack, costing about $2^{256}$. A collision attack would be cheaper, but it requires the attacker to control both inputs, which Mallory can't here.
3. Why do Bitcoin's txids and block hashes use SHA256d instead of a single SHA-256?
   - [ ] Hashing twice raises security to 512 bits
   - [x] The outer hash always takes exactly 32 bytes, which blocks the length-extension attack on Merkle–Damgård hashes
   - [ ] It makes mining half as fast and saves energy
   - [ ] A collision has already been found for single SHA-256
   > SHA256d still outputs 256 bits, and a collision still costs about $2^{128}$. What it stops is length extension. Satoshi never explained the choice publicly; this is one of the most common readings. No SHA-256 collision is known.
4. Flip one bit of the input. About how many of SHA-256's 256 output bits change, on average?
   - [ ] 1
   - [ ] 8
   - [x] About 128
   - [ ] All 256
   > The avalanche effect makes every output bit behave like an independent coin toss, so about half — around 128 — flip, usually somewhere between 112 and 144. Flipping all 256 would itself be a predictable pattern, which a good hash never shows.
5. HASH160 outputs 20 bytes. Why do P2WSH and Taproot switch to 32 bytes when several parties build a script together?
   - [ ] 20-byte addresses are too short and easy to mistype
   - [ ] RIPEMD-160 has been completely broken
   - [x] A 160-bit hash has a collision cost of only about $2^{80}$, too thin a margin for jointly built scripts
   - [ ] 32-byte hashes are faster to compute
   > The collision cost is half the output bits: $2^{160/2} = 2^{80}$. The Bitcoin network does that many SHA256d hashes in about 22 minutes, so where an attacker helps build the script, 32 bytes (collision cost $2^{128}$) is the safer choice. RIPEMD-160 itself has not been broken.
6. BIP340's tagged hash prefixes the input with $\SHA(\text{tag}) \,\|\, \SHA(\text{tag})$. What problem does this mainly solve?
   - [ ] It makes the output 64 bytes long
   - [x] Domain separation: a hash made for one purpose can't pass as a hash for another
   - [ ] It protects against quantum computers
   - [ ] It makes the hash reversible
   > Different purposes use different tags, so the same data gives unrelated hashes in different contexts; an attacker can't pass off a Taproot leaf hash as a branch hash, or a signature challenge as anything else. The 64-byte prefix fills one block and can be precomputed, so it costs almost nothing.

## @further
- [learnmeabitcoin: Hash Function](https://learnmeabitcoin.com/technical/cryptography/hash-function/) — how each hash is used in Bitcoin, with real data.
- [NIST FIPS 180-4](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.180-4.pdf) — the official SHA-256 specification; padding and the 64 rounds spelled out.
- [Wikipedia: Birthday problem](https://en.wikipedia.org/wiki/Birthday_problem) — the full derivation and its approximations.
- [Wikipedia: Length extension attack](https://en.wikipedia.org/wiki/Length_extension_attack) — how the attack works, with examples.
- [SHAttered](https://shattered.io/) — the official page of the first SHA-1 collision (2017).
- [BIP340](https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki) — defines tagged hashes and explains why domain separation is needed.

## @next
A hash gives everything a fingerprint — but anyone can compute a fingerprint, so it can't prove “this coin is mine”. For that you need something only you can produce and everyone can check: a secret number, plus a one-way street that is easy to drive forward and impossible to drive back. The next lesson, [[elliptic-curves]], draws that street on the real numbers, moves it to a tiny clock with just 97 marks, then scales it up to secp256k1, the curve Bitcoin actually uses.
