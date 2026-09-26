---
id: descriptors
prereqs: script, address-types, timelocks, hd-wallets, derivation-paths
demo: descriptors
---

# Descriptors and Miniscript: A Wallet in One Line

## @hook
Twelve words recreate your keys, but not your wallet: the same key can lock coins in at least four different ways, and a wallet that guesses the wrong one shows a zero balance. An **output descriptor** is one line of text that says exactly which scripts are yours, sealed with an 8-character checksum. **Miniscript** stretches that line to whole spending policies, such as “Alice, or an heir after a year”.

## @bridge
In [[hd-wallets]] one seed grew a tree of keys, and [[derivation-paths]] gave every branch a name. But a key is not a lock. [[script]] showed that the lock is a small program, and [[address-types]] showed several ways to wrap the same public key. This lesson writes key, path and script together in one line that software can read and humans can back up. It forges Key ① — Ownership: saying precisely *which* locks are yours is what lets a wallet find, prove and spend them, and it sets up the next two lessons, [[psbt]] and [[multisig]].

## @intuition
### What twelve words do not say

Alice installs a new wallet app, types the 12 teaching words, and stares at a balance of zero. The coins are fine. The app simply looked in the wrong place.

Alice's seed produces the key at `m/84'/0'/0'/0/0`, public key `02945066…665e`. That one key can sit inside several different locks, and each lock has its own address:

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="One public key wrapped in four script templates gives four different addresses">
<defs><marker id="descriptors-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="95" width="170" height="60" rx="10" class="fx-hl"/>
<text x="105" y="120" text-anchor="middle" class="fx-t-b">one public key</text>
<text x="105" y="140" text-anchor="middle" class="fx-mono">02945066…665e</text>
<line x1="190" y1="125" x2="268" y2="37" class="fx-line" marker-end="url(#descriptors-en-ah1)"/>
<line x1="190" y1="125" x2="268" y2="97" class="fx-line" marker-end="url(#descriptors-en-ah1)"/>
<line x1="190" y1="125" x2="268" y2="157" class="fx-line-ok" marker-end="url(#descriptors-en-ah1)"/>
<line x1="190" y1="125" x2="268" y2="217" class="fx-line" marker-end="url(#descriptors-en-ah1)"/>
<rect x="270" y="15" width="390" height="44" rx="8" class="fx-box"/><text x="282" y="34" class="fx-t-b">pkh(…)</text><text x="282" y="51" class="fx-mono">19WG9Q9hViXnGqqDUMtQFdNKoSY5XzYFYs</text>
<rect x="270" y="75" width="390" height="44" rx="8" class="fx-box"/><text x="282" y="94" class="fx-t-b">sh(wpkh(…))</text><text x="282" y="111" class="fx-mono">396SScuYcmkVqWkmXLbo9S3PrYnhnKGdp8</text>
<rect x="270" y="135" width="390" height="44" rx="8" class="fx-ok"/><text x="282" y="154" class="fx-t-b">wpkh(…) ← the coins are here</text><text x="282" y="171" class="fx-mono">bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7</text>
<rect x="270" y="195" width="390" height="44" rx="8" class="fx-box"/><text x="282" y="214" class="fx-t-b">tr(…)</text><text x="282" y="231" class="fx-mono">bc1pvs82c8d92nvwytztpzv2k7yhtswtzxc9vrjf5r7dgv99…</text>
</svg>
<figcaption>Figure 1 · The same public key in four script templates. Only the wpkh lock received Alice's 80,000 sats; an app that scans the other three sees nothing. Every address here was computed from Alice's real teaching key.</figcaption>
</figure>

To find Alice's coins, a wallet needs three facts: **which keys** (the account xpub and where it came from), **which branch and index range** (receive `/0/*`, change `/1/*`), and **which script template** (here `wpkh`, native SegWit). For years wallets carried these facts as unwritten conventions: “purpose 84 means bc1q”, “a zpub means native SegWit”. Conventions break the moment you use two wallets that disagree, or anything beyond single-sig.

### Alice's whole wallet in one line

An output descriptor writes the three facts down. Here is Alice's receive chain, computed from the real keys:

`wpkh([0f8847fa/84h/0h/0h]xpub6CfVvuB2ZE…Svy83cvXvUcCfhafi/0/*)#8nfus8x2`

<figure>
<svg viewBox="0 0 700 190" role="img" aria-label="Anatomy of a descriptor">
<rect x="10" y="30" width="70" height="44" rx="6" class="fx-hl"/><text x="45" y="58" text-anchor="middle" class="fx-mono">wpkh(</text>
<rect x="80" y="30" width="210" height="44" rx="6" class="fx-blue"/><text x="185" y="58" text-anchor="middle" class="fx-mono">[0f8847fa/84h/0h/0h]</text>
<rect x="290" y="30" width="190" height="44" rx="6" class="fx-box2"/><text x="385" y="58" text-anchor="middle" class="fx-mono">xpub6CfV…hafi</text>
<rect x="480" y="30" width="70" height="44" rx="6" class="fx-purple"/><text x="515" y="58" text-anchor="middle" class="fx-mono">/0/*</text>
<rect x="550" y="30" width="20" height="44" rx="6" class="fx-hl"/><text x="560" y="58" text-anchor="middle" class="fx-mono">)</text>
<rect x="575" y="30" width="115" height="44" rx="6" class="fx-ok"/><text x="632" y="58" text-anchor="middle" class="fx-mono">#8nfus8x2</text>
<text x="45" y="98" text-anchor="middle" class="fx-t-hl">script</text>
<text x="45" y="116" text-anchor="middle" class="fx-t-sm">template</text>
<text x="185" y="98" text-anchor="middle" class="fx-t-blue">key origin</text>
<text x="185" y="116" text-anchor="middle" class="fx-t-sm">master fingerprint + path</text>
<text x="385" y="98" text-anchor="middle" class="fx-t">account public key</text>
<text x="385" y="116" text-anchor="middle" class="fx-t-sm">can derive, cannot spend</text>
<text x="515" y="98" text-anchor="middle" class="fx-t">children</text>
<text x="515" y="116" text-anchor="middle" class="fx-t-sm">receive, every index</text>
<text x="632" y="98" text-anchor="middle" class="fx-t-ok">checksum</text>
<text x="632" y="116" text-anchor="middle" class="fx-t-sm">catches typos</text>
<text x="350" y="160" text-anchor="middle" class="fx-t-sm">read inside out: take the xpub, derive /0/i, wrap each child key in wpkh() → scriptPubKey → address</text>
</svg>
<figcaption>Figure 2 · A descriptor has five parts. The script function says how the lock is built, the origin says where the key came from, the xpub supplies the keys, the suffix picks the branch, and the checksum protects the whole line.</figcaption>
</figure>

Read it from the inside out. Take the extended public key, derive child `0/i` for every index $i$, wrap each child public key in the `wpkh` template, and you get the scriptPubKeys (and addresses) this wallet owns. The part in square brackets, the **key origin**, is not needed to compute addresses at all. It is there for signers: “this xpub is the child `84h/0h/0h` of the master key whose fingerprint is `0f8847fa`”, which is exactly what a hardware wallet needs to find its own private key (you will see those bytes again inside a PSBT).

Notice the key is written as an `xpub`, even though Alice's wallet app shows a `zpub`. Both encode the same key and chain code; only the 4-byte version prefix differs. The zpub prefix was a convention (SLIP-132) for smuggling the script type into the key string. A descriptor puts the script type where it belongs, in the function name, so the plain `xpub` is enough.

::demo[descriptors-checksum]

> [!THINK] A friend set up a 2-of-3 multisig and backed up only their three seeds — no descriptor, no xpubs. Two seeds are safe; the third was destroyed in a flood. Two out of three keys should be enough. Can they spend?
> Predict first, then open.
> ---
> Only if they can rebuild the third *public* key. The lock is a script that lists all three public keys, and a spend must reveal that exact script. With two seeds they can make two signatures, but without the third xpub they cannot reproduce the script whose hash is on chain. The descriptor holds all three xpubs and the exact template; that is why **every cosigner should back up the descriptor**, not just their own seed. [[multisig]] returns to this rule.

## @mechanics
### ① The grammar: script expressions and key expressions

A descriptor is a tiny language. **Script expressions** say how to build a scriptPubKey; **key expressions** say where public keys come from. The script functions were specified in a family of BIPs:

| Function | Produces | Specified in |
|---|---|---|
| `pk(K)`, `pkh(K)`, `sh(S)` | bare key, P2PKH, P2SH | BIP381 |
| `wpkh(K)`, `wsh(S)` | P2WPKH, P2WSH | BIP382 |
| `multi(k,K1,…)`, `sortedmulti(k,K1,…)` | CHECKMULTISIG scripts | BIP383 |
| `raw(HEX)`, `addr(ADDR)` | a literal script or address | BIP385 |
| `tr(K)` or `tr(K,TREE)` | P2TR key path, optionally with script leaves | BIP386 |
| `multi_a`, `sortedmulti_a` | Tapscript multisig (OP_CHECKSIGADD) | BIP387 |

BIP380 defines the shared rules: key expressions, the `#` checksum and how nesting works. Nesting follows the real script structure: `sh(wpkh(K))` is a P2SH wrapper around a P2WPKH program, which is exactly the “3…” address from Figure 1.

A key expression can be a hex public key, a WIF private key, or an extended key followed by derivation steps. `/*` means “every index”; a step written `84h` (or `84'`) is hardened. The optional origin `[fingerprint/path]` records the key's family tree. The fingerprint is the first 4 bytes of the master public key's HASH160:

$$
\text{fp} = \HASHONE\big(K_{\text{master}}\big)_{[0..3]}
$$

- $K_{\text{master}}$: the 33-byte compressed master public key (from [[hd-wallets]]);
- $\HASHONE$: RIPEMD-160 of SHA-256, the same 20-byte hash used in addresses;
- $[0..3]$: keep only the first 4 bytes.

> [!EXAMPLE] Alice's fingerprint
> Alice's master public key is `03126dcf…ad5b`. Its HASH160 begins `0f8847fa…`, so the fingerprint is `0f8847fa`. With 4 bytes there are $2^{32} \approx 4.3$ billion possible fingerprints, so two of your own devices will almost never collide; the fingerprint is a label for finding keys, not a security feature.

Two practical rules follow. First, **a descriptor with only xpubs cannot spend anything**, but it reveals every address the wallet will ever use: treat it as private, like a bank statement. Second, a descriptor may contain `xprv` keys; such a line is as sensitive as the seed itself.

### ② The checksum: eight characters that catch typos

The xpub already carries a Base58Check checksum, but nothing protected the rest of the line. Change `84h` to `48h`, or `wpkh` to `pkh`, and you get a perfectly valid, perfectly *different* wallet — silently empty. BIP380 therefore appends `#` and 8 characters computed over the whole string.

The algorithm reuses the machinery of Bech32 addresses ([[address-types]]):

1. Every allowed character has a position $v$ in a fixed 95-character list. It contributes a 5-bit symbol $v \bmod 32$, and its group number $\lfloor v/32 \rfloor$ (0, 1 or 2) is saved. Every 3 group numbers $g_1, g_2, g_3$ become one extra symbol $9g_1 + 3g_2 + g_3$.
2. The symbols feed a BCH-code polynomial remainder over the field GF(32), producing a 40-bit number.
3. That number is cut into eight 5-bit pieces, written with the Bech32 alphabet `qpzry9x8…`.

$$
c = \operatorname{polymod}\big(s_1, s_2, \dots, s_L, \underbrace{0, \dots, 0}_{8}\big) \oplus 1
$$

- $s_1, \dots, s_L$: the expanded 5-bit symbols of the descriptor text;
- the eight zeros reserve room for the 8 checksum characters;
- $\operatorname{polymod}$: the remainder after dividing by a fixed degree-8 generator polynomial over GF(32);
- $\oplus 1$: a final XOR, so an empty or all-zero input doesn't get an all-zero checksum;
- $c$: a 40-bit value, printed as $8 \times 5$ bits.

> [!EXAMPLE] The first five characters of Alice's descriptor
> `w`, `p`, `k`, `h`, `(` sit at positions 78, 71, 66, 25 and 10. Their symbols are $78 \bmod 32 = 14$, then 7, 2, 25 and 10. The first three characters are all in group 2, so after `k` one extra symbol $9 \cdot 2 + 3 \cdot 2 + 2 = 26$ is inserted. So `wpkh(` starts the symbol stream 14, 7, 2, 26, 25, 10, … Alice's full 141-character descriptor expands to 188 symbols and ends in `#8nfus8x2`. Change `84h` to `48h` and the checksum becomes `#d6nqd6mj`: an importing wallet refuses the line.

How strong is it? A completely random corruption slips through with probability

$$
P(\text{undetected}) = 2^{-40} \approx 9.1 \times 10^{-13}
$$

- $40$: the checksum's size in bits ($8$ characters $\times$ $5$ bits);
- the formula assumes the damaged text is effectively random.

Small numbers of typos do even better: the code is designed so that they are *always* caught in descriptors of normal length. The inline demo above tests every single-character substitution of Alice's descriptor, $141 \times 94 = 13{,}254$ variants, and none of them keeps the checksum. The code's own test vector, `raw(deadbeef)#89f8spxm`, reproduces exactly.

> [!WARN] A checksum is not a signature
> Anyone can compute a checksum, including malware that rewrites your descriptor. The checksum guards against accidents (a smudged backup, a mistyped character), not attackers. To check that a descriptor hasn't been tampered with, compare the fingerprints and xpubs on each hardware device's own screen.

### ③ From one line to a watching wallet

A descriptor with `*` is a recipe for an unlimited list of scripts. The wallet expands it index by index, keeps a window of unused addresses ahead of the last used one (the gap limit from [[derivation-paths]]), and watches those scriptPubKeys on the chain. A complete single-sig wallet is normally two descriptors, receive `/0/*` and change `/1/*`; BIP389 even lets both be written as one, with `/<0;1>/*`.

The same pattern scales to shared custody. Alice's planned savings vault is 2-of-3 across three devices, each at the BIP48 path `48h/0h/0h/2h` (the `2h` means native P2WSH):

`wsh(sortedmulti(2,[0f8847fa/48h/0h/0h/2h]xpub6E62…/0/*,[fccc06e7/48h/0h/0h/2h]xpub6DXz…/0/*,[33c04ae3/48h/0h/0h/2h]xpub6Ejv…/0/*))#ry9w68s6`

For each index, the wallet derives three child keys, sorts them by their bytes (`sortedmulti`, so key order in the backup doesn't matter), builds `OP_2 <K1> <K2> <K3> OP_3 OP_CHECKMULTISIG`, hashes it with SHA-256 and gets a 62-character `bc1q…` P2WSH address. The size of that witness script is fixed by its template:

$$
\text{size}(\text{m-of-n}) = \underbrace{1}_{\texttt{OP\_m}} + \underbrace{34\,n}_{\text{push} + \text{33-byte key}} + \underbrace{1}_{\texttt{OP\_n}} + \underbrace{1}_{\texttt{CHECKMULTISIG}}\ \text{bytes}
$$

- $n$: the number of public keys; each costs a 1-byte push opcode plus 33 bytes;
- the three single bytes are the two small-number opcodes and the final opcode.

> [!EXAMPLE] Alice's 2-of-3
> $1 + 34 \times 3 + 1 + 1 = 105$ bytes, matching the demo. The script travels in the witness at spending time, where each byte costs 1 weight unit instead of 4, which is one reason P2WSH multisig is so much cheaper than the old P2SH form.

| Template | scriptPubKey | Address | Input cost (typical) |
|---|---|---|---|
| `pkh` | `OP_DUP OP_HASH160 <20> OP_EQUALVERIFY OP_CHECKSIG` | `1…` | ≈ 148 vB |
| `sh(wpkh)` | `OP_HASH160 <20> OP_EQUAL` | `3…` | ≈ 91 vB |
| `wpkh` | `OP_0 <20>` | `bc1q…` (42 chars) | ≈ 68 vB |
| `tr` | `OP_1 <32>` | `bc1p…` (62 chars) | ≈ 57.5 vB |
| `wsh(sortedmulti(2,…3 keys))` | `OP_0 <32>` | `bc1q…` (62 chars) | ≈ 104.5 vB |

> [!FACT] As of Sept 2026
> Bitcoin Core is descriptor-only. Since 30.0 (Oct 2025) legacy Berkeley-DB wallets can no longer be created or loaded; `migratewallet` converts them, and legacy RPCs such as `dumpprivkey`, `dumpwallet` and `addmultisigaddress` were removed. `getdescriptorinfo` adds the checksum to a line, `deriveaddresses` expands it, and `listdescriptors` / `importdescriptors` move whole wallets. One caution: versions 30.0 and 30.1 had a migration bug that could delete a wallet directory in a rare configuration (an unnamed legacy wallet, a custom wallet directory, pruning on); 30.2 fixed it in Jan 2026. Back up before migrating.

### ④ Miniscript: policies you can reason about

Descriptors cover common templates. What about “Alice can spend any time, or Alice's brother can after a year”? Raw Script can express it, but hand-written scripts are dangerous. Does every branch really have a way to be satisfied? Could a third party alter the witness in flight? What is the largest witness a spend might need, so the fee estimate is right? For arbitrary Script these questions are hard to answer.

**Miniscript** (Wuille, Poelstra and Kanjalkar, 2019) answers them by restricting Script to a set of composable fragments, each mapping to a fixed snippet of opcodes, each with a type that software can check. It works at three levels:

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="Policy, Miniscript tree and Script for the inheritance example">
<defs><marker id="descriptors-en-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="12" width="660" height="36" rx="8" class="fx-box2"/>
<text x="22" y="35" class="fx-t-b">Policy</text><text x="120" y="35" class="fx-mono">or(99@pk(A), 1@and(pk(H), older(52560)))</text>
<rect x="290" y="70" width="100" height="34" rx="8" class="fx-hl"/><text x="340" y="92" text-anchor="middle" class="fx-mono">or_d</text>
<rect x="150" y="130" width="110" height="34" rx="8" class="fx-blue"/><text x="205" y="152" text-anchor="middle" class="fx-mono">pk(A)</text>
<rect x="420" y="130" width="110" height="34" rx="8" class="fx-hl"/><text x="475" y="152" text-anchor="middle" class="fx-mono">and_v</text>
<rect x="340" y="188" width="110" height="34" rx="8" class="fx-purple"/><text x="395" y="210" text-anchor="middle" class="fx-mono">v:pk(H)</text>
<rect x="500" y="188" width="140" height="34" rx="8" class="fx-teal"/><text x="570" y="210" text-anchor="middle" class="fx-mono">older(52560)</text>
<line x1="320" y1="104" x2="215" y2="128" class="fx-line" marker-end="url(#descriptors-en-ah3)"/>
<line x1="360" y1="104" x2="465" y2="128" class="fx-line" marker-end="url(#descriptors-en-ah3)"/>
<line x1="455" y1="164" x2="405" y2="186" class="fx-line" marker-end="url(#descriptors-en-ah3)"/>
<line x1="495" y1="164" x2="560" y2="186" class="fx-line" marker-end="url(#descriptors-en-ah3)"/>
<text x="20" y="100" class="fx-t-sm">Miniscript tree</text>
<text x="20" y="252" class="fx-t-sm">Script:</text><text x="80" y="252" class="fx-mono">&lt;A&gt; CHECKSIG IFDUP NOTIF &lt;H&gt; CHECKSIGVERIFY &lt;52560&gt; CSV ENDIF</text>
</svg>
<figcaption>Figure 3 · The three levels. A human writes the policy (the 99@/1@ weights say which branch is common). A compiler picks a Miniscript tree; each node is a fragment with a fixed Script translation. The Script is 78 bytes and is what finally sits, hashed, inside a P2WSH output.</figcaption>
</figure>

The fragments used here:

| Fragment | Script | Meaning |
|---|---|---|
| `pk(K)` | `<K> OP_CHECKSIG` | leaves true if a valid signature by K was given |
| `v:pk(K)` | `<K> OP_CHECKSIGVERIFY` | same, but aborts the script if not |
| `older(n)` | `<n> OP_CHECKSEQUENCEVERIFY` | the coin must be at least $n$ blocks old ([[timelocks]]) |
| `after(n)` | `<n> OP_CHECKLOCKTIMEVERIFY` | an absolute height or time must have passed |
| `and_v(X,Y)` | `[X] [Y]` | X (which verifies) then Y |
| `or_d(X,Z)` | `[X] OP_IFDUP OP_NOTIF [Z] OP_ENDIF` | try X; if it leaves false, fall through to Z |
| `multi(k,…)` | `<k> <K1> … <Kn> <n> OP_CHECKMULTISIG` | k of n signatures |

The timelock number is in blocks. A year of blocks is

$$
n = 144\ \tfrac{\text{blocks}}{\text{day}} \times 365\ \text{days} = 52{,}560\ \text{blocks}
$$

- $144$: blocks per day at the 10-minute average ([[difficulty]]);
- $365$: the delay Alice wants, in days.

A relative block lock has 16 bits, so the ceiling is 65,535 blocks, about 455 days; 52,560 fits. Because block times are random, “a year” means “about a year”.

The **types** do the safety work. Every fragment is typed as, for example, “pushes a nonzero value on success” (B) or “verifies and pushes nothing” (V). `or_d` demands that its first branch can be *dissatisfied* cleanly, leaving an exact zero. That is why the heir's witness is `<sig_H> <>`: the empty element is a deliberate, well-formed “no” for Alice's `CHECKSIG`, so `OP_IFDUP OP_NOTIF` steers execution into the timelocked branch. From the types, software can also compute the worst-case witness for every path: 154 weight units for Alice's path and 155 for the heir's, if signatures take their maximum 73 bytes. That makes fee estimates exact before any coin is locked.

::demo[descriptors-policy]

> [!ALICE] Alice sketches an inheritance plan
> Alice wants sole control of the savings day to day, yet doesn't want them lost forever if the worst happens. The policy `or(99@pk(A),1@and(pk(H),older(52560)))` says exactly that. Alice's wallet stores it as the descriptor `wsh(or_d(pk(A),and_v(v:pk(H),older(52560))))` with real xpubs in place of A and H. One subtlety: the clock starts when *each coin* confirms, so Alice must move (refresh) the coins at least once a year to keep the brother's branch locked. [[multisig]] turns this into a full custody design.

Taproot adds a second shape. `tr(K,{leaf1,leaf2})` puts a key-path spend on the outside and Miniscript leaves in a hidden tree; only the leaf actually used is revealed. Tapscript also replaces CHECKMULTISIG with `multi_a` (built on OP_CHECKSIGADD). [[taproot]] builds such trees.

### ⑤ Why it matters, and where things stand (Sept 2026)

- **Backups.** A seed plus a descriptor is a complete backup: keys plus the exact shape of the locks. For single-sig wallets that follow a standard path, the descriptor mostly saves guesswork. For multisig and Miniscript wallets it is essential.
- **Hardware wallets.** Signers increasingly *register* a descriptor (BIP388 “wallet policies” is a compact form designed for small screens). A registered device can prove that a change output really belongs to the same policy, a check you will see in [[psbt]].
- **Interoperability.** Because the line is standard text, a wallet created in one program can be watched in another and signed on hardware from a third vendor.
- **New syntax still arriving.** BIP390 defines `musig()` key expressions for MuSig2 aggregate keys, and BIP392 proposes `sp()` for silent payments (Draft). Support varies by wallet; check before relying on it.

## @analogy
A seed is a **key-cutting machine**. Given a number, it cuts a key. But a pile of keys doesn't tell you which doors they open, in which building, on which floor.

A descriptor is the **index card** you keep with the machine: “Use keys cut from pattern 84/0/0. They open the bc1q doors on Receiving Street, numbers 0 upward. The change goes to Change Street.” With the card, anyone you trust can find every door, even if they have never seen your house. The card ends with a **check code**, like the check digits in a bank account number: copy one character wrong and the code no longer fits, so nobody walks to the wrong street.

Miniscript is the **building's access rules**, written in a strict legal template instead of free prose: “Alice's key opens the vault at any time; Alice's brother's key opens it only after a year of silence.” Because the template is strict, an inspector (the wallet software) can prove there are no loopholes and knows in advance how much paperwork (witness bytes) each door requires.

The analogy breaks in one place. A real index card is harmless if a burglar reads it. A descriptor is not a key, so a thief can't spend with it, but it lists every address you will ever use. Losing it to a stranger costs you privacy, not coins.

## @misconceptions
- **“My 12 words are a complete backup.”** — They recreate the keys, not the locks. Standard single-sig wallets can often be found again by trying the usual paths; multisig, Miniscript, non-standard paths and passphrase wallets cannot be rebuilt without the descriptor (or all its xpubs and the exact template).
- **“A descriptor is as secret as my seed.”** — A normal descriptor contains only public keys: nobody can spend with it. It does reveal all your addresses and balances, so keep it private. The exception is a descriptor that contains `xprv` keys; treat that one exactly like a seed.
- **“The checksum makes a descriptor tamper-proof.”** — It detects accidental errors. Anyone, including malware, can compute a valid checksum for a modified line. Verify xpubs and fingerprints on your devices' screens.
- **“A zpub and an xpub are different keys.”** — They are the same key and chain code with a different 4-byte prefix. Descriptors use the plain xpub and state the script type in the function name.
- **“Miniscript needs a soft fork.”** — Miniscript is a disciplined way of writing *existing* Script. Every fragment compiles to opcodes that are valid today, so inheritance and decaying-multisig policies work on mainnet now.

## @takeaways
- A seed gives keys; a descriptor gives **keys + origin + branch + script template**, which is everything a wallet needs to find and spend its coins.
- The key origin `[fingerprint/path]` doesn't change any address; it tells signers which private key to use.
- The 8-character BIP380 checksum catches small typos and lets a random corruption through with probability about $2^{-40}$; it is error detection, not authentication.
- Miniscript turns a human policy into analyzable Script: types guarantee every branch can be satisfied, and the worst-case witness size is known before coins are locked.
- As of Sept 2026, Bitcoin Core wallets are descriptor-only; back up the descriptor next to the seed, especially for multisig.

## @quiz
1. Alice restores the 12 words in a new app and sees a balance of zero, although the coins sit at `bc1q…` addresses. What is the most likely cause?
   - [ ] The coins were stolen during the restore
   - [x] The app derives a different script template or path (for example `pkh` at `m/44'/…`), so it watches addresses that never received coins
   - [ ] The checksum is wrong, so the seed produces different keys
   - [ ] The app needs to download the whole blockchain before any key works
   > The seed gives the right keys, but the same key in another template (or at another path) yields completely different addresses. Choosing `wpkh` at `84h/0h/0h` brings the balance back; nothing was lost.
2. In `wpkh([0f8847fa/84h/0h/0h]xpub…/0/*)#8nfus8x2`, which part lets a hardware wallet find the private key it should sign with?
   - [ ] The checksum `#8nfus8x2`
   - [ ] The function name `wpkh`
   - [x] The key origin `[0f8847fa/84h/0h/0h]`
   - [ ] The wildcard `/*`
   > The origin says “this xpub is child 84h/0h/0h of the master key with fingerprint 0f8847fa”. The device checks the fingerprint against its own master key and derives the path. The origin doesn't affect addresses at all.
3. Someone retypes a descriptor from paper and writes `48h` instead of `84h`. What happens when they import it?
   - [ ] The wallet imports it and quietly shows different, empty addresses
   - [x] The checksum no longer matches, so the wallet refuses the line
   - [ ] The xpub's own Base58Check checksum catches it
   - [ ] Nothing, because the path is only a comment
   > The xpub's checksum covers only the xpub. The descriptor checksum covers every character, and the new text produces `#d6nqd6mj` instead of `#8nfus8x2`, so the import fails instead of silently creating the wrong wallet.
4. Alice holds two seeds of a 2-of-3 multisig. The descriptor was never saved, and the third cosigner's xpub is gone. Can Alice spend?
   - [ ] Yes: two signatures satisfy 2-of-3, so nothing else is needed
   - [ ] Yes, but only after a timelock expires
   - [x] No: the spend must reveal the witness script, which contains all three public keys, and Alice cannot rebuild it
   - [ ] No, because multisig always needs every seed
   > P2WSH commits to the hash of the full script. To spend, Alice must present that exact script plus two signatures. Without the third public key the script can't be reconstructed, which is why every cosigner should keep the descriptor.
5. Alice's policy compiles to `or_d(pk(ALICE),and_v(v:pk(HEIR),older(52560)))`. Which statement is true?
   - [ ] The heir can spend at any time, and Alice only after 52,560 blocks
   - [x] Alice can spend at any time; the heir can spend alone only once the coin is at least 52,560 blocks (about a year) old
   - [ ] Alice and the heir must both sign after one year
   - [ ] The coin becomes anyone-can-spend after one year
   > `or_d` tries Alice's `CHECKSIG` first. If Alice's signature is missing (an empty element), execution falls into the second branch, which needs the heir's signature and passes `OP_CHECKSEQUENCEVERIFY` only when the coin's relative age is at least 52,560 blocks.

## @further
- [BIP380: Output Script Descriptors, general operation](https://github.com/bitcoin/bips/blob/master/bip-0380.mediawiki) — key expressions, the checksum algorithm and its test vectors.
- [Bitcoin Core: descriptors.md](https://github.com/bitcoin/bitcoin/blob/master/doc/descriptors.md) — the reference with many worked examples.
- [Miniscript by Pieter Wuille](https://bitcoin.sipa.be/miniscript/) — the fragment table, type system and an online policy compiler.
- [Bitcoin Optech: output script descriptors](https://bitcoinops.org/en/topics/output-script-descriptors/) — history and newsletter coverage.
- [Bitcoin Optech: Miniscript](https://bitcoinops.org/en/topics/miniscript/) — how wallets adopted it.
- [BIP388: Wallet policies for descriptor wallets](https://github.com/bitcoin/bips/blob/master/bip-0388.mediawiki) — the compact form hardware wallets register.
- [Bitcoin Core 30.0 release notes](https://bitcoincore.org/en/releases/30.0/) — the end of legacy wallets and `migratewallet`.

## @next
A descriptor tells the online computer which coins are Alice's and how to unlock them. But the private keys should never touch that computer. How does an unsigned transaction travel to an offline hardware wallet, get checked and signed, and come back? [[psbt]] follows Alice's payment through that pipeline, byte by byte.
