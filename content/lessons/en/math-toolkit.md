---
id: math-toolkit
prereqs: ledger, mining, supply
demo: math-toolkit
---

# The Math Toolkit: Big Numbers, Hex and Modular Arithmetic

## @hook
Bitcoin's cryptography looks intimidating, but it rests on five small tools: binary and hex, exponents and logarithms, byte order, “clock arithmetic” (modular arithmetic), and the probability of rare events. This lesson puts them in a toolbox one at a time, each with real numbers, so the next four lessons can simply pick them up and use them.

## @bridge
In Stage 2 we met some strange numbers: 64-character hex block hashes ([[ledger]]), a number space as large as $2^{256}$ ([[mining]]), and a total supply counted down to the last satoshi ([[supply]]). This stage asks: **what math makes “only you can spend, anyone can verify” possible?** This lesson prepares the tools. The following lessons use them to forge Key ① — Ownership ([[elliptic-curves]], [[signatures]]) and Key ② — Order ([[hashing]], [[merkle-trees]]).

## @intuition
### Three ways to write a number: decimal, binary, hex

Computers only know on and off — 0 and 1. A single 0 or 1 is a **bit**, and 8 bits make a **byte**. A byte can take $2^8 = 256$ states, the numbers 0 to 255.

Writing numbers in 0s and 1s gets long fast. So programmers pack 4 bits into one **hexadecimal** (hex) digit, using the 16 symbols `0–9` and `a–f` for the values 0 to 15. One byte is then exactly two hex digits, such as `a0`.

<figure>
<svg viewBox="0 0 660 200" role="img" aria-label="Three ways to write one byte">
<rect x="40" y="30" width="36" height="40" rx="4" class="fx-hl"/><text x="58" y="56" text-anchor="middle" class="fx-t-b">1</text>
<rect x="76" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="94" y="56" text-anchor="middle" class="fx-t-b">0</text>
<rect x="112" y="30" width="36" height="40" rx="4" class="fx-hl"/><text x="130" y="56" text-anchor="middle" class="fx-t-b">1</text>
<rect x="148" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="166" y="56" text-anchor="middle" class="fx-t-b">0</text>
<rect x="190" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="208" y="56" text-anchor="middle" class="fx-t-b">0</text>
<rect x="226" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="244" y="56" text-anchor="middle" class="fx-t-b">0</text>
<rect x="262" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="280" y="56" text-anchor="middle" class="fx-t-b">0</text>
<rect x="298" y="30" width="36" height="40" rx="4" class="fx-box"/><text x="316" y="56" text-anchor="middle" class="fx-t-b">0</text>
<text x="58" y="88" text-anchor="middle" class="fx-t-sm">128</text><text x="94" y="88" text-anchor="middle" class="fx-t-sm">64</text><text x="130" y="88" text-anchor="middle" class="fx-t-sm">32</text><text x="166" y="88" text-anchor="middle" class="fx-t-sm">16</text><text x="208" y="88" text-anchor="middle" class="fx-t-sm">8</text><text x="244" y="88" text-anchor="middle" class="fx-t-sm">4</text><text x="280" y="88" text-anchor="middle" class="fx-t-sm">2</text><text x="316" y="88" text-anchor="middle" class="fx-t-sm">1</text>
<line x1="40" y1="100" x2="184" y2="100" class="fx-line-hl"/><line x1="190" y1="100" x2="334" y2="100" class="fx-line-blue"/>
<text x="112" y="122" text-anchor="middle" class="fx-t-hl">1010 → a</text><text x="262" y="122" text-anchor="middle" class="fx-t-blue">0000 → 0</text>
<text x="370" y="46" class="fx-t">binary 1010 0000</text>
<text x="370" y="70" class="fx-t">hex a0</text>
<text x="370" y="94" class="fx-t">decimal 128 + 32 = 160</text>
<text x="40" y="160" class="fx-t-b">1 byte = 8 bits = 2 hex digits</text>
<text x="40" y="184" class="fx-t-sm">a 32-byte hash = 256 bits = 64 hex digits, which is why block hashes are always 64 characters</text>
</svg>
<figcaption>Figure 1 · One byte written three ways. Every 4 bits become one hex digit, which is exactly why a 64-character hash stands for 256 bits.</figcaption>
</figure>

The 100,000 sats Alice pays Bob are written `0x186a0` in hex:

$$
\text{0x186a0} = 1 \times 16^4 + 8 \times 16^3 + 6 \times 16^2 + 10 \times 16^1 + 0 \times 16^0 = 100{,}000
$$

- $16^4, 16^3, \dots$: the place values, like ten-thousands, thousands, hundreds, tens and ones in decimal;
- the digit $10$: written `a` in hex.

Term by term: $65{,}536 + 32{,}768 + 1{,}536 + 160 + 0 = 100{,}000$. **Hex is not encryption; it is just another way to write the same number.**

### How big is $2^{256}$?

A Bitcoin private key is a 256-bit number, and a hash output is 256 bits too, so there are $2^{256}$ possible values. Fold a sheet of paper once and its thickness doubles; fold it 10 times and it is $2^{10} = 1024$ times thicker — about “a thousand”. That approximation is handy:

$$
2^{10} \approx 10^3 \quad\Longrightarrow\quad 2^{256} = \left(2^{10}\right)^{25.6} \approx 10^{77}
$$

- $2^{10} = 1024$: 2.4% more than 1000, so this estimate runs a little low;
- $25.6 = 256/10$: 256 bits contain 25.6 groups of ten bits.

The exact value is $2^{256} \approx 1.16 \times 10^{77}$. For comparison, the Earth contains roughly $10^{50}$ atoms.

::demo[math-toolkit-scale]

### Clock arithmetic: count to the end and wrap around

It's 9 o'clock. What time is it 5 hours later? Two o'clock, not fourteen. A clock has only 12 marks, and when you reach 12 you are back at 0. This wrap-around arithmetic is called **modular arithmetic**, and 12 is the **modulus**.

<figure>
<svg viewBox="0 0 640 300" role="img" aria-label="Clock arithmetic modulo 12">
<defs><marker id="math-toolkit-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>
<circle cx="150" cy="150" r="100" class="fx-line"/>
<circle cx="150.0" cy="50.0" r="4" class="fx-fill-muted"/><text x="150.0" y="33.0" text-anchor="middle" class="fx-t">0</text><circle cx="200.0" cy="63.4" r="4" class="fx-fill-muted"/><text x="211.0" y="49.3" text-anchor="middle" class="fx-t">1</text><circle cx="236.6" cy="100.0" r="7" class="fx-fill-orange"/><text x="255.7" y="94.0" text-anchor="middle" class="fx-t-hl">2</text><circle cx="250.0" cy="150.0" r="4" class="fx-fill-muted"/><text x="272.0" y="155.0" text-anchor="middle" class="fx-t">3</text><circle cx="236.6" cy="200.0" r="4" class="fx-fill-muted"/><text x="255.7" y="216.0" text-anchor="middle" class="fx-t">4</text><circle cx="200.0" cy="236.6" r="4" class="fx-fill-muted"/><text x="211.0" y="260.7" text-anchor="middle" class="fx-t">5</text><circle cx="150.0" cy="250.0" r="4" class="fx-fill-muted"/><text x="150.0" y="277.0" text-anchor="middle" class="fx-t">6</text><circle cx="100.0" cy="236.6" r="4" class="fx-fill-muted"/><text x="89.0" y="260.7" text-anchor="middle" class="fx-t">7</text><circle cx="63.4" cy="200.0" r="4" class="fx-fill-muted"/><text x="44.3" y="216.0" text-anchor="middle" class="fx-t">8</text><circle cx="50.0" cy="150.0" r="7" class="fx-fill-blue"/><text x="28.0" y="155.0" text-anchor="middle" class="fx-t-blue">9</text><circle cx="63.4" cy="100.0" r="4" class="fx-fill-muted"/><text x="44.3" y="94.0" text-anchor="middle" class="fx-t">10</text><circle cx="100.0" cy="63.4" r="4" class="fx-fill-muted"/><text x="89.0" y="49.3" text-anchor="middle" class="fx-t">11</text>
<path d="M74.0,150.0 A76,76 0 0 1 215.8,112.0" class="fx-line-hl" marker-end="url(#math-toolkit-en-ah1)"/>
<text x="150" y="155" text-anchor="middle" class="fx-t-hl">+5</text>
<text x="330" y="70" class="fx-t-b">9 + 5 = 14 ≡ 2 (mod 12)</text>
<text x="330" y="92" class="fx-t-sm">start at 9, walk 5 marks, pass 0 and keep going</text>
<text x="330" y="140" class="fx-t-b">7 × 8 = 56 ≡ 8 (mod 12)</text>
<text x="330" y="162" class="fx-t-sm">56 = 4 × 12 + 8: keep only the remainder</text>
<text x="330" y="210" class="fx-t-b">−1 ≡ 11 (mod 12)</text>
<text x="330" y="232" class="fx-t-sm">step back one mark and land on 11</text>
</svg>
<figcaption>Figure 2 · A mod-12 clock. “≡” reads “is congruent to”: both sides leave the same remainder when divided by 12. Bitcoin's elliptic curve uses exactly these rules, on a clock with about $1.16 \times 10^{77}$ marks.</figcaption>
</figure>

In math notation, $a \bmod n$ means “the remainder when $a$ is divided by $n$”: $14 \bmod 12 = 2$ and $56 \bmod 12 = 8$. Bitcoin's public keys and signatures all live on such a giant clock face, so numbers never “overflow” and every result is an exact integer.

> [!THINK] A byte holds at most 255. In a world with only one byte, what is `0xff` plus 1?
> Think first, then reveal.
> ---
> `0x00`. A byte is a clock with 256 marks: $255 + 1 = 256 \equiv 0 \pmod{256}$. Fixed-width integers in computers are modular arithmetic by nature; this is called overflow or wrap-around. Bitcoin's 2010 value-overflow incident was exactly this: two huge output amounts added together went past the 64-bit range and wrapped to a negative number, slipping past the “outputs may not exceed inputs” check ([[coinbase]] tells the story).

## @mechanics
### ① Bits, bytes and hex: positional notation

Every base follows one rule: **multiply each digit by a power of the base and add everything up.**

$$
N = \sum_{i=0}^{k-1} d_i \, b^{\,i}
$$

- $b$: the base (2 for binary, 10 for decimal, 16 for hex);
- $d_i$: the digit in position $i$, counting from the right, between $0$ and $b-1$;
- $k$: the number of digits.

One more real number. The nonce in the genesis block header is 2,083,236,893, which is `0x7c2bac1d` in hex:

$$
\begin{aligned}
&7 \times 16^7 + 12 \times 16^6 + 2 \times 16^5 + 11 \times 16^4 \\
&{}+ 10 \times 16^3 + 12 \times 16^2 + 1 \times 16 + 13 \\
&= 2{,}083{,}236{,}893
\end{aligned}
$$

It fills exactly 4 bytes (8 hex digits) because the block header reserves 32 bits for the nonce, so its maximum is $2^{32} - 1 \approx 4.3$ billion ([[block-header]]). Here the advantage of hex is plain to see: eight characters tell you at a glance that it fills 4 bytes, while the ten decimal digits don't.

Sizes you will meet again and again:

| Thing | Bytes | Bits | Hex characters |
|---|---|---|---|
| Amount (sats) | 8 | 64 | 16 |
| Nonce, version, timestamp | 4 | 32 | 8 |
| RIPEMD-160 / HASH160 | 20 | 160 | 40 |
| SHA-256, txid, private key | 32 | 256 | 64 |
| Compressed public key | 33 | 264 | 66 |

When you see a hex string, count its characters and divide by 2 to get its bytes. Sixty-four characters is usually a hash or a private key; sixty-six characters starting with `02` or `03` is usually a compressed public key ([[elliptic-curves]]).

### ② Exponents and logarithms: “how many doublings?”

An exponent answers “what do I get after doubling $n$ times?”. The **base-2 logarithm** answers the reverse: “how many doublings get me to $x$?” — or, equivalently, “how many times can $x$ be halved before it reaches 1?”

$$
\log_2 x = y \iff 2^y = x, \qquad \log_2(a \times b) = \log_2 a + \log_2 b
$$

- $x$: a positive number;
- $y$: the number of doublings, which is also roughly how many bits it takes to write $x$;
- the second rule: when numbers multiply, their bit counts add.

Logarithms turn giant multiplications into additions, which is why cryptographers talk in “bits”:

- $\log_2 4000 \approx 11.97$: a Merkle tree over 4,000 transactions is only 12 levels deep ([[merkle-trees]]);
- $\log_2(5.7 \times 10^{23}) \approx 79$: mining a block today is like demanding about 79 leading zero bits ([[difficulty]]);
- the network does about $9 \times 10^{20}$ hashes per second ($\log_2 \approx 69.6$), and a year has about $3.2 \times 10^7$ seconds ($\log_2 \approx 24.9$). Add them: **the whole network does about $2^{94.5}$ hashes a year.**

> [!KEY] Subtracting bits gives the ratio
> $2^{256}$ is not twice $2^{128}$ — it is $2^{256-128} = 2^{128}$ times larger. Each extra bit of security doubles an attacker's work; ten extra bits multiply it by a thousand.

### ③ Byte order: why explorers show txids “backwards”

A multi-byte integer can be laid out in memory in two ways:

- **big-endian**: most significant byte first, the way people write numbers;
- **little-endian**: least significant byte first.

Inside transactions and block headers, Bitcoin stores integers **little-endian**. As 8 bytes, 100,000 is `00 00 00 00 00 01 86 a0` big-endian, and exactly the reverse little-endian.

<figure>
<svg viewBox="0 0 660 190" role="img" aria-label="Big-endian versus little-endian">
<defs><marker id="math-toolkit-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="14" y="44" class="fx-t-b">big</text>
<rect x="90" y="24" width="60" height="32" rx="4" class="fx-box2"/><text x="120" y="45" text-anchor="middle" class="fx-mono">00</text>
<rect x="150" y="24" width="60" height="32" rx="4" class="fx-box2"/><text x="180" y="45" text-anchor="middle" class="fx-mono">00</text>
<rect x="210" y="24" width="60" height="32" rx="4" class="fx-box2"/><text x="240" y="45" text-anchor="middle" class="fx-mono">00</text>
<rect x="270" y="24" width="60" height="32" rx="4" class="fx-box2"/><text x="300" y="45" text-anchor="middle" class="fx-mono">00</text>
<rect x="330" y="24" width="60" height="32" rx="4" class="fx-box2"/><text x="360" y="45" text-anchor="middle" class="fx-mono">00</text>
<rect x="390" y="24" width="60" height="32" rx="4" class="fx-teal"/><text x="420" y="45" text-anchor="middle" class="fx-mono">01</text>
<rect x="450" y="24" width="60" height="32" rx="4" class="fx-blue"/><text x="480" y="45" text-anchor="middle" class="fx-mono">86</text>
<rect x="510" y="24" width="60" height="32" rx="4" class="fx-hl"/><text x="540" y="45" text-anchor="middle" class="fx-mono">a0</text>
<text x="14" y="144" class="fx-t-b">little</text>
<rect x="90" y="124" width="60" height="32" rx="4" class="fx-hl"/><text x="120" y="145" text-anchor="middle" class="fx-mono">a0</text>
<rect x="150" y="124" width="60" height="32" rx="4" class="fx-blue"/><text x="180" y="145" text-anchor="middle" class="fx-mono">86</text>
<rect x="210" y="124" width="60" height="32" rx="4" class="fx-teal"/><text x="240" y="145" text-anchor="middle" class="fx-mono">01</text>
<rect x="270" y="124" width="60" height="32" rx="4" class="fx-box2"/><text x="300" y="145" text-anchor="middle" class="fx-mono">00</text>
<rect x="330" y="124" width="60" height="32" rx="4" class="fx-box2"/><text x="360" y="145" text-anchor="middle" class="fx-mono">00</text>
<rect x="390" y="124" width="60" height="32" rx="4" class="fx-box2"/><text x="420" y="145" text-anchor="middle" class="fx-mono">00</text>
<rect x="450" y="124" width="60" height="32" rx="4" class="fx-box2"/><text x="480" y="145" text-anchor="middle" class="fx-mono">00</text>
<rect x="510" y="124" width="60" height="32" rx="4" class="fx-box2"/><text x="540" y="145" text-anchor="middle" class="fx-mono">00</text>
<line x1="540" y1="58" x2="124" y2="120" class="fx-line" marker-end="url(#math-toolkit-en-ah2)"/>
<line x1="480" y1="58" x2="182" y2="120" class="fx-line" marker-end="url(#math-toolkit-en-ah2)"/>
<line x1="420" y1="58" x2="240" y2="120" class="fx-line" marker-end="url(#math-toolkit-en-ah2)"/>
<text x="584" y="45" class="fx-t-sm">humans</text>
<text x="584" y="145" class="fx-t-sm">in the tx</text>
<text x="90" y="182" class="fx-t-sm">100,000 = 0x0186a0, stored as 8 little-endian bytes in Alice's tx: a086010000000000</text>
</svg>
<figcaption>Figure 3 · One number, two byte orders. The value is unchanged; only the order of the bytes differs. Search Alice's transaction hex for `a086010000000000` and you will find the 100,000 sats paid to Bob.</figcaption>
</figure>

> [!ALICE] Finding Bob's money in the raw bytes
> The first output of Alice's transaction pays 100,000 sats; its raw bytes are `a086010000000000`. The change of 23,955 sats $= \text{0x5d93}$ is stored as `935d000000000000`. The `02000000` at the very start is version 2, also little-endian. [[raw-transaction]] takes the whole transaction apart byte by byte.

**Why are txids shown backwards?** A transaction's SHA256d output is 32 bytes, and Bitcoin internally treats it as a little-endian 256-bit integer. To display it “like a number”, explorers print the bytes in reverse. The raw hash of Alice's transaction starts `9ba9fe5d…`, while the txid you see in an explorer is `b8f86e95…a99b` — the same bytes in the opposite order. Block hashes work the same way, which is why their “leading zeros” appear on the left of the displayed form ([[difficulty]]).

### ④ Modular arithmetic: add, multiply, invert, and Fermat's little theorem

The formal definition of **congruence**:

$$
a \equiv b \pmod{n} \iff n \text{ divides } (a - b)
$$

- $a, b$: two integers;
- $n$: the modulus;
- meaning: $a$ and $b$ point to the same mark on an $n$-mark clock.

Addition, subtraction and multiplication can be done “compute, then reduce” or “reduce, then compute” — the answer is the same. The hard one is **division**. In modular arithmetic, “divide by $a$” means “multiply by the **inverse** $a^{-1}$”, the number with $a \times a^{-1} \equiv 1$.

An inverse does not always exist. Modulo 12, the number 3 has none: $3 \times 1, 3 \times 2, \dots$ can only leave remainders 0, 3, 6 or 9, never 1, because 3 and 12 share a factor. **If the modulus is a prime $p$, every number from 1 to $p-1$ has an inverse.** That is why Bitcoin's curve and signatures all work “modulo a large prime”.

How do you find an inverse? Two routes. The first is the **extended Euclidean algorithm**: divide repeatedly, then work backwards. For $5^{-1} \bmod 97$:

$$
\begin{aligned}
97 &= 19 \times 5 + 2 \\
5 &= 2 \times 2 + 1 \\
\Rightarrow\ 1 &= 5 - 2 \times 2 = 5 - 2 \times (97 - 19 \times 5) = 39 \times 5 - 2 \times 97
\end{aligned}
$$

So $5 \times 39 \equiv 1 \pmod{97}$, that is, $5^{-1} \equiv 39$. Check: $5 \times 39 = 195 = 2 \times 97 + 1$.

The second route is **Fermat's little theorem**:

$$
\begin{gathered}
a^{p-1} \equiv 1 \pmod{p} \qquad (p \text{ prime},\ p \nmid a) \\
\Longrightarrow\quad a^{-1} \equiv a^{p-2} \pmod{p}
\end{gathered}
$$

- $p$: a prime modulus;
- $a$: an integer that is not a multiple of $p$;
- consequence: split $a^{p-1}$ into $a \times a^{p-2}$, and the second factor is the inverse.

> [!EXAMPLE] Fermat's route to $5^{-1} \bmod 97$
> $5^{95} \bmod 97 = 39$, matching the Euclidean result, and $5^{96} \bmod 97 = 1$, just as Fermat promises.
> Computing $5^{95}$ does not take 94 multiplications. Since $95 = 64 + 16 + 8 + 4 + 2 + 1$, square 5 six times to get $5^2, 5^4, \dots, 5^{64}$, then multiply the pieces you need — about a dozen multiplications in total. This square-and-multiply trick becomes double-and-add in [[elliptic-curves]], where it turns a private key into a public key.

::demo[math-toolkit-clock]

### ⑤ The probability of rare events: expected tries and “at least once”

Mining, guessing a private key and hunting for hash collisions are all the same game: a tiny success probability $p$ per try, repeated independently. Two formulas cover it:

$$
\begin{gathered}
\mathbb{E}[\text{tries}] = \frac{1}{p}, \\
P(\text{at least one success in } N \text{ tries}) = 1 - (1-p)^N \approx 1 - e^{-Np}
\end{gathered}
$$

- $p$: the chance that one try succeeds;
- $N$: the number of tries;
- **independent**: tries don't affect each other, so however many failed before, the next still has chance $p$;
- the approximation $1 - e^{-Np}$ is very accurate when $p$ is small.

> [!EXAMPLE] Dice and mining
> The chance of rolling a 6 is $p = 1/6$, so you need 6 rolls on average. But the chance of **at least one 6 in 6 rolls** is only $1 - (5/6)^6 \approx 66.5\%$, not 100%.
> The general rule: when the number of tries equals the expected number ($Np = 1$), the success probability is about $1 - e^{-1} \approx 63\%$. A mining rig that “expects” a block in 86 years is not guaranteed one in 86 years — and might win tomorrow ([[mining]]).

The same formula shows why private keys are safe. A random guess hits a given Bitcoin private key with probability about $2^{-256}$. Even if the network's entire yearly output of $2^{94.5}$ hashes were spent on guesses, $Np \approx 2^{94.5-256} = 2^{-161.5}$ — as good as zero.

That conclusion has one condition: **the private key must be picked truly at random from all $2^{256}$ numbers.** If someone uses the hash of a sentence as a key (a so-called “brain wallet”), or a wallet's random number generator is flawed, the real search space is far smaller. An attacker doesn't need to try $2^{256}$ values — only common phrases, or the few billion values the broken generator can produce. Historically, coins in large numbers of brain wallets were swept by automated scripts soon after they arrived. Measured in bits: 12 words picked at random from a list of 2,048, minus the checksum, give exactly 128 bits of randomness ([[bip39]]), while a “memorable sentence” a person makes up may have only twenty or thirty. Security depends on how large the space you **actually** picked from is, not on the theoretical maximum.

### ⑥ Where each tool shows up later

| Tool | Where it is used |
|---|---|
| Hex and byte sizes | [[raw-transaction]] reads a transaction byte by byte; the 80 bytes of [[block-header]] |
| $\log_2$ and bits | leading zeros in [[difficulty]]; tree depth in [[merkle-trees]]; attack costs in [[hashing]] |
| Little-endian | how txids and block hashes are displayed; amounts and version numbers in transactions |
| Modular arithmetic, inverses | point addition in [[elliptic-curves]]; $s = k^{-1}(z + rd)$ in [[signatures]] |
| Expectation and probability | [[mining]], [[block-timing]], the birthday attack in [[hashing]] |

> [!DEEP] Why not floating point?
> An ordinary JavaScript number is a 64-bit float that can only represent integers exactly up to $2^{53}$. Bitcoin amounts top out around $2.1 \times 10^{15}$ sats, just inside that range; but 256-bit keys and hashes are far beyond it and need big integers (BigInt). This lesson's demos, and the signature demos later, use BigInt so that every digit is exact.

## @analogy
The whole toolbox fits inside a car's **odometer**.

An odometer has a fixed number of wheels, just as a 256-bit number has a fixed number of digits. When a wheel reaches its last symbol it wraps back to 0 and nudges its left neighbor forward — that is modular arithmetic and carrying. The wheels could be printed 0–9 or 0–f: that is the difference between decimal and hex, and the distance itself doesn't change. How far you can drive before the odometer rolls over depends on the number of wheels: one more hex wheel multiplies the limit by 16 (exponents), and asking “how many wheels does this trip need?” is a logarithm. Some people read the dial left to right and some right to left: big-endian and little-endian. And the chance that a day's drive stops on one exact reading is the probability of a rare event.

The analogy breaks in one important place. An odometer only adds one at a time; it never multiplies, and it has no notion of an inverse. The clock Bitcoin uses must have a **prime** number of marks so that every multiplication can be “divided back out”. No mechanical odometer shows that property — it only reveals its power in [[elliptic-curves]] and [[signatures]].

## @misconceptions
- **“Hex is a kind of encryption.”** — No. It is a notation that writes every 4 bits as one symbol, and anyone can convert it back to decimal. A private key written in hex is still in plain sight.
- **“$2^{256}$ is just twice $2^{128}$.”** — It is $2^{128}$ times larger. Each +1 in the exponent doubles the number; +128 doubles it 128 times.
- **“The txid in an explorer is the raw SHA256d output.”** — It is the byte-reversed version. Search for the raw output and you won't find the transaction.
- **“Modular arithmetic is approximate and loses precision.”** — The opposite: it keeps only the remainder and is exact integer arithmetic throughout, with no rounding at all.
- **“If the chance is one in a thousand, a thousand tries guarantee success.”** — Only about 63%. Reaching 99% takes roughly 4,600 tries.
- **“You can divide by any number in modular arithmetic.”** — Only numbers that share no factor with the modulus have inverses. With a prime modulus every nonzero number qualifies, which is exactly why Bitcoin uses prime moduli.

## @takeaways
- 1 byte = 8 bits = 2 hex digits; a 32-byte hash or private key is 64 hex characters.
- $2^{10} \approx 10^3$, so $2^{256} \approx 10^{77}$; $\log_2$ turns “how many doublings” into bits, and each extra bit of security doubles an attacker's cost.
- Bitcoin stores integers little-endian inside transactions and headers; explorers show txids and block hashes byte-reversed.
- Modular arithmetic is clock arithmetic; with a prime modulus $p$ every nonzero number has an inverse, $a^{-1} \equiv a^{p-2} \pmod p$.
- For independent repeated tries, the expected count is $1/p$, while the chance of at least one success is $1 - (1-p)^N \approx 1 - e^{-Np}$.

## @quiz
1. A counter can hold only one byte. What does `0xff` plus 1 become?
   - [ ] `0x100`
   - [x] `0x00`
   - [ ] `0xfe`
   - [ ] The program crashes
   > A byte is a clock with 256 marks: $255 + 1 = 256 \equiv 0 \pmod{256}$. `0x100` needs 9 bits; one byte can't hold it, so the top bit is lost and `00` remains.
2. Version 2 is written into a transaction as 4 little-endian bytes. Which raw bytes appear?
   - [ ] `00000002`
   - [x] `02000000`
   - [ ] `20000000`
   - [ ] `00000020`
   > Little-endian puts the least significant byte first. Big-endian 2 is `00 00 00 02`; reversed, it is `02 00 00 00`. The two hex digits inside each byte are never split apart.
3. One scheme has 128-bit security, another 256-bit. How much harder is the second to break?
   - [ ] 2 times
   - [ ] 128 times
   - [x] $2^{128}$ times
   - [ ] $2^{256}$ times
   > Subtract the bits to get the exponent of the ratio: $2^{256} / 2^{128} = 2^{128} \approx 3.4 \times 10^{38}$. “Twice” treats the exponents as ordinary numbers.
4. What is the inverse of 3 modulo 7?
   - [ ] 2
   - [ ] 4
   - [x] 5
   - [ ] 3 has no inverse
   > $3 \times 5 = 15 = 2 \times 7 + 1 \equiv 1 \pmod 7$. Fermat gives the same: $3^{7-2} = 3^5 = 243 \equiv 5 \pmod 7$. Since 7 is prime, every number from 1 to 6 has an inverse.
5. Each try succeeds with probability $1/1000$. After 1,000 independent tries, what is the chance of at least one success?
   - [ ] 100%
   - [ ] 50%
   - [x] 63%
   - [ ] 10%
   > $1 - (1 - 0.001)^{1000} \approx 1 - e^{-1} \approx 63\%$. The expected count is 1,000, but “expected” is not “guaranteed”: there is a 37% chance of no success at all.
6. Why is Bitcoin's elliptic-curve math done modulo a large prime?
   - [ ] Primes keep the numbers small and fast
   - [x] Modulo a prime every nonzero number has an inverse, so “division” always works
   - [ ] Primes guarantee that hashes never collide
   - [ ] It's a historical accident; a composite modulus would work just as well
   > Point addition and the signature formulas both divide (multiply by an inverse). Modulo a composite number, some values have no inverse and the formulas break at certain points; modulo a prime that never happens.

## @further
- [Wikipedia: Modular arithmetic](https://en.wikipedia.org/wiki/Modular_arithmetic) — congruences, inverses and the Chinese remainder theorem in one place.
- [Wikipedia: Fermat's little theorem](https://en.wikipedia.org/wiki/Fermat%27s_little_theorem) — several proofs, and how the theorem is used in cryptography.
- [Wikipedia: Endianness](https://en.wikipedia.org/wiki/Endianness) — where big- and little-endian come from, and which systems chose which.
- [learnmeabitcoin: technical guide](https://learnmeabitcoin.com/technical/) — plenty of hex and byte-order examples taken from real Bitcoin data.
- [Mastering Bitcoin (3rd ed.)](https://github.com/bitcoinbook/bitcoinbook) — chapter 4 treats keys mathematically and pairs well with this stage.

## @next
The tools are ready. The first thing we build with them is a machine that squeezes any data into a 256-bit “fingerprint”: the same input always gives the same fingerprint, a one-bit change makes it unrecognizable, and nobody can run it backwards. The next lesson, [[hashing]], opens that machine up and uses a real collision experiment to show where the number $2^{128}$ comes from.
