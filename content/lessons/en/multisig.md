---
id: multisig
prereqs: script, security, custody, timelocks, descriptors, psbt
demo: multisig
---

# Multisig and Custody Design: Don't Trust a Single Lock

## @hook
A single key fails in two opposite ways: lose it and the coins are gone, leak it and they are stolen. **Multisig** requires any $m$ of $n$ independent keys. A little binomial math shows that 2-of-3 cuts *both* risks at once, and a little common sense shows the catch: it only works if the keys are truly independent and every cosigner can rebuild the lock.

## @bridge
[[security]] listed the threats and [[custody]] asked who should hold the keys. [[script]] introduced `OP_CHECKMULTISIG`, [[descriptors]] wrote a 2-of-3 wallet in one line, and [[psbt]] gave signers a way to pass one transaction around. Now we put them together and design real custody. This lesson forges Key ① — Ownership in its sturdiest form: ownership spread across several keys, places and people, and, with [[timelocks]], ownership that can pass to an heir. Later, [[schnorr]] and [[taproot]] make the same idea smaller and more private.

## @intuition
### One key, two ways to fail

Picture Alice's savings protected by one seed. Over the next ten years, two different bad things can happen:

- **Loss.** The seed backup burns, gets thrown out, or Alice forgets where it is. The coins still exist, but nobody can move them ever again.
- **Theft.** Someone photographs the seed, a fake wallet app phishes it, or a burglar finds it. The coins move to someone else.

With one key, fixing one risk worsens the other. Make a second copy of the seed and loss becomes rarer, but there are now two places a thief can look. Say each copy has a 5% chance of being lost and a 2% chance of being stolen over those ten years (illustrative numbers):

| Setup | Coins lost if… | Coins stolen if… | Loss | Theft |
|---|---|---|---|---|
| 1 seed | the copy is lost | the copy is stolen | 5% | 2% |
| 2 copies of the seed | both copies are lost | *either* copy is stolen | 0.25% | 3.96% |

That's a seesaw. Backups push one end down and the other end up.

### m-of-n breaks the seesaw

Now give the coins a lock that needs **any 2 of 3 different keys**. Each key is a complete, independent private key made by a different device. The coins are lost only if 2 or more keys are lost; they are stolen only if a thief gets 2 or more.

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="Alice's geographic 2-of-3 layout">
<defs><marker id="multisig-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="105" width="180" height="70" rx="12" class="fx-hl"/>
<text x="340" y="132" text-anchor="middle" class="fx-t-b">2-of-3 vault</text>
<text x="340" y="152" text-anchor="middle" class="fx-mono">bc1qfsdjavew…hyx7x</text>
<rect x="15" y="20" width="200" height="80" rx="12" class="fx-blue"/>
<text x="115" y="46" text-anchor="middle" class="fx-t-b">Home</text>
<text x="115" y="66" text-anchor="middle" class="fx-t-sm">hardware wallet, vendor X</text>
<text x="115" y="86" text-anchor="middle" class="fx-t-sm">key 1 · fp 0f8847fa</text>
<rect x="465" y="20" width="200" height="80" rx="12" class="fx-purple"/>
<text x="565" y="46" text-anchor="middle" class="fx-t-b">Bank safe-deposit box</text>
<text x="565" y="66" text-anchor="middle" class="fx-t-sm">hardware wallet, vendor Y</text>
<text x="565" y="86" text-anchor="middle" class="fx-t-sm">key 2 · fp fccc06e7</text>
<rect x="240" y="200" width="200" height="70" rx="12" class="fx-teal"/>
<text x="340" y="226" text-anchor="middle" class="fx-t-b">Brother's house</text>
<text x="340" y="246" text-anchor="middle" class="fx-t-sm">key 3 · fp 33c04ae3</text>
<line x1="215" y1="75" x2="262" y2="112" class="fx-line-ok" marker-end="url(#multisig-en-ah1)"/>
<line x1="465" y1="75" x2="418" y2="112" class="fx-line-ok" marker-end="url(#multisig-en-ah1)"/>
<line x1="340" y1="200" x2="340" y2="178" class="fx-line fx-dash" marker-end="url(#multisig-en-ah1)"/>
<text x="340" y="30" text-anchor="middle" class="fx-t-sm">each site also keeps a copy of the descriptor</text>
<text x="340" y="48" text-anchor="middle" class="fx-t-sm">(all three xpubs), which can't spend anything</text>
<text x="520" y="200" class="fx-t-sm">any two sites can spend;</text>
<text x="520" y="216" class="fx-t-sm">no single site can</text>
</svg>
<figcaption>Figure 1 · Alice's planned savings vault. Any two keys sign; one fire, one burglary or one lost device is survivable. The fingerprints and the address are real, computed from the course's teaching seeds.</figcaption>
</figure>

With the same 5% and 2%, 2-of-3 loses the coins with probability 0.725% and gets robbed with probability 0.118%. **Both** numbers fall below single-sig's. The price is effort: every payment needs two devices in two places, and the setup has more parts to get wrong.

> [!THINK] Alice buys three hardware wallets for a 2-of-3 and keeps all three in the safe in the apartment. Is Alice safer than with one hardware wallet?
> Predict first.
> ---
> Only against *independent* failures, such as one device dying or one seed backup fading. Against the failures that actually hit homes, such as fire, flood or a burglar who opens the safe, all three keys fail together, and the math reverts to single-sig (or worse, since three devices in one safe are three things to steal at once). **Independence is part of the design, not a detail.** The main demo's “same house” switch shows it in numbers.

## @mechanics
### ① The failure math

Assume each of the $n$ keys is lost independently with probability $p$ during some period, and falls into an attacker's hands independently with probability $q$. The coins are **lost** when fewer than $m$ keys survive, that is, when more than $n - m$ keys are lost. They are **stolen** when the attacker holds at least $m$ keys:

$$
P(\text{lose}) = \sum_{k = n-m+1}^{n} \binom{n}{k} p^k (1-p)^{n-k}
\qquad
P(\text{theft}) = \sum_{k=m}^{n} \binom{n}{k} q^k (1-q)^{n-k}
$$

- $n$: keys in total; $m$: keys needed to spend;
- $k$: how many keys are lost (left sum) or captured (right sum);
- $\binom{n}{k}$: the number of ways to choose which $k$ keys;
- $p$, $q$: per-key probabilities of loss and of capture over the period.

> [!EXAMPLE] 2-of-3 with p = 5% and q = 2%
> Loss needs 2 or 3 of 3 keys gone: $3p^2(1-p) + p^3 = 3 \times 0.0025 \times 0.95 + 0.000125 = 0.725\%$. Theft needs 2 or 3 captured: $3q^2(1-q) + q^3 = 3 \times 0.0004 \times 0.98 + 0.000008 = 0.118\%$. Compared with single-sig's 5% and 2%, loss drops about 7× and theft about 17×.

| Scheme | P(loss), p = 5% | P(theft), q = 2% | Comment |
|---|---|---|---|
| 1-of-1 | 5% | 2% | one point of failure, both ways |
| 1-of-2 (seed copied) | 0.25% | 3.96% | the seesaw: safer from loss, easier to rob |
| 2-of-2 | 9.75% | 0.04% | no fault tolerance: either key lost locks the coins |
| 2-of-3 | 0.725% | 0.118% | the popular sweet spot |
| 3-of-5 | 0.116% | 0.0078% | stronger still, but five keys to manage |

Two cautions about these numbers. First, the model's heart is **independence**. If one event can destroy every key (all in one house, with yearly probability $f$), then

$$
P(\text{lose}) = f + (1 - f) \times P_{\text{binomial}}(\text{lose})
$$

- $f$: probability of the shared disaster;
- $P_{\text{binomial}}$: the independent-failure formula above.

With $f = 2\%$, 2-of-3 rises from 0.725% to $0.02 + 0.98 \times 0.00725 \approx 2.7\%$. Second, real $p$ and $q$ are not constants of nature. More keys mean more procedures, and **operational mistakes** (a lost descriptor, an untested restore) are often the biggest risk of all. The main demo lets you move $p$, $q$, $m$, $n$ and $f$ and watch every scheme at once.

### ② Inside the lock: a real 2-of-3, byte by byte

Alice's vault is a P2WSH output. Its witness script, built from the three keys sorted by their bytes (BIP67, `sortedmulti`), is

`OP_2 <key 3> <key 1> <key 2> OP_3 OP_CHECKMULTISIG`

That is $1 + 3 \times 34 + 1 + 1 = 105$ bytes (the formula from [[descriptors]]). The output itself stores only `OP_0` and the script's 32-byte SHA-256, which becomes the 62-character address `bc1qfsdjavew…hyx7x`. To spend, the witness must supply

`<>  <sig by key 3>  <sig by key 1>  <witness script>`

and the script runs. `OP_CHECKMULTISIG` pops $n = 3$ and the three keys, then $m = 2$ and two signatures, then **one more item**. That extra pop is a bug in Satoshi's original code. It can't be removed without a hard fork, so every multisig spend feeds it a dummy; BIP147 (NULLDUMMY, activated with SegWit in 2017) requires the dummy to be empty.

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="OP_CHECKMULTISIG walks forward through the key list">
<defs><marker id="multisig-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="35" class="fx-t-b">signatures</text>
<rect x="130" y="15" width="140" height="34" rx="8" class="fx-ok"/><text x="200" y="37" text-anchor="middle" class="fx-t">sig by key 3</text>
<rect x="290" y="15" width="140" height="34" rx="8" class="fx-ok"/><text x="360" y="37" text-anchor="middle" class="fx-t">sig by key 1</text>
<text x="20" y="150" class="fx-t-b">keys (script order)</text>
<rect x="130" y="130" width="140" height="34" rx="8" class="fx-box"/><text x="200" y="152" text-anchor="middle" class="fx-t">key 3</text>
<rect x="290" y="130" width="140" height="34" rx="8" class="fx-box"/><text x="360" y="152" text-anchor="middle" class="fx-t">key 1</text>
<rect x="450" y="130" width="140" height="34" rx="8" class="fx-box2"/><text x="520" y="152" text-anchor="middle" class="fx-t">key 2</text>
<line x1="200" y1="49" x2="200" y2="127" class="fx-line-ok" marker-end="url(#multisig-en-ah2)"/>
<line x1="360" y1="49" x2="360" y2="127" class="fx-line-ok" marker-end="url(#multisig-en-ah2)"/>
<text x="210" y="95" class="fx-t-ok">✓ match</text>
<text x="370" y="95" class="fx-t-ok">✓ match</text>
<text x="20" y="195" class="fx-t-sm">Each signature is tried against the next unused keys, left to right, never going back.</text>
<text x="450" y="95" class="fx-t-sm">swap the two sigs → fail</text>
</svg>
<figcaption>Figure 2 · How OP_CHECKMULTISIG matches. It walks the key list forward only, so signatures must appear in the same order as their keys. That is why the dummy and the ordering rules exist, and why the demo's “reverse order” switch makes a valid pair of signatures fail.</figcaption>
</figure>

::demo[multisig-script]

How much does all this weigh? For an m-of-n P2WSH spend with typical 72-byte signatures (DER plus the sighash byte), the witness is about

$$
w \approx \underbrace{1}_{\text{item count}} + \underbrace{1}_{\text{dummy}} + \underbrace{73\,m}_{\text{signatures}} + \underbrace{1 + (3 + 34n)}_{\text{witness script}}\ \text{WU}
$$

- $73$: one length byte plus a 72-byte signature (it is 71–73 in practice);
- $3 + 34n$: the witness script size from above; the extra 1 is its length byte.

> [!EXAMPLE] Alice's vault
> $1 + 1 + 146 + 1 + 105 = 254$ WU of witness; the real run in the demo gives 252 WU because one signature happened to be a byte shorter. Add the input's 41 non-witness bytes at 4 WU each ($164$ WU) and the input weighs about 418 WU ≈ 104.5 vB, against 68 vB for Alice's single-sig inputs. At 5 sat/vB that's about 520 sats per multisig input instead of 340.

Limits worth knowing: P2SH multisig tops out at 15 keys, because a redeem script push may be at most 520 bytes ($15 \times 34 + 3 = 513$); `OP_CHECKMULTISIG` itself never accepts more than 20 keys, which P2WSH can reach.

### ③ Taproot: multisig that looks like single-sig

P2WSH reveals the whole policy when you spend: every public key and the 2-of-3 rule, forever on chain. Taproot offers two better shapes ([[taproot]]):

- **Key path with MuSig2** (BIP327). The signers combine their public keys into one aggregate key and, in two rounds of communication, produce **one 64-byte Schnorr signature** ([[schnorr]]). On chain it looks exactly like a single-sig payment, and the input costs about 57.5 vB. The catch: plain MuSig2 is $n$-of-$n$, and signing is interactive.
- **Script leaves.** A threshold rule such as `multi_a(2,K1,K2,K3)` compiles to `<K1> OP_CHECKSIG <K2> OP_CHECKSIGADD <K3> OP_CHECKSIGADD OP_2 OP_NUMEQUAL`. OP_CHECKSIGADD counts valid signatures instead of walking a list, so there is no dummy and no ordering trick. Only the leaf actually used is revealed.

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="A Taproot 2-of-3: MuSig2 key path on the outside, script leaves inside">
<defs><marker id="multisig-en-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="230" y="12" width="220" height="50" rx="10" class="fx-hl"/>
<text x="340" y="34" text-anchor="middle" class="fx-t-b">output key Q (bc1p…)</text>
<text x="340" y="52" text-anchor="middle" class="fx-t-sm">looks like any single-sig</text>
<rect x="20" y="100" width="230" height="56" rx="10" class="fx-ok"/>
<text x="135" y="124" text-anchor="middle" class="fx-t-b">key path: MuSig2(1,2)</text>
<text x="135" y="144" text-anchor="middle" class="fx-t-sm">everyday: home + bank, 1 signature</text>
<rect x="300" y="100" width="170" height="56" rx="10" class="fx-box"/>
<text x="385" y="124" text-anchor="middle" class="fx-t">leaf: 2-of-2 (1,3)</text>
<text x="385" y="144" text-anchor="middle" class="fx-t-sm">if the bank key is gone</text>
<rect x="490" y="100" width="170" height="56" rx="10" class="fx-box"/>
<text x="575" y="124" text-anchor="middle" class="fx-t">leaf: 2-of-2 (2,3)</text>
<text x="575" y="144" text-anchor="middle" class="fx-t-sm">if the home key is gone</text>
<line x1="300" y1="62" x2="170" y2="98" class="fx-line-ok" marker-end="url(#multisig-en-ah3)"/>
<line x1="360" y1="62" x2="385" y2="98" class="fx-line fx-dash" marker-end="url(#multisig-en-ah3)"/>
<line x1="400" y1="62" x2="560" y2="98" class="fx-line fx-dash" marker-end="url(#multisig-en-ah3)"/>
<text x="340" y="190" text-anchor="middle" class="fx-t-sm">the common case reveals nothing; a backup case reveals only the one leaf used</text>
</svg>
<figcaption>Figure 3 · One way to lay out a 2-of-3 on Taproot: the most likely pair signs through the key path with MuSig2, and the other pairs sit in hidden leaves. Descriptors describe it as tr(musig(…),{…}); wallet support for musig() is still arriving.</figcaption>
</figure>

Threshold Schnorr schemes such as FROST, which would give an m-of-n key path with one signature, are under active development; treat wallet support as early as of Sept 2026.

| Form | What a spend reveals | Typical input size |
|---|---|---|
| P2SH 2-of-3 (3…) | all keys + policy | ≈ 297 vB (legacy script, no witness discount) |
| P2WSH 2-of-3 (bc1q…, 62 chars) | all keys + policy | ≈ 104.5 vB |
| Taproot leaf `multi_a` | the used leaf only | in between |
| Taproot MuSig2 key path | nothing: looks like single-sig | ≈ 57.5 vB |

### ④ Designing Alice's savings

Math chooses $m$ and $n$; engineering makes the assumptions true. A good design follows a few rules:

1. **Separate places.** Put keys where one fire, flood or burglary can't reach two of them.
2. **Separate vendors.** Use hardware wallets from different makers, so one firmware bug or supply-chain attack can't produce two signatures.
3. **Separate people, carefully.** A key held by a relative or by a company offering collaborative custody adds independence and helps recovery; that holder can't move coins alone, but can refuse to help. A company key also brings account and identity requirements.
4. **Back up the descriptor with every key.** Two seeds without the third xpub can't rebuild the script ([[descriptors]]). The descriptor can't spend, so storing a copy next to each key costs only privacy.
5. **Register the descriptor on every device.** A signer that knows all three xpubs can prove that a change output goes back to the *same* 2-of-3. One that doesn't must either trust the laptop or show the change as a payment. Malware that redirects change to a look-alike multisig it controls exploits exactly this gap.
6. **Rehearse.** Receive a small amount, spend it with each pair of keys, and practise a full restore from backups before moving real savings.

> [!ALICE] Alice's design, and its inheritance branch
> Key 1: hardware wallet from vendor X at home. Key 2: hardware wallet from vendor Y in a bank safe-deposit box. Key 3: a seed engraved on steel at Alice's brother's house. Each site holds the descriptor. A payment is a PSBT that visits two devices ([[psbt]]); the combiner merges the two signatures. For inheritance, Alice considers adding `or(thresh(2,pk(1),pk(2),pk(3)),and(pk(H),older(26280)))`: if the coins sit unmoved for about 6 months ($26{,}280 = 144 \times 182.5$ blocks), an heir's key H alone can spend. That branch means Alice must refresh the coins twice a year. The trade-off is Alice's to make; none of this is investment advice.

### ⑤ State of play (Sept 2026)

- **Bitcoin Core** handles multisig through descriptors. The old `addmultisigaddress` RPC was removed in 30.0 along with legacy wallets; a watch-only `wsh(sortedmulti(…))` wallet plus PSBTs is the current path.
- **Coordinator software** (desktop wallets that speak descriptors and PSBTs) and hardware wallets from several vendors interoperate through the same two standards. That is what makes separate vendors practical.
- **Lightning channels** are 2-of-2 multisig outputs at heart; [[payment-channels]] builds on this lesson.
- **Taproot multisig** tools exist, but the older P2WSH and P2SH forms remain widely used, so you will meet all three when reading the chain.

## @analogy
Multisig is a **company cheque that needs two of three directors' signatures**.

No single director can empty the account, so one dishonest or kidnapped director isn't a disaster. One director on holiday, or even one who quits, doesn't freeze the company either, because the other two can still sign. The rule protects against theft and against absence at once, which no single signer can do.

The company's bylaws, listing the three directors and the two-signature rule, are the **descriptor**. If the bylaws burn, the bank won't honour a cheque with two genuine signatures, because it doesn't know those two are directors. Keep copies of the bylaws with every director.

The analogy breaks in three places. First, there is no bank manager: the “bank” is a script that checks mathematics, with no appeals and no exceptions. Second, if two directors collude, the coins go wherever they choose; the threshold is a statement about how many parties you need to trust. Third, putting all three directors in one office makes the whole arrangement fail together. With people that sounds obvious; with hardware wallets in one safe, people do it all the time.

## @misconceptions
- **“Multisig splits one private key into pieces.”** — It uses $n$ complete, independent keys, and no single place ever holds the whole spending power. Secret-sharing schemes such as SLIP-39 are different: they split one seed and must reassemble it on one device to sign.
- **“More keys is always safer.”** — 2-of-2 is *less* safe against loss than single-sig (9.75% vs 5% in our example), and every extra key adds procedures that can go wrong. Choose m and n for your real risks.
- **“With a 2-of-3 I only need to back up my own seed.”** — Without all three public keys, and the exact template, even two seeds can't rebuild the script. Back up the descriptor with every key.
- **“Multisig is always expensive and conspicuous.”** — P2WSH multisig reveals its policy and costs about 1.5× a single-sig input. Taproot with MuSig2 looks like single-sig and is the cheapest input type.
- **“Three keys in my safe is a 2-of-3.”** — On paper, yes. Against fire, flood or a burglar who opens the safe, it is one key. Independence is what the math assumes.

## @takeaways
- Single-sig faces a seesaw: extra backups reduce loss but raise theft. m-of-n breaks it; 2-of-3 cuts both risks well below single-sig.
- $P(\text{lose}) = \sum_{k>n-m} \binom{n}{k}p^k(1-p)^{n-k}$ and $P(\text{theft}) = \sum_{k \ge m} \binom{n}{k}q^k(1-q)^{n-k}$, valid only when keys fail independently.
- In P2WSH, `OP_CHECKMULTISIG` needs signatures in key order plus an empty dummy (the off-by-one, kept by consensus and fixed as empty by BIP147).
- Taproot lets a multisig look like single-sig (MuSig2 key path) or reveal only the leaf used.
- Good custody design: separate places, vendors and people; the descriptor backed up with every key and registered on every device; recovery rehearsed.

## @quiz
1. Each key of a 2-of-3 has a 10% chance of being lost, independently. What is the chance the coins are lost?
   - [ ] About 1%
   - [x] About 2.8%
   - [ ] 10%
   - [ ] About 27%
   > Loss needs 2 or 3 keys gone: $3 \times 0.1^2 \times 0.9 + 0.1^3 = 0.027 + 0.001 = 2.8\%$. The 27% option is the chance that *at least one* key is lost ($1 - 0.9^3$), which a 2-of-3 survives.
2. Compared with a single seed, which setup lowers the chance of loss but raises the chance of theft?
   - [x] Two copies of the same seed in two places
   - [ ] A 2-of-3 multisig in three places
   - [ ] A 2-of-2 multisig
   - [ ] A 3-of-5 multisig
   > Two copies of one seed are a 1-of-2: both must be lost to lose the coins, but a thief needs to find only one. With p = 5% and q = 2%, loss falls to 0.25% while theft rises to 3.96%.
3. Two valid signatures for Alice's 2-of-3 are placed in the witness in the opposite order to their keys. What happens?
   - [ ] It passes: OP_CHECKMULTISIG tries every signature against every key
   - [x] It fails: OP_CHECKMULTISIG walks the key list forward only, so the first signature consumes the key the second one needed
   - [ ] It passes, but only after a timelock
   - [ ] It fails, because only the first key's signature is ever checked
   > Matching moves left to right and never goes back. Wallets therefore order signatures by their keys' positions in the script.
4. Why does every P2WSH multisig witness start with an empty element?
   - [ ] It marks the start of the signatures for the hardware wallet
   - [ ] It pays for the extra weight of the script
   - [x] OP_CHECKMULTISIG pops one more item than it uses, a bug kept for compatibility; BIP147 requires that item to be empty
   - [ ] It stands for the missing third signature
   > The off-by-one dates back to the first release. Fixing it would need a hard fork, so spends feed it a dummy, and since SegWit's activation the dummy must be empty.
5. Alice's hardware wallets have *not* registered the 2-of-3 descriptor. What risk does that leave?
   - [ ] They can't sign at all
   - [x] They can't prove that a change output returns to the same 2-of-3, so malware could redirect change to a look-alike multisig it controls
   - [ ] They reveal Alice's private keys to the laptop
   - [ ] Nothing: registration only improves privacy
   > To recognise change in a multisig, a device must rebuild the output from *all* the cosigners' keys. Without the descriptor it must trust the laptop or show the change as an outside payment, which users tend to click through.

## @further
- [Bitcoin Optech: multisignature](https://bitcoinops.org/en/topics/multisignature/) — history, script forms and newsletter coverage.
- [learnmeabitcoin: P2MS and OP_CHECKMULTISIG](https://learnmeabitcoin.com/technical/script/p2ms/) — the bare multisig script and the off-by-one explained with diagrams.
- [BIP67: deterministic key order for multisig](https://github.com/bitcoin/bips/blob/master/bip-0067.mediawiki) — why `sortedmulti` sorts public keys.
- [BIP48: multi-script hierarchy for multisig wallets](https://github.com/bitcoin/bips/blob/master/bip-0048.mediawiki) — the `m/48'/0'/0'/2'` paths.
- [BIP147: dealing with dummy stack element malleability](https://github.com/bitcoin/bips/blob/master/bip-0147.mediawiki) — the NULLDUMMY rule.
- [BIP327: MuSig2](https://github.com/bitcoin/bips/blob/master/bip-0327.mediawiki) — key aggregation and two-round signing for Taproot key paths.

## @next
Multisig got much cheaper thanks to SegWit's witness discount, and far more private thanks to Taproot. Neither upgrade came easily. The next stage opens with the fight that decided how Bitcoin would scale: [[block-size-war]], the years-long dispute over block size that ended with [[segwit]] and a chain split.
