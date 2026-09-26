---
id: security
prereqs: keys-addresses, wallets, custody
demo: security
---

# Keeping Your Coins: Backups, Scams and Inheritance

## @hook
Almost no lost bitcoin was cracked by mathematics; it was lost to people. Backups burned, seed phrases typed into fake websites, addresses swapped, owners gone with nobody knowing how to restore. The good news: these pitfalls all have similar shapes. **A threat list, a few hard rules, and one restore drill** block the vast majority of them.

## @bridge
[[keys-addresses]] showed that guessing a private key is mathematically hopeless; [[custody]] showed that choosing self-custody moves the risk from the exchange onto you. This lesson deals with the risk on you: how to back up so nothing gets lost, how to see through scams, how to check addresses on a device screen, and how your family can take over when you can't. It is Key ① — Ownership, applied to everyday life.

## @intuition
### There are only two ways to lose coins

Start by framing the problem. Your coins can leave you in only two ways:

- **Someone else spends them:** your private key or seed phrase falls into other hands, or you are tricked into signing a payment to a scammer yourself;
- **Nobody can spend them:** the keys and every backup are gone, and the coins stay locked on chain forever.

These two risks often pull against each other. The more backups you make and the more widely you spread them, the less likely “nobody can spend”, but the more places someone might find one. A good setup has to push both risks down at once.

<figure>
<svg viewBox="0 0 700 290" role="img" aria-label="A threat map for self-custody">
<text x="260" y="24" text-anchor="middle" class="fx-t-b">Online / remote</text>
<text x="545" y="24" text-anchor="middle" class="fx-t-b">Offline / physical</text>
<text x="60" y="95" text-anchor="middle" class="fx-t-b">Someone</text>
<text x="60" y="113" text-anchor="middle" class="fx-t-b">else spends</text>
<text x="60" y="133" text-anchor="middle" class="fx-t-sm">theft, fraud</text>
<text x="60" y="210" text-anchor="middle" class="fx-t-b">Nobody</text>
<text x="60" y="228" text-anchor="middle" class="fx-t-b">can spend</text>
<text x="60" y="248" text-anchor="middle" class="fx-t-sm">loss</text>
<rect x="125" y="40" width="270" height="115" rx="10" class="fx-bad"/>
<text x="140" y="64" class="fx-t">· fake support, phishing sites</text>
<text x="140" y="86" class="fx-t">· fake wallet apps, clipboard malware</text>
<text x="140" y="108" class="fx-t">· address poisoning</text>
<text x="140" y="130" class="fx-t">· “send 1, get 2”, pig butchering</text>
<rect x="410" y="40" width="270" height="115" rx="10" class="fx-hl"/>
<text x="425" y="64" class="fx-t">· someone finds your seed words</text>
<text x="425" y="86" class="fx-t">· coercion in person (wrench attack)</text>
<text x="425" y="108" class="fx-t">· a tampered hardware wallet</text>
<text x="425" y="130" class="fx-t">· a housemate peeks</text>
<rect x="125" y="165" width="270" height="105" rx="10" class="fx-blue"/>
<text x="140" y="189" class="fx-t">· the only backup kept somewhere fragile</text>
<text x="140" y="211" class="fx-t">· forgotten passphrase (25th word)</text>
<text x="140" y="233" class="fx-t">· multisig backed up without descriptor</text>
<rect x="410" y="165" width="270" height="105" rx="10" class="fx-purple"/>
<text x="425" y="189" class="fx-t">· fire, flood, lost in a move</text>
<text x="425" y="211" class="fx-t">· faded paper, unreadable writing</text>
<text x="425" y="233" class="fx-t">· sudden death, family unaware</text>
</svg>
<figcaption>Figure 1 · The self-custody threat map. The top row is defended by “don't give, don't trust, verify”; the bottom row by “more copies, more places, written instructions”. The two sets of defenses pull against each other, so design them together.</figcaption>
</figure>

### One golden rule

If you remember only one sentence, make it this one:

> [!KEY] Seed words go only into the wallet device you are restoring
> **Any person, website or app that asks for your seed phrase is a scammer.** Real support staff, exchanges, wallet makers and “tech support” never need it. It should also never be photographed, screenshotted, saved to cloud storage, or pasted into a chat.

This one rule blocks more scams than every other trick combined.

### Backups: on paper, on steel, in two places

The seed phrase backs up every private key you have, so backing it up backs up everything. The basics:

1. Write the words in order, neatly, on the card that comes with the wallet, and double-check every spelling;
2. For larger amounts, stamp or engrave them into stainless steel: paper burns at a few hundred degrees Celsius, stainless steel melts above a thousand, and it doesn't mind water;
3. Keep at least two copies in two places, say at home and at a trusted relative's;
4. **Do a restore drill:** wipe the wallet or use another device, restore from your written words, and confirm that the first receive address is exactly the same as before. A backup you have never tested is only “probably working”.

> [!THINK] Alice stamps the seed phrase into two steel plates, one at home and one at Alice's brother's. Compared with one plate, how has Alice's risk changed?
> Think first, then open the answer.
> ---
> The “nobody can spend” risk drops sharply: both places must fail at once. If each has a 5% chance of disaster per year, both failing is only about 0.25%. But the “someone else spends” risk goes up: there are now two places where someone could find a plate, and either one is enough to steal everything. To push both risks down at once, use the 2-of-3 approach below.

## @mechanics
### ① A threat model on one page

Security starts with “whom am I defending against?”. This table covers most of what ordinary holders run into:

| Threat | Typical approach | Defense |
|---|---|---|
| Fake support / fake “tech help” | you ask for help on social media; a “support agent” DMs you for your seed or asks you to install remote-control software | real support never asks for seeds and never DMs first |
| Phishing sites and fake apps | look-alike sites in search ads, fake wallets in app stores, asking you to type your seed | download only from the official site or links; bookmark it |
| Clipboard hijacking | malware swaps an address you copied for the attacker's | check the full address after pasting; for large sums check on a hardware screen |
| Address poisoning | the attacker sends you dust from an address with the same start and end as one you use, hoping you copy it from history later | never copy addresses from transaction history; check the full address |
| “Send 1, get 2” | fake celebrity or company streams promising to double what you send | nobody gives money away like this; always a scam |
| Pig butchering | an online romance or “investment mentor” builds trust for weeks, steers you to a fake platform, then demands “taxes” before withdrawal | assume any platform suggested by an online acquaintance is a scam |
| Tampered hardware wallets | second-hand or unknown-source devices, or a box that includes a “pre-filled seed card” | buy directly from the maker; the device must generate the seed itself |
| “Fund recovery” services | after a scam, someone offers to recover your coins for an upfront fee | this is scam number two |

They share only a few features: **urgency, secrecy, promised returns, “pay first”, and requests for your seed phrase**. If you see any one of them, stop.

### ② The redundancy math: two copies, three, or 2-of-3

Let $p$ be the chance that one backup (or one storage place) suffers a disaster over some period, and $q$ the chance that someone finds it; assume the places are independent.

**One full seed phrase:** the chance of losing the coins is $p$, of having them stolen $q$.

**Two full copies** (either one restores): you lose only if both are destroyed, but either one being found is enough for theft:

$$
P_{\text{loss}} = p^2,\qquad P_{\text{theft}} = 1 - (1 - q)^2 \approx 2q
$$

**2-of-3** (three pieces, any two can spend, such as the three keys of a 2-of-3 multisig): you lose only if two or three are destroyed, and a thief needs two or three:

$$
P_{\text{loss}} = 3p^2(1-p) + p^3,\qquad P_{\text{theft}} = 3q^2(1-q) + q^3
$$

- $p$: the chance that one place suffers a disaster that destroys its backup during the period;
- $q$: the chance that one place is found and its backup seen;
- $3p^2(1-p)$: exactly two places fail (three ways to pick them); $p^3$: all three fail.

> [!EXAMPLE] With $p = 5\%$ and $q = 1\%$
> | Setup | Loss | Theft |
> |---|---|---|
> | One copy | 5% | 1% |
> | Two full copies | 0.25% | ~1.99% |
> | 2-of-3 | ~0.73% | ~0.03% |
>
> Two full copies cut loss twentyfold but nearly double theft; 2-of-3 pushes both down, cutting theft to roughly a thirtieth. The price is complexity: three places, plus a backup of the multisig descriptor.

::demo[security-redundancy]

> [!WARN] Don't cut your seed phrase into pieces
> Splitting 12 words into 3 pieces of 4 looks like “any two pieces restore”, but in fact **all three pieces are needed**: it's 3-of-3, with a higher loss risk than a single copy. Meanwhile anyone holding two pieces only has to guess 4 words, about $2^{40}$ combinations after the checksum, which is within reach of an attacker with dedicated hardware. So it is less loss-resistant than a real 2-of-3 and no more theft-resistant. For real “any m of n” backups, use multisig ([[multisig]]) or a purpose-built splitting scheme such as SLIP-39.

### ③ The passphrase: the 25th word

BIP39 lets you add a **passphrase** of your choosing on top of the seed words. The same 12 words with different passphrases derive completely different wallets (how it works: [[bip39]]).

- **Upside:** someone who finds your steel plate still lacks the passphrase; you can even keep a small decoy balance in the wallet with an empty passphrase.
- **Cost:** forget the passphrase and the coins are locked forever, and it is sensitive to case and spaces. It must be backed up **separately** from the seed words, or it adds nothing.

For beginners: get the seed backup right and drilled first, then consider a passphrase.

### ④ Checking addresses: trust the device screen, check the whole address

Address swaps come from two sources: malware on your computer or phone, and address poisoning. The defense against both is the same: **check the complete address on a screen the attacker can't control.**

<figure>
<svg viewBox="0 0 700 220" role="img" aria-label="Malware swaps the address; the hardware wallet screen reveals it">
<defs><marker id="security-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="200" height="120" rx="10" class="fx-box2"/>
<text x="110" y="55" text-anchor="middle" class="fx-t-b">Infected computer</text>
<text x="110" y="80" text-anchor="middle" class="fx-t-sm">screen shows:</text>
<text x="110" y="100" text-anchor="middle" class="fx-mono">bc1q7xrw…plwa7</text>
<text x="110" y="128" text-anchor="middle" class="fx-t-bad">actual tx: Mallory</text>
<line x1="212" y1="90" x2="268" y2="90" class="fx-line" marker-end="url(#security-en-ah1)"/>
<text x="240" y="80" text-anchor="middle" class="fx-t-sm">to sign</text>
<rect x="272" y="30" width="200" height="120" rx="10" class="fx-hl"/>
<text x="372" y="55" text-anchor="middle" class="fx-t-b">Hardware screen</text>
<text x="372" y="80" text-anchor="middle" class="fx-t-sm">send 100,000 sats to</text>
<text x="372" y="100" text-anchor="middle" class="fx-mono">bc1qm4ll…9x2e</text>
<text x="372" y="128" text-anchor="middle" class="fx-t-bad">not what Bob sent!</text>
<line x1="474" y1="90" x2="530" y2="90" class="fx-line-bad" marker-end="url(#security-en-ah1)"/>
<rect x="534" y="45" width="156" height="90" rx="10" class="fx-ok"/>
<text x="612" y="80" text-anchor="middle" class="fx-t-b">Press “Reject”</text>
<text x="612" y="102" text-anchor="middle" class="fx-t-sm">key never left the device</text>
<text x="350" y="190" text-anchor="middle" class="fx-t-sm">Compare against a trusted source: Bob in person, read over the phone, or shown on Bob's own device</text>
</svg>
<figcaption>Figure 2 · Malware can change the computer screen but not the hardware wallet's screen. Compare the address on the device, chunk by chunk, with a trusted source and the swap is exposed.</figcaption>
</figure>

Why check the **whole** address rather than just the start and end? Because faking an address with the same ends is cheap. Each bech32 character has 32 possible values, so an attacker who wants $k$ characters to match yours needs on average

$$
N \approx 32^{k} = 2^{5k}
$$

- $N$: how many candidate addresses the attacker generates on average;
- $k$: how many characters (start plus end) must match the target;
- $32$: the number of values per bech32 character, i.e. 5 bits.

> [!EXAMPLE] Four characters at each end
> If you check only the 4 characters after `bc1q` and the last 4, $k = 8$: $N \approx 32^{8} \approx 1.1 \times 10^{12}$. At an illustrative $10^9$ tries per second, that takes about 18 minutes. Matching all 32 characters of the bech32 data part would take about $2^{160}$ tries, which puts us back into “mathematically impossible”.

::demo[security-poison]

Two matching habits: when receiving, display and check your own receive address on the hardware wallet before sending it to the payer; before a large payment, send a small test amount and have the recipient confirm it arrived. How to move unsigned transactions safely between devices is covered in [[psbt]].

### ⑤ Physical threats and privacy

The hardest threat is someone who knows you hold coins and shows up in person, the so-called “wrench attack”: no cryptography stops a person with a wrench. The main defense is **not being known**:

- don't post your holdings, gains or hardware wallets on social media;
- personal data held by exchanges and shops can leak; consider a pickup point as a delivery address;
- multisig spreads keys across places, so even if you wanted to pay on the spot you couldn't, and that physical impossibility is itself a protection;
- a passphrase lets you keep a decoy wallet with a small balance.

Whatever happens, **your physical safety comes before your coins**.

### ⑥ Inheritance: letting your family take over

Plenty of bitcoin wasn't stolen; it simply “vanished” along with its owner. The simplest inheritance plan includes:

1. **A letter of instructions:** what you have (wallet types, rough amounts), where things are (devices, steel plates, the passphrase's location), how to restore (which wallet app, which path), and whom to ask for help. **Don't write the seed words in the letter**: write *where*, not *what*.
2. **A knowledgeable, trusted contact** who can walk your family through recovery step by step, without holding all the materials alone.
3. **Going further:** a multisig where an heir or lawyer holds one key, or a timelocked recovery path such as “if the main key hasn't moved coins for a year, a backup key may spend” ([[timelocks]], [[descriptors]]).
4. **A drill:** as with backups, walk through the recovery with your family, or at least confirm they can find the letter.

Update the plan as amounts, family circumstances and tools change.

## @analogy
Self-custody security is like **keeping a master key that opens everything you own**.

You cut a few spare keys and leave them at home and at a relative's, so one fire doesn't ruin you (backups). But the more spares exist, the more chances someone copies one, so a better idea is a “three-keyhole lock” that opens with any two of three keys: losing one doesn't matter, and stealing one doesn't help (2-of-3). Anyone who phones saying “this is the lock company, please read me the shape of your key's teeth” is a thief, however urgent or official they sound (the golden rule). Before opening the door you look through the peephole instead of trusting whoever says who they are (checking addresses on the device screen). And you leave a letter in the safe telling your family where the keys are, how the lock opens, and whom to call (inheritance).

Where the analogy breaks: a real key's teeth are physical, while bitcoin's “teeth” are 12 English words that can be memorized at a glance or stolen with one photo, so they can be copied without you ever noticing. And once stolen, bitcoin leaves no sign of a break-in and there is no police force that can bring it back.

## @misconceptions
- **“An encrypted copy of my seed in cloud storage is safe.”** — For beginners, any online storage greatly widens the attack surface: account takeovers, infected devices, syncing to places you don't know about. Offline paper and steel are more dependable.
- **“I checked the start and end of the address, so I'm fine.”** — Four characters at each end can be faked in about $10^{12}$ tries, which is exactly the gap address poisoning exploits. Check the whole address, and trust the hardware wallet screen.
- **“Cutting my seed phrase into three pieces gives me 2-of-3.”** — It gives you 3-of-3: lose one piece and you can't restore, and anyone with two pieces can brute-force the rest. Use multisig or a proper splitting scheme.
- **“Official support sometimes needs my seed phrase to verify me.”** — Never. Anyone asking for your seed phrase is a scammer, without exception.
- **“If I'm scammed, the platform or the police can reverse it.”** — Bitcoin transactions are irreversible; once signed and confirmed, they're gone. Services promising to “recover funds” are often a second scam.

## @takeaways
- Coins are lost in only two ways: someone else spends them, or nobody can. A good setup pushes both down.
- The golden rule: seed words go only into the wallet device you are restoring; anyone asking for them is a scammer.
- Back up on paper and steel, in at least two places, and do a restore drill; 2-of-3 lowers both loss ($3p^2(1-p)+p^3$) and theft.
- Check the **whole** address on the hardware wallet screen; faking only the ends costs about $32^k$ tries.
- Stay discreet to avoid wrench attacks; write an inheritance letter without the seed words, and rehearse it with your family.

## @quiz
1. You complain on social media that your wallet is syncing slowly. Minutes later an account with the wallet's official logo DMs you, offering to fix it if you share your seed phrase to “resync”. What should you conclude?
   - [ ] It's an official account, so sharing is fine
   - [ ] Sharing only the first 6 words should be safe
   - [x] It's a scam: anyone asking for your seed phrase is a scammer
   - [ ] Move half the coins out first, then share the phrase
   > Real support never asks for seed phrases and never DMs first. Sharing part of the words is just as dangerous, since the rest can be brute-forced.
2. Each backup location has a 10% chance of being destroyed over some period. Roughly what is the chance of losing the coins with a 2-of-3 setup?
   - [ ] 10%
   - [ ] 1%
   - [x] 2.8%
   - [ ] 0.1%
   > $3 \times 0.1^2 \times 0.9 + 0.1^3 = 0.027 + 0.001 = 0.028$ — far below the 10% of a single copy, and a thief who finds one piece gets nothing.
3. Why is “cutting 12 words into 3 pieces of 4 and storing them apart” a bad idea?
   - [ ] Seed words expire
   - [ ] Wallets only accept complete cards
   - [x] Losing any piece makes restoring impossible, while anyone with two pieces only needs to brute-force the last 4 words
   - [ ] It changes the wallet's addresses
   > This split is neither loss-resistant (it's 3-of-3) nor theft-resistant (the remaining ~$2^{40}$ combinations can be searched). For redundancy, use multisig or a dedicated splitting standard.
4. Alice is about to pay Bob 100,000 sats with a hardware wallet. The address on Alice's computer matches what Bob sent, but the middle of the address on the hardware wallet screen is different. What should Alice do?
   - [ ] Trust the computer screen and confirm
   - [x] Reject the signature: the computer may have malware; re-confirm the address with Bob over a trusted channel
   - [ ] Confirm, since the start and end match
   - [ ] Restart the hardware wallet and try again
   > The hardware screen shows what the device is really about to sign, and malware can't change it. A mismatch means the transaction on the computer was tampered with.
5. Which approach to an inheritance letter is best?
   - [ ] Write the 12 words directly in the letter and keep it in a desk drawer
   - [ ] Write nothing; the family will figure it out
   - [x] Describe which wallets exist, where the materials are, how to restore, and whom to ask, without the seed words themselves
   - [ ] Email the seed phrase to a lawyer for safekeeping
   > The letter says *where* and *how*, not *what*. Your family can follow it, and someone who reads the letter still can't steal the coins.

## @further
- [BIP39: the mnemonic standard](https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki) — the formal definition of seed phrases and the optional passphrase.
- [SLIP-39: Shamir's secret-sharing for mnemonic codes](https://github.com/satoshilabs/slips/blob/master/slip-0039.md) — a real “m of n” backup standard, unlike naively splitting words.
- [Bitcoin Optech: output script descriptors](https://bitcoinops.org/en/topics/output-script-descriptors/) — why a multisig backup must also include the descriptor.
- [Jameson Lopp: physical bitcoin attacks](https://github.com/jlopp/physical-bitcoin-attacks) — a list of publicly reported wrench attacks, and a reminder to stay discreet.
- [bitcoin.org: secure your wallet](https://bitcoin.org/en/secure-your-wallet) — a beginner checklist on backups, encryption and offline storage.

## @next
You can now receive, send and store bitcoin safely. But how does the transaction Alice signed travel from Alice's phone to the whole world and end up in a ledger nobody can change? The next stage starts with [[ledger]], looking at how that ledger is built.
