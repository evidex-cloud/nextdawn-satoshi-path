---
id: custody
prereqs: wallets, send-receive
demo: custody
---

# Three Ways to Hold: Exchange, ETF, or Self-Custody

## @hook
Three screens can all say “1 BTC” and mean three completely different things: a debt an exchange owes you, shares in a fund, or a private key only you can use. **Each route puts the risk in a different place.** None is risk-free, but you should know which one you have chosen.

## @bridge
[[wallets]] separated custodial from non-custodial wallets: whoever holds the private key can sign. In [[send-receive]] Alice signed with a key that no one else holds; that is self-custody. But many people buy bitcoin on an exchange and leave it there, and others buy an ETF through a broker. This lesson compares the three routes: who holds the keys on each, and how each can go wrong. It still revolves around Key ① — Ownership. Nothing here is investment advice.

## @intuition
### One “1 BTC”, three different meanings

Imagine three people whose screens all show “1 BTC”:

- **Ann keeps it on an exchange.** The exchange's database has a row: “Ann: 1 BTC”. No coin on chain is locked to Ann's address; the coins sit in the exchange's wallets, pooled with thousands of other customers' coins. Ann owns a **claim**: the exchange promises to give Ann 1 BTC on request.
- **Ben bought a spot bitcoin ETF.** Ben's brokerage account holds fund shares, each backed by a sliver of bitcoin held by a trust. The coins are held by a professional custodian; Ben owns a **security**.
- **Cleo self-custodies.** Coins on chain are locked to Cleo's addresses and only Cleo has the keys. Cleo owns **the coins themselves**.

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="Who holds the private key in each of three routes">
<defs><marker id="custody-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="10" y="42" class="fx-t-b">Exchange</text>
<rect x="90" y="20" width="110" height="40" rx="8" class="fx-box2"/><text x="145" y="45" text-anchor="middle" class="fx-t">You</text>
<rect x="240" y="20" width="170" height="40" rx="8" class="fx-box"/><text x="325" y="45" text-anchor="middle" class="fx-t-sm">account: a database row</text>
<rect x="450" y="20" width="130" height="40" rx="8" class="fx-hl"/><text x="515" y="45" text-anchor="middle" class="fx-t-b">exchange keys</text>
<rect x="610" y="20" width="80" height="40" rx="8" class="fx-ok"/><text x="650" y="45" text-anchor="middle" class="fx-t">coins</text>
<line x1="202" y1="40" x2="237" y2="40" class="fx-line" marker-end="url(#custody-en-ah1)"/>
<line x1="412" y1="40" x2="447" y2="40" class="fx-line" marker-end="url(#custody-en-ah1)"/>
<line x1="582" y1="40" x2="607" y2="40" class="fx-line" marker-end="url(#custody-en-ah1)"/>
<text x="10" y="122" class="fx-t-b">ETF</text>
<rect x="90" y="100" width="110" height="40" rx="8" class="fx-box2"/><text x="145" y="125" text-anchor="middle" class="fx-t">You</text>
<rect x="240" y="100" width="80" height="40" rx="8" class="fx-box"/><text x="280" y="125" text-anchor="middle" class="fx-t-sm">shares</text>
<rect x="340" y="100" width="70" height="40" rx="8" class="fx-box"/><text x="375" y="125" text-anchor="middle" class="fx-t-sm">trust</text>
<rect x="450" y="100" width="130" height="40" rx="8" class="fx-hl"/><text x="515" y="125" text-anchor="middle" class="fx-t-b">custodian keys</text>
<rect x="610" y="100" width="80" height="40" rx="8" class="fx-ok"/><text x="650" y="125" text-anchor="middle" class="fx-t">coins</text>
<line x1="202" y1="120" x2="237" y2="120" class="fx-line" marker-end="url(#custody-en-ah1)"/>
<line x1="322" y1="120" x2="337" y2="120" class="fx-line" marker-end="url(#custody-en-ah1)"/>
<line x1="412" y1="120" x2="447" y2="120" class="fx-line" marker-end="url(#custody-en-ah1)"/>
<line x1="582" y1="120" x2="607" y2="120" class="fx-line" marker-end="url(#custody-en-ah1)"/>
<text x="10" y="202" class="fx-t-b">Self</text>
<rect x="90" y="180" width="490" height="40" rx="8" class="fx-hl"/><text x="335" y="205" text-anchor="middle" class="fx-t-b">you hold the keys (nobody in between)</text>
<rect x="610" y="180" width="80" height="40" rx="8" class="fx-ok"/><text x="650" y="205" text-anchor="middle" class="fx-t">coins</text>
<line x1="582" y1="200" x2="607" y2="200" class="fx-line" marker-end="url(#custody-en-ah1)"/>
<text x="350" y="245" text-anchor="middle" class="fx-t-sm">orange = the party that can actually sign and move the coins on chain</text>
</svg>
<figcaption>Figure 1 · All three routes lead to the same on-chain coins; what differs is how many layers stand between you and the party that can sign. Each extra layer is one more intermediary who might fail you, and one more who might bail you out.</figcaption>
</figure>

> [!KEY] Not your keys, not your coins
> The slogan's precise meaning: **if the power to sign isn't yours, what you hold is a claim on someone, not the coin itself.** A claim can be very reliable, or it can turn into waste paper overnight, depending on who owes it.

### Exchanges: a handy transit point, a risky vault

Exchanges are best used as a transit point: buying bitcoin with fiat and selling it back. Leave coins there long term and you carry the risks of the exchange being hacked, failing, misusing customer assets, or freezing your account, all at once.

> [!HISTORY] Mt. Gox and FTX
> In 2014 Mt. Gox, then the largest bitcoin exchange, halted withdrawals on February 7 and filed for bankruptcy in Tokyo on February 28, reporting about 850,000 bitcoin lost (about 200,000 were later found). Creditors only began receiving repayments on 2024-07-05; as of Sept 2026 the repayment deadline has been extended repeatedly and is currently 2026-10-31. In November 2022 another major exchange, FTX, halted withdrawals and filed for bankruptcy within days; customer funds turned out to have been diverted. Size is not safety.

### ETFs: the price without the keys

US spot bitcoin ETFs began trading on 2024-01-11. You buy and sell shares in a brokerage account like any stock; the trust holds real bitcoin with a regulated custodian. The upside: familiar, regulated, eligible for retirement accounts, no key management. The costs: an annual fee, trading only during market hours, no way to swap shares for on-chain coins and withdraw them, and no way to pay anyone with them directly.

### Self-custody: no middleman, no undo button

Self-custody removes every middleman: nobody can freeze, misuse or lose your coins. But it also removes everyone who might bail you out. Lose the seed phrase, get tricked out of it, or die without your family knowing how to restore it, and there is no helpdesk to call. Self-custody isn't “zero risk”; it **moves the risk from others onto you**, and the risk on you can be cut dramatically with good habits ([[security]]).

> [!THINK] Your exchange account shows 1 BTC. How many coins on chain are locked to you?
> Think first, then open the answer.
> ---
> None. The on-chain coins are locked to addresses the exchange controls, pooled with other customers' coins; your “1 BTC” is one row in the exchange's books. Only when you **withdraw** to your own address does a coin on chain become truly yours, and that step is an ordinary on-chain transaction.

## @mechanics
### ① Exchange accounts: one row in a database

Exchanges typically pool customers' coins in a few wallets they control: a small share in hot wallets for day-to-day withdrawals, most in cold storage. Trades and transfers between customers are just edits to the exchange's internal database and never touch the chain; only **deposits** and **withdrawals** are real on-chain transactions.

That structure brings four kinds of risk:

| Risk | How it happens | What you can do |
|---|---|---|
| Hacks | hot-wallet keys stolen, or an insider job | keep less there, for less time |
| Misuse and insolvency | customer coins lent out, pledged, or gambled, leaving a hole | watch proof-of-reserves reports, but don't worship them |
| Freezes | compliance reviews, court orders, sanctions lists | don't treat an exchange as a vault |
| Account takeover | your login and second factor get phished | hardware-key two-factor, withdrawal-address allow-lists |

In a bankruptcy, how much customers get back, and when, depends on local law and the state of the books; very often customers are simply unsecured creditors waiting in line.

### ② Proof of reserves: what it proves and what it can't

To reassure customers, some exchanges publish a **proof of reserves**. A common version has two halves:

1. **Assets:** publish a set of on-chain addresses and sign a message with their keys, proving the exchange controlled those coins at one moment, totaling $A$;
2. **Liabilities:** put every customer balance into a Merkle “sum tree”, publish its root and total $L$, and let each customer verify that their balance is in the tree (see [[merkle-trees]] for how such trees work).

From these you can compute a coverage ratio:

$$
R = \frac{A}{L}
$$

- $A$: on-chain assets the exchange proves it controls, in BTC;
- $L$: the total customer liabilities the exchange publishes, in BTC;
- $R \ge 1$ means every customer coin is backed “on paper”.

> [!EXAMPLE] A pretty report hiding a real hole
> An exchange proves control of 100,000 BTC and publishes a liability tree totaling 95,000 BTC: $R = 100{,}000 / 95{,}000 \approx 1.05$, which looks healthy. But if 20,000 of those BTC were borrowed the day before the snapshot, and 25,000 BTC of customer balances were left out of the tree, the true coverage is $(100{,}000 - 20{,}000) / (95{,}000 + 25{,}000) \approx 0.67$. Every customer who checks sees their own balance “in the tree”, and nobody sees the ones who were left out.

::demo[custody-reserves]

So proof of reserves has clear limits. It is a snapshot of **one moment**. It can't show whether assets were borrowed or pledged elsewhere, can't show that liabilities are complete, and says nothing about tomorrow. It beats publishing nothing, but it doesn't replace moving coins into your own hands.

### ③ Spot ETFs: you hold shares, not keys

A spot ETF works roughly like this: a sponsor sets up a trust; the trust holds bitcoin, with a **custodian** guarding the private keys; market makers and “authorized participants” create and redeem shares as demand changes; ordinary investors buy and sell shares at a broker. For IBIT, the largest, the bitcoin is held mainly by a Coinbase custody company, and in April 2025 Anchorage Digital was added as a second custodian.

That structure shapes what an ETF can and can't do:

- **No withdrawals:** an ordinary investor can't turn shares into on-chain coins and withdraw them, or pay anyone with shares;
- **Forks and airdrops:** according to the offering documents, the trust generally does not pass new coins from forks or airdrops on to shareholders;
- **An annual fee:** charged as a percentage of assets; the trust sells a little bitcoin to pay it, so **the bitcoin behind each share slowly shrinks**.

The fee's effect compounds:

$$
V_t = V_0 \,(1 - f)^{t}
$$

- $V_0$: bitcoin per share at the start;
- $f$: the annual fee rate, e.g. 0.25% means $f = 0.0025$;
- $t$: years held;
- $V_t$: bitcoin per share after $t$ years (ignoring price moves).

> [!EXAMPLE] 0.25% a year, for ten years
> $$V_{10} = V_0 \times (1 - 0.0025)^{10} \approx 0.9753\, V_0$$
> After ten years each share is backed by about **2.5%** less bitcoin. At a 1% fee, about 9.6% less. Self-custody has no such ongoing charge, only the fee on each on-chain transaction.

::demo[custody-fee]

> [!FACT] As of Sept 2026
> US spot bitcoin ETFs together hold about 1.29 million bitcoin, roughly 6.1% of the 21 million cap; IBIT alone holds about 0.8 million, and its annual fee is 0.25%. These figures change daily with inflows and outflows. More on ETFs, public companies and governments holding bitcoin is in [[bitcoin-world]].

ETFs suit people who can only, or prefer to, hold through a brokerage account, who value regulation and simple tax reporting, and who don't need on-chain payments. Their risk sits in the legal chain of trust, custodian and broker, not in your own mistakes.

### ④ Self-custody: moving the risk onto yourself

Self-custody's rewards and costs are two sides of one coin:

| What you gain | What you take on |
|---|---|
| No counterparty: nobody can misuse, freeze or lose your coins | lose or destroy the seed phrase and the coins are locked forever |
| Final settlement: paying needs nobody's approval | seed phrases phished, addresses swapped by malware |
| Direct payments, including Lightning ([[lightning]]) | if you die unexpectedly, family may not find or know how to use it |
| You choose which chain to follow in a fork | no helpdesk for any mistake |

Every item in the second column has well-tested countermeasures: metal backups, a second copy elsewhere, checking addresses on the device screen, an inheritance letter, multisig. Those are the subject of the next lesson, [[security]].

### ⑤ The risk matrix and hybrids

Put the options side by side (✓ largely unaffected, △ at risk or depends on arrangements, ✗ likely loss):

| Event | Exchange | ETF | Single-sig self-custody | 2-of-3 collaborative multisig |
|---|---|---|---|---|
| Custodian hacked or bankrupt | ✗ | △ | ✓ | ✓ |
| Account frozen | ✗ | ✗ | ✓ | △ |
| Device lost (backup exists) | ✓ | ✓ | ✓ | ✓ |
| Seed phrase phished | — | — | ✗ | ✓ |
| You die with no plan | △ | ✓ | ✗ | △ |
| You want to pay someone directly | △ | ✗ | ✓ | ✓ |

No column is all ✓, so combinations are common:

- **Use exchanges only as an on-ramp:** withdraw to your own wallet soon after buying; send a small test first, confirm the address, then move the larger amount;
- **Collaborative custody:** a 2-of-3 multisig where you hold 2 keys and a service holds 1. The service can't move your coins alone; if you lose a key it can help you recover; if something happens to you it can work with your heirs (how multisig works: [[multisig]]);
- **Splitting:** part in an ETF or brokerage account, part self-custodied, divided by purpose and risk tolerance.

How much to buy, or when, is outside this lesson and nothing here is investment advice.

## @analogy
The three routes are like three ways to store gold bars.

**An exchange** is a private vault where you hold only a deposit slip. Normally the slip gets you your gold whenever you like, and you can even “transfer” gold to other customers inside the vault, which is very convenient. But if the owner runs off, the vault is robbed, or it's ordered shut, your slip just earns you a place in a queue. **An ETF** is a share in a gold trust: the bars sit in a large, regulated depository, and you hold a certificate that trades on the stock exchange. It is far more orderly than the private vault, but you never touch a bar, and you pay a small storage fee every year. **Self-custody** is carrying the bars home to your own safe: nobody can freeze or misuse them, but lose the key and nobody can cut another, and if the house burns down no one pays you back.

Where the analogy breaks: bitcoin's “bars” can be verified and moved anywhere in the world in minutes, and your “home safe” can be built as a multisig lock that opens with any two of three keys, spreading out the risk of one person's mistake, which gold can't do.

## @misconceptions
- **“Big exchanges don't fail.”** — Mt. Gox was once the world's largest bitcoin exchange and FTX was once valued in the tens of billions; both collapsed. Size is no substitute for holding the signing power yourself.
- **“An exchange that publishes proof of reserves is solvent.”** — Proof of reserves is a snapshot of assets at one moment. It can't show the assets weren't borrowed, or that the liabilities are complete.
- **“Buying an ETF is the same as owning bitcoin.”** — You own trust shares. They track the price, but you can't withdraw coins or pay with them, fork coins usually aren't passed on, and you pay an annual fee.
- **“Self-custody means zero risk.”** — It removes counterparty risk and replaces it with custody risk: loss, theft by deception, inheritance. It needs backups, verification and planning.
- **“You have to pick exactly one route.”** — Many people combine them: an exchange as the on-ramp, self-custody for long-term savings, or collaborative multisig to balance safety and a safety net.

## @takeaways
- An exchange balance is a debt the exchange owes you, an ETF share is a security, and only self-custody is the on-chain coin itself.
- Exchanges are good transit points; Mt. Gox and FTX show how suddenly the risk of using one as a vault can come due.
- Proof of reserves, $R = A/L$, is a snapshot of one moment; it can't prove liabilities are complete or that assets weren't borrowed.
- ETFs can't withdraw or pay, usually don't pass on fork coins, and their fee erodes holdings as $V_t = V_0 (1-f)^t$: 0.25% for ten years is about 2.5%.
- Self-custody moves the risk onto you; hybrids such as collaborative multisig balance safety with a safety net. Not investment advice.

## @quiz
1. You send 0.1 BTC to another user inside an exchange. It arrives in seconds, but no such transaction appears on chain. Why?
   - [ ] The exchange uses a faster, secret blockchain
   - [x] Internal transfers just edit the exchange's own database; no on-chain transaction is created
   - [ ] On-chain transactions take a week to appear
   - [ ] The amount is too small for miners to record
   > An exchange account is a row in its books. Only deposits and withdrawals are real on-chain transactions; internal moves are database edits.
2. An exchange's proof of reserves shows $R = 1.05$. Which of these can it **not** prove?
   - [ ] That at the snapshot the exchange controlled those on-chain addresses
   - [ ] That your balance is included in the liability tree
   - [x] That every customer liability is in the tree and the assets weren't temporarily borrowed
   - [ ] That total assets exceed the published liabilities
   > Signatures prove control of addresses, and a Merkle sum tree lets each customer confirm their own inclusion, but omitted liabilities and borrowed assets never show up in the report.
3. An ETF charges 0.25% a year and you hold it for 10 years. Ignoring price changes, roughly how much less bitcoin backs each share?
   - [ ] 0.25%
   - [x] About 2.5%
   - [ ] About 25%
   - [ ] None at all
   > $(1 - 0.0025)^{10} \approx 0.975$, so about 2.5% less. The trust sells a little bitcoin each year to pay the fee.
4. Bitcoin forks and a new coin appears. Who is **least** likely to receive the new coin directly?
   - [ ] A self-custody user, whose keys work on both chains
   - [x] A holder of spot ETF shares
   - [ ] A family using multisig self-custody
   - [ ] Someone using a hardware wallet
   > Self-custody users' keys work on both chains after a fork, so they decide what to do. ETF shareholders hold no keys, and per the offering documents the trust generally doesn't distribute fork coins.
5. A user's two biggest worries are being tricked out of a seed phrase and family being unable to inherit if something happens to them. Which setup addresses both best?
   - [ ] Keep everything on an exchange
   - [ ] A single-sig hot wallet with the seed phrase photographed to cloud storage
   - [x] A 2-of-3 collaborative multisig: two keys held personally, one by a service, plus an inheritance letter
   - [ ] A single-sig hardware wallet that nobody else knows about
   > With multisig, one phished seed phrase isn't enough to reach 2 keys, and the service can help heirs recover by prior arrangement. Single-sig setups are fragile against both risks.

## @further
- [Wikipedia: Mt. Gox](https://en.wikipedia.org/wiki/Mt._Gox) — how the largest exchange lost 850,000 bitcoin, and the decade-long repayment saga.
- [Wikipedia: Bankruptcy of FTX](https://en.wikipedia.org/wiki/Bankruptcy_of_FTX) — how customer assets were misused, and what followed.
- [iShares IBIT product page](https://www.ishares.com/us/products/333011/ishares-bitcoin-trust-etf) — fees, holdings and offering documents of the largest spot bitcoin ETF.
- [Vitalik Buterin: proofs of solvency for exchanges](https://vitalik.eth.limo/general/2022/11/19/proof_of_solvency.html) — how Merkle sum trees work, and what they can't prove.
- [Bitbo: US spot ETF holdings](https://bitbo.io/treasuries/us-etfs/) — live bitcoin holdings of each ETF.

## @next
Choose self-custody and the risk lands on you. How should the seed phrase be backed up? How do you see through “support agents”, “airdrops” and “guaranteed returns”? And if something happens to you, how does your family take over? The next lesson, [[security]], gives you a method you can actually follow.
