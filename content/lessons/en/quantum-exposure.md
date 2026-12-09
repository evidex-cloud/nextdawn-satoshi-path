---
id: quantum-exposure
prereqs: quantum, address-types, taproot, hd-wallets, mempool, block-timing
demo: quantum-exposure
---

# The Quantum Exposure Map: Which Coins Are at Risk First

## @hook
A quantum attacker needs a public key, and not every coin shows one. Coins at fresh hash-based addresses hide their key until the moment they are spent; old P2PK coins, every Taproot output and every reused address show it all the time. This lesson draws that map, puts numbers on the race that happens at every spend, and estimates how much bitcoin sits in each zone.

## @bridge
[[quantum]] showed that Shor's algorithm turns a visible public key into a private key, while hashes stay safe. So the risk to any coin depends on one thing: when, and for how long, its public key is visible. [[address-types]] showed which outputs put a key on chain and which only a hash; [[taproot]] put a key right in the output; [[hd-wallets]] showed how one xpub reveals a whole tree of public keys. This lesson combines them into an exposure map. It works on Key ① — Ownership, and its last section hands the hard choices to [[quantum-upgrades]] and the practical ones to [[quantum-holder]].

## @intuition
### The key appears when you spend

Most bitcoin addresses do not show a public key. Alice's P2WPKH address commits only to HASH160 of her key, a 20-byte fingerprint. Mallory's quantum computer has nothing to work with: Shor cannot run on a hash, and Grover against a 160-bit hash would still need about $2^{80}$ sequential steps.

The key appears when Alice **spends**. To prove ownership, the spending transaction's witness carries the full public key and a signature ([[signatures]]). From that moment the key is public forever, on every node, in every block explorer, in every archive.

> [!ALICE] Alice's payment to Bob, seen by Mallory
> When Alice's 209 vB transaction paying Bob is broadcast, its witness reveals Alice's two public keys, `02945066…5665e` and `0201cbf1…16e30`. Suppose Mallory had a machine that breaks a key in 10 minutes. Mallory could derive a private key while the transaction waits in the mempool, sign a competing transaction that pays Mallory with a higher fee, and hope it confirms first. Once Alice's transaction confirms, both old coins are spent; Bob's coin and Alice's 23,955-sat change sit at fresh, hash-only addresses. **Nothing is left to attack.** Alice's exposure lasted only as long as the wait for a block.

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
<figcaption>Figure 1 · Green: nothing to attack. Orange: a short window while a spend waits for a block. Red: a public key sits on chain and can be attacked at leisure. Address reuse turns a green row red.</figcaption>
</figure>

1. **Hidden at rest:** only a hash is on chain (a fresh P2PKH, P2WPKH, P2SH or P2WSH that has never been spent from).
2. **Short exposure:** the key is visible only while a spend waits for confirmation, usually minutes. This is the **on-spend** (short-exposure) attack.
3. **Long exposure:** the key sits on chain at rest, available for as long as the attacker needs. This covers old P2PK outputs, every **P2TR** output, and every address **reused** after its first spend. This is the **at-rest** (long-exposure) attack.

The two attacks need very different machines. A long-exposure attack can take a month per key and still work. A short-exposure attack must finish within minutes, so it needs a much faster quantum computer. That is why the first CRQC, if one comes, would most likely start with the long-exposure coins.

> [!THINK] Taproot is Bitcoin's newest output type, with the best privacy and efficiency. Why is a P2TR output *more* exposed to Shor than an old P2WPKH output?
> Predict before opening.
> ---
> Because a P2TR output stores the 32-byte output key $Q$ itself, not a hash of it ([[taproot]]). Anyone can run Shor on $Q$ the moment the output exists, and the private key for $Q$ is enough to sign a key-path spend, whatever scripts are hidden in the tree. Taproot's designers accepted this in exchange for smaller, more private spends, arguing that huge numbers of keys are exposed anyway through reuse and shared xpubs, and that a real quantum threat would need a new output type regardless.

### Check an address yourself

Paste any address below. It is decoded in your browser with the course's tested engine; nothing is sent anywhere. Then tick whether it has been spent from, or whether its wallet's xpub was shared.

::demo[quantum-exposure-check]

## @mechanics
### ① Exposure by output type

| Output type | What sits on chain at rest | Exposure |
|---|---|---|
| P2PK (2009–2010 era) | the full public key (65 or 33 bytes) | long |
| P2PKH, P2WPKH | HASH160 of the key (20 bytes) | short; long once reused |
| P2SH, P2WSH (e.g. multisig) | a hash of the script | short; all keys in the script revealed at spend; long if reused |
| P2TR | the 32-byte output key $Q$ | long |
| P2MR (BIP360, Draft) | a Merkle root of scripts, no key | none at rest |

Multisig adds a subtlety: spending a 2-of-3 P2WSH output reveals **all three** public keys, because they are all in the script. If any of those keys is reused in another output, that output is now long-exposed too.

> [!DEEP] Why breaking the tweaked key is enough
> A Taproot output key is $Q = P + t\,G$ with $t = \Hash_{\text{TapTweak}}(P \,\|\, m)$. Shor applied to $Q$ yields its discrete log $d_Q = d + t$ directly; nobody needs $d$ or the script tree. With $d_Q$, Mallory produces a valid key-path signature, which consensus accepts no matter what scripts the tree contains. A script-path spend reveals the internal key $P$ as well, but $Q$ was already public.

### ② Hidden exposures: reuse, xpubs and other leaks

Your address type is only half the story. Several everyday habits publish keys:

- **Address reuse.** Receiving twice at one address and spending from it once makes every later coin there long-exposed. Exchanges' long-lived deposit addresses and donation addresses are classic cases. A node operator posting on the Delving Bitcoin forum in December 2026 counted about 5.36 M BTC on addresses that had been spent from before (a forum count, not independently verified).
- **Shared xpubs.** An extended public key lets anyone compute every non-hardened child public key ([[hd-wallets]]), including addresses you have not used yet:

$$
K_i = K_{\text{par}} + I_L \cdot G, \qquad I_L = \text{HMAC-SHA512}(c,\ K_{\text{par}} \,\|\, i)_{[0..32)}
$$

- $K_{\text{par}}$: the parent public key inside the xpub; $c$: its chain code, also in the xpub;
- $i$: the child index (0, 1, 2, …); $I_L$: the left 32 bytes of the HMAC output;
- $K_i$: the child public key, computed with no private key at all.

So a portfolio app, a payment processor or a leaked spreadsheet that holds your zpub holds the public keys of your whole account. To that party, and to anyone who breaches it, your fresh addresses are long-exposed.

- **Signed messages.** “Sign a message to prove you own this address” can reveal the public key, depending on the signing format.
- **Lightning.** Channel partners know each other's funding keys ([[lightning]]), and a channel's 2-of-2 output reveals both keys when it is closed.

### ③ The long-exposure attack

For long-exposed coins the attacker has no deadline. Breaking keys one at a time, a rational attacker would sort them by value and start at the top. The economics are simple:

$$
\text{profit}(k) = V_k - C_{\text{break}}
$$

- $V_k$: the value sitting behind key $k$;
- $C_{\text{break}}$: the cost of running the machine for one key (hours to weeks of a very expensive computer).

Early in the quantum era, when $C_{\text{break}}$ is high, only the largest outputs are worth it: big P2PK coins from 2009–2010, including many attributed to Satoshi, and large reused addresses. As machines get cheaper, smaller and smaller outputs cross the line. That ordering is why proposals focus on P2PK and reused addresses first, and why moving a large balance off a reused address is the single most valuable step a holder can take ([[quantum-holder]]).

### ④ The short-exposure race

For coins with short exposure, Mallory has a deadline: the key appears when the spend is broadcast, and the chance is gone once it confirms. If the transaction needs $k$ more blocks to confirm and Mallory needs $t_{\text{atk}}$ minutes, block arrivals form a Poisson process ([[block-timing]]) and the chance that it is still unconfirmed when Mallory is ready is

$$
P_{\text{race}} = \sum_{i=0}^{k-1} e^{-\lambda} \frac{\lambda^i}{i!}, \qquad \lambda = \frac{t_{\text{atk}}}{\bar t}
$$

- $t_{\text{atk}}$: how long Mallory needs to turn the public key into a private key;
- $\bar t$: the average block interval, 10 minutes; $\lambda$: blocks expected in $t_{\text{atk}}$;
- $k$: blocks the transaction still has to wait (1 if it pays enough for the next block).

> [!EXAMPLE] Fee rate versus attack speed
> With $k = 1$ the sum is one term, $e^{-\lambda}$. At $t_{\text{atk}} = 10$ minutes: $e^{-1} \approx 37\%$. At 30 minutes: $e^{-3} \approx 5\%$. At 60 minutes: $e^{-6} \approx 0.25\%$. Now let Alice pay a low fee that waits for three blocks ($k = 3$): at 30 minutes, $e^{-3}(1 + 3 + 4.5) \approx 42\%$, more than eight times worse. A higher fee shortens the window, but it cannot close it.

Two details make the race harder for the victim. Mallory's higher-fee replacement will be relayed: full replace-by-fee has been Bitcoin Core's default since 28.0, and the option to turn it off was removed in 29.0 ([[mempool]]). And Google's March 2026 estimate put the runtime of a future attack at minutes, which is exactly the range where this race matters. The real fix is not revealing a breakable key at all, which requires post-quantum signatures.

### ⑤ How much bitcoin sits in each zone?

> [!FACT] Estimates of bitcoin with an exposed public key (as of 9 Dec 2026)
> - Chaincode Labs (May 2025): P2PK outputs alone hold about **1.72 M BTC**, around 8.7% of supply; the overall vulnerable share is **20–50% (4–10 M BTC)** depending on method. The report cites Project Eleven at about **6.26 M BTC** and Deloitte at about **25% (about 4 M BTC)**.
> - The authors of BIP361 write that as of 1 March 2026, **over 34%** of all bitcoin had revealed a public key on chain (an author claim, roughly 6.8 M BTC).
> - A Delving Bitcoin forum post (December 2026) counted about **5.36 M BTC** on spent-from addresses and about **0.21 M BTC** in Taproot outputs (not independently verified).
> Methods differ (reused addresses, P2TR, exchange wallets, double counting), so treat these as a range, not a measurement.

The main demo below shows the real on-chain bytes for each output type, lets you run the race with your own numbers, and adds up the exposure of a sample portfolio.

### ⑥ What the map implies

<figure>
<svg viewBox="0 0 700 200" role="img" aria-label="Priority ladder: P2PK first, then reused addresses and shared xpubs, then Taproot, then fresh hash-based addresses">
<rect x="20" y="20" width="160" height="160" rx="10" class="fx-bad"/><text x="100" y="60" text-anchor="middle" class="fx-t-b">P2PK</text><text x="100" y="84" text-anchor="middle" class="fx-t-sm">key public</text><text x="100" y="102" text-anchor="middle" class="fx-t-sm">since 2009–10</text><text x="100" y="150" text-anchor="middle" class="fx-t-b">≈1.7 M BTC</text>
<rect x="190" y="40" width="160" height="140" rx="10" class="fx-bad"/><text x="270" y="76" text-anchor="middle" class="fx-t-b">Reused / xpub</text><text x="270" y="100" text-anchor="middle" class="fx-t-sm">key public since</text><text x="270" y="118" text-anchor="middle" class="fx-t-sm">first spend</text><text x="270" y="158" text-anchor="middle" class="fx-t-b">millions of BTC</text>
<rect x="360" y="70" width="160" height="110" rx="10" class="fx-hl"/><text x="440" y="102" text-anchor="middle" class="fx-t-b">P2TR</text><text x="440" y="126" text-anchor="middle" class="fx-t-sm">key in the output</text><text x="440" y="160" text-anchor="middle" class="fx-t-b">≈0.2 M BTC</text>
<rect x="530" y="110" width="150" height="70" rx="10" class="fx-ok"/><text x="605" y="138" text-anchor="middle" class="fx-t-b">Fresh hash</text><text x="605" y="160" text-anchor="middle" class="fx-t-sm">race only at spend</text>
</svg>
<figcaption>Figure 2 · The exposure ladder, tallest risk on the left. The sizes are the rough estimates above; what matters is the order. Each column needs a different remedy: a migration plan for coins nobody moves, a habit change for reuse, and a new output type for everyone.</figcaption>
</figure>

The map splits the problem in three:

- **Coins whose owners act:** they can move today from reused or Taproot addresses to fresh hash-based ones, which removes long exposure but not short exposure.
- **Coins whose owners can't or won't act** (lost keys, early P2PK, heirs who missed the news): nothing protects them except a protocol rule, which raises the freeze-or-not question in [[quantum-upgrades]].
- **Every future spend:** closing the short-exposure window needs a post-quantum signature in a new output type. No habit fixes that.

## @analogy
Think of every bitcoin output as a **safe in a public square**. The combination is the private key.

A hash-locked output (P2WPKH) has a **blurred thumbnail of the combination** painted on its door. A thief with a quantum computer stares at the blur and learns nothing. Only when the owner opens the safe, by spending, do they have to read the combination aloud. For the few minutes while the transaction waits for a block, a very fast thief could overhear it and race the owner to the safe; a slow owner (a low fee) gives the thief more time.

A P2PK or Taproot output, or any address that has been reused, has the **combination printed in plain text** on the door, permanently. Today nobody can read that script: working out the combination from the printed code would take classical computers longer than the age of the universe. A quantum computer is a machine that can read exactly that script, and nothing else. A thief who owns one would walk the square at leisure, starting with the biggest safes.

Sharing an xpub is like handing a locksmith the master list of every door you will ever install. Fine if the locksmith is trustworthy and never robbed, but the list now exists outside your house.

The analogy breaks in one place: in a real square, the thief must walk to each safe. In Bitcoin, the attack runs remotely on data everyone already holds, and once a combination is printed, it can never be unprinted.

## @misconceptions
- **“A quantum computer could steal every bitcoin overnight.”** — Only coins with a visible public key are exposed at rest (estimates range from about 20% to 50% of supply, depending on method). Hash-locked coins are reachable only during the minutes a spend waits in the mempool.
- **“My address is public, so my coins are exposed.”** — An address is a hash of the key, not the key. A fresh P2WPKH address gives Shor nothing to work on until you spend from it.
- **“Taproot is newer, so it must be quantum-safer.”** — The opposite: a P2TR output contains its output key, so it is long-exposed from the moment it is created.
- **“Paying a high fee protects me from the race.”** — It shortens the window ($k = 1$) but never closes it: against a ten-minute attacker, even a next-block transaction loses about 37% of the time.
- **“Sharing my xpub only reveals addresses, not keys.”** — An xpub is a public key plus a chain code; from it anyone computes every non-hardened child public key, so to its holder your unused addresses are long-exposed.

## @takeaways
- What matters is when a public key is visible: never at rest for fresh hash-based addresses, briefly while spending, permanently for P2PK, P2TR and reused addresses.
- Long-exposure attacks can be slow and would come first; short-exposure attacks must finish within minutes and need far faster machines.
- The on-spend race succeeds with probability $\sum_{i<k} e^{-\lambda}\lambda^i/i!$: 37% at 10 minutes for a next-block spend, and much more for low-fee spends that wait.
- Shared xpubs, multisig scripts, signed messages and Lightning channels leak keys too.
- Estimates of exposed bitcoin range from about 4 to 10 M BTC; P2PK alone holds about 1.72 M BTC.

## @quiz
1. Alice's savings sit at a P2WPKH address that has never been spent from. When can Mallory's quantum computer attack them?
   - [ ] Any time, because the address is public
   - [ ] Never, not even when Alice spends
   - [x] Only after Alice broadcasts a spend, until it confirms, because only then is the public key visible
   - [ ] Only if Alice's wallet uses Taproot internally
   > The address holds HASH160 of the key. The key appears in the witness of the spending transaction, so the attack window is the time between broadcast and confirmation.
2. Why is every P2TR output exposed at rest?
   - [ ] Because Taproot uses a weaker curve
   - [x] Because the output contains the output key $Q$ itself, and its private key can sign a key-path spend
   - [ ] Because script trees are published when the output is created
   - [ ] Because Schnorr signatures leak the private key
   > Shor on $Q$ gives $d_Q = d + t$ directly. A key-path signature with it is valid regardless of the scripts in the tree.
3. Mallory needs 30 minutes to break a key. Alice's low-fee spend will wait about three blocks. Roughly how likely is it still unconfirmed when Mallory is ready?
   - [ ] About 5%
   - [ ] About 15%
   - [x] About 42%
   - [ ] About 95%
   > $\lambda = 3$, $k = 3$: $e^{-3}(1 + 3 + 4.5) \approx 0.42$. With a next-block fee ($k = 1$) it would be $e^{-3} \approx 5\%$.
4. Alice gave her zpub to a portfolio-tracking website. What changes for her quantum exposure?
   - [ ] Nothing: an xpub contains no keys
   - [x] The site, and anyone who breaches it, can compute the public keys of all her non-hardened addresses, including unused ones
   - [ ] Her private keys can be computed from the zpub today
   - [ ] Only her already-spent addresses are affected
   > $K_i = K_{\text{par}} + I_L G$ needs only public data. To the xpub's holder, every address in that account is long-exposed.
5. Why would a first CRQC most likely target P2PK and heavily reused addresses before anything else?
   - [ ] Because their hashes are shorter
   - [x] Because their keys have been public for years, so a slow machine has unlimited time, and many hold large balances
   - [ ] Because they use a different curve
   - [ ] Because they cannot be spent by their owners
   > Long exposure removes the deadline, and value per key decides which keys are worth a costly machine's time.

## @further
- [Chaincode Labs: Bitcoin and Quantum Computing (2025)](https://chaincode.com/bitcoin-post-quantum.pdf) — exposure categories and the 1.72 M BTC P2PK figure.
- [BIP361: Post Quantum Migration and Legacy Signature Sunset](https://github.com/bitcoin/bips/blob/master/bip-0361.mediawiki) — includes the authors' “over 34%” exposure claim.
- [Delving Bitcoin: what wallets should tell everyday users about quantum exposure (Dec 2026)](https://delvingbitcoin.org/t/after-the-joint-statement-what-wallets-should-tell-everyday-users-about-quantum-exposure-right-now/3197) — developers and wallet makers discussing reuse, xpubs and Taproot.
- [BIP32: Hierarchical Deterministic Wallets](https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki) — why an xpub reveals every non-hardened child public key.
- [Google Quantum AI et al. (2026)](https://arxiv.org/abs/2603.28846) — the paper that flagged minute-scale, on-spend attacks as conceivable.

## @next
In December 2026 this map suddenly became front-page news, mixed with claims that AI had “broken” elliptic curves and with a flood of “quantum-safe” offers. [[quantum-hype]] shows how to read the primary sources and spot the scams.
