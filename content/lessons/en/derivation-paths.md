---
id: derivation-paths
prereqs: hd-wallets, address-types
demo: derivation-paths
---

# Derivation Paths: Every Part of m/84'/0'/0'/0/0

## @hook
`m/84'/0'/0'/0/0` looks like line noise, but it is a street address: purpose, coin, account, receive or change, and which address. Learn to read it and you'll understand why the same recovery phrase can show two different balances in two wallets — and how to bring “vanished” coins back.

## @bridge
[[hd-wallets]] gave us a tree of keys where every node has $2^{32}$ branches and the tree can grow forever. With a tree that big, wallets have to agree on which branch holds which keys. This lesson reads the five-level street address defined by BIP44, and how BIP49, 84 and 86 tie it to the address types of [[address-types]]. It is still Key ① — Ownership: get the seed right but the path wrong and the wallet can't find your keys; the coins stay on-chain, but you can't spend them. Later, [[descriptors]] will write the path and script type out plainly in a single line, and [[multisig]] uses a dedicated multisig path.

## @intuition
### A tree this big needs street addresses

An HD seed can derive more keys than anyone will ever use: every node has about 4.3 billion children, and each of those has 4.3 billion more. Yet a typical wallet uses only twenty or thirty of them.

Here's the problem: Alice received coins in wallet A and later wants to restore in wallet B. Wallet B takes Alice's twelve words and computes the root of the tree. Then what? It needs to know which branch wallet A put the keys on. Otherwise it's like holding a master key to a 4.3-billion-floor building without knowing your floor or your door.

BIP44 (2014) gave the answer: every wallet numbers its keys with the same five-level structure. Read left to right, here is the street address of Alice's 80,000-sat coin:

<figure>
<svg viewBox="0 0 700 232" role="img" aria-label="The six parts of the derivation path m/84'/0'/0'/0/0">
<line x1="115" y1="56" x2="425" y2="56" class="fx-line-hl"/><text x="270" y="44" text-anchor="middle" class="fx-t-hl">hardened ': private key needed to go down</text>
<line x1="445" y1="56" x2="645" y2="56" class="fx-line-blue"/><text x="545" y="44" text-anchor="middle" class="fx-t-blue">normal: the zpub can derive</text>
<rect x="35" y="70" width="60" height="42" rx="8" class="fx-box2"/><text x="65" y="97" text-anchor="middle" class="fx-t-b">m</text>
<rect x="115" y="70" width="90" height="42" rx="8" class="fx-hl"/><text x="160" y="97" text-anchor="middle" class="fx-t-b">84'</text>
<rect x="225" y="70" width="90" height="42" rx="8" class="fx-hl"/><text x="270" y="97" text-anchor="middle" class="fx-t-b">0'</text>
<rect x="335" y="70" width="90" height="42" rx="8" class="fx-hl"/><text x="380" y="97" text-anchor="middle" class="fx-t-b">0'</text>
<rect x="445" y="70" width="90" height="42" rx="8" class="fx-blue"/><text x="490" y="97" text-anchor="middle" class="fx-t-b">0</text>
<rect x="555" y="70" width="90" height="42" rx="8" class="fx-blue"/><text x="600" y="97" text-anchor="middle" class="fx-t-b">0</text>
<text x="105" y="97" text-anchor="middle" class="fx-t-sm">/</text><text x="215" y="97" text-anchor="middle" class="fx-t-sm">/</text><text x="325" y="97" text-anchor="middle" class="fx-t-sm">/</text><text x="435" y="97" text-anchor="middle" class="fx-t-sm">/</text><text x="545" y="97" text-anchor="middle" class="fx-t-sm">/</text>
<text x="65" y="134" text-anchor="middle" class="fx-t-b">root</text><text x="160" y="134" text-anchor="middle" class="fx-t-b">purpose</text><text x="270" y="134" text-anchor="middle" class="fx-t-b">coin type</text><text x="380" y="134" text-anchor="middle" class="fx-t-b">account</text><text x="490" y="134" text-anchor="middle" class="fx-t-b">chain</text><text x="600" y="134" text-anchor="middle" class="fx-t-b">index</text>
<text x="65" y="154" text-anchor="middle" class="fx-t-sm">master key</text><text x="160" y="154" text-anchor="middle" class="fx-t-sm">BIP84 → bc1q</text><text x="270" y="154" text-anchor="middle" class="fx-t-sm">bitcoin mainnet</text><text x="380" y="154" text-anchor="middle" class="fx-t-sm">first account</text><text x="490" y="154" text-anchor="middle" class="fx-t-sm">0 = receive</text><text x="600" y="154" text-anchor="middle" class="fx-t-sm">first address</text>
<line x1="435" y1="30" x2="435" y2="172" class="fx-line fx-dash"/>
<text x="435" y="190" text-anchor="middle" class="fx-t-sm">the account-level extended public key (zpub) hangs on this dashed line</text>
<text x="350" y="220" text-anchor="middle" class="fx-mono">→ bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7</text>
</svg>
<figcaption>Figure 1 · A standard path has five levels. The first three (orange) are hardened and decide “which kind, which coin, which account”; the last two (blue) are normal and decide “receive or change, and which one”. Alice's 80,000 sats sit at this address.</figcaption>
</figure>

You read it like a postal address — country, city, street, building, apartment — each level narrower than the last:

- **m**: the root, i.e. the master key computed from the twelve words;
- **84'**: the purpose. 84 means “this branch follows BIP84”, which makes native SegWit addresses starting with `bc1q`;
- **0'**: the coin type. 0 is bitcoin mainnet, 1 is testnet;
- **0'**: the account. The first account, like the first sub-account at a bank;
- **0**: the chain (called “change”). 0 is for addresses you give out to receive payments, 1 for change you send back to yourself;
- **0**: the index. Which address on this chain, counting from 0.

The three levels with an apostrophe `'` use **hardened** derivation; the others use **normal** derivation ([[hd-wallets]]). The dividing line falls exactly between account and chain: the account-level zpub can derive everything below it and nothing above.

### Same words, different branches

Take Alice's same twelve words and change just the first level: you land on an entirely different branch with an entirely different first address (all computed for real):

| Path | Address type | Alice's first address on this branch |
|---|---|---|
| `m/44'/0'/0'/0/0` | Legacy P2PKH | `1CqzJ4Z5ZH4K7odsWWYA9tKzKzGf3nsfpV` |
| `m/49'/0'/0'/0/0` | Nested SegWit | `3QBHuMzhPi1V9rx94js4dR9ZftY1dRW3kA` |
| `m/84'/0'/0'/0/0` | Native SegWit | `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7` |
| `m/86'/0'/0'/0/0` | Taproot | `bc1pzdj5vhzu2antk4ku8mzfzvu2dxxyvyyerutf9z0w8fcq7pw2quvqft9are` |

Alice's coins are only on the third row. A wallet that only looks at the first row can scan every `1…` address it likes and still find nothing.

> [!THINK] Alice types the twelve words into an old wallet app that only supports BIP44. It shows a balance of zero. Are Alice's coins lost?
> Ask yourself: where are the coins, and where is the app looking?
> ---
> No. The coins are still on-chain, locked in `bc1q…` addresses on the 84' branch. The old app only searches the 44' branch for `1…` addresses, so of course nothing matches. The fix is to use a wallet that supports BIP84, or to switch the app's advanced settings to 84' / native SegWit. What Alice must not do is panic and go looking for an online “recovery service” — and the words must never be given to anyone.

## @mechanics
### ① BIP44's five levels

BIP44 writes every path as:

`m / purpose' / coin_type' / account' / change / address_index`

The first three levels are hardened and the last two normal. In the computation, a hardened index is a 32-bit integer of at least $2^{31}$:

$$
i' = i + 2^{31}
$$

- $i$: the index people see, such as 84;
- $2^{31} = 2{,}147{,}483{,}648$: where hardened indexes start, i.e. the top bit of a 32-bit integer;
- $i'$: the number that actually goes into HMAC and into extended keys.

> [!EXAMPLE] What 84' and 0' really are
> $84' = 84 + 2{,}147{,}483{,}648 = 2{,}147{,}483{,}732$, or `0x80000054` in hex.
> $0' = 2{,}147{,}483{,}648$ = `0x80000000`. When we took Alice's zpub apart in the last lesson, its index field was exactly `80000000`: that node is child $0'$ of its parent.
> The apostrophe is sometimes written `h`, as in `84h`, with exactly the same meaning; descriptors and command lines prefer `h` because `'` causes trouble in shells and JSON.

What each level means:

- **purpose'**: a constant equal to the number of the BIP that defines the structure. It tells the wallet “generate addresses in this subtree according to this standard”; section ② has the details.
- **coin_type'**: from the SLIP-44 registry. Bitcoin mainnet is $0'$; **all testnets** (testnet, testnet4, signet, regtest) share $1'$; other coins have their own numbers, e.g. Ether is $60'$. Alice's first testnet address, at `m/84'/1'/0'/0/0`, is `tb1qp5x954rqjeztfjj66g2dqtn5tjtqkfle52ltm5`, unrelated to the mainnet address.
- **account'**: lets one seed manage several independent sub-wallets, such as daily spending and long-term savings. The first address of Alice's second account, `m/84'/0'/1'/0/0`, is `bc1q89fzcatthtmsmvgrejaxflfzwmql4qp97zcr3w`. Each account has its own zpub, and handing out one account's zpub reveals nothing about another.
- **change**: only 0 or 1. 0 is the external chain, for addresses you give to payers; 1 is the internal chain, for change.
- **address_index**: counts up from 0.

How many addresses fit under one “purpose + coin type”?

$$
\underbrace{2^{31}}_{\text{accounts}} \times \underbrace{2}_{\text{chains}} \times \underbrace{2^{31}}_{\text{indexes}} = 2^{63} \approx 9.2 \times 10^{18}
$$

- accounts and indexes each have a 31-bit range (accounts are hardened, but the number of usable account numbers is still $2^{31}$);
- there are only two chains, receive and change.

About 9.2 quintillion addresses: using one per second would take some 290 billion years.

### ② Purpose numbers and address types: 44, 49, 84, 86

BIP44 set out the five-level skeleton; later BIPs reused the same skeleton and changed only the purpose number, giving each address type its own branch:

| Purpose | Standard | Script type | Address prefix | Extended-key prefix |
|---|---|---|---|---|
| $44'$ | BIP44 (2014) | P2PKH | `1…` | xpub |
| $49'$ | BIP49 (2016) | P2SH-P2WPKH (nested SegWit) | `3…` | ypub |
| $84'$ | BIP84 (2017) | P2WPKH (native SegWit) | `bc1q…` | zpub |
| $86'$ | BIP86 (2021) | P2TR, key path only | `bc1p…` | xpub |

Why separate branches instead of one branch with a different address type? Because then **the path tells you which address type to generate**, so restoring requires no guessing; and the same key never appears in two address types, which keeps privacy and bookkeeping clean.

Here is the catch: **the purpose number is a convention, not a mathematical constraint.** One public key can be written as four entirely different addresses. Take Alice's key at `m/84'/0'/0'/0/0`:

- as P2WPKH it is `bc1qt4ym…awv7` (the right one);
- as P2PKH, P2SH-P2WPKH or P2TR it is three other perfectly valid addresses where Alice's money isn't.

So what restoring a wallet really needs is: **seed + passphrase + path + script type.** Miss any one and the wallet may look in the wrong place.

BIP86 adds one more step: a Taproot address holds not the public key itself but an output key obtained by tweaking it with “no script tree” (details in [[taproot]]). So even knowing the public key, you can't get the right `bc1p` address without that tweak.

### ③ Receive chain, change chain, and the gap limit

**The two chains have distinct jobs.** The “Receive” button in a wallet always shows the next unused address on the external chain (`…/0/i`); change from a payment goes automatically to the internal chain (`…/1/i`). After Alice pays Bob, the 23,955 sats of change land at `m/84'/0'/0'/1/0`, address `bc1qnrg53kpzn3zzh7z8v6hm3z9jns4pq299cm5qhc`. Keeping two chains lets the wallet tell “money others sent me” from “money I sent back to myself”; the privacy side of change is covered in [[privacy]].

**When restoring, how does a wallet know how far to scan?** The blockchain has no record of “this wallet used addresses up to number N”. The wallet can only start at 0, derive addresses one by one, and check each for transactions. When should it stop? BIP44's rule is the **gap limit**: after 20 unused addresses in a row, assume there are no more. The number of addresses to derive and query on each chain is:

$$
D = \ell + 1 + G
$$

- $D$: how many addresses on this chain get derived and queried;
- $\ell$: the index of the last used address ($-1$ if none was ever used);
- $G$: the gap limit, 20 as recommended by BIP44.

> [!EXAMPLE] How many addresses restoring Alice's wallet queries
> On the receive chain Alice used `/0/0` and `/0/1`, so $\ell = 1$ and $D = 1 + 1 + 20 = 22$: the scan runs up to `/0/21`.
> After Alice's payment, the change chain has used `/1/0`, so $\ell = 0$ and $D = 0 + 1 + 20 = 21$.
> About 43 addresses in all, each derived and queried once.

<figure>
<svg viewBox="0 0 700 176" role="img" aria-label="The gap limit: after 20 empty addresses in a row the scan stops and later coins are missed">
<line x1="130" y1="44" x2="568" y2="44" class="fx-line-blue"/><text x="349" y="34" text-anchor="middle" class="fx-t-blue">20 empty addresses in a row → the wallet stops scanning</text>
<rect x="20" y="56" width="20" height="30" rx="3" class="fx-ok"/><rect x="42" y="56" width="20" height="30" rx="3" class="fx-ok"/><rect x="64" y="56" width="20" height="30" rx="3" class="fx-ok"/><rect x="86" y="56" width="20" height="30" rx="3" class="fx-ok"/><rect x="108" y="56" width="20" height="30" rx="3" class="fx-ok"/>
<rect x="130" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="152" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="174" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="196" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="218" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="240" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="262" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="284" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="306" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="328" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="350" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="372" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="394" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="416" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="438" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="460" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="482" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="504" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="526" y="56" width="20" height="30" rx="3" class="fx-blue"/><rect x="548" y="56" width="20" height="30" rx="3" class="fx-blue"/>
<rect x="570" y="56" width="20" height="30" rx="3" class="fx-box2"/><rect x="592" y="56" width="20" height="30" rx="3" class="fx-box2"/><rect x="614" y="56" width="20" height="30" rx="3" class="fx-bad"/><rect x="636" y="56" width="20" height="30" rx="3" class="fx-box2"/><rect x="658" y="56" width="20" height="30" rx="3" class="fx-box2"/>
<text x="30" y="104" text-anchor="middle" class="fx-t-sm">0</text><text x="140" y="104" text-anchor="middle" class="fx-t-sm">5</text><text x="250" y="104" text-anchor="middle" class="fx-t-sm">10</text><text x="360" y="104" text-anchor="middle" class="fx-t-sm">15</text><text x="470" y="104" text-anchor="middle" class="fx-t-sm">20</text><text x="580" y="104" text-anchor="middle" class="fx-t-sm">25</text>
<text x="600" y="124" text-anchor="middle" class="fx-t-bad">#27 holds coins, never scanned</text>
<text x="20" y="152" class="fx-t-sm">green = used, found · blue = scanned, empty · grey = not scanned · red = funded but missed</text>
</svg>
<figcaption>Figure 2 · One restore scan with gap limit $G = 20$. Addresses 0–4 were used; 5–24 are 20 empty addresses in a row, so the wallet stops at 24, and the coins at 27 become “invisible”.</figcaption>
</figure>

The gap limit bites **online shops** hardest: every invoice gets a fresh address, many customers never pay, and empty addresses pile up quickly. If invoices 4–33 go unpaid and 34 is paid, a restore with the default $G = 20$ never finds 34. The fix is to raise the gap limit when restoring (many wallets let you set it), or to have the shop software record the highest index it has used. BIP44 also recommends that wallets not let users generate more than 20 unused receive addresses ahead.

::demo[derivation-paths-gap]

### ④ Account discovery, and “my restored balance is zero”

For several accounts, BIP44 also defines **account discovery**:

1. Start at account $0'$ and scan its external chain using the gap limit;
2. If transactions are found, move on to account $1'$, and so on;
3. Stop at the first account with **no transactions at all**.

Which means: if you used accounts $0'$ and $2'$ but skipped $1'$, standard account discovery stops at $1'$ and **never sees account $2'$**.

Putting the previous sections together, “my restored balance is zero” almost always comes down to one of these:

| Possible cause | Example | What to do |
|---|---|---|
| Wrong purpose / script type | Coins on 84', app scans 44' | Switch to the matching address type, or enter the path by hand |
| Wrong account | Coins in account 1', app scans only 0' | Add the account manually |
| Passphrase mismatch | A passphrase was set, but left blank at restore | Recover the right passphrase (see [[bip39]]) |
| Beyond the gap limit | A shop with many unpaid invoices | Raise the gap limit |
| Non-standard path | Early Bitcoin Core HD wallets used the all-hardened `m/0'/0'/i'` | Find out which path the original wallet used |
| Different mnemonic standard | Electrum's own phrases | Restore in a wallet that supports that standard |
| Wrong network | Testnet coins (coin type $1'$) | Switch to the matching network |

::demo[derivation-paths-restore]

> [!WARN] When hunting for coins, the biggest danger is whoever offers to help
> The panic of a zero balance is exactly the moment scammers love: fake support staff, fake “recovery tools”, web pages that ask you to “verify your phrase”. The coins are safe on-chain; what makes them vanish is the moment you hand over your twelve words. Use trusted open-source wallets, ideally on an offline device, to try different paths; public lists of each wallet's default paths are all you need. Nobody else ever needs to touch your phrase.

### ⑤ Multisig paths (BIP48) and descriptors

In a multisig wallet, every cosigner exports one extended public key from their own seed and hands it to the coordinating software. BIP48 defines a dedicated path for this:

`m / 48' / coin_type' / account' / script_type'`

where script_type $2'$ means native P2WSH multisig and $1'$ means P2WSH nested inside P2SH. For example, if Alice is a cosigner of a mainnet native multisig, Alice exports the extended public key at `m/48'/0'/0'/2'` together with its origin, `[0f8847fa/48h/0h/0h/2h]`, so the coordinator knows which master key and which path it came from. A multisig address can only be computed once every cosigner's key is in hand; see [[multisig]].

By now a pattern is obvious: **a seed alone isn't enough; you also need the path and the script type.** Multisig needs even more: the other cosigners' extended public keys and how many signatures are required. Rather than guess every time, just write it all down. That is exactly the idea of **output descriptors**:

`wpkh([0f8847fa/84h/0h/0h]xpub6CfVvuB2…/0/*)`

One line says it all: the script type is `wpkh` (P2WPKH), the key comes from `84h/0h/0h` under the master key with fingerprint `0f8847fa`, and the addresses are at `/0/*` below it. The next lesson, [[descriptors]], takes that notation apart character by character. Practical advice: when you back up a recovery phrase, also note which path and address type the wallet uses (or export its descriptor). That information isn't secret, and it can save you a great deal of trouble later.

### ⑥ State of play (2026)

> [!FACT] As of Sept 2026
> Since 30.0, Bitcoin Core supports only descriptor wallets, and every descriptor states its script type and derivation path explicitly. By rough public estimates, native SegWit v0 (the `bc1q` kind) still dominates transaction inputs network-wide, and Taproot inputs remain a minority.

As far as we know, new Bitcoin Core wallets still hand out `bc1q` (P2WPKH) receive addresses by default, with Taproot as an opt-in; most hardware and mobile wallets also default to BIP84 while supporting BIP86. More and more wallets scan all four branches — 44', 49', 84' and 86' — when restoring, which cuts down on zero-balance scares, but only as long as the paths are standard, the gap limit is standard, and you remember your passphrase.

One more privacy detail: a restore scan queries the history of address after address. If your wallet talks to someone else's server, that string of queries hands them your list of addresses; connecting to your own node ([[run-node]]) avoids that.

## @analogy
A derivation path is like **a library call number**.

A library holds countless books (keys). Knowing “the book is somewhere in this library” (the seed) is useless without the call number. `84'` is the branch library, which only holds books of one binding (native SegWit addresses); `0'` is the language section, bitcoin or test; the next `0'` is the shelf in your name; the `0` after it is the upper shelf (books lent out) or the lower one (books you keep); and the last number is which book on that shelf. Go to a different branch library (44', 49', 86') and the same shelf number points to entirely different books.

The librarian (your wallet software) has one more habit when looking for books: walk along the shelf, and after 20 empty slots in a row, assume there's nothing further. That is the gap limit.

The analogy is off in one respect. In a real library, a book shelved in the wrong branch is still the same book; in Bitcoin, the same key written as a different address type is a different address, and the money isn't there. So every part of the call number has to be right — including the branch (the purpose number).

## @misconceptions
- **“The same recovery phrase shows the same balance in every wallet.”** — Only when path, script type, passphrase and gap limit all match. Wallets have different defaults, and a zero balance usually just means the wrong branch.
- **“A zero balance after restoring means my coins were stolen.”** — Usually the coins are sitting safely on-chain and the software is looking at another path. Check purpose, account and passphrase before concluding anything, and never hand your phrase to a “recovery service”.
- **“The purpose number mathematically determines the address type.”** — It's only a convention. One public key can be written as P2PKH, P2SH-P2WPKH, P2WPKH or P2TR; the wallet picks one by convention, and a restore must follow the same convention.
- **“Accounts and address indexes are the same thing.”** — Accounts are independent sub-wallets, each with its own extended public key; an index is just a position on one chain.
- **“Change addresses and receive addresses share one chain with different numbers.”** — Standard paths put them on two chains: `…/0/i` for receiving and `…/1/i` for change.
- **“Testnet and mainnet coins use the same path.”** — All testnets use coin type $1'$, which derives completely different keys, with a different address prefix (`tb1…`).

## @takeaways
- A standard path is `m / purpose' / coin_type' / account' / change / index`: the first three levels hardened, the last two normal, with the account-level extended public key hanging in between.
- A hardened index is $i' = i + 2^{31}$: $84'$ is really $2{,}147{,}483{,}732$ (`0x80000054`).
- The purpose number ties a branch to an address type: 44' → `1…`, 49' → `3…`, 84' → `bc1q…`, 86' → `bc1p…`. It's only a convention, so a restore needs seed, passphrase, path and script type all correct.
- Restoring scans with a gap limit: stop after 20 empty addresses in a row, querying $D = \ell + 1 + G$ addresses per chain; account discovery stops at the first empty account.
- “Zero balance” almost always means looking in the wrong place, not lost coins; descriptors, which spell out path and script type, are the real fix.

## @quiz
1. What does the 84' in `m/84'/0'/0'/0/0` mean?
   - [ ] Account number 84
   - [x] This branch follows BIP84 and produces native SegWit (`bc1q…`) addresses
   - [ ] A fee rate of 84 sat/vB
   - [ ] Coin type 84
   > The first level is the purpose, equal to the number of the BIP that defines the structure. The account is the third level and the coin type the second (bitcoin is 0').
2. Which 32-bit integer is the hardened index $0'$ in the actual computation?
   - [ ] 0
   - [ ] 1
   - [x] 2,147,483,648 (`0x80000000`)
   - [ ] 4,294,967,295
   > $i' = i + 2^{31}$, so $0' = 2^{31} = 2{,}147{,}483{,}648$. When we took Alice's zpub apart in the last lesson, its index field was exactly `80000000`.
3. Alice restores the phrase in a wallet that defaults to BIP44, and it shows a zero balance. What is the most sensible first step?
   - [ ] Send the phrase to the wallet's support team so they can check it
   - [ ] Assume the coins were stolen and create a new phrase at once
   - [x] Switch the wallet's address type / path to native SegWit (84'), or use a wallet that supports BIP84
   - [ ] Wait a few days for the blockchain to finish syncing
   > Alice's coins are in `bc1q…` addresses on the 84' branch, so the `1…` addresses on the 44' branch are naturally empty. With the right path the balance returns. A recovery phrase must never be given to anyone.
4. A shop's invoice addresses 4–33 were never paid, and address 34 received a payment. Why doesn't a restore with gap limit 20 show that payment?
   - [ ] The private key for address 34 can't be derived from the seed
   - [x] The wallet stops scanning after 20 empty addresses in a row, so it never checks address 34
   - [ ] Addresses above 32 require hardened derivation
   - [ ] The gap limit invalidates address 34 automatically
   > Twenty empty addresses in a row starting at 4 end the scan at 23. The key for 34 is perfectly fine; raise the gap limit to 31 or more and it is found.
5. Alice used accounts $0'$ and $2'$ and never $1'$. Following BIP44 account discovery, which accounts does a restore find?
   - [ ] All of $0'$, $1'$ and $2'$
   - [x] Only $0'$, because the scan stops at the first empty account, $1'$
   - [ ] Only $2'$, because it is the newest
   - [ ] None at all
   > Account discovery stops at the first account with no transactions. Skip an account number and a standard restore misses everything after it; you have to add those accounts by hand.
6. Why is “the recovery phrase alone” not enough to restore a wallet?
   - [ ] Because recovery phrases expire every few years
   - [ ] Because the private keys are stored on the wallet company's servers
   - [x] Because you also need the passphrase, the path and the script type; one key can correspond to several different addresses
   - [ ] Because restoring always requires contacting the original wallet company
   > The seed fixes the whole tree, but which branch and which kind of address the coins are locked in is set by passphrase, path and script type. Descriptors are the standard way of writing that information down.

## @further
- [BIP44, the specification](https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki) — the original definition of the five-level path, account discovery and the gap limit.
- [BIP84, the specification](https://github.com/bitcoin/bips/blob/master/bip-0084.mediawiki) — the native SegWit path convention, with test vectors.
- [BIP86, the specification](https://github.com/bitcoin/bips/blob/master/bip-0086.mediawiki) — the single-key Taproot path and its “no script tree” tweak.
- [BIP48, the specification](https://github.com/bitcoin/bips/blob/master/bip-0048.mediawiki) — derivation paths for multisig cosigners.
- [SLIP-44 coin-type registry](https://github.com/satoshilabs/slips/blob/master/slip-0044.md) — the official source of coin_type numbers.
- [Wallets Recovery](https://walletsrecovery.org/) — a list of the default paths each wallet uses; the first stop when a balance shows zero.

## @next
The single line `wpkh([0f8847fa/84h/0h/0h]xpub…/0/*)` can hold everything you need to remember besides the seed — and can even describe rules like “Alice can spend any time, or an heir after a year”. The next lesson, [[descriptors]], writes a whole wallet in one line.
