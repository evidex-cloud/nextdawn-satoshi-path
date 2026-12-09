---
id: quantum-holder
prereqs: custody, security, fees, privacy, quantum-exposure, quantum-upgrades
demo: quantum-holder
---

# What a Holder Should Do Today: A Calm Checklist

## @hook
After a week of quantum headlines, the useful question is not "is Bitcoin over?" but "what, if anything, should I change this month?" For most people the answer is short: never hand over a seed, stop reusing addresses, move the few coins whose public key is already visible, and wait for a real upgrade to ship in a real wallet. This lesson turns the whole chapter into that checklist, with the costs worked out and the traps marked. It is dated 9 December 2026 and it is not investment advice.

## @bridge
[[quantum-exposure]] drew the map: which coins show a public key, and for how long. [[quantum-hype]] showed how to tell a real development from a panic or a scam. [[quantum-upgrades]] showed what the fix will look like and that none of it is active yet. This lesson is the practical end of the chapter. It leans on habits from earlier stages: [[custody]] (who holds the keys), [[security]] (the seed is the money), [[fees]] (what a move costs) and [[privacy]] (what a move reveals). It works on Key ① — Ownership: the only person who can move your coins to safety is the person who holds the keys.

## @intuition
### First, calm down: what is true today

Three facts, all as of 9 December 2026, set the tone for everything below:

- **No one has shown a quantum computer that can break a Bitcoin key.** The public record for breaking an elliptic-curve key on quantum hardware is still a toy-size curve. The estimates for a real attack keep falling, which is why the developers changed their plans, but an estimate is not a machine.
- **The AI-lab disclosures of December 2026 named no curve and no coin.** The labs said they found weaknesses in "some" cryptography, withheld the methods, and said this was not an immediate threat. Anything more specific you read about Bitcoin is someone's inference.
- **Nothing in Bitcoin has changed yet.** The upgrade proposals are drafts and forum designs. There is no deadline you can miss this month, and no new address type you can or should use yet.

So the checklist below is not an emergency plan. It is ordinary hygiene that happens to matter more now, plus a plan for later.

<figure>
<svg viewBox="0 0 700 290" role="img" aria-label="Decision flow for a holder: who holds the keys, is a public key visible, then the matching action">
<defs><marker id="quantum-holder-en-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="240" y="12" width="220" height="40" rx="8" class="fx-box"/><text x="350" y="37" text-anchor="middle" class="fx-t-b">Who holds the keys?</text>
<line x1="300" y1="52" x2="140" y2="92" class="fx-line" marker-end="url(#quantum-holder-en-ah)"/><line x1="400" y1="52" x2="530" y2="92" class="fx-line" marker-end="url(#quantum-holder-en-ah)"/>
<text x="190" y="80" text-anchor="end" class="fx-t-sm">an exchange or ETF</text><text x="480" y="80" class="fx-t-sm">you do</text>
<rect x="20" y="96" width="240" height="64" rx="8" class="fx-blue"/><text x="140" y="122" text-anchor="middle" class="fx-t">Follow the custodian's</text><text x="140" y="142" text-anchor="middle" class="fx-t">official notices only</text>
<rect x="410" y="96" width="250" height="40" rx="8" class="fx-box"/><text x="535" y="121" text-anchor="middle" class="fx-t-b">Is a public key visible?</text>
<line x1="470" y1="136" x2="390" y2="186" class="fx-line" marker-end="url(#quantum-holder-en-ah)"/><line x1="600" y1="136" x2="610" y2="186" class="fx-line" marker-end="url(#quantum-holder-en-ah)"/>
<text x="420" y="168" text-anchor="end" class="fx-t-sm">yes</text><text x="615" y="168" class="fx-t-sm">no</text>
<rect x="250" y="190" width="250" height="64" rx="8" class="fx-hl"/><text x="375" y="216" text-anchor="middle" class="fx-t">P2PK, reused, Taproot savings:</text><text x="375" y="236" text-anchor="middle" class="fx-t">move to a fresh hash address</text>
<rect x="520" y="190" width="170" height="64" rx="8" class="fx-ok"/><text x="605" y="216" text-anchor="middle" class="fx-t">Keep the habit:</text><text x="605" y="236" text-anchor="middle" class="fx-t">fresh address each time</text>
<rect x="20" y="264" width="670" height="24" rx="6" class="fx-bad"/><text x="355" y="281" text-anchor="middle" class="fx-t-sm">Everyone: never type a seed into anything that asks, and wait for a real wallet release</text>
</svg>
<figcaption>Figure 1 · The whole chapter as one decision. The bottom rule applies to everyone, every branch.</figcaption>
</figure>

### The one rule that protects you right now

The quantum attack on Bitcoin is still on paper. The quantum **scam** is already here. Every panic brings messages, ads and "support agents" offering to migrate your coins to a "quantum-safe wallet", which only works if you type in your seed or send your coins first. No real migration will ever ask for either. A real upgrade arrives as a new address type inside a wallet you already trust, downloaded from its usual source; you will move coins by sending them to yourself.

> [!ALICE] Alice's quantum week
> Alice gets a DM from "Wallet Support" warning that her hardware wallet "is vulnerable to the new AI quantum attack" with a link to a "secure migration portal". She ignores it: no real vendor asks for a seed through a link. Then she does the boring part. Her old employer paid her salary to the same address for a year and she has spent from it, so that key is public; she moves that balance to fresh addresses. Her coins from the payment to Bob already sit at fresh, never-spent P2WPKH addresses, so she leaves them alone. Total cost: one transaction and about 1,230 sats. Total time: ten minutes.

> [!THINK] A friend tells Alice: "Move everything out of Taproot into one P2WPKH address today, so you only pay one fee later." Which half of that advice is sound?
> Decide before you open the answer.
> ---
> Moving long-term savings from Taproot to fresh hash-only addresses is defensible: a Taproot output shows its key from day one. Putting everything at **one** address is not. It links all your coins together for anyone who watches the chain, and it creates a single key that, once spent from, exposes everything left behind. Use a fresh address per coin or per batch; the fee saving from merging is small.

## @mechanics
### ① Audit: find the coins whose key is already visible

Start with a list, not a transaction. For each wallet you control, answer three questions; the main demo asks the same ones and turns them into a plan.

1. **What output types hold my coins?** `1…` P2PKH and `bc1q…` P2WPKH show only a hash until spent. `bc1p…` P2TR shows a key from day one. Very old coins mined around 2010 may sit in P2PK outputs that show the key directly. Paste an address below to classify it.
2. **Have I ever spent from an address that still holds coins?** That address's key is now public, and its balance is long-exposed.
3. **Have I shared an extended public key (xpub, ypub, zpub)?** Whoever holds it can compute the public keys of every non-hardened address in that account, including addresses you have not used yet ([[hd-wallets]]).

::demo[quantum-exposure-check]

To rank what you find, use the same logic as the exposure map: a coin's risk grows with how long its key has been visible and how long you plan to leave it there. A reused address you empty this week matters little; a reused address you plan to hold for ten years matters most.

### ② Fix the cheap things: what a move costs

Moving an exposed balance means sending it to yourself at fresh addresses. The size of that transaction follows the vsize rules from [[fees]]:

$$
v = 10.5 + n_{\text{in}} \times v_{\text{in}} + n_{\text{out}} \times v_{\text{out}}, \qquad \text{fee} = v \times r
$$

- $v$: transaction size in virtual bytes (vB);
- 10.5: the fixed overhead of a SegWit transaction (version, counts, locktime, marker and flag);
- $n_{\text{in}}, v_{\text{in}}$: number of inputs and the size of each; a P2WPKH input is 68 vB;
- $n_{\text{out}}, v_{\text{out}}$: number of outputs and the size of each; a P2WPKH output is 31 vB;
- $r$: the fee rate in sat/vB.

> [!EXAMPLE] Alice's reused salary address
> The address holds three coins. Moving them in one transaction to one fresh address: $v = 10.5 + 3 \times 68 + 1 \times 31 = 245.5$ vB, so at 5 sat/vB the fee is about 1,228 sats. Moving them one at a time: $3 \times (10.5 + 68 + 31) = 328.5$ vB, about 1,643 sats. Here merging is fine: coins that sat at the **same** address are already linked on chain, so combining them reveals nothing new. A single fresh coin: $10.5 + 68 + 31 = 109.5$ vB, about 550 sats.

> [!WARN] Do not let a quantum fix become a privacy leak
> Merging coins that came from **different** addresses tells every chain watcher that one person owns them all ([[privacy]]). If your exposed coins sit at several addresses, move each address's coins in its own transaction, to its own fresh address, ideally at different times. Use your wallet's coin-control screen so it does not pull in unrelated coins, and make sure the change goes to a fresh address too.

Timing matters a little. Fees are lowest on quiet days. If a real migration ever starts, everyone will want block space at once, so moving the few clearly exposed coins during a calm period is cheaper than moving them in a rush.

Two habits cost nothing at all. **Use a fresh address for every receipt**: modern wallets do this by default, so never paste an old address from your notes. **Stop handing out xpubs**: if a portfolio app needs to track your balance, prefer a watch-only setup you run yourself ([[descriptors]]), or accept that the app now knows your future public keys.

### ③ Where to keep long-term savings

The exposure map leads to a plain trade-off. A fresh P2WPKH (`bc1q…`) address hides the key until you spend; a P2TR (`bc1p…`) output shows it from the start but gives better privacy and cheaper complex spending. For money you spend often, Taproot is fine: the coin moves before anyone could attack it. For money you will not touch for years, while the quantum question is open, a hash-only output is the more cautious place. A developer thread on what wallets should tell users suggested exactly this as a low-cost default.

Multisig follows the same rule. A P2WSH multisig shows only a script hash until spent; a Taproot multisig shows its tweaked output key from day one. Neither is "quantum-safe": both reveal keys when spent, and both will need the real upgrade eventually. Caution here means **choosing where coins wait**, not a guarantee.

What you should **not** do is panic-move every Taproot coin today at a high fee. The difference between the two choices matters only if a quantum computer appears before you next spend, and before the upgrade ships. That is a judgment call, not an emergency.

### ④ If an exchange or ETF holds your coins

If you do not hold the keys ([[custody]]), you cannot move the coins to a safer output; only the custodian can. That is not automatically worse: large custodians have security teams who track exactly this question. In December 2026 one large exchange published a security notice listing what it will never ask users to do, and reports said it moved large balances to addresses that had never revealed a key; the size of that move comes from secondary sources and is unverified.

Your part is narrow. Verify news only on the custodian's own website or app, never through a link in a DM or an ad. Expect no action to be required from you for custodial coins. If you would rather hold the keys yourself, that is a custody decision with its own risks, not a quantum decision.

### ⑤ Cold storage and inheritance: the long horizon

The coins most at risk from a slow quantum future are the ones nobody touches: cold storage, a savings wallet in a drawer, coins meant for heirs. They have the longest horizon, and their owners are the least likely to read the news. They are also the coins a sunset proposal like BIP361 would freeze if their owners never move them.

Three steps make a long-term holding upgrade-ready:

- **Check that the coins wait at fresh, never-spent, hash-only addresses.** If not, fix that now, once.
- **Add a line to your inheritance notes**: "If Bitcoin announces a quantum-resistant address type, move these coins to it using an official wallet update. Never enter this seed anywhere else." Your heirs will meet the same scammers you do.
- **Keep the seed backup; it is still the root.** The proposals derive new keys from your existing seed in a wallet that supports them. One caveat comes from the SHRINCS draft itself: a wallet restored from a seed on a new device cannot know which one-time keys were used, so it must sign with the larger stateless signature.

### ⑥ When a real upgrade ships: migrate safely

Sometime after this lesson a real proposal may become a BIP, get merged, be deployed as a soft fork and activate ([[forks]]). Only then is there anything to migrate to. When that happens:

1. **Wait for activation, not for news.** "Merged", "signalling" and "active" are different stages. Coins sent to a new output type before its rules are enforced are protected by nothing.
2. **Get the update from the usual source** of the wallet you already use. A new address type will look different (P2MR addresses would start with `bc1z`); a new app you have never heard of is a warning sign.
3. **Test small.** Send a small amount to the new address type, then spend it back out once. New signature code can have bugs; the hybrid leaves in the December design exist for that reason.
4. **Move the rest in batches, at quiet fee times**, keeping the privacy rule from ② in mind.
5. **Keep your old seed backups** until every coin has moved and you have spent from the new type.

> [!FACT] Where things stand (as of 9 Dec 2026)
> - No quantum-related soft fork is active or scheduled. BIP360 (P2MR) and BIP361 (sunset) are Drafts; SHRINCS has no BIP number; the SHRINCS + P-521 design is a forum post from 7 December.
> - Nine developers said on 3 December that post-quantum signatures are now their top priority and that they are "not aware of any concrete attacks".
> - Secondary reports say BIP drafts with code are targeted by the end of January 2027. That is a target for drafts, not for activation.

## @analogy
Think of a storm forecast for a town by the sea.

The forecast is uncertain: the storm might arrive in a few years, in a decade, or miss the coast. Sensible households do not sell their homes and flee. They **check the roof** (audit which coins show a key), **tie down anything loose** (move the few clearly exposed balances, stop reusing addresses), and **learn the evacuation route** (know that a real upgrade will come through their own wallet, and how to test it).

The forecast also brings the crooks. Door-to-door salesmen offer "storm-proof doors" that are just stickers, and people in fake uniforms ask for your house keys "to check your windows". The one rule is never to hand the keys to anyone at the door, whatever the badge says.

Those who keep a house they rarely visit, like a holiday home or a house left to their children, have the most to do. Nobody will be there to close the shutters when the storm comes, so they leave clear instructions now.

The analogy breaks in one place: in Bitcoin, nobody can evacuate you. A custodian can move coins it holds, but for coins you hold yourself, only your keys can move them, so the plan has to be yours.

## @misconceptions
- **"I should sell my bitcoin before the quantum computer arrives."** — This course gives no investment advice, and the quantum question is not solved by trading. The risk is about which keys are visible; the response is moving coins between addresses and, later, to a new output type.
- **"Moving my coins to a fresh address makes them quantum-safe forever."** — It hides the key until the next spend, which removes long exposure. Spending still opens a short window, and lasting protection needs post-quantum signatures, which are not active yet.
- **"My hardware wallet makes me quantum-safe."** — A hardware wallet protects the private key from malware. It still uses secp256k1 keys, and its addresses follow the same exposure rules as any other.
- **"There is a deadline in January 2027."** — January 2027 is a reported target for draft BIPs. No rule changes on that date, and no action is required of anyone.
- **"I can buy a quantum-safe version of bitcoin now."** — Protection for bitcoin requires a soft fork that has not happened. A token, app or "wrapped" coin that claims to make your bitcoin quantum-safe today is selling something else.

## @takeaways
- As of 9 December 2026 no quantum computer can break a Bitcoin key, the AI-lab disclosures named no curve, and no upgrade is active: this is a time for hygiene, not panic.
- Never type a seed into anything that asks, and never "send first"; a real migration happens inside a wallet you already trust.
- Audit three things: output types, spent-from addresses still holding coins, and shared xpubs. Move only what is clearly exposed, about 550 sats per coin at 5 sat/vB.
- Do not let a quantum fix become a privacy leak: move coins from different addresses separately, with change to fresh addresses.
- When a real upgrade ships, wait for activation, update the wallet you already use, test small, then move the rest; leave clear instructions for coins your heirs may inherit.

## @quiz
1. A message offers to move your coins to a "quantum-safe wallet" if you confirm your 24 words on its site. What is it?
   - [ ] An early version of the BIP360 migration
   - [x] A scam: no real migration ever asks for a seed or for coins up front
   - [ ] Safe if the site uses HTTPS
   - [ ] Safe if the message comes from your wallet's brand name
   > A real upgrade arrives as a new address type in a wallet you already use, and you move coins by sending them to yourself. A seed typed into any site belongs to whoever runs it.
2. Which holding is the most urgent to fix?
   - [ ] Coins at a fresh `bc1q…` address that has never been spent from
   - [x] Coins still sitting at an address you have spent from before
   - [ ] Coins at an exchange
   - [ ] Coins you will spend next week from a Taproot address
   > Spending from an address made its key public forever, so what remains there is long-exposed. A fresh hash address shows nothing; a coin you spend next week moves before anyone could attack it.
3. Moving one P2WPKH coin to one fresh P2WPKH address at 5 sat/vB costs about:
   - [ ] 55 sats
   - [x] 550 sats
   - [ ] 5,500 sats
   - [ ] 55,000 sats
   > $v = 10.5 + 68 + 31 = 109.5$ vB, and $109.5 \times 5 \approx 548$ sats.
4. Your exposed coins sit at four different reused addresses. What is the most private way to move them?
   - [ ] One transaction merging all four into one fresh address
   - [x] Separate transactions per address, each to its own fresh address, ideally at different times
   - [ ] Send them all to an exchange and withdraw
   - [ ] Leave them; privacy matters more than exposure
   > Merging coins from different addresses links them for every chain watcher. Coins at the same address are already linked, so they can be moved together.
5. A soft fork adding a post-quantum output type has been merged into Bitcoin Core but is not yet active. Should you move your savings to it?
   - [ ] Yes, as early as possible
   - [x] No: wait until the rules are active, then test small with an update of a wallet you already use
   - [ ] Yes, but only through a migration service
   - [ ] No, never
   > Until activation, nodes do not enforce the new output's rules, so coins sent there are not protected by them. After activation, a small test spend catches wallet bugs before the bulk moves.

## @further
- [Delving Bitcoin: What wallets should tell everyday users about quantum exposure (Dec 2026)](https://delvingbitcoin.org/t/after-the-joint-statement-what-wallets-should-tell-everyday-users-about-quantum-exposure-right-now/3197) — the developer discussion behind much of this checklist.
- [Delving Bitcoin: Joint statement on post-quantum signature prioritization (3 Dec 2026)](https://delvingbitcoin.org/t/joint-statement-on-post-quantum-signature-prioritization/3166) — what the developers actually said.
- [Binance security blog (3 Dec 2026)](https://www.binance.com/en/blog/security/7596298178168053590) — a custodian's notice of what it will never ask users to do.
- [BIP360: Pay to Merkle Root](https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki) — the output type a future migration would most likely target.
- [Delving Bitcoin: Design for a Bitcoin cryptography upgrade (7 Dec 2026)](https://delvingbitcoin.org/t/design-for-a-bitcoin-cryptography-upgrade/3338) — the design your wallet would one day implement.

## @next
That closes the quantum chapter and Stage 11. Stage 12 stops reading about Bitcoin and starts running it: [[run-node]] sets up your own full node, so the next time a headline claims something about the chain, you can check it yourself.
