---
id: keys-addresses
prereqs: welcome, digital-cash
demo: keys-addresses
---

# Keys and Addresses: Why Your Coins Are Yours

## @hook
Bitcoin has no accounts, no passwords, and no “forgot password” helpdesk. So what makes a coin yours? **A random number that only you know: the private key.** From it you can compute a public key, and from that an address you can share with anyone. Going the other way is impossible.

## @bridge
In [[digital-cash]] we saw that without a middleman, the first problem is proving “this money is mine”; the [[whitepaper]] answered that a coin is a chain of digital signatures. This lesson opens up the key behind those signatures: what a private key is, how the public key and address are computed from it, and why nobody can guess it. It forges Key ① — Ownership.

## @intuition
### A private key is just a number

Start with a real one. The 64 hex characters below are the first private key in Alice's wallet (a public teaching key from this course — **never send real money to its address**):

`0f66560b9b8b62a6053bc52485b718ced54490217070f108aa511c84b94c16c3`

It looks like gibberish, but it is simply an integer; written in decimal it has 76 digits. A Bitcoin **private key** is exactly that: a number picked at random between 1 and about $1.16 \times 10^{77}$. There is no registration and no approval. Your wallet rolls some “electronic dice” on your device, and a private key exists.

How big is that range? $10^{77}$ is not far from the number of atoms in the observable universe (around $10^{80}$). The chance that two people randomly pick the same number is so small that it can be treated as zero.

### A pipeline that only runs forward

Once it has a private key, the wallet does two more computations:

1. **Private key → public key.** An operation called elliptic-curve multiplication turns the private key into a **public key**. Forward, it takes about a millisecond; going back from the public key to the private key is a famous hard problem that all the computers on Earth together could not finish.
2. **Public key → address.** The public key is hashed twice, squeezed to 20 bytes, and encoded as a copy-friendly **address** with a built-in checksum, such as `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7`.

<figure>
<svg viewBox="0 0 700 230" role="img" aria-label="The one-way pipeline from private key to public key to address">
<defs><marker id="keys-addresses-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="40" width="160" height="70" rx="10" class="fx-bad"/>
<text x="90" y="68" text-anchor="middle" class="fx-t-b">Private key k</text>
<text x="90" y="90" text-anchor="middle" class="fx-t-sm">32 random bytes</text>
<rect x="270" y="40" width="160" height="70" rx="10" class="fx-hl"/>
<text x="350" y="68" text-anchor="middle" class="fx-t-b">Public key K = k·G</text>
<text x="350" y="90" text-anchor="middle" class="fx-t-sm">33 bytes</text>
<rect x="530" y="40" width="160" height="70" rx="10" class="fx-ok"/>
<text x="610" y="68" text-anchor="middle" class="fx-t-b">Address bc1q…</text>
<text x="610" y="90" text-anchor="middle" class="fx-t-sm">42 characters</text>
<line x1="172" y1="62" x2="266" y2="62" class="fx-line-ok" marker-end="url(#keys-addresses-en-ah1)"/>
<line x1="432" y1="62" x2="526" y2="62" class="fx-line-ok" marker-end="url(#keys-addresses-en-ah1)"/>
<text x="219" y="30" text-anchor="middle" class="fx-t-ok">EC multiplication</text>
<text x="479" y="30" text-anchor="middle" class="fx-t-ok">HASH160 + encoding</text>
<line x1="266" y1="96" x2="174" y2="96" class="fx-line-bad fx-dash" marker-end="url(#keys-addresses-en-ah1)"/>
<line x1="526" y1="96" x2="434" y2="96" class="fx-line-bad fx-dash" marker-end="url(#keys-addresses-en-ah1)"/>
<text x="219" y="128" text-anchor="middle" class="fx-t-bad">✗ ~2¹²⁸ steps</text>
<text x="479" y="128" text-anchor="middle" class="fx-t-bad">✗ hashes don't invert</text>
<text x="90" y="170" text-anchor="middle" class="fx-t-bad">keep secret</text>
<text x="350" y="170" text-anchor="middle" class="fx-t-hl">revealed when spending</text>
<text x="610" y="170" text-anchor="middle" class="fx-t-ok">safe to share</text>
<text x="350" y="210" text-anchor="middle" class="fx-t-sm">green: forward, milliseconds · red dashed: backward, impossible in practice</text>
</svg>
<figcaption>Figure 1 · Private key → public key → address, each step one-way. That is why you can post your address online and put your public key inside a transaction while the private key stays safe.</figcaption>
</figure>

This is the skeleton of all ownership in Bitcoin: **whoever can sign with the private key can spend the coin.** The blockchain does not say “this coin belongs to Alice”. It says “this coin can only be spent by someone who proves they hold the private key behind `bc1qt4ym…`”.

> [!KEY] Three iron rules
> 1. **The private key is the money.** Whoever gets it can move the coins, without your consent, and no one can stop them.
> 2. **Lose the private key (and its backup) and the coins are locked forever.** They stay on the chain, but nobody can ever move them again.
> 3. **Addresses are public.** Giving someone your address to get paid is safe. What must not leak is the private key, not the address.

### How hard is it to guess someone's key?

A natural thought: if a private key is just a number, couldn't a supercomputer try numbers until it hits one with money? A quick calculation says no. As of Sept 2026 the chain holds about 166 million unspent “coins” (UTXOs). Even if every one had its own private key, one random guess hits any of them with probability about $1.4 \times 10^{-69}$. A billion machines, each guessing a billion times per second for a whole year, would succeed with probability about $4.5 \times 10^{-44}$.

::demo[keys-addresses-odds]

> [!THINK] A friend learns your address. What can they do? What if they learn your public key instead?
> Think it through before you open the answer.
> ---
> With your address they can pay you, and they can look up on a block explorer what that address has received and spent (a privacy issue, see [[privacy]]), but **they cannot spend your coins**. The public key is no different: it only lets people verify your signatures, not compute your private key. The only things you must protect are the private key and its backup.

### Nobody copies 64 hex digits: the seed phrase

A wallet often uses hundreds of addresses (ideally a fresh one for every payment you receive), so writing down every private key is hopeless. Modern wallets generate **one seed** instead and record it as 12 or 24 English words: the **seed phrase**. Every private key is then derived from that seed by fixed rules. Alice's first private key comes from the wallet's 12 teaching words along the path `m/84'/0'/0'/0/0`. How words encode randomness is covered in [[bip39]]; how one seed grows a tree of keys is in [[hd-wallets]]. For everyday use, remember one thing: **the seed phrase is the master backup of every private key**, and it is exactly as secret as the keys themselves.

## @mechanics
### ① The private key: a random integer in [1, n−1]

Bitcoin uses an elliptic curve called secp256k1. Its points form a “group” whose size (its order) is a fixed large prime $n$. A private key $k$ must satisfy:

$$
1 \le k \le n - 1,\qquad n \approx 1.158 \times 10^{77} \approx 2^{256}
$$

- $k$: the private key, an integer;
- $n$: the order of the secp256k1 group, in hex `FFFFFFFF…FFFEBAAEDCE6AF48A03BBFD25E8CD0364141`, slightly below $2^{256}$;
- there are $n - 1$ valid private keys in this range.

> [!ALICE] Alice's first private key
> In hex: `0f66560b…b94c16c3`; in decimal about $6.97 \times 10^{75}$ — comfortably inside $[1, n-1]$. The same number has another common format called WIF (it starts with K or L and carries a checksum), which some older wallets use when exporting keys.

All of a private key's security comes from **randomness**. If the picking process is predictable, the size of the range does not help. History offers two classic lessons:

- **“Brain wallets.”** A sentence (a famous quote, say) is hashed into a private key. Human-invented sentences are nowhere near $2^{256}$ in number; attackers hash dictionaries of common phrases, and coins sent to such addresses have often been swept within seconds. **Hashing scrambles its input, but it cannot add randomness that wasn't there.**
- **The smallest key.** $k = 1$ gives the address `bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4` — the example address in the BIP173 standard, whose private key everyone knows. Anything sent there is taken by bots immediately.

If you don't trust your device's random number generator, you can roll dice yourself. Each roll of a six-sided die provides:

$$
H = r \times \log_2 6 \approx 2.585\, r\ \text{bits}
$$

- $H$: the entropy (randomness) you collect, in bits;
- $r$: the number of rolls;
- $\log_2 6 \approx 2.585$: one roll has 6 equally likely outcomes, worth about 2.585 random bits.

How many rolls? 50 rolls: $50 \times 2.585 \approx 129$ bits, already more than the roughly 128-bit security level of Bitcoin's signatures. 99 rolls: about 255.9 bits. 100 rolls: about 258.5 bits, enough to fill a 256-bit key. With fewer rolls the resulting key *looks* just as random, but it is easier to guess.

### ② The public key: “multiplying” the private key onto a curve

The curve has a fixed, publicly known starting point $G$ (the generator). The public key is the point you reach by adding $G$ to itself $k$ times:

$$
K = k \cdot G
$$

- $K$: the public key, a point on the curve with coordinates $(x, y)$;
- $k$: the private key;
- $G$: the generator point fixed by secp256k1 and shared by everyone.

$k$ has 77 decimal digits, so nobody literally adds $k$ times. Computers use double-and-add: about 256 doublings and at most 256 additions, which is why the forward direction takes milliseconds. The reverse problem (given $K$ and $G$, find $k$) is the **elliptic-curve discrete logarithm problem**; the best known classical algorithms need about $\sqrt{n} \approx 2^{128}$ steps. The geometry and algebra are in [[elliptic-curves]].

Public keys come in two formats:

| Format | Length | Starts with | Contents |
|---|---|---|---|
| Uncompressed | 65 bytes | `04` | both coordinates $x$ and $y$ |
| Compressed | 33 bytes | `02` or `03` | only $x$; the prefix says whether $y$ is even or odd |

Given the curve equation, each $x$ yields two possible $y$ values and the prefix says which one, so compression loses nothing. Almost every wallet today uses compressed keys. Alice's public key is `02945066885dffd573b10f4f272f66b5172acb5c443a0cddc7357213375415665e`.

> [!DEEP] What if the attacker targets one known public key?
> So far we computed the odds of guessing *any* funded key at random. An attacker who knows one specific public key can do better with the best classical method (Pollard's rho), which still needs about $2^{128} \approx 3.4 \times 10^{38}$ operations. A billion machines at a billion operations per second each ($10^{18}$ per second in total) would need about $10^{13}$ years, roughly a thousand times the age of the universe. Only a large enough quantum computer would change this; as of Sept 2026 no such machine exists (see [[quantum]]).

### ③ The address: a hash of the public key, in a typo-proof encoding

An address is not the public key itself but its fingerprint:

$$
\text{program} = \HASHONE(K) = \RIPEMD\big(\SHA(K)\big)
$$

- $K$: the 33-byte compressed public key;
- $\SHA$: one round of SHA-256, giving 32 bytes;
- $\RIPEMD$: then RIPEMD-160, giving 20 bytes, called the witness program.

Alice's 20-byte fingerprint is `5d49b61f4cdc78909ab6575dcc873d629668a6f6`. It is then written in bech32: `bc` means Bitcoin mainnet, `1` is a separator, `q` means witness version 0, the next 32 characters are the 20 bytes, and the last 6 characters are a checksum. That makes 42 characters: `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7`.

Why not use the public key directly as the address? Three reasons:

- **Shorter.** 20 bytes instead of 33 — easier to copy and to fit in a QR code.
- **An extra layer.** When you receive, only the hash of your public key appears on chain; the key itself is revealed only when you spend.
- **Typo protection.** The encoding carries a checksum. Mistype a character or two and the wallet refuses the address instead of sending money into the void.

What the different address types (`1…`, `3…`, `bc1q…`, `bc1p…`) lock to, and what their checksums guarantee, is the subject of [[address-types]].

### ④ Signatures: proving you hold the key without handing it over

When you spend, the private key never leaves your device. The wallet uses it to compute a **digital signature** over “this particular transaction” and broadcasts the transaction together with the signature and the public key. Every node then checks two things:

1. Does the HASH160 of the public key equal the 20-byte fingerprint that locks the coin being spent?
2. Does the signature verify under that public key, for exactly this transaction's content?

Only if both pass does the node accept the transaction. A signature is useless for any other transaction, so someone who copies it gains nothing. How signatures are computed, and why they don't leak the key, is covered in [[signatures]].

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="How public the private key, public key, address and signature are at each moment">
<text x="200" y="28" text-anchor="middle" class="fx-t-b">Key created</text>
<text x="380" y="28" text-anchor="middle" class="fx-t-b">Receiving</text>
<text x="560" y="28" text-anchor="middle" class="fx-t-b">Spending</text>
<text x="10" y="68" class="fx-t">Private key</text>
<text x="10" y="113" class="fx-t">Public key</text>
<text x="10" y="158" class="fx-t">Address</text>
<text x="10" y="203" class="fx-t">Signature</text>
<rect x="130" y="45" width="140" height="34" rx="6" class="fx-bad"/><text x="200" y="67" text-anchor="middle" class="fx-t-bad">only you</text>
<rect x="310" y="45" width="140" height="34" rx="6" class="fx-bad"/><text x="380" y="67" text-anchor="middle" class="fx-t-bad">only you</text>
<rect x="490" y="45" width="140" height="34" rx="6" class="fx-bad"/><text x="560" y="67" text-anchor="middle" class="fx-t-bad">only you</text>
<rect x="130" y="90" width="140" height="34" rx="6" class="fx-box2"/><text x="200" y="112" text-anchor="middle" class="fx-t-sm">only you</text>
<rect x="310" y="90" width="140" height="34" rx="6" class="fx-box2"/><text x="380" y="112" text-anchor="middle" class="fx-t-sm">not yet public</text>
<rect x="490" y="90" width="140" height="34" rx="6" class="fx-ok"/><text x="560" y="112" text-anchor="middle" class="fx-t-ok">in the tx, public</text>
<rect x="130" y="135" width="140" height="34" rx="6" class="fx-box2"/><text x="200" y="157" text-anchor="middle" class="fx-t-sm">only you</text>
<rect x="310" y="135" width="140" height="34" rx="6" class="fx-ok"/><text x="380" y="157" text-anchor="middle" class="fx-t-ok">given to the payer</text>
<rect x="490" y="135" width="140" height="34" rx="6" class="fx-ok"/><text x="560" y="157" text-anchor="middle" class="fx-t-ok">public</text>
<rect x="130" y="180" width="140" height="34" rx="6" class="fx-box"/><text x="200" y="202" text-anchor="middle" class="fx-t-sm">—</text>
<rect x="310" y="180" width="140" height="34" rx="6" class="fx-box"/><text x="380" y="202" text-anchor="middle" class="fx-t-sm">—</text>
<rect x="490" y="180" width="140" height="34" rx="6" class="fx-ok"/><text x="560" y="202" text-anchor="middle" class="fx-t-ok">public</text>
</svg>
<figcaption>Figure 2 · The life of a key. The address goes public when you receive; the public key and a signature go public when you spend. The private-key row stays red the whole time: it never needs to leave your device.</figcaption>
</figure>

Alice's payment to Bob (full details in [[send-receive]]) works exactly like this. Its witness data shows Alice's public key `0294…665e` and a signature of 71–72 bytes, but the private key is nowhere in it. It also explains how a hardware wallet can keep the key inside a small offline box: the transaction goes in, a signature comes out, and the key never leaves home.

### ⑤ The odds of guessing a key: putting a number on “impossible”

Suppose there are $m$ funded private keys and an attacker makes $g$ random guesses. Each guess hits one of them with probability $m/n$, so:

$$
P(\text{at least one hit}) \le \frac{g \times m}{n}
$$

- $g$: the total number of guesses;
- $m$: the number of keys holding money; the count of unspent outputs (about $1.66 \times 10^8$ as of Sept 2026) is an upper bound;
- $n$: the number of valid private keys, about $1.158 \times 10^{77}$;
- “$\le$” because probabilities of repeated tries don't simply add; the sum is an upper bound.

> [!EXAMPLE] A billion machines guessing for a year
> A billion machines, each guessing a billion times per second, for one year of about $3.15 \times 10^{7}$ seconds:
> $$g = 10^{9} \times 10^{9} \times 3.15 \times 10^{7} \approx 3.15 \times 10^{25}$$
> $$P \le \frac{3.15 \times 10^{25} \times 1.66 \times 10^{8}}{1.158 \times 10^{77}} \approx 4.5 \times 10^{-44}$$
> For comparison, winning a one-in-300-million lottery jackpot 9 times in a row has a probability of roughly $1/n$. The number above is far smaller still.

So ownership in Bitcoin doesn't rest on hiding well; it rests on sheer mathematical **scale**. The real risks were never here. They lie in how keys are generated, how they are backed up, and whether someone tricks you out of them — the topics of [[wallets]] and [[security]].

### ⑥ From one key to a tree of keys

If every payment you received used a completely independent random key, you would need a new backup every time — clearly impractical. Modern wallets instead:

1. generate 128 or 256 random bits and encode them as 12 or 24 words ([[bip39]]);
2. turn the words into a 512-bit seed;
3. derive as many private keys as needed from the seed along tree paths such as `m/84'/0'/0'/0/0`, `m/84'/0'/0'/0/1`, … ([[hd-wallets]], [[derivation-paths]]).

Alice's two receive addresses `bc1qt4ym…` and `bc1q2ahc…`, and the change address `bc1qnrg5…`, all come from the same 12 words. As long as those words survive, Alice can restore every key on any number of new phones; the moment someone else sees them, every key is handed over at once.

> [!WARN] Teaching keys are public
> The mnemonics and private keys of Alice and Bob in this course are published in its source code, so anyone can use them. **Never send real money to these addresses**, and never store real money under a key generated by a web page: keys that guard real savings should be generated offline by a wallet or hardware device you trust.

## @analogy
Think of an address as a **glass mailbox** fixed to a street everyone walks down. Its number (the address) can be printed on a business card and handed to anyone; anybody can drop letters in (pay you); and because the box is glass, every passer-by can see how many letters are inside (the blockchain is public). But the box has a single key (the private key), and only you can open it and take letters out to send them on.

The key and the number have an odd relationship: a locksmith can engrave the number from the key, but nobody can cut a key from the number. So you can plaster the number all over town; the only thing to guard against is the key being copied.

The analogy breaks in three places. First, there is no actual box holding coins; coins are entries in a shared ledger, and what you hold is the ability to sign changes to them. Second, you never put your key into any lock. You use it at home to press a seal (a signature), and everyone checks the impression against a public stamp (the public key); the key never leaves the house. Third, you can make new mailboxes for free, as many as you like, and it is better to use a new number for every letter you receive, so passers-by can't tie all your mail together.

## @misconceptions
- **“My coins are stored in my phone or wallet.”** — Coins are recorded on the shared ledger. The wallet stores private keys (or a seed phrase); lose the phone and, if you have a backup, not a single sat is lost.
- **“An address must be kept secret like a password.”** — Addresses exist to be shared for receiving. What must stay secret is the private key and the seed phrase; an address only affects privacy, never the safety of funds.
- **“With enough computing power, any key can be brute-forced.”** — The key space is about $1.16 \times 10^{77}$. A billion machines guessing a billion times a second for a year would hit any funded key with probability around $4.5 \times 10^{-44}$.
- **“To spend, the private key is sent to the network for checking.”** — Only a signature and the public key are sent. Nodes verify the signature with the public key; the private key never leaves your device.
- **“A sentence I made up, hashed into a key, is safe because the result looks random.”** — A key's strength comes from how randomly it was chosen, not from how messy it looks. Human sentences fall to dictionary attacks, and such “brain wallets” have been emptied en masse.

## @takeaways
- A private key is a random integer in $[1, n-1]$ with $n \approx 1.16 \times 10^{77}$; randomness is everything.
- Private key → public key ($K = k \cdot G$) → address (HASH160 + bech32 encoding); every step only runs forward.
- Addresses are public, public keys become public when you spend, and private keys and seed phrases stay yours alone.
- Spending proves “I hold the key” with a signature; the private key itself never leaves the device.
- The seed phrase backs up every private key: lose it and the coins are locked, leak it and the coins get taken.

## @quiz
1. If someone else learns which of these, your coins are immediately at risk of being taken?
   - [ ] Your receive address
   - [ ] Your public key
   - [x] Your seed phrase
   - [ ] The brand of wallet you use
   > The seed phrase derives all of your private keys, so whoever has it can sign and spend. Addresses and public keys affect only privacy; they cannot be used to spend.
2. A website asks you to type a favorite sentence and uses its SHA-256 hash as your private key. What is wrong with that key?
   - [ ] Nothing — SHA-256 output is uniformly random
   - [x] There are too few likely inputs, so attackers can hash all common sentences
   - [ ] A SHA-256 output is not a valid private key
   - [ ] Such a key cannot produce an address
   > Hashing scrambles the input but adds no randomness. Human sentences are far fewer than $2^{256}$ and can be enumerated from dictionaries, which is exactly how “brain wallets” were drained.
3. Why is it safe to share your address publicly?
   - [ ] Addresses expire automatically after 24 hours
   - [ ] Addresses are encrypted so only banks can read them
   - [x] Working back from the address to the public key, and from there to the private key, is computationally infeasible
   - [ ] Payers need your approval before they can see an address
   > The address is a hash of the public key, and the public key comes from the private key via elliptic-curve multiplication; both steps are one-way. So the address can be public, and only the private key needs protecting.
4. After Alice spends a coin, what new public information about Alice's keys appears on the blockchain?
   - [ ] The private key
   - [x] The public key and a signature
   - [ ] The first few words of the seed phrase
   - [ ] Nothing new at all
   > A spending transaction must carry the public key and a signature so nodes can verify it. The private key stays on Alice's device; this is what “the public key goes public when you spend” means.
5. You generate a private key with dice and roll 30 times. Roughly how much randomness is that, and is it enough?
   - [ ] About 30 bits — enough
   - [x] About 78 bits — not enough; you need about 50 rolls for 128 bits
   - [ ] About 256 bits — enough
   - [ ] Dice can't produce random numbers
   > $30 \times \log_2 6 \approx 78$ bits. Bitcoin's signatures offer about 128 bits of security, so you need at least about 50 rolls, and about 100 to fill all 256 bits.

## @further
- [learnmeabitcoin: Private key](https://learnmeabitcoin.com/technical/keys/private-key/) — formats, the valid range and common encodings, with diagrams.
- [learnmeabitcoin: Public key](https://learnmeabitcoin.com/technical/keys/public-key/) — compressed versus uncompressed keys and how they are computed.
- [BIP173: the bech32 address format](https://github.com/bitcoin/bips/blob/master/bip-0173.mediawiki) — the definition of `bc1q…` addresses; its example address is the one for private key 1.
- [Mastering Bitcoin (open-source repository)](https://github.com/bitcoinbook/bitcoinbook) — the chapter on keys and addresses is the classic reference for this lesson.
- [Bitcoin Wiki: Private key](https://en.bitcoin.it/wiki/Private_key) — key encodings and historical pitfalls.

## @next
If the private key matters this much, what exactly is the “wallet” that creates, stores and uses it for you every day? The next lesson, [[wallets]], takes one apart: how it finds your coins, adds up your balance, and where the keys are safest.
