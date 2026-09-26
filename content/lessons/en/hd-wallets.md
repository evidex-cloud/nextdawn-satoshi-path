---
id: hd-wallets
prereqs: bip39, elliptic-curves
demo: hd-wallets
---

# HD Wallets: One Seed Grows a Tree of Keys (BIP32)

## @hook
Early Bitcoin wallets had to be backed up again every hundred or so new addresses; today twelve words on one sheet of paper back up every address you will ever use. The secret is BIP32: one HMAC-SHA512 plus one elliptic-curve addition derives the next key from the last, and the public side can follow along without ever learning a private key. Only one specific mistake breaks that wall.

## @bridge
[[bip39]] turned twelve words into a 512-bit seed. But a wallet doesn't need one key; it needs thousands — ideally a fresh address for every payment received and a fresh one for every bit of change. This lesson shows how BIP32 deterministically grows a whole tree of keys from one seed, using the point addition and scalar multiplication from [[elliptic-curves]]. It keeps forging Key ① — Ownership, and it does something that wasn't possible before: it separates *seeing* from *spending*. How each position in the tree is numbered is the subject of the next lesson, [[derivation-paths]].

## @intuition
### Back up once, good forever

The earliest Bitcoin wallets were a “bag of random keys”: every time a new address was needed, a fresh independent private key was drawn. The keys had nothing to do with each other, so a backup file contained only the keys that existed **at the moment of the backup**.

> [!HISTORY] The backup that went stale
> Early Bitcoin-Qt pre-generated a “key pool” of 100 random keys and topped it up as they were used. That created a trap: last month's backup didn't contain the keys generated this month. If the computer died and you restored the old backup, your most recent coins were gone. “Back up your wallet again every so often” was standard advice at the time — and a common way people lost coins.

The fix is **determinism**: instead of drawing a new random number each time, use a fixed recipe that computes key 0, key 1, key 2, … from one seed. The recipe is public; the seed is secret. The same seed always yields the same sequence of keys, so **you back up the seed once**, and every key you will ever need is already “in there”.

BIP32 (proposed by Pieter Wuille in 2012) turned that idea into a **tree**, called a hierarchical deterministic wallet (HD wallet):

- **Deterministic:** the same seed always grows exactly the same tree;
- **Hierarchical:** every node can grow children of its own, forming levels such as purpose → coin → account → receive/change → address.

### A key-copying machine: chain code + HMAC

Every node in the tree holds two things: a **private key** $k$ (with public key $K = k \cdot G$), and a 32-byte random string called the **chain code** $c$.

To make child number $i$, feed “parent key + index $i$” into HMAC-SHA512, with the parent chain code as the HMAC key. Out come 64 bytes, split in two:

- the left half, $I_L$, is a 256-bit number that gets **added** to the parent private key to give the child private key;
- the right half, $I_R$, becomes the child's chain code, so the child can have children too.

Each child again has its own key and chain code, so the tree can grow without limit. No new randomness is involved anywhere: as long as the seed stays the same, every leaf stays the same.

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="Alice's key tree: hardened and normal edges, and where the zpub sits">
<rect x="20" y="130" width="80" height="32" rx="8" class="fx-hl"/><text x="60" y="151" text-anchor="middle" class="fx-t-b">m</text><text x="60" y="180" text-anchor="middle" class="fx-t-sm">master</text>
<rect x="125" y="130" width="80" height="32" rx="8" class="fx-box"/><text x="165" y="151" text-anchor="middle" class="fx-t-b">84'</text><text x="165" y="180" text-anchor="middle" class="fx-t-sm">purpose</text>
<rect x="230" y="130" width="80" height="32" rx="8" class="fx-box"/><text x="270" y="151" text-anchor="middle" class="fx-t-b">0'</text><text x="270" y="180" text-anchor="middle" class="fx-t-sm">coin</text>
<rect x="335" y="130" width="80" height="32" rx="8" class="fx-blue"/><text x="375" y="151" text-anchor="middle" class="fx-t-b">0'</text><text x="375" y="180" text-anchor="middle" class="fx-t-sm">account · zpub</text>
<line x1="100" y1="146" x2="125" y2="146" class="fx-line-hl"/><line x1="205" y1="146" x2="230" y2="146" class="fx-line-hl"/><line x1="310" y1="146" x2="335" y2="146" class="fx-line-hl"/>
<rect x="455" y="62" width="80" height="32" rx="8" class="fx-box"/><text x="495" y="83" text-anchor="middle" class="fx-t-b">0 receive</text>
<rect x="455" y="208" width="80" height="32" rx="8" class="fx-box"/><text x="495" y="229" text-anchor="middle" class="fx-t-b">1 change</text>
<path d="M415,146 C435,146 435,78 455,78" class="fx-line-blue"/><path d="M415,146 C435,146 435,224 455,224" class="fx-line-blue"/>
<rect x="562" y="20" width="126" height="30" rx="6" class="fx-ok"/><text x="625" y="40" text-anchor="middle" class="fx-mono">0 · bc1qt4ym…</text>
<rect x="562" y="63" width="126" height="30" rx="6" class="fx-ok"/><text x="625" y="83" text-anchor="middle" class="fx-mono">1 · bc1q2ahc…</text>
<rect x="562" y="106" width="126" height="30" rx="6" class="fx-box2"/><text x="625" y="126" text-anchor="middle" class="fx-mono">2 · bc1qv3n0…</text>
<rect x="562" y="208" width="126" height="30" rx="6" class="fx-box2"/><text x="625" y="228" text-anchor="middle" class="fx-mono">0 · bc1qnrg5…</text>
<path d="M535,78 C548,78 548,35 562,35" class="fx-line-blue"/><line x1="535" y1="78" x2="562" y2="78" class="fx-line-blue"/><path d="M535,78 C548,78 548,121 562,121" class="fx-line-blue"/><line x1="535" y1="224" x2="562" y2="223" class="fx-line-blue"/>
<line x1="437" y1="12" x2="437" y2="262" class="fx-line fx-dash"/>
<text x="228" y="30" text-anchor="middle" class="fx-t-hl">orange = hardened: private key required</text>
<text x="228" y="50" text-anchor="middle" class="fx-t-blue">blue = normal: a public key suffices</text>
<text x="445" y="286" class="fx-t-sm">right of the dashed line: the zpub alone computes it all</text>
</svg>
<figcaption>Figure 1 · Alice's key tree (real addresses). Alice's two coins sit at receive indexes 0 and 1 (80,000 and 45,000 sats); the change from the payment to Bob lands at change index 0. Above the account node every edge is hardened; below it, every edge is normal.</figcaption>
</figure>

### The clever part: the public side can grow too

A child private key is the parent key plus a number: $k_i = k_{\text{par}} + I_L$. Multiply both sides by the generator $G$ and you get the child public key: $K_i = K_{\text{par}} + I_L \cdot G$.

The key point: for a **normal** child, $I_L$ is computed from the parent's **public** key and chain code, neither of which is secret. So anyone holding the pair “parent public key + parent chain code” can compute every child's public key and address — but not a single private key. That pair, packaged together, is an **extended public key** (usually written xpub; the variant Alice's wallet exports is called a zpub).

This lets a wallet split into two halves:

- the **spending half** (private keys) lives on an offline hardware wallet;
- the **watching half** (the extended public key) lives on a phone, in accounting software, or on a shop's server, where it can make a fresh address for every customer and see every incoming payment — yet cannot move a single sat.

> [!THINK] Alice gives the account's zpub to an accounting app. What can the app do, and what can't it?
> Consider in turn: seeing Alice's balance, creating new receive addresses, signing a payment, deriving a hardened (') child.
> ---
> It **can** compute every past and future receive and change address of that account, so it sees the 80,000-sat and 45,000-sat coins and can hand out new receive addresses on Alice's behalf. It **cannot** sign, because it holds no private key, and it **cannot** derive hardened children, because hardened derivation feeds the parent private key into HMAC. The price is privacy: the app now knows everything that account ever does.

## @mechanics
### ① From seed to master key

BIP32's first step turns the seed from BIP39 into the root of the tree:

$$
\begin{gathered}
I = \text{HMAC-SHA512}\big(\text{key} = \text{“Bitcoin seed”},\ \text{data} = \text{seed}\big), \\
k_m = I_L,\quad c_m = I_R
\end{gathered}
$$

- $\text{“Bitcoin seed”}$: a fixed ASCII string used as the HMAC key, acting as a domain separator;
- $\text{seed}$: the 64-byte seed from BIP39 (BIP32 itself accepts 16 to 64 bytes);
- $I_L$, $I_R$: the left and right 32 bytes of the 64-byte output;
- $k_m$: the master private key; $c_m$: the master chain code.

> [!EXAMPLE] The root of Alice's tree
> seed = `3c15244f…628ee299`. The left half of HMAC-SHA512, $I_L$ = `063638d5…8b66268a`, is the master private key $k_m$; the right half is $c_m$ = `146baab3…09762dce`.
> The master public key $K_m = k_m \cdot G$ = `03126dcf…fb65ad5b`, and the first 4 bytes of its HASH160 are `0f8847fa` — Alice's **master fingerprint**, which you already met in the [[bip39]] demo.

If $I_L = 0$ or $I_L \ge n$ (the curve order), the seed is rejected. $n$ is only about $4.3 \times 10^{38}$ below $2^{256}$, so the chance is below $2^{-127}$; it has never happened in practice.

### ② Child private keys (CKDpriv): normal and hardened

Each child is identified by a 32-bit **index** $i$, and the index space is split in two: $0$ to $2^{31}-1$ are **normal** children; $2^{31}$ to $2^{32}-1$ are **hardened** children, conventionally written $i'$ to mean $i + 2^{31}$. The two differ only in the data fed to HMAC:

$$
\begin{gathered}
I = \text{HMAC-SHA512}\big(c_{\text{par}},\ \text{data}\big), \\
\text{data} = \begin{cases} \texttt{0x00} \,\|\, k_{\text{par}} \,\|\, \text{ser}_{32}(i) & i \ge 2^{31}\ \text{(hardened)} \\ K_{\text{par}} \,\|\, \text{ser}_{32}(i) & i < 2^{31}\ \text{(normal)} \end{cases}
\end{gathered}
$$

$$
k_i = (I_L + k_{\text{par}}) \bmod n, \qquad c_i = I_R
$$

- $c_{\text{par}}$: the parent chain code, used as the HMAC key;
- $k_{\text{par}}$: the parent private key (32 bytes), prefixed with `0x00` to make 33 bytes;
- $K_{\text{par}}$: the parent public key in compressed form (33 bytes, starting `02`/`03`);
- $\text{ser}_{32}(i)$: the index as 4 big-endian bytes;
- $n$: the order of the secp256k1 group, about $1.16 \times 10^{77}$;
- $k_i$, $c_i$: the child private key and child chain code.

<figure>
<svg viewBox="0 0 700 240" role="img" aria-label="One child-key derivation: inputs, HMAC-SHA512, outputs">
<defs><marker id="hd-wallets-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="180" height="48" rx="8" class="fx-purple"/><text x="110" y="41" text-anchor="middle" class="fx-t-b">parent chain code c_par</text><text x="110" y="59" text-anchor="middle" class="fx-t-sm">used as the HMAC key</text>
<rect x="20" y="88" width="180" height="48" rx="8" class="fx-blue"/><text x="110" y="109" text-anchor="middle" class="fx-t-b">hardened: 0x00 ‖ k_par</text><text x="110" y="127" text-anchor="middle" class="fx-t-sm">normal: K_par (public)</text>
<rect x="20" y="156" width="180" height="48" rx="8" class="fx-box"/><text x="110" y="177" text-anchor="middle" class="fx-t-b">index i (4 bytes)</text><text x="110" y="195" text-anchor="middle" class="fx-t-sm">hardened: i ≥ 2³¹</text>
<rect x="265" y="72" width="150" height="80" rx="10" class="fx-hl"/><text x="340" y="106" text-anchor="middle" class="fx-t-b">HMAC-SHA512</text><text x="340" y="128" text-anchor="middle" class="fx-t-sm">64-byte output</text>
<line x1="200" y1="44" x2="262" y2="92" class="fx-line" marker-end="url(#hd-wallets-en-ah2)"/>
<line x1="200" y1="112" x2="262" y2="112" class="fx-line" marker-end="url(#hd-wallets-en-ah2)"/>
<line x1="200" y1="180" x2="262" y2="134" class="fx-line" marker-end="url(#hd-wallets-en-ah2)"/>
<rect x="480" y="30" width="200" height="54" rx="8" class="fx-ok"/><text x="580" y="53" text-anchor="middle" class="fx-t-b">I_L: left 32 bytes</text><text x="580" y="73" text-anchor="middle" class="fx-t-sm">k_i = (I_L + k_par) mod n</text>
<rect x="480" y="140" width="200" height="54" rx="8" class="fx-purple"/><text x="580" y="163" text-anchor="middle" class="fx-t-b">I_R: right 32 bytes</text><text x="580" y="183" text-anchor="middle" class="fx-t-sm">= child chain code c_i</text>
<line x1="415" y1="100" x2="477" y2="62" class="fx-line" marker-end="url(#hd-wallets-en-ah2)"/>
<line x1="415" y1="124" x2="477" y2="162" class="fx-line" marker-end="url(#hd-wallets-en-ah2)"/>
<text x="350" y="228" text-anchor="middle" class="fx-t-sm">public side: K_i = I_L·G + K_par (normal children only, whose inputs are all public)</text>
</svg>
<figcaption>Figure 2 · One CKD step. Hardened and normal differ only in the middle input: hardened feeds the parent private key into HMAC, normal feeds only the parent public key.</figcaption>
</figure>

> [!EXAMPLE] Computing the key to Alice's 80,000-sat coin
> The parent is the receive chain `m/84'/0'/0'/0`: $k_{\text{par}}$ = `6e924f81…52de32d6`, $K_{\text{par}}$ = `022234fa…4363d0f5`.
> For normal child $i = 0$: data = $K_{\text{par}} \,\|$ `00000000`, and HMAC gives $I_L$ = `a0d4068a…36a4252e`.
> The sum exceeds $n$, so $\bmod n$ wraps it around once: $k_0$ = `0f66560b…b94c16c3`.
> Its public key `02945066…5415665e` gives exactly the address `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7`.

::demo[hd-wallets-ckd]

If some index yields $I_L \ge n$ or $k_i = 0$, that child is invalid and the wallet skips to $i+1$; the probability is again below $2^{-127}$. Each step costs just one HMAC and one scalar multiplication — about 2 milliseconds in this page's JavaScript.

### ③ Public derivation (CKDpub) and the extended public key

For normal children, you can compute the child public key without knowing any private key:

$$
K_i = I_L \cdot G + K_{\text{par}} \qquad (i < 2^{31})
$$

- $I_L$: the left half of the HMAC computed from $c_{\text{par}}$ and $K_{\text{par}}$ — all public data;
- $G$: the secp256k1 generator;
- $K_{\text{par}}$, $K_i$: the parent and child public keys.

Why does it agree with the private side? Because scalar multiplication is linear over addition ([[elliptic-curves]]):

$$
k_i \cdot G = (I_L + k_{\text{par}}) \cdot G = I_L \cdot G + k_{\text{par}} \cdot G = I_L \cdot G + K_{\text{par}}
$$

The $\bmod n$ doesn't change anything, because $n \cdot G$ is the point at infinity: going around extra times lands on the same point.

> [!EXAMPLE] Finding Alice's coin with only the zpub
> From Alice's zpub, take the account public key `025e6626…0e90cd235` and chain code `29272570…07415828`. Derive normal child `0` (the receive chain), then its child `0`, and you get the public key `02945066…5415665e` — identical to the private-side result above, so the address is again `bc1qt4ym…awv7`. No private key was touched at any point.

So an extended public key $(K, c)$ can derive **every normal descendant** below it, but it:

- cannot derive **hardened** children, which need $k_{\text{par}}$;
- cannot sign anything, since it contains no private key.

Typical uses: watch-only wallets; shop servers that create a fresh address for every invoice; the phone or desktop app paired with a hardware wallet, which shows balances and builds transactions, then hands them to the device to sign ([[psbt]]); and multisig coordinators that collect each cosigner's extended public key ([[multisig]]).

> [!WARN] Don't hand out an extended public key casually
> It can't spend, but it sees everything: whoever holds Alice's account zpub can list **every** past and future address of that account, and see every balance and transaction in it. Treat it as privacy-sensitive. And as the next section shows, if it ever leaks together with a single child private key, privacy is no longer the only problem.

### ④ A dangerous combination: xpub + one normal child private key

> [!THINK] Mallory holds Alice's account zpub and, from a carelessly exported backup, the single child private key at `…/0/0`. What else can Mallory compute?
> Look again at $k_i = (I_L + k_{\text{par}}) \bmod n$. Which of these quantities does Mallory know?
> ---
> All of them except $k_{\text{par}}$. $I_L$ depends only on the public $c_{\text{par}}$, $K_{\text{par}}$ and $i$, so it can be computed from the zpub, and $k_i$ has leaked. One subtraction yields the parent private key. Repeat once more and Mallory has the whole account's private key.

Rearrange the CKDpriv equation:

$$
k_{\text{par}} = (k_i - I_L) \bmod n
$$

- $k_i$: the leaked normal child private key;
- $I_L$: the HMAC left half, recomputed from $c_{\text{par}}$, $K_{\text{par}}$ (both in the extended public key) and the index $i$;
- $k_{\text{par}}$: the parent private key, recovered.

> [!EXAMPLE] Two subtractions take the whole account
> Step 1: $k_{/0} = k_{/0/0} - I_L$ = `0f66560b…` − `a0d4068a…` (mod $n$) = `6e924f81…52de32d6`, the receive chain's private key (check: times $G$ it equals `022234fa…`, as derived from the zpub).
> Step 2: from the account chain code and account public key, child `0` has $I_L$ = `b0a5ce72…d72fc8ad`, so the account private key is `bdec810e…4be4ab6a`.
> Now Mallory can compute every private key in the account: the 45,000 sats at `…/0/1`, all future change — everything is exposed.

::demo[hd-wallets-leak]

But Mallory stops at the account level. The account index is $0'$, and its $I_L$ comes from $\text{HMAC}(c, \texttt{0x00} \,\|\, k \,\|\, \ldots)$: to compute it you need the level above's private key first, which is circular. Hence:

- **Hardened derivation is a firewall.** Standard paths make purpose, coin and account all hardened, so a leak burns at most one account; the master key and other accounts stay safe.
- **Normal derivation is what makes watching possible.** The bottom two levels (receive/change and address index) must be normal so that the account zpub can produce addresses.
- **Practical rule:** once a wallet's extended public key is out there, never export any single child private key from it. Incidentally, Bitcoin Core 30.0 removed commands such as `dumpprivkey`, which exported single private keys, together with legacy wallets.

### ⑤ Fingerprints and the 78-byte extended-key format

Every node has a 4-byte **fingerprint**: the first 4 bytes of the HASH160 of its public key. It is a cheap name tag: PSBTs and descriptors write `[0f8847fa/84h/0h/0h]` to say “this key comes from the master key with fingerprint 0f8847fa, along this path”, which is how a hardware wallet recognizes the inputs it should sign (see [[psbt]] and [[descriptors]]). A fingerprint is only 32 bits, so two different keys share one with probability $2^{-32}$; it is a hint, not a proof.

An extended key always serializes to 78 bytes:

$$
\underbrace{4}_{\text{version}} + \underbrace{1}_{\text{depth}} + \underbrace{4}_{\text{parent fp}} + \underbrace{4}_{\text{index}} + \underbrace{32}_{\text{chain code}} + \underbrace{33}_{\text{key}} = 78\ \text{bytes}
$$

- version: sets the Base58 prefix, e.g. `0x0488B21E` for xpub and `0x0488ADE4` for xprv;
- depth: how many levels below the master key (the master is 0);
- parent fingerprint: the parent node's fingerprint (`00000000` for the master);
- index: which child of its parent this node is, with the top bit set if hardened;
- chain code: 32 bytes;
- key: a 33-byte public key, or `0x00` plus a 32-byte private key.

Append a 4-byte SHA256d checksum and encode in Base58, and you get 111 characters.

<figure>
<svg viewBox="0 0 700 190" role="img" aria-label="The fields of Alice's zpub, decoded">
<text x="45" y="40" text-anchor="middle" class="fx-t-sm">version</text><text x="100" y="40" text-anchor="middle" class="fx-t-sm">depth</text><text x="155" y="40" text-anchor="middle" class="fx-t-sm">parent fp</text><text x="225" y="40" text-anchor="middle" class="fx-t-sm">index</text><text x="350" y="40" text-anchor="middle" class="fx-t-sm">chain code (32)</text><text x="535" y="40" text-anchor="middle" class="fx-t-sm">public key (33)</text><text x="660" y="40" text-anchor="middle" class="fx-t-sm">checksum</text>
<rect x="10" y="50" width="70" height="36" rx="4" class="fx-hl"/><text x="45" y="73" text-anchor="middle" class="fx-mono">04b24746</text>
<rect x="80" y="50" width="40" height="36" rx="4" class="fx-box"/><text x="100" y="73" text-anchor="middle" class="fx-mono">03</text>
<rect x="120" y="50" width="70" height="36" rx="4" class="fx-box2"/><text x="155" y="73" text-anchor="middle" class="fx-mono">89c3e12f</text>
<rect x="190" y="50" width="70" height="36" rx="4" class="fx-box"/><text x="225" y="73" text-anchor="middle" class="fx-mono">80000000</text>
<rect x="260" y="50" width="180" height="36" rx="4" class="fx-purple"/><text x="350" y="73" text-anchor="middle" class="fx-mono">29272570…07415828</text>
<rect x="440" y="50" width="190" height="36" rx="4" class="fx-blue"/><text x="535" y="73" text-anchor="middle" class="fx-mono">025e6626…0e90cd235</text>
<rect x="630" y="50" width="60" height="36" rx="4" class="fx-box2"/><text x="660" y="73" text-anchor="middle" class="fx-mono">d4c0…</text>
<text x="45" y="104" text-anchor="middle" class="fx-t-sm">4</text><text x="100" y="104" text-anchor="middle" class="fx-t-sm">1</text><text x="155" y="104" text-anchor="middle" class="fx-t-sm">4</text><text x="225" y="104" text-anchor="middle" class="fx-t-sm">4</text><text x="350" y="104" text-anchor="middle" class="fx-t-sm">32</text><text x="535" y="104" text-anchor="middle" class="fx-t-sm">33</text><text x="660" y="104" text-anchor="middle" class="fx-t-sm">4</text>
<text x="20" y="136" class="fx-t">version 04b24746 → prefix “zpub”; depth 3 = m/84'/0'/0'; index 0x80000000 = 0' (hardened)</text>
<text x="20" y="162" class="fx-t">parent fp 89c3e12f = fingerprint of m/84'/0'; 78 + 4 bytes → Base58 → 111 characters</text>
<text x="20" y="182" class="fx-t-sm">zpub6rL2YEWrrbKrYUwKRcM4EfhRxN148rYyjhNu6BRe7HTxqLMF8QQ8KwjQ4YcE…h12Ay</text>
</svg>
<figcaption>Figure 3 · Alice's zpub taken apart. The 4-byte version is why it starts with “zpub”; the key data after it is identical to the same node's xpub.</figcaption>
</figure>

xpub, ypub and zpub differ **only in the version bytes**; the key data inside is identical. ypub and zpub are a later convention (SLIP-132) whose prefix hints “please make P2SH-P2WPKH / P2WPKH addresses”. The xpub form of Alice's account node is `xpub6CfVvuB2…`; decoded, it differs from the zpub only in the first 4 bytes. This “script type in the prefix” habit is fading: descriptors ([[descriptors]]) state the script type and path explicitly and use plain xpubs, and Taproot's BIP86 uses plain xpubs too.

Note also that an extended key **doesn't record its full path**: it only knows its depth, which child of its parent it is, and its parent's fingerprint. To restore a wallet from an xpub you still need to know which path it came from and which kind of address to make — exactly the topic of the next lesson, [[derivation-paths]].

### ⑥ Why this design carries today's wallets

Looking back, BIP32 solved three big problems with two small tricks:

| Problem | BIP32's answer |
|---|---|
| Backups go stale | Determinism: one seed yields every key, so back up once |
| Watching requires the private keys | The linearity of normal derivation, $K_i = I_L G + K_{\text{par}}$: an extended public key can watch but not spend |
| One leaked key sinks everything | Hardened derivation: a leak is confined to one account (or subtree) |

Almost every Bitcoin wallet today is built on BIP32: hardware wallets export only account-level extended public keys, and phone and desktop apps manage addresses from them; Bitcoin Core's descriptor wallets keep extended private keys internally and derive along the paths in their descriptors; multisig and Taproot wallets organize their keys in the same kind of tree.

It also has clear limits: an extended key doesn't state its script type; a leaked extended public key exposes an account's whole history; and a leaked normal child key together with the extended public key loses the whole account. Understand those three and you understand most of the “why is it designed this way?” in wallet software.

## @analogy
Think of an extended public key as **a padlock factory**.

Alice's key ring (the private side) opens every lock Alice owns. Alice can hand a padlock factory (the zpub) to the online shop Alice runs: for every customer the factory stamps out a new, open padlock with the next serial number (a receive address), and the customer snaps coins inside it. The factory can make endless locks but not a single key; the shop owner can count how many coins sit inside the locks but can't take any out. And because the key ring and the factory follow the same blueprint, padlock number 37 is always opened by key number 37, with nobody needing to register anything in advance.

Above the factory are higher workshops (purpose, coin, account) separated by fire doors (hardened derivation): the factory's blueprint only looks downward and can't see the workshops above.

One part of the analogy needs correcting. In the real world, one key plus a factory blueprint doesn't let you rebuild every key; in BIP32 it does: a normal child key plus the extended public key gives the level above's private key by one subtraction. That is why the fire door must sit at the account level — and why, in a wallet whose xpub is out there, no single key may ever leak on its own.

## @misconceptions
- **“Each address's private key has to be backed up separately.”** — No. Every key in an HD wallet can be recomputed from the seed, so backing up the seed (the recovery phrase) is enough. That is exactly why BIP32 replaced the key pool.
- **“A leaked extended public key only hurts privacy; the coins are perfectly safe.”** — True while it leaks alone. But if any normal child private key in the same account leaks too, one subtraction recovers the parent key and the whole account can be emptied.
- **“Hardened is safer, so make every level hardened.”** — Then the extended public key could derive no addresses at all, and watch-only wallets, shop servers and hardware-wallet companion apps would all stop working. The standard is hardened on top and normal below, each where it fits.
- **“The chain code is optional random padding.”** — The chain code is precisely what separates an extended public key from a plain public key. Without it, anyone who ever saw one of your public keys could derive all of its children.
- **“An xpub is just an encrypted private key.”** — No. An xpub is a public key plus a chain code and contains no private-key information at all; an xprv is the one that holds a private key.
- **“An HD wallet will eventually run out of addresses.”** — Each chain has $2^{31} \approx 2.1$ billion normal indexes, and there are $2^{31}$ accounts. Running out is not a real concern.

## @takeaways
- An HD wallet deterministically derives a whole tree of keys from one seed; the master key comes from $\text{HMAC-SHA512}(\text{“Bitcoin seed”}, \text{seed})$, so you back up once.
- Each derivation step: $I = \text{HMAC-SHA512}(c_{\text{par}}, \text{data})$, $k_i = (I_L + k_{\text{par}}) \bmod n$, $c_i = I_R$.
- Normal children can be derived from public data alone: $K_i = I_L \cdot G + K_{\text{par}}$. An extended public key (public key + chain code) sees every address but can't spend or derive hardened children.
- Extended public key + any normal child private key ⇒ parent private key, $k_{\text{par}} = k_i - I_L$. Hardened levels confine the damage to one account.
- An extended key is 78 bytes: version, depth, parent fingerprint, index, chain code, key. xpub/ypub/zpub differ only in version bytes, and a fingerprint is a key's 4-byte name tag.

## @quiz
1. When making the master key from a seed, what are the two halves of the 64-byte HMAC-SHA512 output used for?
   - [ ] The first 32 bytes are the master public key, the last 32 the master private key
   - [x] The first 32 bytes are the master private key, the last 32 the master chain code
   - [ ] The two halves are XORed to form the master private key
   - [ ] The first 32 bytes are the first address, the last 32 a checksum
   > $k_m = I_L$ and $c_m = I_R$. The master public key isn't in the output at all; it is computed as $k_m \cdot G$.
2. An accounting app has only Alice's account zpub. Which of these can it do?
   - [ ] Sign a transaction paying Bob
   - [ ] Derive the hardened child `…/0'`
   - [x] Compute the 50th future receive address of Alice's account
   - [ ] Work out Alice's master private key
   > Normal derivation needs only the public key and chain code, so any receive index is within reach. Signing needs a private key, hardened derivation needs the parent private key, and climbing upward from a zpub is impossible.
3. Mallory obtains Alice's account zpub and the single child private key at `…/0/5`. What is the worst outcome?
   - [ ] Only the coins at `…/0/5` are at risk
   - [x] Every address in that account is at risk, but the master key and other accounts remain safe
   - [ ] Alice's master key and every account under it are compromised
   - [ ] Nothing, because the zpub contains no private keys
   > Two rounds of $k_{\text{par}} = k_i - I_L$ climb from `…/0/5` to the account key, exposing the whole account. The account level is hardened ($0'$), so going higher would require the private key above it, and the climb stops there.
4. Why do normal children satisfy $K_i = I_L \cdot G + K_{\text{par}}$?
   - [ ] Because HMAC-SHA512's output is itself a point on the curve
   - [x] Because $k_i = I_L + k_{\text{par}}$, and scalar multiplication is linear: $(a+b)G = aG + bG$
   - [ ] Because the chain codes cancel out on both sides
   - [ ] It is only an approximation that occasionally fails
   > Multiply both sides by $G$: $k_i G = I_L G + k_{\text{par}} G = I_L G + K_{\text{par}}$. It is an exact identity, and the $\bmod n$ doesn't affect it because $nG$ is the point at infinity.
5. Why do standard paths make the account level hardened but the address index normal?
   - [ ] Hardened derivation is faster to compute
   - [ ] Normal derivation produces shorter addresses
   - [x] The hardened level blocks the “extended public key + child key” climb, and the normal levels let the account's extended public key produce addresses
   - [ ] It's just historical habit with no security reason
   > Each kind of derivation has a cost: hardened isolates leaks but needs the private key; normal lets watch-only wallets work but carries the climb-back risk. Standard paths put each where it fits best.
6. How does Alice's zpub differ from the xpub of the same node?
   - [ ] The zpub additionally stores the private key
   - [ ] The zpub uses a different elliptic curve
   - [x] Only the first 4 version bytes differ; the key data is identical
   - [ ] The zpub is the xpub hashed once more
   > The version bytes only change the Base58 prefix, as a hint to make P2WPKH addresses. Depth, parent fingerprint, index, chain code and public key are all the same.

## @further
- [BIP32, the specification](https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki) — the CKD formulas, the serialization format, a security discussion and test vectors.
- [learnmeabitcoin: Extended Keys](https://learnmeabitcoin.com/technical/keys/hd-wallets/extended-keys/) — xpubs and xprvs explained with diagrams and calculators.
- [Bitcoin Wiki: Deterministic wallet](https://en.bitcoin.it/wiki/Deterministic_wallet) — how early deterministic wallets evolved into BIP32.
- [SLIP-132: extended key version bytes](https://github.com/satoshilabs/slips/blob/master/slip-0132.md) — the registry of ypub, zpub and other prefixes.
- [Mastering Bitcoin, 3rd edition](https://github.com/bitcoinbook/bitcoinbook) — its wallet chapter covers BIP32/39/44 together; free and open source.

## @next
Alice's coin sits at `m/84'/0'/0'/0/0`. But why 84'? And why do some people restore their recovery phrase, see a zero balance, and yet haven't lost a single coin? The next lesson, [[derivation-paths]], reads that path one segment at a time.
