---
id: bip39
prereqs: keys-addresses, security, hashing
demo: bip39
---

# Mnemonics: The Standard Behind 12 Words (BIP39)

## @hook
Your whole wallet can be twelve ordinary English words. They are not picked at random: each word hides 11 bits, and the last one also hides a 4-bit checksum. After 2048 rounds of hashing, the words become a 512-bit seed that grows every private key you own. This lesson takes that pipeline apart, step by step.

## @bridge
The last stage ended with [[governance]]: who gets to change Bitcoin's rules. Now we come back to your own keys. In [[keys-addresses]] we saw that a private key is just a very large random number, and [[security]] kept repeating “write your recovery phrase on paper, never photograph it”. But how does a random number become words? What happens if you miscopy one? What is a passphrase? This lesson answers those questions with the SHA-256 from [[hashing]]. It forges Key ① — Ownership: whoever holds this random number can spend the coins, so it must be truly random, easy to back up, and loud about copying errors. The next lesson, [[hd-wallets]], shows how the seed grows into a whole tree of keys.

## @intuition
### A random number you can write on paper

When Alice's wallet was created, it drew 128 bits from the phone's random number generator. In hex:

`36aac899d4210b61c00c6ee291cd8d34`

Those 32 characters are the root of everything Alice owns. The trouble is that people are bad at copying strings like that: 0 and o, 1 and l, b and 6 are easy to confuse, and a dropped character goes unnoticed.

BIP39 (a wallet standard proposed in 2013) has a simple fix: **translate the bits into words.** There is one fixed list of 2048 English words, numbered 0 to 2047 in alphabetical order. Because $2^{11} = 2048$, every 11 bits pick exactly one word.

The first 11 of Alice's 128 bits are `00110110101`, which is 437 in decimal; word number 437 on the list (counting from 0) is **cute**. The next 11 bits are 690: **film**. Keep going and you get Alice's twelve words:

`cute film chapter portion awful rail ability miss tip mobile globe harvest`

> [!WARN] This is a public teaching mnemonic
> Alice's 12 words are printed in this course's source code, so anyone can compute every one of the wallet's private keys. Never send real coins to these addresses. And never type your own real recovery phrase into any web page, chat window or “checker tool” — including this course's demos.

<figure>
<svg viewBox="0 0 700 262" role="img" aria-label="The BIP39 pipeline: entropy, checksum, words, PBKDF2, seed">
<defs><marker id="bip39-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="350" y="24" text-anchor="middle" class="fx-t-sm">top row: a reversible encoding (entropy ⇄ words, one to one)</text>
<rect x="20" y="36" width="190" height="64" rx="10" class="fx-blue"/><text x="115" y="62" text-anchor="middle" class="fx-t-b">128 random bits</text><text x="115" y="84" text-anchor="middle" class="fx-mono">36aac899…8d34</text>
<rect x="255" y="36" width="190" height="64" rx="10" class="fx-box"/><text x="350" y="62" text-anchor="middle" class="fx-t-b">+ 4 checksum bits</text><text x="350" y="84" text-anchor="middle" class="fx-t-sm">first 4 bits of SHA-256</text>
<rect x="490" y="36" width="190" height="64" rx="10" class="fx-box"/><text x="585" y="62" text-anchor="middle" class="fx-t-b">132 bits = 12 × 11</text><text x="585" y="84" text-anchor="middle" class="fx-t-sm">each group: a number 0–2047</text>
<line x1="210" y1="68" x2="251" y2="68" class="fx-line" marker-end="url(#bip39-en-ah1)"/>
<line x1="445" y1="68" x2="486" y2="68" class="fx-line" marker-end="url(#bip39-en-ah1)"/>
<line x1="585" y1="100" x2="585" y2="142" class="fx-line" marker-end="url(#bip39-en-ah1)"/>
<rect x="490" y="146" width="190" height="64" rx="10" class="fx-hl"/><text x="585" y="172" text-anchor="middle" class="fx-t-b">12 words</text><text x="585" y="194" text-anchor="middle" class="fx-t-sm">cute film … harvest</text>
<rect x="255" y="146" width="190" height="64" rx="10" class="fx-purple"/><text x="350" y="172" text-anchor="middle" class="fx-t-b">PBKDF2 × 2048</text><text x="350" y="194" text-anchor="middle" class="fx-t-sm">salt = “mnemonic” + passphrase</text>
<rect x="20" y="146" width="190" height="64" rx="10" class="fx-ok"/><text x="115" y="172" text-anchor="middle" class="fx-t-b">512-bit seed</text><text x="115" y="194" text-anchor="middle" class="fx-t-sm">→ BIP32 master key (next)</text>
<line x1="490" y1="178" x2="449" y2="178" class="fx-line-hl" marker-end="url(#bip39-en-ah1)"/>
<line x1="255" y1="178" x2="214" y2="178" class="fx-line-hl" marker-end="url(#bip39-en-ah1)"/>
<text x="350" y="240" text-anchor="middle" class="fx-t-sm">bottom row: one-way and deliberately slow (words → seed, no way back)</text>
</svg>
<figcaption>Figure 1 · BIP39 has two halves. The top row only rewrites the same number, so entropy and words convert back and forth; the bottom row is real processing, and once you have the seed there is no way back.</figcaption>
</figure>

The list itself is carefully built: **the first four letters of every word are unique**, so “harv” can only mean harvest (many steel backup plates stamp just four letters), and words that look alike were deliberately left out.

### Why 12 words, not 11 or 13?

128 divided by 11 is 11.6 — it doesn't divide evenly. So BIP39 appends 4 more bits to reach $132 = 12 \times 11$. Those 4 bits aren't arbitrary: they are the first 4 bits of the SHA-256 hash of the entropy, called the **checksum**.

It works like the check digit at the end of a credit-card number: miscopy one word and the checksum most likely stops matching, so the wallet says “invalid recovery phrase” right away instead of quietly opening an empty wallet.

> [!THINK] Pick any 12 words from the list and line them up. What is the chance they form a valid mnemonic?
> Think about what the last 4 bits have to satisfy.
> ---
> About **1 in 16**. The first 128 bits can be anything, but the last 4 must happen to equal the first 4 bits of their SHA-256, and hash outputs look random, so all four match with probability $2^{-4}$. That's why “choosing 12 words I like” is almost always invalid — and even when it isn't, human-chosen words are not random and are easy to guess.

### The words are packaging; the seed is the fuel

Words and entropy map one to one: you can compute the words from the entropy and recover the entropy from the words. But the wallet doesn't generate keys from the entropy itself. It feeds the words (plus an optional passphrase) into a **deliberately slow** hashing machine that churns 2048 rounds and produces a 512-bit **seed**. Alice's seed starts `3c15244f…`.

From that seed, [[hd-wallets]] grows all of Alice's private keys and addresses. The very first address is `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7`, where the 80,000-sat coin lives.

> [!ALICE] Rebuild Alice's wallet yourself
> In this lesson's main demo, choose “Alice's teaching entropy”. You'll see 12 cells of 11 bits each, with 4 orange checksum bits at the end of the last one; the page then runs PBKDF2 to get the seed, and the address it derives matches Alice's real receive address character for character. Nothing goes over the network: every step is computed in your browser.

## @mechanics
### ① From entropy to words: the exact algorithm

BIP39's encoding has three steps:

1. Generate ENT bits of entropy, where ENT is 128, 160, 192, 224 or 256;
2. Compute SHA-256(entropy) and append its first CS bits to the entropy as a checksum;
3. Cut the ENT + CS bits into 11-bit groups; each group is a number from 0 to 2047 that indexes the word list.

The lengths are related by:

$$
\text{CS} = \frac{\text{ENT}}{32}, \qquad \text{MS} = \frac{\text{ENT} + \text{CS}}{11}
$$

- $\text{ENT}$: the number of entropy bits;
- $\text{CS}$: the number of checksum bits, one per 32 bits of entropy;
- $\text{MS}$: the number of words in the mnemonic sentence.

| Entropy ENT | Checksum CS | Total bits | Words MS |
|---|---|---|---|
| 128 | 4 | 132 | 12 |
| 160 | 5 | 165 | 15 |
| 192 | 6 | 198 | 18 |
| 224 | 7 | 231 | 21 |
| 256 | 8 | 264 | 24 |

So a valid mnemonic has 12, 15, 18, 21 or 24 words — never 13, never 20.

> [!EXAMPLE] Walking through Alice's real data
> $\text{ENT} = 128$, so $\text{CS} = 128/32 = 4$, the total is $132$ bits and $\text{MS} = 132/11 = 12$ words.
> SHA-256(`36aac899…8d34`) = `b9d9e06d…`. Its first hex digit `b` is `1011` in binary: that is the 4-bit checksum.
> The entropy's last byte is `0x34` = `00110100`, whose last 7 bits are `0110100`. Append `1011` and you get `01101001011` = 843, and word 843 is **harvest** — Alice's twelfth word.

<figure>
<svg viewBox="0 0 700 222" role="img" aria-label="How the 132 bits of Alice's mnemonic are cut into 12 words">
<text x="330" y="26" text-anchor="middle" class="fx-t-blue">128 bits of entropy</text><text x="668" y="26" text-anchor="middle" class="fx-t-hl">CS</text>
<rect x="20" y="36" width="53" height="30" rx="4" class="fx-blue"/><rect x="75" y="36" width="53" height="30" rx="4" class="fx-blue"/><rect x="130" y="36" width="53" height="30" rx="4" class="fx-blue"/><rect x="185" y="36" width="53" height="30" rx="4" class="fx-blue"/><rect x="240" y="36" width="53" height="30" rx="4" class="fx-blue"/><rect x="295" y="36" width="53" height="30" rx="4" class="fx-blue"/><rect x="350" y="36" width="53" height="30" rx="4" class="fx-blue"/><rect x="405" y="36" width="53" height="30" rx="4" class="fx-blue"/><rect x="460" y="36" width="53" height="30" rx="4" class="fx-blue"/><rect x="515" y="36" width="53" height="30" rx="4" class="fx-blue"/><rect x="570" y="36" width="53" height="30" rx="4" class="fx-blue"/>
<rect x="625" y="36" width="33" height="30" rx="4" class="fx-blue"/><rect x="659" y="36" width="19" height="30" rx="4" class="fx-hl"/>
<text x="46" y="86" text-anchor="middle" class="fx-t-sm">cute</text><text x="101" y="86" text-anchor="middle" class="fx-t-sm">film</text><text x="156" y="86" text-anchor="middle" class="fx-t-sm">chapter</text><text x="211" y="86" text-anchor="middle" class="fx-t-sm">portion</text><text x="266" y="86" text-anchor="middle" class="fx-t-sm">awful</text><text x="321" y="86" text-anchor="middle" class="fx-t-sm">rail</text><text x="376" y="86" text-anchor="middle" class="fx-t-sm">ability</text><text x="431" y="86" text-anchor="middle" class="fx-t-sm">miss</text><text x="486" y="86" text-anchor="middle" class="fx-t-sm">tip</text><text x="541" y="86" text-anchor="middle" class="fx-t-sm">mobile</text><text x="596" y="86" text-anchor="middle" class="fx-t-sm">globe</text><text x="651" y="86" text-anchor="middle" class="fx-t-sm">harvest</text>
<text x="46" y="102" text-anchor="middle" class="fx-t-sm">437</text><text x="101" y="102" text-anchor="middle" class="fx-t-sm">690</text><text x="156" y="102" text-anchor="middle" class="fx-t-sm">307</text><text x="211" y="102" text-anchor="middle" class="fx-t-sm">1346</text><text x="266" y="102" text-anchor="middle" class="fx-t-sm">133</text><text x="321" y="102" text-anchor="middle" class="fx-t-sm">1415</text><text x="376" y="102" text-anchor="middle" class="fx-t-sm">1</text><text x="431" y="102" text-anchor="middle" class="fx-t-sm">1134</text><text x="486" y="102" text-anchor="middle" class="fx-t-sm">1812</text><text x="541" y="102" text-anchor="middle" class="fx-t-sm">1139</text><text x="596" y="102" text-anchor="middle" class="fx-t-sm">794</text><text x="651" y="102" text-anchor="middle" class="fx-t-sm">843</text>
<text x="40" y="138" class="fx-mono">cute    = 00110110101     = 437</text>
<text x="40" y="164" class="fx-mono">harvest = 0110100 <tspan class="fx-t-hl">1011</tspan>    = 843</text>
<text x="40" y="192" class="fx-t">last word = the final 7 entropy bits + 4 checksum bits</text>
<text x="40" y="212" class="fx-t-sm">checksum 1011 = the first hex digit, b, of SHA-256(entropy) = b9d9e06d…</text>
</svg>
<figcaption>Figure 2 · Alice's 132 bits. The first 11 words each carry 11 bits of entropy; the last word carries only 7, and its remaining 4 bits (orange) are the checksum.</figcaption>
</figure>

One consequence matters a lot: **the last of 12 words carries only 7 bits of entropy.** Once the first 11 words are fixed, the twelfth has just $2^7 = 128$ valid choices; the other 1,920 words all fail the checksum.

### ② What the checksum catches — and what it doesn't

The chance that a random sequence of words passes the checksum is:

$$
P(\text{random phrase is valid}) = 2^{-\text{CS}}
$$

- $\text{CS}$: the number of checksum bits (4 for 12 words, 8 for 24);
- $2^{-\text{CS}}$: the chance that the last CS bits happen to equal the hash's first CS bits.

For 12 words that is $2^{-4} = 1/16 = 6.25\%$; for 24 words, $2^{-8} = 1/256 \approx 0.39\%$. Put the other way around: if one word is miscopied as a different list word, a 12-word phrase catches it on the spot 15 times out of 16 (about 94%), and a 24-word phrase 255 times out of 256.

What it catches: one wrong word, a missing word (the word count is wrong, instant error), two words swapped (the bits change, so the checksum usually fails).

What it misses:

- **The 1-in-16 that slips through.** The checksum is only a 4-bit slice of a hash, with no guarantees. Bech32 in [[address-types]] *guarantees* detection of up to 4 wrong characters; BIP39's checksum can't. A wrong word that slips through opens a different, valid, empty wallet.
- **Maliciously crafted phrases.** A scammer can easily generate phrases with a correct checksum whose keys the scammer holds. “Someone gifts you a funded wallet — just type in these 12 words” is a classic scam: a passing checksum only proves the format is right.
- **The seed function itself.** PBKDF2 in the next section accepts any string at all, even one that isn't a mnemonic. Checking the checksum is the wallet software's job, not part of the seed algorithm.

::demo[bip39-checksum]

Those 128 valid last words lead to a practical result: **a single lost word can usually be recovered.** If you know which position is missing, there are only 2,048 candidates, of which about 128 pass the checksum; derive their addresses, look up balances on-chain, and you're done in seconds. Even if you don't know the position, there are only $12 \times 2048 = 24{,}576$ candidates, about 1,536 of which pass.

> [!WARN] Don't split your phrase into two halves
> The same logic turns dangerous in reverse: whoever gets half your words has a far easier job. Split 12 words 6 + 6, and someone holding the first six already knows 66 bits; only about $2^{66}/2^4 = 2^{62}$ possibilities remain, so security falls from $2^{128}$ to roughly $2^{62}$. To store a backup in pieces, use SLIP-39 or codex32 (section ⑥), or simply use [[multisig]].

### ③ From words to seed: 2048 rounds of PBKDF2

Words become a seed through a standard key-stretching function, PBKDF2:

$$
\text{seed} = \text{PBKDF2}\big(\text{HMAC-SHA512},\ P,\ S,\ c = 2048,\ \ell = 512\big)
$$

- $P$: the mnemonic itself, words separated by single spaces, encoded as UTF-8 after Unicode NFKD normalization;
- $S$: the salt, the literal string `mnemonic` followed by the passphrase (just `mnemonic` if there is none);
- $c$: the iteration count, fixed at 2048;
- $\ell$: the output length, 512 bits.

Inside, nothing mysterious happens: compute $U_1 = \text{HMAC-SHA512}(P,\ S \,\|\, \texttt{00000001})$, then repeatedly $U_j = \text{HMAC-SHA512}(P,\ U_{j-1})$, 2048 times in all, and XOR every $U_j$ together. That is the seed.

> [!EXAMPLE] Alice's seed
> $P$ = `cute film chapter portion awful rail ability miss tip mobile globe harvest`, $S$ = `mnemonic`, so
> seed = `3c15244fc60fb135…628ee299` (64 bytes).
> In this page's plain JavaScript that takes about 0.2 seconds. For Alice it is an instant; for an attacker making billions of guesses, every single guess costs 2048 HMAC-SHA512 calls.

Points to keep:

- **One-way.** You can't get from the seed back to the words. Entropy and words convert both ways; words to seed does not.
- **Entropy is not the seed.** The seed is 512 bits, but security is still 128 bits: hashing can't create randomness out of nothing.
- **The text of the words is what gets hashed.** So the same entropy written with the Chinese word list and with the English list gives two different strings — and **two different seeds**.
- The seed then goes to BIP32: $\text{HMAC-SHA512}(\text{“Bitcoin seed”}, \text{seed})$ yields the master private key and master chain code. Alice's master key fingerprint is `0f8847fa`, which is where the next lesson starts.

> [!DEEP] Not every “12 words” is BIP39
> The Electrum wallet uses its own mnemonic scheme: also English words, but it marks a version with a prefix of the phrase's hash and stretches with a different salt. Type an Electrum phrase into a BIP39-only wallet (or the reverse) and you get a different wallet. Before restoring, find out which standard produced your words.

### ④ The passphrase, a.k.a. the “25th word”

BIP39 lets you add a **passphrase** of any length on top of the words (nicknamed the “25th word”). It goes into the salt $S$, so **the same 12 words with a different passphrase are a different seed, a different tree, a different wallet.**

Try it with Alice's words: with no passphrase, the master fingerprint is `0f8847fa` and the first address is `bc1qt4ym…awv7`; with the passphrase `correct horse`, the fingerprint becomes `0339e4a8` and the first address `bc1q0l2m…vqect` — completely unrelated.

It has two uses:

- **A second lock.** Someone who finds the paper with your words still can't move the coins without the passphrase.
- **A hidden wallet.** Keep pocket money in the no-passphrase wallet and the real savings behind a passphrase; under duress, hand over only the first.

The price is steep: **the passphrase has no checksum.** Different capitalization, an extra space, a single typo — the wallet opens a different empty wallet without a word of complaint. Forget it and the coins are gone for good. So the passphrase needs its own backup, and never on the same sheet as the words.

A passphrase is worth exactly as much as the number of guesses it forces. If there are $N$ possible passphrases and an attacker tries $r$ per second, on average they succeed halfway through:

$$
t \approx \frac{N}{2r}
$$

- $N$: the number of possible passphrases, set by how **random** it is, not how long it looks;
- $r$: guesses per second, each one a full 2048-round PBKDF2 plus an address derivation;
- $t$: the average time to crack it.

> [!EXAMPLE] Three passphrases, very different strength
> Assume an attacker can try $r = 10^5$ guesses per second (an assumption):
> one common English word, $N \approx 2 \times 10^4$: under a second;
> 8 random lowercase letters, $N = 26^8 \approx 2.1 \times 10^{11}$: $t \approx 1.0 \times 10^6$ s, about 12 days;
> 4 random diceware words (each drawn from 7,776), $N = 7776^4 \approx 3.7 \times 10^{15}$: $t \approx 1.8 \times 10^{10}$ s, about 580 years.

::demo[bip39-passphrase]

One practical habit: after setting a passphrase, write down the **master fingerprint** the wallet shows (or its first receive address). The fingerprint isn't secret, yet it lets you confirm at a glance, years later, that you typed the passphrase correctly.

### ⑤ Where entropy comes from — and how strong 128 bits is

Start with brute force. 128 bits of entropy allow $2^{128} \approx 3.4 \times 10^{38}$ possibilities. Suppose an attacker could guess as fast as the entire Bitcoin network hashes, $9 \times 10^{20}$ tries per second (each guess really costs far more than one mining hash). On average it would still take:

$$
t = \frac{2^{128}}{2r} \approx \frac{3.4 \times 10^{38}}{2 \times 9 \times 10^{20}\ \text{per s}} \approx 1.9 \times 10^{17}\ \text{s} \approx 6 \times 10^{9}\ \text{years}
$$

- $2^{128}$: every possible 12-word mnemonic;
- $2r$: on average only half the space is searched, which is like doubling the speed;
- the result, about 6 billion years, is on the order of the Earth's age (about 4.5 billion years).

Are 24 words (256 bits) “safer”? In theory, but it hardly matters: the curve behind Bitcoin keys, secp256k1, provides only about 128 bits of security itself (the best attack takes about $\sqrt{n} \approx 2^{128}$ steps; see [[elliptic-curves]]). A chain is as strong as its weakest link, and 12 words already match it.

What actually loses money is never brute force; it is **fake randomness**:

- **Randomness chosen by a human brain.** So-called “brain wallets” (keys made from a famous quote or a song lyric) were swept by bots long ago.
- **Broken generators.**

> [!HISTORY] Milk Sad: “randomness” with only 32 bits
> In the “Milk Sad” vulnerability disclosed in 2023, the `bx seed` command of the Libbitcoin Explorer tool seeded a non-cryptographic random number generator from the system time, leaving only 32 bits of variation. Every wallet it produced was one of about 4.3 billion ($2^{32}$) possibilities, which attackers could exhaust with ordinary hardware. Many wallets whose phrases came from it were emptied. A perfectly formatted mnemonic is worthless if its entropy isn't random.

To make entropy yourself, you can roll dice. One fair six-sided roll gives $\log_2 6 \approx 2.585$ bits, so the number of rolls needed is:

$$
n \ge \frac{\text{ENT}}{\log_2 6}
$$

- $n$: the number of rolls;
- $\text{ENT}$: the entropy you want, in bits;
- $\log_2 6$: the information in one roll, in bits.

128 bits needs $n \ge 128 / 2.585 \approx 49.5$, so **at least 50 rolls**; 256 bits needs 99. Two cautions: the dice must be fair, and you must not reroll results that “don't look random”; and the final checksum word needs SHA-256, so an offline device still has to compute it (the “Dice rolls” option in the main demo shows this step).

### ⑥ State of play and alternatives

BIP39 is the de facto common format of today's hardware and mobile wallets, which is why “switch brands, type the same words, and your wallet comes back” usually works (as long as the derivation path matches too; see [[derivation-paths]]). BIP39 also defines word lists in about ten languages, including simplified and traditional Chinese, but English is supported far more widely than any other; backing up in English leaves you the most options at restore time.

> [!FACT] As of Sept 2026
> Since version 30.0 (October 2025), Bitcoin Core supports only descriptor wallets and can no longer create or load legacy BDB wallets. Core doesn't generate BIP39 phrases; its unit of backup is the descriptor (which contains an extended private key and its derivation paths). See [[descriptors]].

Two alternatives worth knowing, both incompatible with BIP39:

- **SLIP-39** (proposed by SatoshiLabs and supported by Trezor, among others) uses Shamir's Secret Sharing to split a secret into $n$ shares so that any $m$ of them recover it, while fewer than $m$ reveal nothing. Each share is written with a 1,024-word list as 20 words (for a 128-bit secret) or 33 words (256-bit).
- **codex32** (BIP93) also supports Shamir shares; its special feature is a checksum you can compute and verify **by hand** with paper and rotating paper disks, for people who won't let any electronic device touch their seed.

Share schemes and [[multisig]] solve different problems: a Shamir split must reassemble the whole secret on one device at recovery time, while multisig never lets any single device hold full signing power.

## @analogy
A recovery phrase is like **a bank card number spelled out in the phonetic alphabet.**

On the radio, pilots say Alfa, Bravo, Charlie instead of A, B, C because whole words are hard to mishear. BIP39's 2048 words are an alphabet designed for copying and reading aloud: each word stands for 11 bits and can be recognized from its first four letters. The last digit of a card number is a check digit, so a mistyped digit is caught at once; the 4 checksum bits in the last word do the same job.

Then the words go into a dough-kneading machine that folds them 2048 times, and only the resulting dough (the seed) is used to cut every key. The machine only turns one way — once the dough is kneaded you can't get the words back — and if you throw in a spice only you know (the passphrase), you get a completely different dough.

The analogy breaks in two places. First, a card's check digit is designed to *guarantee* catching any single wrong digit; BIP39's checksum is just a slice of a hash and lets one error in 16 slip through. Second, if your card number leaks, the bank can freeze the account and issue a new card; if your phrase leaks, nobody can help you. **Whoever reads those twelve words owns those coins.**

## @misconceptions
- **“The 12 words are random English words; I can pick some that are easier to remember.”** — They must come from the fixed 2048-word list, and the last word must satisfy the checksum. About 15 in 16 hand-picked phrases are invalid, and even a valid one is human-chosen and easy to guess.
- **“24 words are much safer than 12; always use 24.”** — The 128 bits of a 12-word phrase already match the roughly 128-bit security of the secp256k1 curve, and both are far beyond brute force. Real risks are bad randomness and bad storage, not word count.
- **“If the checksum passes, the phrase is safe.”** — The checksum only catches copying errors, and it misses 1 in 16. A phrase handed to you by a scammer has a perfect checksum too — with the scammer holding the keys.
- **“The recovery phrase is the seed, which is the private key.”** — The phrase is another way of writing the entropy; the seed is the 512-bit output of 2048 rounds of PBKDF2; private keys are then derived from the seed with BIP32.
- **“If I mistype my passphrase, the wallet will tell me.”** — It won't. The passphrase has no checksum, so every passphrase is “correct” — it just opens another empty wallet.
- **“Splitting my phrase into two halves stored in two places is safer.”** — Whoever finds one half only has to guess about $2^{62}$ combinations, a huge drop. To store a backup in pieces, use SLIP-39, codex32 or multisig.

## @takeaways
- BIP39 takes 128–256 bits of entropy, appends $\text{CS} = \text{ENT}/32$ checksum bits, and translates each 11-bit group into one of 2048 words — hence 12 to 24 words.
- The checksum is the first few bits of SHA-256: a random phrase is valid with probability $2^{-\text{CS}}$, and a miscopied word is caught about 15 times in 16 — likely, not guaranteed.
- The phrase, salted with “mnemonic” + passphrase, is stretched by 2048 rounds of PBKDF2-HMAC-SHA512 into a 512-bit seed; this step is one-way and deliberately slow.
- A passphrase turns the same words into another wallet: a strong second lock, but with no checksum, so forgetting or mistyping it can't be undone.
- 128 truly random bits are plenty; the real dangers are fake randomness, splitting the phrase, and giving the words to anyone or any web page.

## @quiz
1. Why does 256 bits of entropy produce exactly 24 words?
   - [ ] Because 256 divided by 11 is exactly 24
   - [x] Because 8 checksum bits are added first, and 264 bits split into exactly 24 groups of 11
   - [ ] Because each word stands for 8 bits, plus 8 checksum words
   - [ ] Because 24 is the square root of the list length 2048
   > $\text{CS} = 256/32 = 8$ and $256 + 8 = 264 = 24 \times 11$. 256 divided by 11 isn't a whole number — which is exactly why checksum bits are appended.
2. While copying the phrase, Alice writes one word as a different word from the list. What is most likely to happen?
   - [ ] The wallet corrects the word automatically
   - [x] The wallet reports “invalid recovery phrase”, because the checksum most likely no longer matches
   - [ ] The wallet opens Alice's original wallet anyway, since only one word is off
   - [ ] Alice's coins are moved into the wrong wallet
   > About 15 times in 16 the checksum no longer matches and the wallet refuses. In the remaining ~1 in 16 it opens a different, valid, empty wallet; the coins don't move — they just aren't found. Wallets don't auto-correct, and a phrase that is one word off can't open the original wallet.
3. You know the first 11 words of a 12-word phrase for certain. How many choices for the 12th word pass the checksum?
   - [ ] 1
   - [ ] 16
   - [x] 128
   - [ ] 2,048
   > Of the twelfth word's 11 bits, only the first 7 are entropy; the last 4 are fixed by the entropy before them. 7 free bits give $2^7 = 128$ values, each matching exactly one valid word.
4. The same 12 words are used once with the passphrase `Satoshi` and once with `satoshi`. What happens?
   - [ ] The same wallet; passphrases are case-insensitive
   - [ ] The second attempt errors out with “wrong passphrase”
   - [x] Two completely unrelated wallets, and neither shows an error
   - [ ] The same addresses, but different private keys
   > The passphrase goes into PBKDF2's salt exactly as typed. One letter's case changes the seed completely, and with it the whole key tree. There is no passphrase checksum, so both are “valid” and neither errors.
5. Why does BIP39 stretch the phrase with 2048 rounds of PBKDF2?
   - [ ] To raise 128-bit security to 512-bit security
   - [x] To make every guess (of a passphrase or a missing word, say) slower and more expensive
   - [ ] To auto-correct miscopied words
   - [ ] To encrypt the phrase before storing it in the wallet
   > Stretching adds no entropy: 128 bits hashed is still 128-bit security. What it does is add a cost to every attempt, slowing down brute-force guessing of passphrases and missing words.
6. At least how many rolls of a fair six-sided die give 128 bits of entropy?
   - [ ] 22
   - [ ] 43
   - [x] 50
   - [ ] 128
   > Each roll gives $\log_2 6 \approx 2.585$ bits, and $128 / 2.585 \approx 49.5$, which rounds up to 50. 128 is the number of coin flips you'd need (1 bit each).

## @further
- [BIP39, the specification](https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki) — the algorithm, the word-list rules and the official test vectors, all on one page.
- [The BIP39 English word list](https://github.com/bitcoin/bips/blob/master/bip-0039/english.txt) — 2048 words, one per line; check for yourself that “cute” is number 437.
- [learnmeabitcoin: Mnemonic Seed](https://learnmeabitcoin.com/technical/keys/hd-wallets/mnemonic-seed/) — a step-by-step walkthrough with interactive tools.
- [SLIP-39 specification](https://github.com/satoshilabs/slips/blob/master/slip-0039.md) — the standard for backing up a seed with Shamir's Secret Sharing.
- [BIP93: codex32](https://github.com/bitcoin/bips/blob/master/bip-0093.mediawiki) — a seed-splitting scheme whose checksum you can verify with pencil and paper.
- [The Milk Sad disclosure](https://milksad.info/) — the full investigation of a real incident: perfect format, only 32 bits of entropy.

## @next
How does one 512-bit seed grow thousands of unrelated private keys that need backing up only once? And why can someone holding your “extended public key” see every address you will ever receive to — yet not move a single sat? The next lesson, [[hd-wallets]], opens up BIP32's tree of keys.
