---
id: wallets
prereqs: keys-addresses
demo: wallets
---

# A Wallet Holds Keys, Not Coins

## @hook
Your bitcoin isn't in your wallet; it lives on the shared ledger. What a wallet actually guards is **keys**, and it runs a few errands for you: handing out new addresses, finding the coins that belong to you, adding them up into a balance, and building and signing transactions. Wallets differ in one way that matters most: **where the private key lives, and who can sign with it.**

## @bridge
In [[keys-addresses]] we met private keys, public keys and addresses: whoever can sign can spend. But nobody does elliptic-curve multiplication by hand, and nobody scans the whole blockchain for their own coins. The wallet does all of that. This lesson takes a wallet apart, looks at each component, and compares where phone wallets, hardware wallets, watch-only wallets and custodial accounts keep the keys. It keeps forging Key ① — Ownership.

## @intuition
### A wallet's five jobs

Open Alice's phone wallet and the home screen says “125,000 sats”. That number is not a balance stored on some server; the wallet **computes** it. A wallet does roughly five things:

1. **Keys:** it creates a seed phrase, derives private keys from it, and stores them safely;
2. **Addresses:** it hands out a fresh address each time you receive;
3. **Finding coins:** it asks the blockchain “which coins are locked to my addresses?”;
4. **Balance:** it adds up the coins it found;
5. **Paying:** it picks coins to spend, builds a transaction, signs it with the private key, and broadcasts it.

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="The internal structure of a wallet">
<defs><marker id="wallets-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="90" width="120" height="70" rx="10" class="fx-box2"/>
<text x="70" y="118" text-anchor="middle" class="fx-t-b">Backup</text>
<text x="70" y="140" text-anchor="middle" class="fx-t-sm">12 words</text>
<rect x="160" y="20" width="370" height="210" rx="14" class="fx-box"/>
<text x="345" y="44" text-anchor="middle" class="fx-t-b">Wallet software / device</text>
<rect x="175" y="60" width="105" height="64" rx="8" class="fx-bad"/>
<text x="227" y="88" text-anchor="middle" class="fx-t-b">Key store</text>
<text x="227" y="108" text-anchor="middle" class="fx-t-sm">seed and keys</text>
<rect x="293" y="60" width="105" height="64" rx="8" class="fx-ok"/>
<text x="345" y="88" text-anchor="middle" class="fx-t-b">Addresses</text>
<text x="345" y="108" text-anchor="middle" class="fx-t-sm">a new one each time</text>
<rect x="411" y="60" width="105" height="64" rx="8" class="fx-blue"/>
<text x="463" y="88" text-anchor="middle" class="fx-t-b">Coin tracker</text>
<text x="463" y="108" text-anchor="middle" class="fx-t-sm">balance = Σ UTXO</text>
<rect x="175" y="145" width="105" height="64" rx="8" class="fx-bad"/>
<text x="227" y="173" text-anchor="middle" class="fx-t-b">Signer</text>
<text x="227" y="193" text-anchor="middle" class="fx-t-sm">needs the key</text>
<rect x="293" y="145" width="105" height="64" rx="8" class="fx-hl"/>
<text x="345" y="173" text-anchor="middle" class="fx-t-b">Tx builder</text>
<text x="345" y="193" text-anchor="middle" class="fx-t-sm">coins, change, fee</text>
<rect x="411" y="145" width="105" height="64" rx="8" class="fx-purple"/>
<text x="463" y="173" text-anchor="middle" class="fx-t-b">Network link</text>
<text x="463" y="193" text-anchor="middle" class="fx-t-sm">query, broadcast</text>
<rect x="565" y="90" width="125" height="70" rx="10" class="fx-box2"/>
<text x="627" y="118" text-anchor="middle" class="fx-t-b">Node / server</text>
<text x="627" y="140" text-anchor="middle" class="fx-t-sm">sees the chain</text>
<line x1="132" y1="125" x2="172" y2="95" class="fx-line fx-dash" marker-end="url(#wallets-en-ah1)"/>
<line x1="518" y1="92" x2="562" y2="115" class="fx-line" marker-end="url(#wallets-en-ah1)"/>
<line x1="518" y1="177" x2="562" y2="140" class="fx-line" marker-end="url(#wallets-en-ah1)"/>
</svg>
<figcaption>Figure 1 · The six components of a wallet. The two red ones (key store, signer) need the private key; everything else works with public information alone. Wallet types differ, in the end, by which device holds the red parts.</figcaption>
</figure>

### A balance is a sum

The blockchain has no “Alice's account” row. It holds separate coins, which Bitcoin calls **unspent transaction outputs** (UTXOs; see [[utxo]]). Each coin has its own amount and is locked to some address. Your wallet balance is simply the sum of the coins locked to your addresses.

> [!ALICE] What Alice's wallet sees
> Alice owns two coins: 80,000 sats withdrawn from an exchange, locked to `bc1qt4ym…awv7`, and 45,000 sats Alice's brother paid back, locked to `bc1q2ahc…4huy`. Both addresses come from the same seed phrase. Alice's wallet shows
> $$\text{balance} = \sum_{i} v_i = 80{,}000 + 45{,}000 = 125{,}000\ \text{sats}$$
> At the illustrative price of 1 BTC = USD 100,000, that is about USD 125. In the next lesson Alice pays Bob 100,000 sats; neither coin is enough on its own, so the wallet spends both ([[send-receive]]).

In this sum, $v_i$ is the amount of the $i$-th unspent coin locked to one of your addresses, and $\sum$ means “add them all up”.

### Two basic questions: who holds the keys, and how far from the internet?

To tell wallets apart, first ask: **who holds the private key?**

- You do: a **non-custodial** or **self-custody** wallet.
- A company does: a **custodial** wallet. The balance you see is just a number the company owes you, the topic of [[custody]].

Then ask: **how far is the key from the internet?**

- On an internet-connected phone or computer: a **hot wallet** — convenient, but risky if the device gets infected;
- Inside a small dedicated device that signs and does nothing else: a **hardware wallet**, also called a cold wallet or signing device;
- With no cable and no USB at all, moving data only by QR code or memory card: an **air-gapped** setup.

> [!THINK] Alice's phone falls into a lake. Where are Alice's 125,000 sats?
> Think first, then open the answer.
> ---
> Still on the blockchain, not a single sat missing. The phone held only keys, and keys can be restored from 12 words: Alice installs a compatible wallet on a new phone, types the seed phrase, the wallet re-derives the same addresses and finds the two coins on chain. If Alice had **not** backed up the seed phrase, the coins would still be on chain, but nobody could ever move them again.

## @mechanics
### ① Keys: one seed, one tree

Almost every non-custodial wallet today follows the same stack of standards: BIP39 turns randomness into 12 or 24 words ([[bip39]]), BIP32 grows those words into a tree of keys ([[hd-wallets]]), and conventions like BIP84 and BIP86 say which branch produces which kind of address ([[derivation-paths]]). Alice's wallet is a BIP84 wallet:

| Use | Path | Address |
|---|---|---|
| 1st receive address | `m/84'/0'/0'/0/0` | `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7` |
| 2nd receive address | `m/84'/0'/0'/0/1` | `bc1q2ahcq33e2y7zrps33nznfw46qtlnx7mnsa4huy` |
| 1st change address | `m/84'/0'/0'/1/0` | `bc1qnrg53kpzn3zzh7z8v6hm3z9jns4pq299cm5qhc` |

A 0 in the second-to-last position means the “receive chain”; a 1 means the “change chain” (addresses for money a payment sends back to yourself). Shared standards make wallets **portable**: the same words in another compatible wallet derive exactly the same addresses. The flip side: if the new wallet defaults to a different path or address type, a restore may “show zero”. The coins aren't gone; the wallet is looking in the wrong place.

Bitcoin Core's built-in wallet has moved the same way. As of Sept 2026, Core supports only “descriptor wallets” since version 30.0; old-style wallet files must be migrated before they can be opened (descriptors are covered in [[descriptors]]).

### ② Finding coins: who does the wallet ask?

A wallet can't ask the blockchain “what is my balance?”, because the chain has no balance field. It takes its list of addresses and looks for outputs that pay them. The common ways of looking each have trade-offs:

| Method | Who the wallet asks | What you must trust | What privacy you give up |
|---|---|---|---|
| Your own full node | a chain you verified yourself | nothing | none |
| Electrum-style server | an index server run by someone else (or you) | that the server tells the truth | the server learns all your addresses |
| Compact block filters (BIP157/158) | filters served by public nodes | that most of your peers are honest | little: the wallet decides locally which blocks matter |
| The wallet vendor's API | the vendor's servers | the vendor | the vendor learns all your addresses, often your IP too |

So the same wallet app, pointed at different data sources, can differ a lot in privacy and trust. Running your own node is covered in [[run-node]]; what each kind of node verifies is in [[node-types]].

> [!DEEP] How does a wallet know when to stop looking?
> The key tree is endless; no wallet can check every address. The usual approach is to walk down the addresses in order and stop after 20 unused ones in a row, the “gap limit”. If you once generated many addresses out of order in another app, a restore may need a larger gap limit, or later coins stay “invisible”. Details in [[derivation-paths]].

### ③ Signing: where the private key lives

The most important difference between wallets is which device performs the signing step.

<figure>
<svg viewBox="0 0 700 230" role="img" aria-label="Signing flow of a hot wallet versus a hardware wallet">
<defs><marker id="wallets-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="10" y="30" class="fx-t-b">Hot wallet</text>
<rect x="10" y="42" width="300" height="60" rx="10" class="fx-hl"/>
<text x="160" y="66" text-anchor="middle" class="fx-t-b">Phone: build + sign</text>
<text x="160" y="88" text-anchor="middle" class="fx-t-sm">key shares an online device with 100s of apps</text>
<line x1="312" y1="72" x2="560" y2="72" class="fx-line" marker-end="url(#wallets-en-ah2)"/>
<rect x="565" y="47" width="125" height="50" rx="10" class="fx-box2"/>
<text x="627" y="77" text-anchor="middle" class="fx-t">broadcast</text>
<text x="10" y="138" class="fx-t-b">Hardware wallet</text>
<rect x="10" y="150" width="170" height="64" rx="10" class="fx-blue"/>
<text x="95" y="176" text-anchor="middle" class="fx-t-b">Computer: build</text>
<text x="95" y="198" text-anchor="middle" class="fx-t-sm">public info only</text>
<rect x="265" y="150" width="190" height="64" rx="10" class="fx-bad"/>
<text x="360" y="176" text-anchor="middle" class="fx-t-b">Device: check, sign</text>
<text x="360" y="198" text-anchor="middle" class="fx-t-sm">the key never leaves</text>
<rect x="565" y="157" width="125" height="50" rx="10" class="fx-box2"/>
<text x="627" y="187" text-anchor="middle" class="fx-t">computer sends</text>
<line x1="182" y1="170" x2="262" y2="170" class="fx-line" marker-end="url(#wallets-en-ah2)"/>
<text x="222" y="162" text-anchor="middle" class="fx-t-sm">unsigned tx</text>
<line x1="457" y1="182" x2="562" y2="182" class="fx-line" marker-end="url(#wallets-en-ah2)"/>
<text x="510" y="174" text-anchor="middle" class="fx-t-sm">signature only</text>
</svg>
<figcaption>Figure 2 · A hot wallet builds and signs on the same online device. A hardware wallet leaves “build” on the computer, locks “sign” inside a device that does only that, and shows the destination and amount on its own screen.</figcaption>
</figure>

**Hot wallets** (phone or desktop apps) keep the key on an online device shared with hundreds of other apps, a browser and downloaded files. They are convenient, free and good for everyday small payments. The risk: if malware takes over the device, the key can be read out, or the address on screen can be swapped.

**Hardware wallets** generate the key inside the device and never export it. Software on the computer (which knows only public information) prepares an **unsigned transaction** and passes it to the device over USB, QR code or memory card. The device shows the destination address and amount **on its own screen**; you press confirm; the device signs and hands back only the signature for the computer to broadcast. Even an infected computer cannot get the key. The worst it can do is swap the destination address, which is exactly what you check on the device screen ([[security]]). The standard format for passing transactions between devices is PSBT, covered in [[psbt]].

### ④ Watch-only wallets: the public half

Remove the red components from Figure 1 and the rest still works: handing out addresses, finding coins, computing the balance, even building unsigned transactions. All it needs is an **extended public key** (xpub; BIP84 wallets conventionally write it as a zpub). Alice's account-level extended public key is:

`zpub6rL2YEWrrbKrYUwKRcM4EfhRxN148rYyjhNu6BRe7HTxqLMF8QQ8KwjQ4YcEPMMs9MhoM54fZkYnyffh9FJB4UapGoqn8wgbTz3mPNh12Ay`

From it you can derive every receive and change address in the table above, but not a single private key. Such a wallet is called **watch-only**. Typical uses:

- a watch-only app on your phone to check the balance and generate receive addresses, bringing out the hardware wallet only to sign;
- a shop's payment server that holds only the xpub and generates a new address per order, so a hacked server can't steal coins;
- an xpub given to an accountant so they can check the books.

> [!WARN] An xpub can't spend, but it reveals the whole account
> Whoever has your extended public key sees every past and future address of that account and every payment in and out. It doesn't endanger funds, but it does endanger privacy, so give it only to people and software that truly need it. And if an extended public key leaks together with any one child private key, the parent private key can be recovered; see [[hd-wallets]].

### ⑤ Other kinds of wallet

| Type | Where the key is | Who can spend alone | Good for |
|---|---|---|---|
| Custodial account (exchange etc.) | the company's wallets | the company | a transit point for buying and selling |
| Phone / desktop hot wallet | your online device | you (and any malware that controls the device) | everyday small payments |
| Hardware wallet | a dedicated signing device | you, confirming on the device | personal savings |
| Multisig wallet | spread across n devices / people | whoever gathers m keys | large sums, families, institutions ([[multisig]]) |
| Watch-only wallet | not here | nobody can spend with it | bookkeeping, receiving |
| Lightning wallet | on your phone if self-custodial, with the company if custodial | depends on the type | small, instant payments ([[lightning]]) |

Lightning wallets manage the keys of payment channels and work differently from on-chain wallets; for now, just learn the name. A multisig wallet's backup is more than seed phrases: you also need every participant's extended public key or the full descriptor, or else even with enough keys you won't know what the lock looks like.

### ⑥ Choosing: a spending wallet and a savings vault

Most people don't need “the best wallet”; they need **layers**:

- **Spending wallet:** a phone hot wallet holding what you'd be comfortable carrying as cash, for small payments in and out;
- **Savings vault:** a hardware wallet (or multisig) for long-term savings, rarely touched;
- **A window:** a watch-only view of the vault on your phone, so you don't need the device just to check the balance.

::demo[wallets-chooser]

Whatever you choose, do three things: download wallet software only from official sources (fake wallet apps are a common scam); write the seed phrase down offline and **actually perform a test restore**; and before receiving a large amount, run through the whole flow with a small one. Whether to keep coins on an exchange or buy an ETF instead is a different layer of the question, left for [[custody]].

> [!FACT] As of Sept 2026
> Since Bitcoin Core 30.0 (Oct 2025), Core supports only descriptor wallets; old wallets must be migrated with `migratewallet`. The self-custodial Lightning wallet Phoenix left US app stores in May 2024 and is available there again. Wallet software changes quickly; check each project's latest documentation before choosing.

## @analogy
A wallet is more like **a key ring plus a bookkeeping assistant** than a leather pouch with money in it.

The money actually sits in a huge public vault full of numbered safe-deposit boxes. The boxes are glass, so anyone can see how much each holds. Your key ring holds the keys to a few of them. The assistant (the wallet software) remembers which boxes are yours and adds up their contents to tell you the total. When you want to pay, the assistant prepares a slip saying “take this much out of these boxes and put it into that one”, and you stamp the slip with your key.

A hot wallet hangs the key ring on the assistant's belt: handy, but if the assistant is bribed, the keys go too. A hardware wallet locks the keys in a little box you carry. The assistant can only slide the slip into the box; a small window on the box reads the slip back to you; you confirm; the box stamps it, and the keys never leave the box. A watch-only wallet is an assistant with the ledger but no keys: it can check the books but can't take anything out.

The analogy breaks here: the real “boxes” are countless and you can open new ones for free at any time, and the keys aren't cut one by one; they all grow from a single seed. What you really have to guard is that seed, the 12 words.

## @misconceptions
- **“My bitcoin is inside my wallet.”** — Coins are recorded on the blockchain; the wallet holds keys. Switching wallets or phones doesn't “move” coins; it's just a different tool using the same keys.
- **“The balance in my wallet app is stored on the company's server.”** — For a non-custodial wallet, the balance is added up by the wallet from chain data; a company server at most helps look the data up. Only custodial accounts are kept on a company's books.
- **“A hardware wallet protects against everything.”** — It stops an online device from stealing the key, but not you telling a scammer your seed phrase, and not you confirming a swapped address without reading the device screen.
- **“If a restored wallet shows zero, my coins were stolen.”** — Much more often the new wallet uses a different derivation path or address type and is looking in the wrong place. Check the path and address type before concluding anything.
- **“Sharing my xpub carries no risk.”** — It can't spend, but it reveals every address and payment of the account, and together with one leaked child private key it can endanger the parent key.

## @takeaways
- A wallet holds keys, not coins: coins are on the blockchain, and the balance is the wallet's sum of the UTXOs that belong to you.
- To classify a wallet, ask who holds the key (custodial or not) and how far it is from the internet (hot, hardware, air-gapped).
- A hardware wallet locks signing inside a dedicated device and shows the address and amount on its own screen.
- A watch-only wallet uses only the extended public key: it can check balances and receive, not spend, but it reveals your privacy.
- A practical setup is layered: a phone spending wallet plus a hardware savings vault, with the seed phrase backed up offline and a test restore done.

## @quiz
1. Alice's wallet shows 125,000 sats. Where does that number come from?
   - [ ] The wallet company's database stores Alice's account balance
   - [x] The wallet finds every unspent output locked to Alice's addresses and adds up the amounts
   - [ ] The blockchain has a field recording each person's balance
   - [ ] A chip in Alice's phone stores 125,000 sats
   > The blockchain holds separate UTXOs, not account balances. The wallet looks up its own addresses and sums: 80,000 + 45,000 = 125,000.
2. You use a hardware wallet, but the connected computer has malware. What is the malware's most likely successful attack?
   - [ ] Reading the private key out of the hardware wallet
   - [x] Swapping the destination address for the attacker's, hoping you confirm without reading the device screen
   - [ ] Changing the balance on the blockchain
   - [ ] Making the hardware wallet's signatures invalid
   > The key never leaves the device, so malware can't read it. It can only tamper with the transaction the computer prepares, which is why you check the address and amount on the device's own screen.
3. An online shop wants a new receive address for every order, and wants coins to stay safe if its server is hacked. What fits best?
   - [ ] Keep the seed phrase on the server
   - [ ] Use one address for every order
   - [x] Keep only the extended public key (xpub) on the server and the private keys on an offline device
   - [ ] Let customers invent an address
   > An extended public key derives as many receive addresses as needed but no private keys. A hacked server leaks bookkeeping privacy, not coins.
4. You type your seed phrase into a new wallet and it shows zero, yet a block explorer shows coins at your old addresses. What is the most likely cause?
   - [ ] The new wallet's developers stole the coins
   - [x] The new wallet uses a different default derivation path or address type
   - [ ] Seed phrases expire
   - [ ] The blockchain zeroes out coins that haven't moved for a long time
   > The same words derive completely different addresses under different paths and address types. Switch to the original path (for example BIP84's `m/84'/0'/0'`) and the coins appear.
5. Which statement about hot wallets and hardware wallets is most accurate?
   - [ ] A hot wallet's coins are stored online; a hardware wallet's coins are stored in the device
   - [x] Both keep their coins on the blockchain; the difference is whether the device holding the key and signing is online
   - [ ] Hardware wallets don't need a seed-phrase backup
   - [ ] Hot wallets can't generate new addresses
   > Coins always live on the chain. What differs is where the signing key is kept: an online general-purpose device or a dedicated signer. Both need a seed-phrase backup.

## @further
- [learnmeabitcoin: HD wallets](https://learnmeabitcoin.com/technical/keys/hd-wallets/) — from seed phrase to key tree, step by step, showing how a wallet manages hundreds of keys.
- [BIP84: derivation scheme for native SegWit wallets](https://github.com/bitcoin/bips/blob/master/bip-0084.mediawiki) — the path convention Alice's wallet follows.
- [BIP157: compact block filters](https://github.com/bitcoin/bips/blob/master/bip-0157.mediawiki) — how light wallets find coins without revealing addresses to a server.
- [Bitcoin Optech: hardware wallet interface](https://bitcoinops.org/en/topics/hwi/) — engineering details of HWI and signing devices.
- [Bitcoin Core 30.0 release notes](https://bitcoincore.org/en/releases/30.0/) — the official notes on retiring legacy wallets in favor of descriptor wallets.

## @next
The wallet is ready, and Alice can finally pay. What does Bob's address look like? Why is the fee 1,045 sats? How many confirmations should Bob wait for before handing over the camera? The next lesson, [[send-receive]], follows the payment from start to finish.
