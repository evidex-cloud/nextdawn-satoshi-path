---
id: address-types
prereqs: keys-addresses, hashing, utxo, script
demo: address-types
---

# Address Types: From 1… to bc1p…

## @hook
An address is not an account. It is a short, typo-resistant way of writing down **a lock**. Bitcoin has four common families, starting `1…`, `3…`, `bc1q…`, and `bc1p…`, and each stands for a different kind of lock. They differ in what the chain learns about you, what spending costs, and how reliably a mistyped character gets caught before any money moves.

## @bridge
In [[keys-addresses]] we said an address is “a hash of a public key plus an encoding with a checksum”. [[script]] then showed the locks themselves: P2PKH, P2SH, P2WPKH, P2WSH, P2TR. This lesson connects the two: how each lock becomes the string you paste, and what the checksum inside it guarantees. It forges Key ① — Ownership (an address pins money to exactly one lock) and Key ③ — Rules (a payment can't be undone, so encodings are designed to reject mistakes before they happen). The fee side leads to [[fees]]; the upgrades behind the newer formats are told in [[segwit]] and [[taproot]].

## @intuition
### One key, four locks, four addresses

Alice's wallet uses the public key `02945066…5415665e` for its first receive address. The very same key can be wrapped in four different locks, and each lock has its own address:

| Lock (template) | Address for Alice's key | What the lock says |
|---|---|---|
| P2PKH | `19WG9Q9hViXnGqqDUMtQFdNKoSY5XzYFYs` | “show a key hashing to this, and sign” |
| P2SH-P2WPKH | `396SScuYcmkVqWkmXLbo9S3PrYnhnKGdp8` | “show a script hashing to this, then satisfy it” |
| P2WPKH | `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7` | the P2PKH rule, with the key and signature in the witness |
| P2TR | `bc1pvs82c8d92nvwytztpzv2k7yhtswtzxc9vrjf5r7dgv99qq43fd0qqt8drh` | “sign for this tweaked key, or reveal a hidden script” |

The four strings look unrelated, but they are all computed from one key (the P2TR row uses it as a Taproot internal key, for comparison). Alice's real wallet is a BIP84 wallet, so it shows the third one. The address tells the payer's wallet **which output script to write**; the key behind it stays the same.

<figure>
<svg viewBox="0 0 680 240" role="img" aria-label="One public key feeding four address types">
<defs><marker id="addr-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="92" width="150" height="56" rx="10" class="fx-hl"/>
<text x="95" y="116" text-anchor="middle" class="fx-t-b">public key K</text>
<text x="95" y="136" text-anchor="middle" class="fx-mono">02945066…</text>
<rect x="225" y="40" width="150" height="44" rx="8" class="fx-box"/><text x="300" y="67" text-anchor="middle" class="fx-t">HASH160(K), 20 B</text>
<rect x="225" y="160" width="150" height="44" rx="8" class="fx-box"/><text x="300" y="181" text-anchor="middle" class="fx-t">tweak K → Q</text><text x="300" y="197" text-anchor="middle" class="fx-t-sm">x-only, 32 B</text>
<line x1="170" y1="110" x2="222" y2="66" class="fx-line" marker-end="url(#addr-en-ah1)"/>
<line x1="170" y1="130" x2="222" y2="180" class="fx-line" marker-end="url(#addr-en-ah1)"/>
<rect x="440" y="10" width="220" height="40" rx="8" class="fx-box2"/><text x="550" y="35" text-anchor="middle" class="fx-t">P2PKH · Base58 · 1…</text>
<rect x="440" y="62" width="220" height="40" rx="8" class="fx-box2"/><text x="550" y="87" text-anchor="middle" class="fx-t">P2SH-P2WPKH · Base58 · 3…</text>
<rect x="440" y="114" width="220" height="40" rx="8" class="fx-blue"/><text x="550" y="139" text-anchor="middle" class="fx-t-b">P2WPKH · Bech32 · bc1q…</text>
<rect x="440" y="176" width="220" height="40" rx="8" class="fx-purple"/><text x="550" y="201" text-anchor="middle" class="fx-t">P2TR · Bech32m · bc1p…</text>
<line x1="375" y1="56" x2="437" y2="32" class="fx-line" marker-end="url(#addr-en-ah1)"/>
<line x1="375" y1="62" x2="437" y2="82" class="fx-line" marker-end="url(#addr-en-ah1)"/>
<line x1="375" y1="70" x2="437" y2="130" class="fx-line" marker-end="url(#addr-en-ah1)"/>
<line x1="375" y1="184" x2="437" y2="196" class="fx-line" marker-end="url(#addr-en-ah1)"/>
</svg>
<figcaption>Figure 1 · Three of the four families commit to a 20-byte hash of the key; Taproot commits to a tweaked version of the key itself. Base58 or Bech32 then turns those bytes into text.</figcaption>
</figure>

Build each of the four yourself, byte by byte, and compare what spending each one costs:

::demo[address-types-anatomy]

### Why a checksum is built in

Bitcoin payments cannot be reversed. If Alice mistypes one character of Bob's address and the wallet sends anyway, the coins go to a lock that probably nobody can open, and no one can give them back. So every address format carries a **checksum**: a few extra characters computed from all the others. A wallet recomputes it before paying. If it doesn't match, the wallet refuses, and nothing is lost but a moment.

It works like the check digit on a credit card or a book's ISBN, only much stronger. The old format catches a random typo with probability about $1 - 2^{-32}$. The newer one *guarantees* to catch up to four wrong characters.

> [!THINK] Alice types Bob's address by hand and gets two characters wrong. Alice's wallet uses Bech32 (`bc1q…`). What happens to the 100,000 sats?
> Decide before you open it.
> ---
> Nothing happens to them. Bech32's checksum is guaranteed to detect any error in up to four characters, so the wallet rejects the address and never builds the transaction. The danger is not a typo but a *valid* wrong address, such as one swapped by malware or copied from the wrong place. No checksum can catch that (see ⑤).

## @mechanics
### ① Base58Check: the `1…` and `3…` addresses

The first two families use **Base58Check**, inherited from Satoshi's original code. It takes three pieces of bytes:

1. a **version byte**: `0x00` for P2PKH (mainnet), `0x05` for P2SH (`0x6f` and `0xc4` on test networks);
2. the **payload**: a 20-byte hash (of a public key for P2PKH, of a script for P2SH);
3. a **checksum**: the first 4 bytes of SHA256d of the first two.

$$
\text{checksum} = \HASH\big(\text{version} \,\|\, \text{payload}\big)_{[0..4)}
$$

- $\HASH$: SHA-256 applied twice;
- $\|$: concatenation (bytes placed one after another);
- $_{[0..4)}$: keep the first 4 of the 32 output bytes.

The 25 bytes are then written as one big number in base 58. The alphabet is the 62 digits and letters minus `0`, `O`, `I`, and `l`, which are easy to confuse; every leading zero byte becomes a leading `1`, which is why all P2PKH addresses start with `1`.

> [!EXAMPLE] Decoding the genesis address
> The public key in the genesis block's coinbase gives the famous address `1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa`. Decoded, it is 25 bytes: version `00`, payload `62e907b1…ebb88f18` (the key's HASH160), checksum `c29b7d93`. Change any one character and the recomputed checksum no longer matches the last 4 bytes. Because a random change produces a random 32-bit checksum, a typo slips through with probability $2^{-32} \approx 2.3 \times 10^{-10}$, about 1 in 4.3 billion.

How long is such an address? Each base-58 character carries $\log_2 58 \approx 5.86$ bits, so

$$
L \approx \left\lceil \frac{8b}{\log_2 58} \right\rceil
$$

- $b$: the number of bytes encoded (25 here);
- $\log_2 58$: the bits of information in one character;
- $L$: the number of characters.

For 25 bytes, $L \approx \lceil 200 / 5.86 \rceil = \lceil 34.1 \rceil$, and P2PKH addresses are indeed 34 characters (occasionally 33). Base58 has two weaknesses: its mixed upper- and lower-case letters are awkward to read aloud and make QR codes larger, and its checksum only *detects* errors, with no guarantee about how many.

### ② Bech32 and Bech32m: the `bc1…` addresses

SegWit (2017) brought a new format, **Bech32** (BIP173), designed from scratch for error detection. A Bech32 address has five parts. Here is Bob's:

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="Anatomy of Bob's Bech32 address">
<rect x="30" y="40" width="44" height="44" rx="6" class="fx-hl"/><text x="52" y="68" text-anchor="middle" class="fx-mono">bc</text>
<rect x="78" y="40" width="28" height="44" rx="6" class="fx-box2"/><text x="92" y="68" text-anchor="middle" class="fx-mono">1</text>
<rect x="110" y="40" width="28" height="44" rx="6" class="fx-blue"/><text x="124" y="68" text-anchor="middle" class="fx-mono">q</text>
<rect x="142" y="40" width="376" height="44" rx="6" class="fx-ok"/><text x="330" y="68" text-anchor="middle" class="fx-mono">7xrwzvr8rl04qw8hh6ss94zs8nse4ql7</text>
<rect x="522" y="40" width="128" height="44" rx="6" class="fx-purple"/><text x="586" y="68" text-anchor="middle" class="fx-mono">wplwa7</text>
<text x="52" y="108" text-anchor="middle" class="fx-t-sm">network</text>
<text x="52" y="124" text-anchor="middle" class="fx-t-sm">(hrp)</text>
<text x="92" y="108" text-anchor="middle" class="fx-t-sm">sep.</text>
<text x="124" y="108" text-anchor="middle" class="fx-t-sm">v0</text>
<text x="330" y="108" text-anchor="middle" class="fx-t-sm">witness program: 32 chars × 5 bits = 160 bits = Bob's 20-byte key hash</text>
<text x="586" y="108" text-anchor="middle" class="fx-t-sm">checksum (30 bits)</text>
<text x="340" y="160" text-anchor="middle" class="fx-t">bc1q7xrwzvr8rl04qw8hh6ss94zs8nse4ql7wplwa7 · 42 characters · all lower-case</text>
</svg>
<figcaption>Figure 2 · Bob's receive address. “bc” means mainnet (“tb” = testnet/signet); “1” separates it from the data; “q” is the value 0, the witness version; the rest is the program and a 6-character checksum.</figcaption>
</figure>

The data part uses a 32-character alphabet, `qpzry9x8gf2tvdw0s3jn54khce6mua7l`: digits and lower-case letters minus `1`, `b`, `i`, and `o`. Each character carries exactly 5 bits. So the length is easy to predict:

$$
L = |\text{hrp}| + 1 + 1 + \left\lceil \frac{8\ell}{5} \right\rceil + 6
$$

- $|\text{hrp}|$: the length of the human-readable part (2 for `bc`);
- the two 1s: the separator and the witness-version character;
- $\ell$: the program length in bytes (20 for P2WPKH, 32 for P2WSH and P2TR);
- 6: the checksum characters.

For P2WPKH, $2 + 2 + 32 + 6 = 42$; for P2WSH and P2TR, $2 + 2 + \lceil 51.2 \rceil + 6 = 62$. Those are exactly the lengths you see in real wallets.

The checksum is a **BCH code** over a 32-letter alphabet, the same family of codes used to protect data on CDs and in QR codes. Its designers chose it so that **any error affecting up to 4 characters is guaranteed to be detected** (Bech32 strings are at most 90 characters long). Larger errors slip through with probability about $2^{-30} \approx 9.3 \times 10^{-10}$, under one in a billion. The main demo below lets you throw 10,000 random typos at any address and count the misses.

Bech32 addresses are also all one case. That makes them easy to read out and type, and lets QR codes use their compact upper-case alphanumeric mode (`BC1Q…` in capitals is equally valid; mixed case is rejected).

> [!DEEP] Why Taproot needed Bech32m
> In 2019 a weakness was found: if a Bech32 string ends in the character `p`, inserting or deleting `q` characters right before that `p` can leave the checksum valid. For version-0 addresses the fixed lengths (42 or 62) catch this anyway, but future versions might allow other lengths. BIP350 therefore defined **Bech32m**, identical except for one constant in the final checksum step. Version 0 keeps Bech32; version 1 and above, starting with Taproot's `bc1p…`, must use Bech32m. A decoder that sees the wrong variant for a version rejects the address.

### ③ What each lock commits to, and what it costs

The families differ in what the chain stores while a coin waits, and in how many bytes the spender must add later. Sizes are typical values in virtual bytes (vB) for single-key use:

| Family | Since | Output script | Commits to | Output size | Input size |
|---|---|---|---|---|---|
| P2PKH `1…` | 2009 | 25 B | HASH160 of a key | 34 vB | 148 vB |
| P2SH `3…` | 2012 (BIP16) | 23 B | HASH160 of a script | 32 vB | 91 vB (wrapped P2WPKH) |
| P2WPKH `bc1q…` (42) | 2017 (BIP141/173) | 22 B | HASH160 of a key | 31 vB | 68 vB |
| P2WSH `bc1q…` (62) | 2017 | 34 B | SHA-256 of a script | 43 vB | depends on the script |
| P2TR `bc1p…` | 2021 (BIP341/350) | 34 B | a tweaked key $Q$ | 43 vB | 57.5 vB (key path) |

Why do SegWit inputs cost less? A P2PKH input carries its signature (about 72 bytes) and public key (33 bytes) in the scriptSig, counted at full weight. SegWit moves them into the **witness**, which counts at one quarter ([[segwit]] explains why). Taproot goes further: a key-path spend needs only one 64-byte Schnorr signature and no public key at all, because the key is already in the output. The fee for spending one coin is simply

$$
f_{\text{in}} = r \times s_{\text{in}}
$$

- $r$: the fee rate in sat/vB;
- $s_{\text{in}}$: the input size from the table;
- $f_{\text{in}}$: the fee that one input adds.

> [!EXAMPLE] Alice's payment in the old format
> Alice's real transaction (2 P2WPKH inputs, 2 outputs) is 209 vB, and at 5 sat/vB it paid 1,045 sats. Had both coins sat at `1…` addresses, the same payment would be about $10 + 2 \times 148 + 2 \times 31 = 368$ vB, a fee of about $368 \times 5 = 1{,}840$ sats: **76% more** for the same payment. At 50 sat/vB the gap per input is $50 \times (148 - 68) = 4{,}000$ sats.

Notice the trade-offs in the table. A P2TR *output* (43 vB) is bigger than a P2WPKH output (31 vB), so paying *to* a `bc1p` address costs the sender a little more, while spending *from* it saves the receiver more later. And P2PKH, P2SH, and P2WPKH hide the key behind a hash until it is spent; P2TR and the ancient P2PK put a key on chain from the start. That matters for [[quantum]] risk.

### ④ Wrapped SegWit, and why upgrades take years

When SegWit activated in August 2017, many wallets and exchanges could not yet *send* to a `bc1` address. The workaround was **P2SH-P2WPKH**: put the SegWit program `OP_0 <20-byte hash>` inside a P2SH redeem script. Old software sees an ordinary `3…` address; the receiver still gets most of the witness discount (91 vB instead of 148). This is why a `3…` address tells you almost nothing: it may be wrapped SegWit, a 2-of-3 multisig, or any other script, and you only find out when it is spent.

SegWit and Taproot outputs were designed so that old nodes see them as “anyone can spend”: `OP_0 <20 B>` or `OP_1 <32 B>` just leaves a non-empty item on the stack ([[script]]). Old nodes therefore accept the new transactions without understanding them, while upgraded nodes enforce the real rules. That is what makes these upgrades soft forks rather than chain splits ([[forks]]). It also explains why wallets should never pay to an unknown future witness version such as `bc1z…`: today it really is spendable by anyone.

### ⑤ Addresses in 2026: adoption, privacy, and scams

> [!FACT] State of play, as of Sept 2026
> Native SegWit v0 (`bc1q…`) dominates spending, and Taproot (`bc1p…`) is still a minority of inputs, more than four years after activation. Bitcoin Core 28.0 made **Pay-to-Anchor** (`bc1pfeessrawgf`, a keyless 2-byte version-1 output used to bump fees) standard. **BIP360** now proposes **P2MR** (pay-to-Merkle-root), a Taproot-like output without the key path aimed at quantum resistance, with `bc1z…` addresses; it is a Draft, not scheduled, and not activated.

Three practical consequences follow from how addresses work:

- **Use each address once.** An address is a lock, not an identity, and nothing stops you reusing it, but every coin sent to the same lock is visibly linked. Reuse also exposes the public key after the first spend. Wallets derive a fresh address for every payment and every change output ([[privacy]]).
- **The payer's software must understand the format.** Almost all wallets and exchanges can send to `bc1q`; a few older systems still cannot send to `bc1p`. A “this address is invalid” error from an old service usually means its software is outdated, not that the address is wrong.
- **Checksums catch typos, not fraud.**

> [!WARN] Address poisoning beats every checksum
> A common scam: an attacker generates an address whose first and last few characters match one you use, then sends you a tiny payment from it so it appears in your history. Later you copy the “familiar” address from your history, and your money goes to the attacker. The poisoned address is perfectly valid, so no checksum complains. Always copy the address from the recipient's current request, check it in full on your hardware wallet's screen, and don't rely on the first and last four characters ([[security]]).

## @analogy
An address is like the **routing code on a parcel label**, not like the house it goes to. The code tells the sorting office which kind of locked box to deliver into: a letterbox that opens with one key (P2PKH), a box with a sealed instruction envelope that is only opened on collection (P2SH), a modern box with a side compartment that the postage scale weighs at a quarter (SegWit), or a box that looks like an ordinary letterbox but can also open by a secret alternative route (Taproot).

The label ends with a few check characters, like the check digit on a bank transfer form. A clerk who retypes your label and slips a finger on one key gets a code that fails the check, and the parcel is held, not delivered to a stranger. The newest labels are printed in one case only and use a check good enough that up to four slips are *always* caught.

The analogy breaks at the end of the journey. A real parcel sent to a nonexistent address comes back to the sender. A bitcoin payment to a valid but unowned lock never comes back. That is why the check characters exist and why, for anything that passes the check, you have to confirm the whole label yourself.

## @misconceptions
- **“Addresses starting with different prefixes hold different coins.”** — They all hold ordinary bitcoin on the same chain. The prefix tells the sender which locking script to write, nothing else.
- **“An address is my account, and my balance lives there.”** — An address is an encoding of one lock. Your wallet holds keys for many such locks and adds up the coins sitting in them ([[utxo]]).
- **“A typo in an address sends money into the void.”** — Wallets verify the checksum first. Bech32 is guaranteed to catch up to four wrong characters; Base58Check misses a random typo only about once in 4.3 billion tries.
- **“If the first and last characters match, it's the right address.”** — Scammers generate look-alike addresses precisely to exploit that habit. The checksum can't help, because their address is valid. Check it in full.
- **“`bc1p` is just a longer `bc1q`.”** — It is a different lock (Taproot, witness version 1) that commits to a tweaked public key rather than a hash, uses Schnorr signatures, and must be encoded with Bech32m, not Bech32.
- **“A `3…` address is always multisig.”** — It commits to the hash of *some* script. It could be multisig, wrapped SegWit single-sig, or anything else; the script is only revealed when the coin is spent.

## @takeaways
- An address is a human-friendly encoding of a **locking script** (or the hash inside it), plus a network tag and a checksum; the same key can sit behind a `1…`, `3…`, `bc1q…`, or `bc1p…` address.
- **Base58Check** appends $\HASH(\cdot)_{[0..4)}$, so a random typo survives with probability $2^{-32}$; **Bech32/Bech32m** use a BCH code that always catches up to 4 wrong characters.
- Bech32 lengths follow from 5 bits per character: 42 characters for 20-byte programs, 62 for 32-byte ones; version 0 uses Bech32, version 1+ (Taproot) Bech32m.
- Newer types are cheaper to spend (148 → 91 → 68 → 57.5 vB per input) because signatures move into the discounted witness; Taproot outputs are slightly bigger and expose a key.
- Checksums stop typos, not fraud: use fresh addresses, and verify the full address on a trusted screen.

## @quiz
1. Alice mistypes two characters while entering Bob's `bc1q…` address. What happens?
   - [ ] The coins are sent to a random address and lost
   - [ ] The coins go to Bob anyway, because the network corrects the error
   - [x] The wallet rejects the address, because Bech32 always detects up to 4 wrong characters
   - [ ] It depends on luck: the error is caught about half the time
   > Bech32's BCH checksum guarantees detection of any error touching up to 4 characters, so the wallet refuses to build the transaction. Nothing is sent, and the network never corrects anything.
2. Which address type reveals a public key (in tweaked form) on chain while the coin is still unspent?
   - [ ] P2PKH (`1…`)
   - [ ] P2WPKH (`bc1q…`)
   - [x] P2TR (`bc1p…`)
   - [ ] P2SH (`3…`)
   > A Taproot output stores the 32-byte x-coordinate of the tweaked key $Q$ directly. The hash-based types show only a 20-byte hash until the coin is spent, which is relevant to quantum-risk discussions.
3. At the same fee rate, why does spending a coin from a `1…` address cost about twice as much as from a `bc1q…` address?
   - [ ] Legacy addresses carry a surcharge set by miners
   - [x] The P2PKH signature and key sit in the scriptSig at full weight, while SegWit moves them into the witness, counted at a quarter
   - [ ] Base58 addresses are longer, and address length sets the fee
   - [ ] Legacy signatures use a larger curve
   > Both inputs carry similar data, but a P2PKH input weighs about 148 vB while a P2WPKH input weighs about 68 vB, because witness bytes count at ¼. The address string's length has nothing to do with it.
4. Bob gives you a `3…` address. What do you know about the lock behind it?
   - [ ] It is definitely a 2-of-3 multisig
   - [ ] It is a legacy single-key address, like `1…`
   - [x] It commits to the hash of some script, which will only be revealed when the coin is spent
   - [ ] It can only receive coins from other `3…` addresses
   > P2SH stores just a 20-byte script hash. The script may be multisig, wrapped SegWit, or anything else, and senders don't need to know which.
5. An address in your transaction history matches your exchange deposit address in its first 5 and last 5 characters. You never sent to it. What is the safest conclusion?
   - [ ] It must be the same address, because the checksum would catch any difference
   - [x] It may be a poisoned look-alike: it can be a perfectly valid address that belongs to an attacker
   - [ ] It is a Bech32 error-correction artifact
   - [ ] Both addresses open the same lock, so either can be used
   > Address poisoning uses valid addresses that share the visible ends of yours. Checksums only catch corrupted strings, not deliberately different ones. Copy from the source and check the full address.

## @further
- [BIP173: Base32 address format for native v0-16 witness outputs](https://github.com/bitcoin/bips/blob/master/bip-0173.mediawiki) — the Bech32 specification, including its error-detection guarantees.
- [BIP350: Bech32m format for v1+ witness addresses](https://github.com/bitcoin/bips/blob/master/bip-0350.mediawiki) — the insertion weakness and the one-constant fix.
- [BIP13: Address format for pay-to-script-hash](https://github.com/bitcoin/bips/blob/master/bip-0013.mediawiki) — why `3…` addresses carry version byte 0x05.
- [Bitcoin wiki: Base58Check encoding](https://en.bitcoin.it/wiki/Base58Check_encoding) — version bytes and the checksum step by step.
- [Bitcoin Optech: bech32 topic](https://bitcoinops.org/en/topics/bech32/) — the history of Bech32 adoption and the Bech32m change.

## @next
Every lock in this lesson ends in the same demand: “a valid signature by this key”. But a signature over *what*, exactly? Which bytes of Alice's transaction does the signature cover, and which could someone change without breaking it? The next lesson, [[sighash]], computes the real digests and shows how a single flag byte changes the answer.
