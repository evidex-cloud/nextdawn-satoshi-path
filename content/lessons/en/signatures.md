---
id: signatures
prereqs: elliptic-curves, hashing, math-toolkit
demo: signatures
---

# Digital Signatures: How ECDSA Proves “I Signed This”

## @hook
Alice must prove to the whole world “I approved this payment” without leaking a single bit of the private key. ECDSA does it with two numbers, $(r, s)$: anyone can check them against Alice's public key, and nobody without the private key can make them. But it has one deadly requirement: the random number $k$ used for each signature must be fresh. Use it twice, and the private key can be computed on the spot.

## @bridge
In [[elliptic-curves]] Alice got a secret number $d$ and a public point $Q = dG$; in [[hashing]] we learned how to squeeze a whole transaction into a 32-byte fingerprint. This lesson combines the two to finish Key ① — Ownership: **who may spend this coin? Whoever can present a valid signature for it.** We will re-sign Alice's real transaction and match the bytes on chain exactly. Which bytes of the transaction a signature covers is left to [[sighash]]; why signatures once made txids changeable, and how that was fixed, is left to [[segwit]].

## @intuition
### What a signature has to prove

A signature on paper has one big flaw: it looks the same on every document. Photocopy it and you can paste it onto another page. A digital signature must do three things:

1. **Only the key holder can make it**: without $d$, you can't produce a signature that passes the check;
2. **It is welded to the content**: it is valid for this content only, and changing one bit voids it;
3. **Anyone can check it**: checking needs only the public key $Q$, no secrets.

In Bitcoin the “content” is the transaction's **signature hash** $z$: the relevant fields of the transaction, assembled by fixed rules and hashed with SHA256d into a 256-bit number ([[sighash]]). When a node runs `OP_CHECKSIG` ([[script]]), it is asking exactly this: do the public key, the signature and $z$ fit together?

> [!THINK] If digital signatures, like handwritten ones, were the same on every document, what could Mallory do?
> Think first, then reveal.
> ---
> Mallory could copy Alice's signature from any transaction and paste it onto a new transaction “pay Mallory”, and nodes would accept it. So a signature must depend on what is signed: change the content, and the signature must fail. In ECDSA the message hash $z$ goes straight into $s$ precisely to close that hole.

### Signing and verifying in one picture

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="The ECDSA signing and verification flow">
<defs><marker id="signatures-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="10" width="320" height="250" rx="12" class="fx-box2"/>
<text x="170" y="34" text-anchor="middle" class="fx-t-b">Signing (inside Alice's device, secret)</text>
<rect x="24" y="50" width="90" height="30" rx="6" class="fx-blue"/><text x="69" y="70" text-anchor="middle" class="fx-t">message hash z</text>
<rect x="124" y="50" width="90" height="30" rx="6" class="fx-bad"/><text x="169" y="70" text-anchor="middle" class="fx-t">private key d</text>
<rect x="224" y="50" width="90" height="30" rx="6" class="fx-purple"/><text x="269" y="70" text-anchor="middle" class="fx-t">one-time k</text>
<rect x="40" y="110" width="260" height="84" rx="8" class="fx-hl"/>
<text x="170" y="134" text-anchor="middle" class="fx-mono">R = k·G</text>
<text x="170" y="156" text-anchor="middle" class="fx-mono">r = x-coordinate of R mod n</text>
<text x="170" y="178" text-anchor="middle" class="fx-mono">s = k⁻¹ (z + r·d) mod n</text>
<line x1="69" y1="80" x2="120" y2="107" class="fx-line" marker-end="url(#signatures-en-ah1)"/><line x1="169" y1="80" x2="169" y2="107" class="fx-line" marker-end="url(#signatures-en-ah1)"/><line x1="269" y1="80" x2="220" y2="107" class="fx-line" marker-end="url(#signatures-en-ah1)"/>
<rect x="110" y="214" width="120" height="32" rx="6" class="fx-ok"/><text x="170" y="235" text-anchor="middle" class="fx-t-b">signature (r, s)</text>
<line x1="170" y1="194" x2="170" y2="211" class="fx-line" marker-end="url(#signatures-en-ah1)"/>
<rect x="350" y="10" width="320" height="250" rx="12" class="fx-box2"/>
<text x="510" y="34" text-anchor="middle" class="fx-t-b">Verifying (any node, public)</text>
<rect x="364" y="50" width="90" height="30" rx="6" class="fx-blue"/><text x="409" y="70" text-anchor="middle" class="fx-t">message hash z</text>
<rect x="464" y="50" width="90" height="30" rx="6" class="fx-ok"/><text x="509" y="70" text-anchor="middle" class="fx-t">public key Q</text>
<rect x="564" y="50" width="90" height="30" rx="6" class="fx-ok"/><text x="609" y="70" text-anchor="middle" class="fx-t">(r, s)</text>
<rect x="380" y="110" width="260" height="84" rx="8" class="fx-blue"/>
<text x="510" y="134" text-anchor="middle" class="fx-mono">u₁ = z/s, u₂ = r/s (mod n)</text>
<text x="510" y="156" text-anchor="middle" class="fx-mono">X = u₁·G + u₂·Q</text>
<text x="510" y="178" text-anchor="middle" class="fx-mono">x-coordinate of X ≡ r ?</text>
<line x1="409" y1="80" x2="460" y2="107" class="fx-line" marker-end="url(#signatures-en-ah1)"/><line x1="509" y1="80" x2="509" y2="107" class="fx-line" marker-end="url(#signatures-en-ah1)"/><line x1="609" y1="80" x2="560" y2="107" class="fx-line" marker-end="url(#signatures-en-ah1)"/>
<rect x="450" y="214" width="120" height="32" rx="6" class="fx-ok"/><text x="510" y="235" text-anchor="middle" class="fx-t-b">✓ or ✗</text>
<line x1="510" y1="194" x2="510" y2="211" class="fx-line" marker-end="url(#signatures-en-ah1)"/>
<line x1="230" y1="230" x2="447" y2="230" class="fx-line-hl fx-dash" marker-end="url(#signatures-en-ah1)"/>
<text x="340" y="222" text-anchor="middle" class="fx-t-sm">only (r, s) is published</text>
</svg>
<figcaption>Figure 1 · The left side uses the private key $d$ and the one-time random number $k$; neither ever leaves Alice's device. The right side uses only public data. The signature $(r, s)$ is two 256-bit numbers.</figcaption>
</figure>

To sign, Alice picks a one-time random number $k$, computes the curve point $R = kG$, and takes its $x$-coordinate as $r$. Then Alice combines $k$, the private key $d$ and the message hash $z$ into a second number $s$. The verifier knows neither $d$ nor $k$, yet can use the public key $Q$ and $(r, s)$ to rebuild the very same point $R$. If it comes out right, the signer must have known $d$.

There is a hidden danger here, and it is this lesson's focus: **$k$ is as precious as $d$.** Each signature is one equation with two unknowns ($k$ and $d$), which can't be solved on its own. But if the same $k$ is used twice, there are two equations and two unknowns — and middle-school algebra solves for $d$.

## @mechanics
### ① Signing: three lines of math

The inputs are the message hash $z$ (read as an integer in $[0, 2^{256})$), the private key $d$, and a one-time number $k$ drawn at random from $[1, n-1]$:

$$
\begin{aligned}
R &= k \cdot G \\
r &= R_x \bmod n \\
s &= k^{-1}\,(z + r\,d) \bmod n
\end{aligned}
$$

- $G$, $n$: secp256k1's generator and its order ([[elliptic-curves]]);
- $R_x$: the $x$-coordinate of the point $R$;
- $k^{-1}$: the inverse of $k$ modulo $n$ ([[math-toolkit]]);
- the signature is the pair $(r, s)$; if $r = 0$ or $s = 0$, pick another $k$ (the chance is negligible).

Notice the two different moduli: point **coordinates** live modulo $p$, while the **scalars** in a signature live modulo $n$. $r$ turns a coordinate into a scalar, so it is reduced modulo $n$. The message hash $z$ is a 256-bit number that may be slightly larger than $n$; in the arithmetic it is also taken modulo $n$.

Why sign the hash $z$ rather than the whole transaction? First, its size is fixed, so signing costs the same however large the transaction is. Second, the signature borrows its binding from the hash: as long as SHA256d is collision resistant ([[hashing]]), nobody can find another transaction with the same hash, so the signature can't be moved to one. Conversely, if the hash broke, signatures would break with it — which is why signature hashes always use a full 256-bit hash (SHA256d in SegWit v0, a tagged SHA-256 in Taproot).

> [!EXAMPLE] Signing on the mod-97 toy curve
> Reuse the toy curve from [[elliptic-curves]]: $y^2 = x^3 + 7 \pmod{97}$, $G = (1, 28)$, order $n = 79$. Alice's private key is $d = 13$, so Alice's public key is $Q = 13G = (13, 19)$. The hash to sign is $z = 42$, and the random number is $k = 7$.
> - $R = 7G = (12, 38)$, so $r = 12 \bmod 79 = 12$;
> - $k^{-1} = 7^{-1} \bmod 79 = 34$ (because $7 \times 34 = 238 = 3 \times 79 + 1$);
> - $z + r d = 42 + 12 \times 13 = 198 \equiv 40 \pmod{79}$;
> - $s = 34 \times 40 = 1360 \equiv 17 \pmod{79}$.
>
> The signature is $(r, s) = (12, 17)$.

The small demo below lets you change $d$, $z$ and $k$, computing every step for real on this 79-point curve.

::demo[signatures-toy]

### ② Verification, and why it works

The verifier has only $Q$, $z$ and $(r, s)$:

$$
\begin{aligned}
w &= s^{-1} \bmod n, \qquad u_1 = z\,w \bmod n, \qquad u_2 = r\,w \bmod n \\
X &= u_1 \cdot G + u_2 \cdot Q, \qquad \text{valid} \iff X \ne O \ \text{and}\ X_x \bmod n = r
\end{aligned}
$$

- $w$: the inverse of $s$;
- $u_1, u_2$: two scalars computed from public data;
- $X$: the point the verifier rebuilds.

Why does an honest signature always pass? Substitute $Q = dG$ and use the associativity from [[elliptic-curves]]:

$$
\begin{aligned}
u_1 G + u_2 Q &= z s^{-1} G + r s^{-1} (d G) \\
&= s^{-1}\,(z + r d)\, G \\
&= \big(k^{-1}(z + r d)\big)^{-1} (z + r d)\, G \\
&= k\, G = R
\end{aligned}
$$

The rebuilt point is exactly the $R$ from signing, so its $x$-coordinate equals $r$.

Verifying $(12, 17)$ on the toy curve: $w = 17^{-1} = 14$ ($17 \times 14 = 238 \equiv 1$), $u_1 = 42 \times 14 = 588 \equiv 35$, $u_2 = 12 \times 14 = 168 \equiv 10$, and $X = 35G + 10Q = 35G + 130G = 165G = 7G = (12, 38)$. Its $x$-coordinate, 12, equals $r$. ✓

> [!DEEP] Recovering the public key from a signature
> From $s k \equiv z + r d$ it follows that $Q = dG = r^{-1}(s R - z G)$. $R$'s $x$-coordinate is $r$ and its $y$ has only two options, so with one extra “recovery id” byte a verifier can compute the public key straight from the signature and the message, without knowing it in advance. Bitcoin's message-signing feature (`signmessage` / `verifymessage`) uses exactly these 65-byte compact signatures: the verifier recovers the public key, then checks that it belongs to the claimed address.

**Why can't it be forged?** To sign a new $z'$, Mallory must find $(r, s)$ such that $z' s^{-1} G + r s^{-1} Q$ has $x$-coordinate exactly $r$. $r$ appears on both sides and hides inside a point's coordinate; without $d$, all Mallory can do is guess. In idealized mathematical models one can prove that forging ECDSA is as hard as the discrete logarithm; in practice, no forgery method cheaper than solving the discrete log (about $2^{128}$ steps) has ever been found.

### ③ Signing Alice's real transaction

> [!ALICE] Re-sign it, and match every byte
> The first input of Alice's transaction spends Alice's 80,000-sat coin. Under BIP143 rules, this input's signature hash is
> `z = d83c68611cc4ae0e…7a966492` ([[sighash]] explains how it is assembled).
> Signing with Alice's teaching private key $d$ and a $k$ from RFC 6979 gives
> `r = b805c2bf11cdb7cc…425370c0` and `s = 3d616e7b048515bf…624a7acd`.
> Encoded in DER plus one SIGHASH_ALL byte, that is the first item of the transaction's witness — **all 72 bytes identical**. The main demo below runs the whole process and verifies it.

On chain, the witness of each SegWit v0 input is usually just two items: the signature and the public key. Nodes check the signature against the public key $Q$ and the $z$ they compute themselves; only if it passes is the coin validly spent.

### ④ The random number $k$: never, ever repeat it

Suppose the same private key $d$ and the same $k$ sign two different hashes $z_1, z_2$. Both signatures share the same $r$ (because $R = kG$ is the same), and

$$
\begin{aligned}
s_1 - s_2 &= k^{-1}(z_1 + r d) - k^{-1}(z_2 + r d) = k^{-1}(z_1 - z_2) \\
\Rightarrow\quad k &= \frac{z_1 - z_2}{s_1 - s_2} \bmod n, \qquad d = \frac{s_1 k - z_1}{r} \bmod n
\end{aligned}
$$

- $z_1, z_2$: the two message hashes, public;
- $s_1, s_2, r$: the numbers in the two signatures, public;
- fractions mean multiplying by an inverse modulo $n$.

Every input is public, so **anyone who sees the two signatures can compute the private key**. Check it on the toy curve: Alice, with $d = 13$ and $k = 7$, also signs $z_2 = 30$ and gets $s_2 = 4$ ($r$ is still 12). The attacker computes $k = (42 - 30)/(17 - 4) = 12 \times 13^{-1} = 12 \times 73 \equiv 7$, then $d = (17 \times 7 - 42)/12 = 77 \times 12^{-1} = 77 \times 33 \equiv 13$. Private key recovered.

::demo[signatures-nonce-reuse]

> [!HISTORY] Real-world $k$ disasters
> At the 27C3 conference at the end of 2010, the fail0verflow team revealed that Sony's PS3 signed its software with the same $k$ every time, so the master signing key could be computed. In August 2013 a flaw in Android's `SecureRandom` random number generator made some Android Bitcoin wallets produce repeated $k$ values across signatures; people scanning the chain for repeated $r$ values swept the coins from the affected addresses, and bitcoin.org issued a security alert. Later research showed that even a slightly *biased* $k$ (say, top bits always zero) is enough: collect enough signatures and a lattice attack recovers the key.

**RFC 6979: a deterministic $k$.** Since randomness is so dangerous, don't rely on it: derive $k$ deterministically from the private key and the message hash with HMAC-SHA256.

$$
k = \operatorname{HMAC\text{-}DRBG}\big(d,\ z\big)
$$

- the same key signing the same message always gets the same $k$, and the same signature;
- change the message by one bit and $k$ is completely different — and to outsiders indistinguishable from a true random number;
- signing no longer depends on the device's random number generator, which closes off the 2013 class of failures.

Bitcoin Core and libsecp256k1 generate $k$ this way by default, and that is how Alice's signature was made.

> [!WARN] Don't invent your own way of choosing $k$
> Using a timestamp, a counter, or “random” numbers with too little entropy as $k$ amounts to publishing your private key for anyone to compute. Hardware wallets and mature libraries handle these details, along with side-channel leaks. Hand-written signing code is for learning only, and only on test networks.

### ⑤ Malleability, the low-S rule and DER encoding

ECDSA has a curious symmetry: if $(r, s)$ is valid, so is $(r,\ n - s)$. The reason: $n - s \equiv -s$, so during verification both $u_1$ and $u_2$ flip sign, the rebuilt point becomes $-R$ — and $-R$ has the same $x$-coordinate as $R$.

$$
(r, s)\ \text{valid} \quad\Longrightarrow\quad (r,\ n - s)\ \text{also valid}
$$

- $n - s$: the “mirror image” of the same signature;
- anyone can make this swap; no private key is needed.

Before SegWit, signatures were part of the txid, so **anyone relaying a transaction could change its txid** without changing what it does. This transaction malleability broke software that tracked unconfirmed txids, and it blocked the road to the Lightning Network ([[segwit]]). The remedy is the **low-S rule**: accept only the version with $s \le n/2$. Since 2015, Bitcoin Core has treated high-S signatures as non-standard and refused to relay them (a policy rule, not consensus). The raw $s$ Alice's wallet computed was `c29e9184…`, larger than $n/2$, so it was replaced by $n - s$ = `3d616e7b…`.

Inside transactions, signatures use **DER** encoding (the BIP66 soft fork made strict DER a consensus rule in 2015):

<figure>
<svg viewBox="0 0 690 170" role="img" aria-label="Byte layout of a DER signature">
<rect x="10" y="40" width="44" height="40" rx="4" class="fx-purple"/><text x="32" y="65" text-anchor="middle" class="fx-mono">30</text>
<rect x="54" y="40" width="44" height="40" rx="4" class="fx-purple"/><text x="76" y="65" text-anchor="middle" class="fx-mono">45</text>
<rect x="98" y="40" width="40" height="40" rx="4" class="fx-box2"/><text x="118" y="65" text-anchor="middle" class="fx-mono">02</text>
<rect x="138" y="40" width="40" height="40" rx="4" class="fx-box2"/><text x="158" y="65" text-anchor="middle" class="fx-mono">21</text>
<rect x="178" y="40" width="200" height="40" rx="4" class="fx-hl"/><text x="278" y="65" text-anchor="middle" class="fx-mono">00 b805c2bf … 425370c0</text>
<rect x="378" y="40" width="40" height="40" rx="4" class="fx-box2"/><text x="398" y="65" text-anchor="middle" class="fx-mono">02</text>
<rect x="418" y="40" width="40" height="40" rx="4" class="fx-box2"/><text x="438" y="65" text-anchor="middle" class="fx-mono">20</text>
<rect x="458" y="40" width="180" height="40" rx="4" class="fx-blue"/><text x="548" y="65" text-anchor="middle" class="fx-mono">3d616e7b … 624a7acd</text>
<rect x="638" y="40" width="44" height="40" rx="4" class="fx-ok"/><text x="660" y="65" text-anchor="middle" class="fx-mono">01</text>
<text x="54" y="28" text-anchor="middle" class="fx-t-sm">sequence · len 69</text>
<text x="138" y="28" text-anchor="middle" class="fx-t-sm">integer · 33 bytes</text>
<text x="278" y="100" text-anchor="middle" class="fx-t-hl">r (first byte ≥ 0x80, so 00 is prepended)</text>
<text x="418" y="28" text-anchor="middle" class="fx-t-sm">integer · 32 bytes</text>
<text x="548" y="100" text-anchor="middle" class="fx-t-blue">s (low-S, ≤ n/2)</text>
<text x="660" y="100" text-anchor="middle" class="fx-t-ok">ALL</text>
<text x="345" y="140" text-anchor="middle" class="fx-t">2 + 69 = 71 bytes of DER + 1 SIGHASH byte = the 72 bytes in the witness</text>
</svg>
<figcaption>Figure 2 · The real bytes of Alice's first signature. DER treats integers as signed, so an $r$ whose top bit is 1 gets a leading `00`. The second signature's $r$ starts with `7e` and needs no padding, so it totals 70 + 1 = 71 bytes.</figcaption>
</figure>

So signature length varies: $r$ takes 32 or 33 bytes, a low-S $s$ at most 32, giving 70 or 71 bytes of DER (occasionally less), and 71 or 72 bytes with the SIGHASH byte. Bitcoin Core's wallet even tries a few extra $k$ values until $r$'s top bit is 0 (“low-R”), saving a byte per signature.

### ⑥ Where signatures sit in Bitcoin, and what comes next

A signature is the final gate of ownership in Bitcoin: an output's lock ([[script]]) says “show a valid signature for this public key”, the spender supplies signature and public key in the witness, and every node checks it independently. As of Sept 2026 most inputs on chain still use ECDSA (native SegWit v0 dominates), and Taproot inputs are a minority.

Verifying costs more than signing. Signing needs one point multiplication, $kG$; verifying computes $u_1 G + u_2 Q$, two multiplications (implementations merge them into a single “double-scalar multiplication” that shares one chain of doublings). A block has thousands of inputs; as of Sept 2026 Bitcoin has seen about 1.45 billion transactions, so a node that checks every historical signature verifies billions of them (by default Bitcoin Core skips signature checks for older blocks via assumevalid), so libsecp256k1 invests heavily in verification speed: precomputed tables of multiples of $G$, splitting scalars in half with the curve's endomorphism, and more.

ECDSA works, but it isn't elegant: $s$ contains an inversion, signatures can't simply be added together, and there is malleability and variable-length DER. **Schnorr signatures** (BIP340), activated with Taproot in 2021, switch to the linear equation $s = k + e\,d$, a fixed 64 bytes, batch verification, and several signers combining into one signature (MuSig2). That is the subject of [[schnorr]].

## @analogy
ECDSA is like a **magic wax seal that changes shape with every letter**.

An ordinary wax seal looks the same on every letter; anyone who takes an impression can stamp it onto a forgery. The king's magic seal is different. Before each sealing, the king silently picks a one-time “twist angle” $k$, and the impression depends on the ring itself ($d$), the letter's contents ($z$) and that angle together. Everyone in the kingdom has a public “seal checker” ($Q$) that can tell whether an impression was made by this ring for this letter. Move the impression to another letter and the checker rejects it.

The analogy fails exactly where ECDSA is most dangerous. A real wax seal can be stamped ten thousand times without revealing the ring. But if the king uses **the same twist angle** on two different letters, a clever clerk who lays the two impressions side by side can carve a perfect copy of the ring. Mathematically, that is “two equations, two unknowns”. So the angle must be fresh every time — ideally, as in RFC 6979, fixed automatically by the ring and the letter, leaving the king no chance to slip.

## @misconceptions
- **“A signature encrypts the transaction.”** — The transaction is completely public; the signature is a proof attached alongside it. Bitcoin has no such thing as an encrypted transaction.
- **“Verifying a signature needs the private key.”** — Verification uses only the public key $Q$, the message hash $z$ and $(r, s)$. That is why anyone can be a “ticket inspector”.
- **“Every signature leaks a little of the private key.”** — With a truly random $k$, or one from RFC 6979, you can sign as often as you like without leaking $d$. The danger comes from repeated or biased $k$, not from the number of signatures.
- **“A deterministic $k$ is less secure than a random one.”** — RFC 6979 derives $k$ from the key and message through HMAC, so outsiders can't tell it from random; it also removes the dependence on a random number generator, which makes it safer.
- **“If the signature is valid, nobody can change anything about the transaction.”** — In legacy transactions anyone can swap $s$ for $n - s$; the signature stays valid but the txid changes. SegWit fixed this for good by moving signatures out of the txid.

## @takeaways
- ECDSA signing: $R = kG$, $r = R_x \bmod n$, $s = k^{-1}(z + r d) \bmod n$; verification: the $x$-coordinate of $u_1 G + u_2 Q$ must equal $r$.
- Verification works because $u_1 G + u_2 Q = s^{-1}(z + rd)G = kG = R$; no known forgery is cheaper than solving the discrete logarithm.
- Signing twice with the same key and the same $k$ lets anyone compute $k = (z_1 - z_2)/(s_1 - s_2)$ and $d = (s_1 k - z_1)/r$; RFC 6979's deterministic $k$ prevents it.
- $(r, s)$ and $(r, n - s)$ are both valid — the source of malleability; the low-S rule accepts only $s \le n/2$.
- A DER-encoded signature is 70–72 bytes plus one SIGHASH byte; Alice's two signatures are 72 and 71 bytes, exactly as on chain.

## @quiz
1. Why must the same private key never sign two different messages with the same $k$?
   - [ ] Because the two signatures would be identical and nodes reject duplicate signatures
   - [x] Because the two signatures give two equations in only two unknowns, $k$ and $d$, so anyone can solve for the private key
   - [ ] Because $k$ expires after one use
   - [ ] Because $r$ would become 0
   > Both signatures share $r$, and $s_1 - s_2 = k^{-1}(z_1 - z_2)$. The $z$, $s$ and $r$ values are all public, so $k = (z_1 - z_2)/(s_1 - s_2)$, and substituting back gives $d$. The signatures themselves differ (the $z$ values differ), and nodes accept them — which is exactly what makes this dangerous.
2. On chain you find two signatures from the same public key with exactly the same $r$. What does that most likely mean?
   - [ ] Pure coincidence, with about a 50% chance
   - [ ] The two transactions sent the same amount
   - [x] The same $k$ was reused, and this address's private key can be computed
   - [ ] The two transactions used the same SIGHASH flag
   > $r$ is the $x$-coordinate of $kG$. Two random values of $k$ collide on $r$ with probability about $2^{-256}$, so a repeated $r$ essentially means $k$ was reused (or $k$ and $n - k$ were). In the 2013 Android incident, attackers found victims by scanning the chain for repeated $r$ values.
3. What does a verifier need to check an ECDSA signature?
   - [ ] The private key $d$ and the message hash $z$
   - [ ] The random number $k$ and the public key $Q$
   - [x] The public key $Q$, the message hash $z$ and the signature $(r, s)$
   - [ ] Only the signature $(r, s)$
   > Verification computes $u_1 G + u_2 Q$ from public data only. If it needed $d$ or $k$, nodes could not all check independently. $(r, s)$ alone isn't enough either: you must know what was signed ($z$) and by whom ($Q$).
4. $(r, s)$ is a valid signature. Without the private key, which of these equally valid signatures can Mallory produce directly?
   - [ ] $(r, s + 1)$
   - [x] $(r, n - s)$
   - [ ] $(s, r)$
   - [ ] $(n - r, s)$
   > $n - s \equiv -s$, so $u_1$ and $u_2$ both flip sign during verification and the rebuilt point is $-R$, with the same $x$-coordinate — still valid. This is ECDSA malleability; the low-S rule removes the ambiguity by accepting only the smaller $s$.
5. The first signature in Alice's witness is 72 bytes and the second is 71. Where does the difference come from?
   - [ ] The second input spends a smaller amount
   - [ ] The second signature uses a different SIGHASH flag
   - [x] The first signature's $r$ has its top bit set, so DER prepends a `00` byte
   - [ ] The second signature wasn't low-S normalized
   > DER treats integers as signed: a first byte ≥ `0x80` would read as negative, so `00` is prepended. The first $r$ starts with `b8` and needs it; the second starts with `7e` and doesn't. Both signatures are low-S and both use SIGHASH_ALL.
6. What problem does RFC 6979 solve?
   - [ ] It shrinks signatures to 64 bytes
   - [ ] It lets several signatures be added together
   - [x] It derives $k$ deterministically from the private key and the message hash, so signing no longer depends on a random number generator
   - [ ] It makes signatures resistant to quantum computers
   > Most historical $k$ disasters came from bad random number generators. RFC 6979 derives $k$ from $(d, z)$ with HMAC: the same message gives the same $k$, different messages give unrelated ones. Being 64 bytes and addable are properties of Schnorr signatures.

## @further
- [RFC 6979: Deterministic Usage of DSA and ECDSA](https://www.rfc-editor.org/rfc/rfc6979) — the specification of deterministic $k$, with test vectors.
- [SEC 1: Elliptic Curve Cryptography](https://www.secg.org/sec1-v2.pdf) — the standard description of ECDSA signing and verification (section 4.1).
- [learnmeabitcoin: Digital Signature](https://learnmeabitcoin.com/technical/cryptography/digital-signature/) — signing and DER, step by step with real Bitcoin data.
- [BIP66: Strict DER signatures](https://github.com/bitcoin/bips/blob/master/bip-0066.mediawiki) — how strict DER encoding became a consensus rule.
- [BIP146: Dealing with signature encoding malleability](https://github.com/bitcoin/bips/blob/master/bip-0146.mediawiki) — motivation and details of the low-S rule.
- [Breitner & Heninger: Biased Nonce Sense (2019)](https://eprint.iacr.org/2019/023) — lattice attacks that recovered real private keys from biased $k$ on Bitcoin and other blockchains.

## @next
A signature proves “I approved this transaction”. But a block holds thousands of transactions, and a phone wallet can't download and check them all. How can it download just a few hundred bytes and be sure that Alice's payment really made it into a block? The next lesson, [[merkle-trees]], answers with a tree built from hashes.
