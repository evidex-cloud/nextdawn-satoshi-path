---
id: quantum
prereqs: elliptic-curves, hashing, signatures, address-types, taproot, covenants
demo: quantum
---

# What Quantum Computers Actually Threaten: Shor, Grover and a Realistic Timeline

## @hook
A large enough quantum computer could turn a Bitcoin **public key into its private key**, yet it would barely dent SHA-256 or mining. As of 9 Dec 2026 no such machine exists: the largest elliptic-curve key ever broken on quantum hardware has 15 bits, against Bitcoin's 256. This lesson separates what is threatened from what is not, and how far away the threat really is.

## @bridge
[[covenants]] asked how to give Bitcoin's locks more power. The next five lessons ask what happens if the math under the locks breaks. In [[elliptic-curves]], going from private key to public key was a one-way street: walking it backwards takes about $2^{128}$ steps. In [[hashing]], finding an input for a given hash took about $2^{256}$ tries. This lesson asks what a quantum computer does to each of those numbers. Then [[quantum-exposure]] maps which coins are at risk, [[quantum-hype]] sorts the December 2026 news from the noise, [[quantum-upgrades]] walks through the proposed fixes, and [[quantum-holder]] turns it all into a checklist. The series stress-tests Key ① — Ownership (signatures), barely touches Key ② — Order (mining), and hands Key ③ — Rules a hard governance problem.

## @intuition
### Two kinds of lock, two very different fates

Bitcoin relies on two kinds of cryptography. Keep them apart, because a quantum computer treats them very differently:

- **Hash functions** (SHA-256, RIPEMD-160) turn data into fingerprints. They protect addresses, block hashes and proof of work.
- **Signatures** (ECDSA and Schnorr on the curve secp256k1) prove that the owner of a public key approved a transaction. They protect *spending*.

A quantum computer is not a faster laptop. It stores information in **qubits**, which can hold a blend of 0 and 1 at once, and it computes by making wrong answers cancel each other out while right answers reinforce, a bit like waves on water. That trick helps only for problems with a special hidden structure. For everything else, a quantum computer is slower and far more fragile than an ordinary chip.

Two algorithms matter for Bitcoin:

- **Shor's algorithm** (1994) finds hidden periods, and that solves the elliptic-curve discrete logarithm. Given a public key $Q = d \cdot G$, it recovers $d$. The cost falls from astronomically large to merely large.
- **Grover's algorithm** (1996) speeds up blind search, but only by a square root. A search over $2^{256}$ possibilities still needs about $2^{128}$ steps, done one after another.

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
<figcaption>Figure 1 · “Shor kills signatures, Grover scratches hashes.” Everything in this series follows from this asymmetry: what matters is whether a public key is visible, not whether a hash is.</figcaption>
</figure>

### So what is actually at risk?

Coins, not the chain. Mining, block hashes and the 21-million cap rest on hashing and consensus rules, and they stay intact. What a quantum computer threatens is the link between a coin and its owner: if Mallory can compute Alice's private key from her public key, Mallory can sign as Alice.

That makes one question decisive: **is the public key visible?** Most addresses show only a hash of the key until the coin is spent. Some output types, and every reused address, show the key all the time. [[quantum-exposure]] maps this in detail; for now, remember that a hash in front of the key is a real shield.

> [!ALICE] What Mallory would need for Alice's coins
> Alice's two coins sit at P2WPKH addresses, so the chain shows only 20-byte hashes. Mallory's hypothetical quantum computer has nothing to run Shor on. When Alice pays Bob, her 209 vB transaction reveals both public keys in its witness, and Mallory would have to recover a key in the minutes before a block confirms it. A machine that needs a day per key is useless against Alice; one that needs ten minutes is not.

### Physical and logical qubits

Headlines mix up two kinds of qubit. **Physical qubits** are the noisy devices on a chip; they lose their state in a fraction of a second and make errors often. **Logical qubits** are stable, error-corrected qubits built from many physical ones. Shor's algorithm needs logical qubits that survive tens of millions of operations.

- Google's **Willow** chip (announced December 2024) has **105 physical qubits**. It showed that error correction improves as the code grows, which is the precondition for building logical qubits at all.
- Google Quantum AI and co-authors estimated in March 2026 that breaking 256-bit elliptic-curve keys needs about **1,200–1,450 logical qubits**, which is **fewer than 500,000 physical qubits**, with a runtime of **minutes**.
- The largest elliptic-curve key actually broken on quantum hardware, as of 9 Dec 2026, has **15 bits** (a 2026 prize result).

**No one knows when, or whether, a cryptographically relevant quantum computer (CRQC) will exist.** Estimates have fallen about tenfold in a few years; hardware is still several thousand times too small. That combination is why Bitcoin developers are now treating post-quantum signatures as urgent work, without anyone needing to panic.

> [!THINK] In early December 2026, reports said AI researchers had found a weakness in “some” cryptography. Is that a quantum threat?
> Predict before opening.
> ---
> Not necessarily, and that is the point of keeping the two threats apart. A quantum computer breaks *every* elliptic curve through Shor's algorithm, whatever its size. A classical mathematical weakness, if one exists, could hit some curves and sizes but not others, and it needs no quantum hardware at all. As of 9 Dec 2026, the labs had named no algorithm and no curve. [[quantum-hype]] reads the primary statements line by line.

## @mechanics
### ① Grover, precisely: a square root and nothing more

**Grover's algorithm** finds one marked item among $N$ possibilities with about

$$
T_{\text{Grover}} \approx \frac{\pi}{4}\sqrt{N}
$$

- $N$: the size of the search space, for example $2^{256}$ inputs for a SHA-256 preimage;
- $T_{\text{Grover}}$: the number of Grover iterations. They must run **one after another**, and each one evaluates the whole hash as a reversible quantum circuit.

For a SHA-256 preimage: $\frac{\pi}{4} \times 2^{128} \approx 2.7 \times 10^{38}$ iterations. At a fantasy speed of $10^9$ iterations per second, that is about $8.5 \times 10^{21}$ years. Grover also parallelizes badly: splitting the search over $M$ machines makes each one run about $\sqrt{N/M}$ iterations, so a million machines are only a thousand times faster, not a million. A 160-bit HASH160 address falls to about $2^{80}$ sequential steps, still far out of reach.

> [!EXAMPLE] Could a quantum computer out-mine the network?
> Today's target demands about $5.7 \times 10^{23} \approx 2^{79}$ hashes per block ([[difficulty]]). Grover needs about $\frac{\pi}{4}\sqrt{5.7 \times 10^{23}} \approx 5.9 \times 10^{11}$ sequential iterations, all inside 600 seconds: roughly **one full SHA256d quantum circuit per nanosecond**. Google's own elliptic-curve estimate implies gate times of microseconds. And even if quantum mining became competitive, it would be just another kind of miner: the difficulty adjustment would absorb it.

### ② Shor, precisely: from exponential to polynomial

**Shor's algorithm** turns a hard problem into period finding. For factoring, “find the factors of $N$” becomes “find the period $r$ of $a^x \bmod N$”, and a quantum Fourier transform reads that period out of an interference pattern. For elliptic curves, it finds the hidden period of the function $f(a, b) = aG + bQ$, and that period reveals $d$. The cost grows only polynomially with the key size $k$:

$$
\text{cost}_{\text{Shor}} \sim k^3 \qquad \text{versus} \qquad \text{cost}_{\text{classical}} \sim 2^{k/2}
$$

- $k$: the key size in bits (256 for secp256k1, 521 for P-521);
- $2^{k/2}$: the best classical attack, Pollard's rho, needs about the square root of the group size.

For $k = 256$: $256^3 \approx 1.7 \times 10^7$, the same order of magnitude as Google's 2026 estimate of about 70–90 million Toffoli gates, against $2^{128} \approx 3.4 \times 10^{38}$ steps classically. For $k = 521$: $521^3 \approx 1.4 \times 10^8$, only about eight times more. **A bigger curve buys almost nothing against Shor.** That fact returns in [[quantum-upgrades]], where a proposal adds the 521-bit curve P-521 for reasons that have nothing to do with quantum computers.

::demo[quantum-speedup]

### ③ From logical to physical qubits

Error correction is what makes the physical-qubit count so large. One common family, the surface code, spreads each logical qubit over a patch of physical qubits and keeps measuring them to catch errors. The less noisy the physical qubits, the smaller the patch can be. Google's March 2026 figures imply the overhead directly:

$$
\text{overhead} = \frac{Q_{\text{physical}}}{Q_{\text{logical}}} \approx \frac{500{,}000}{1{,}400} \approx 360
$$

- $Q_{\text{physical}}$: physical qubits in the estimate (under 500,000, at an error rate of $10^{-3}$);
- $Q_{\text{logical}}$: logical qubits the algorithm uses (about 1,200–1,450).

So roughly three to four hundred noisy qubits stand behind each reliable one, plus extra machinery to make special “magic states” for Toffoli gates. Lower error rates shrink the overhead, which is why vendors with different hardware publish very different physical counts.

<figure>
<svg viewBox="0 0 700 210" role="img" aria-label="Stack from physical qubits to logical qubits to Shor's algorithm">
<rect x="20" y="150" width="660" height="44" rx="8" class="fx-box2"/>
<text x="350" y="177" text-anchor="middle" class="fx-t">Physical qubits: noisy devices on a chip · Willow today: 105 · estimate needs: under 500,000</text>
<rect x="110" y="92" width="480" height="44" rx="8" class="fx-blue"/>
<text x="350" y="119" text-anchor="middle" class="fx-t">Logical qubits: error-corrected · about 1,200–1,450 needed (≈ 360 physical each)</text>
<rect x="200" y="34" width="300" height="44" rx="8" class="fx-bad"/>
<text x="350" y="61" text-anchor="middle" class="fx-t-b">Shor on secp256k1 · ~10⁸ gates · minutes</text>
<text x="350" y="20" text-anchor="middle" class="fx-t-sm">each layer must work before the one above it exists</text>
</svg>
<figcaption>Figure 2 · The stack a quantum attacker needs. Headlines usually quote the bottom layer; the attack needs the top one. Today's hardware has not yet produced a single logical qubit at the scale Shor needs.</figcaption>
</figure>

### ④ How far away is it? (as of 9 Dec 2026)

| Estimate or record | Logical qubits | Physical qubits | Runtime |
|---|---|---|---|
| Google Quantum AI et al., Mar 2026 | about 1,200–1,450 | under 500,000 (error rate $10^{-3}$) | minutes |
| Chevignard, Fouque, Schrottenloher, EUROCRYPT 2026 | about 1,193 (was 2,124) | — | — |
| IonQ, Sep 2026 (vendor claim, trapped ions) | about 1,457 | about 19,400 | about 26 days per key |
| Google Willow chip, Dec 2024 (hardware) | — | 105 | — |
| Largest EC key broken on quantum hardware, Apr 2026 | — | — | 15-bit key |

The Google team demonstrated its circuits with zero-knowledge proofs instead of publishing them. A July 2026 report of an 835-logical-qubit circuit has not been independently confirmed, so this course leaves it out of the table. The gap, measured only in physical qubits:

$$
\text{doublings} = \log_2 \frac{Q_{\text{need}}}{Q_{\text{now}}} = \log_2 \frac{500{,}000}{105} \approx 12.2
$$

- $Q_{\text{need}}$: physical qubits in the best 2026 superconducting estimate;
- $Q_{\text{now}}$: physical qubits on a leading chip today.

About 12 doublings. That is arithmetic, **not a forecast**: qubit count is one hurdle among several (error rates, gate speed, connectivity, running $10^8$ error-corrected operations without a fault). The demo below lets you change both numbers.

### ⑤ Two different threats, and why the difference matters

In December 2026 a second worry joined the first. On 2 December the US National Security Agency told operators of national security systems to “immediately accelerate” their move to post-quantum cryptography; its inventory list asks them to look for, among other things, elliptic curves other than P-384 and P-521. On 5 December, Anthropic and OpenAI said their researchers had separately found weaknesses “in some of the cryptography that protects the internet”, adding that these were not an immediate threat and did not affect NIST's post-quantum standards. Neither statement named secp256k1.

| | Quantum computer (Shor) | Classical math weakness (hypothetical) |
|---|---|---|
| Needs new hardware? | yes, a CRQC | no |
| Which curves? | all of them, any size | possibly some curves or sizes only |
| Does a bigger curve help? | barely ($k^3$) | possibly a lot |
| Do hash-based signatures help? | yes | yes |

That table explains the December 2026 design in [[quantum-upgrades]]: it makes a SHA-256-only signature (SHRINCS) the foundation, because that resists both threats, and offers the larger curve P-521 as an option that resists the second but not the first.

> [!FACT] Planning timelines outside Bitcoin (as of 9 Dec 2026)
> - NIST finalized its first post-quantum signature standards in August 2024: **ML-DSA** (lattice-based) and **SLH-DSA** (hash-based). A 2024 NIST draft (IR 8547) proposes deprecating today's 112-bit-security RSA and ECC after 2030 and disallowing them after 2035.
> - NIST said on 3 Dec 2026 that it “remains confident” in those post-quantum standards after reviewing the AI labs' results.
> - Cloudflare moved its own target for being fully post-quantum from 2029 to 2027.
> These are plans for government and web systems, not a Bitcoin countdown.

### ⑥ Why act years early: Mosca's inequality

The cryptographer Michele Mosca put the planning problem in one line. Let $x$ be how long your secrets must stay safe, $y$ how long migration takes, and $z$ how long until a capable attacker exists. Then

$$
x + y > z \;\Rightarrow\; \text{you are already late}
$$

- $x$: the shelf life of what you protect; for cold-storage bitcoin, possibly decades;
- $y$: the time to agree on, build, activate and actually use a new output type;
- $z$: the unknown time to a CRQC (or to a practical classical break).

Bitcoin's $y$ is long. The last major soft fork, Taproot, took about three and a half years from a first public proposal (2018) to activation (November 2021), and adoption is still partial years later. Moving every coin also costs block space: at 100 vB per coin, about 166 million UTXOs fill about 16,600 full blocks, roughly 115 days of nothing else ([[quantum-upgrades]]). If $y$ is five years and $z$ is unknown, the only safe planning assumption is to start before $z$ is known. That reasoning, not any specific date, is why developers announced on 3 Dec 2026 that post-quantum signatures are now their top priority.

## @analogy
Picture a town where every front door has two locks.

The first is a **number padlock** whose code is engraved, scrambled, on the outside: the public key. Scrambling it is a one-way process; with ordinary tools, unscrambling takes longer than the age of the universe. The second is a **fingerprint reader** that compares your print with a stored fingerprint: the hash.

A quantum computer is a strange new machine that can unscramble engraved codes. It doesn't pick the fingerprint reader any faster than before, except for a modest square-root speed-up on guessing. So the town worries only about doors whose engraved code is showing. Doors that show just a fingerprint record, and reveal the code only for the minutes someone stands there opening them, are much safer.

Today the machine exists only as tiny prototypes that can unscramble toy codes of 15 digits; the town's codes have 256. Engineers' blueprints for the full machine keep getting smaller, but no one has built one, and no one can say when they will. Replacing every lock in town takes years, so the council is designing new locks now.

The analogy breaks in one way: a real burglar must walk to each door. A quantum attacker works remotely on codes the whole town already published, and once a code is published it cannot be unpublished.

## @misconceptions
- **“Quantum computers will break SHA-256 and mining.”** — Grover's speed-up is only a square root: a SHA-256 preimage still needs about $2^{128}$ sequential steps, and mining stays a hashing contest the difficulty adjustment can absorb.
- **“A bigger elliptic curve would make Bitcoin quantum-safe.”** — Shor's cost grows only like $k^3$: P-521 costs a quantum attacker about eight times more than secp256k1, not $2^{132}$ times. Only signatures not based on curves (hash-based or lattice-based) resist Shor.
- **“Willow has 105 qubits, so we are 105/1,400 of the way there.”** — Willow's qubits are physical; the estimates need about 1,200–1,450 *logical* qubits, each built from hundreds of physical ones. The physical gap is about 12 doublings, plus error-rate and speed hurdles.
- **“Q-day is in 2027 (or 2030, or 2035).”** — No one can date it. Government deadlines such as NIST's 2030/2035 are planning targets for their own systems. As of 9 Dec 2026, the largest elliptic-curve key broken on quantum hardware has 15 bits.
- **“The AI news means a quantum computer exists in secret.”** — The 5 Dec 2026 statement described weaknesses in mathematics, not hardware, named no curve, and said there was no immediate threat. A classical break and a quantum break are different threats with different fixes.

## @takeaways
- Shor turns a visible public key into its private key in polynomial time; Grover only square-roots brute force, so hashes and mining stay safe.
- A bigger curve barely slows Shor ($k^3$); only non-curve signatures (hash-based, lattice-based) resist it.
- Breaking secp256k1 needs about 1,200–1,450 logical qubits (under 500,000 physical, 2026 estimate); today's leading chip has 105 physical qubits and the record broken key has 15 bits.
- A quantum computer and a classical math weakness are different threats: the first breaks every curve, the second might break some; hash-based signatures resist both.
- Mosca's inequality $x + y > z$ explains why Bitcoin starts migrating before anyone can date Q-day.

## @quiz
1. Which statement best describes what a large quantum computer would do to Bitcoin's cryptography?
   - [ ] It would break SHA-256 and signatures equally
   - [x] Shor would recover private keys from visible public keys, while Grover would only square-root the cost of hash attacks
   - [ ] It would break hashes but leave signatures intact
   - [ ] It would only speed up mining
   > Shor collapses the discrete-log problem from exponential to polynomial cost. Grover turns $2^{256}$ into about $2^{128}$ sequential steps, which remains infeasible.
2. Why would switching from secp256k1 to the much larger curve P-521 *not* make Bitcoin quantum-safe?
   - [ ] P-521 is a weaker curve than secp256k1
   - [x] Shor's cost grows only polynomially (about $k^3$), so a 521-bit key costs a quantum attacker only about eight times more
   - [ ] Quantum computers can only attack 521-bit keys
   - [ ] P-521 signatures are too large for blocks
   > $521^3 / 256^3 \approx 8.4$. Larger curves help against classical attacks, whose cost grows like $2^{k/2}$, but not meaningfully against Shor.
3. A headline says a new chip has 1,000 qubits, “enough to break Bitcoin”. What is the most important missing detail?
   - [ ] The chip's price
   - [x] Whether those are physical or logical qubits, and at what error rate
   - [ ] Which country built it
   - [ ] Whether it uses Grover or Shor
   > The 2026 estimates need about 1,200–1,450 *logical* qubits; with surface-code overhead that is hundreds of thousands of *physical* qubits at an error rate around $10^{-3}$.
4. Using Mosca's inequality, which situation means “you are already late”?
   - [ ] Coins must stay safe for 1 year, migration takes 1 year, a CRQC arrives in 10 years
   - [x] Coins must stay safe for 20 years, migration takes 5 years, a CRQC might arrive in 15 years
   - [ ] Coins must stay safe for 0 years, migration takes 2 years, a CRQC arrives in 5 years
   - [ ] Whenever a CRQC is announced, but not before
   > $x + y = 25 > z = 15$. Cold-storage coins have a long shelf life $x$, and Bitcoin's migration time $y$ is measured in years.
5. Which pair of statements matches the evidence as of 9 Dec 2026?
   - [ ] A CRQC exists in secret; the AI labs confirmed secp256k1 is broken
   - [x] No CRQC is known; the AI labs described unspecified weaknesses in some cryptography and named no curve
   - [ ] Willow broke a 256-bit key; NIST withdrew ML-DSA
   - [ ] Bitcoin has activated a quantum-resistant output type
   > The 5 Dec 2026 joint statement named no algorithm or curve and said the findings were not an immediate threat; NIST said it remains confident in its post-quantum standards.

## @further
- [Google Quantum AI et al. (2026): resource estimates for breaking elliptic-curve cryptography](https://arxiv.org/abs/2603.28846) — the paper behind the “fewer than 500,000 physical qubits” figure.
- [Chevignard, Fouque, Schrottenloher (ePrint 2026/280)](https://eprint.iacr.org/2026/280) — fewer logical qubits for elliptic-curve discrete logs.
- [Chaincode Labs: Bitcoin and Quantum Computing (2025)](https://chaincode.com/bitcoin-post-quantum.pdf) — the most thorough survey of exposure, estimates and migration options.
- [Joint statement from Anthropic and OpenAI on recent advances in cryptography (5 Dec 2026)](https://www.anthropic.com/news/joint-statement-cryptography) — the primary text behind the “AI found weaknesses” news.
- [NIST statement on the implications of recent research (3 Dec 2026)](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security) — NIST's reading of the AI results and its post-quantum standards.
- [CoinDesk: 15-bit elliptic-curve key broken on quantum hardware (Apr 2026)](https://www.coindesk.com/tech/2026/04/24/researcher-wins-1-bitcoin-bounty-for-largest-quantum-attack-on-underlying-tech) — where real hardware actually stands.

## @next
Shor needs a visible public key. So which coins actually show one, and for how long? [[quantum-exposure]] draws the exposure map: P2PK, reused addresses, Taproot, xpubs, and the race that happens every time anyone spends.
