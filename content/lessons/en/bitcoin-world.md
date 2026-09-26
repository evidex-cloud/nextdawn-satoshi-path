---
id: bitcoin-world
prereqs: fiat, custody, supply, governance, security-budget
demo: bitcoin-world
---

# Bitcoin in the World: ETFs, Companies, Nations and Regulation

## @hook
Bitcoin began as an experiment announced on a mailing list. As of Sept 2026, US spot ETFs hold about 1.29 million BTC, one listed company holds 846,000 BTC, and a US president has signed an order creating a “Strategic Bitcoin Reserve”. What do those numbers mean — and what do they **not** mean? This lesson answers with dated data. None of it is investment advice.

## @bridge
The earlier lessons of Stage 10 dealt with incentives inside the protocol: miners in [[game-theory]], fees in [[security-budget]]. This lesson steps outside to see who holds bitcoin and who regulates it. It uses the 21 million denominator from [[supply]], the difference between holding shares and holding keys from [[custody]], and the answer to “who can change the rules” from [[governance]]. It forges Key ④ — Incentives (where large holders' interests lie) and tests Key ③ — Rules: however much you hold, you cannot change the rules.

## @intuition
### First, a map of who holds what

As of Sept 2026, about 20.09 million BTC have been mined (about 95.7% of 21 million). How much do the most-watched large holders have?

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="Who holds bitcoin (share of 21 million)">
<text x="20" y="24" class="fx-t-b">Share of the 21 million cap (as of Sept 2026, to scale)</text>
<text x="20" y="58" class="fx-t">US spot ETFs</text><rect x="190" y="44" width="29" height="20" rx="3" class="fx-hl"/><text x="226" y="59" class="fx-t-sm">~1.29 M BTC · 6.1%</text>
<text x="20" y="90" class="fx-t">Strategy (company)</text><rect x="190" y="76" width="19" height="20" rx="3" class="fx-blue"/><text x="216" y="91" class="fx-t-sm">846k BTC · 4.0%</text>
<text x="20" y="122" class="fx-t">US government</text><rect x="190" y="108" width="5" height="20" rx="2" class="fx-purple"/><rect x="195" y="108" width="3" height="20" rx="1" class="fx-purple fx-dash"/><text x="206" y="123" class="fx-t-sm">~200k–330k BTC · 0.9%–1.6% (sources conflict)</text>
<text x="20" y="154" class="fx-t">El Salvador</text><rect x="190" y="140" width="1.5" height="20" class="fx-teal"/><text x="200" y="155" class="fx-t-sm">~7,800 BTC · 0.04%</text>
<text x="20" y="186" class="fx-t">Not yet mined</text><rect x="190" y="172" width="21" height="20" rx="3" class="fx-box2"/><text x="218" y="187" class="fx-t-sm">~0.91 M BTC · 4.3% (issued gradually until ~2140)</text>
<text x="20" y="218" class="fx-t">Everyone else</text><rect x="190" y="204" width="400" height="20" rx="3" class="fx-ok"/><text x="390" y="219" text-anchor="middle" class="fx-t-sm">~84%: individuals, exchanges, custodians, early miners, lost coins</text>
<line x1="190" y1="236" x2="670" y2="236" class="fx-axis"/>
<text x="190" y="252" text-anchor="middle" class="fx-t-sm">0%</text><text x="430" y="252" text-anchor="middle" class="fx-t-sm">50%</text><text x="670" y="252" text-anchor="end" class="fx-t-sm">100%</text>
<text x="20" y="282" class="fx-t-sm">Note: one address ≠ one person. Exchange and ETF coins sit with custodians on behalf of thousands of clients.</text>
</svg>
<figcaption>Figure 1 · The most-watched holders together hold about 11%–12% of 21 million; the vast majority of bitcoin is spread across “everyone else”. Estimates for the US government differ widely, so it is drawn as a range.</figcaption>
</figure>

The picture corrects two common impressions. First, “Wall Street has bought most of the bitcoin”: ETFs and the largest listed company together hold about a tenth. Second, “national reserves change the game”: the US government's coins came mostly from law-enforcement seizures, not purchases.

### Different ways of holding, different rights

“Holding bitcoin” can mean very different things (see [[custody]]):

- **An ETF shareholder** owns fund shares. A custodian holds the coins; the shareholder can't withdraw them or pay with them;
- **A shareholder in a listed company** owns part of the company, which in turn holds bitcoin, with management and a balance sheet in between;
- **A self-custodying individual** holds the private keys and can sign a transfer at any time.

> [!ALICE] What if Alice had bought ETF shares?
> Alice could buy USD 100 of ETF shares in a brokerage account, and their price would track bitcoin closely. But Alice couldn't pay Bob 100,000 sats with them: shares are not UTXOs and have no keys. The shares would first have to be sold for dollars, and someone else would have to buy and send coins. For the camera purchase, the only thing Alice can use directly is the two real coins in Alice's own wallet.

> [!THINK] BlackRock's IBIT holds about 799,000 BTC. How much of a “vote” does it get in a soft-fork dispute?
> Think it through before opening the answer.
> ---
> No direct vote. Every full node checks the rules itself ([[consensus]]), and holdings don't decide which blocks a node accepts. But a custodian of that many coins is part of the “economic majority”: in a chain split, the fund decides, under its prospectus, which chain it treats as bitcoin, and that choice sways both chains' prices and where miners go ([[governance]]). So it has influence — economic, not protocol-level.

## @mechanics
### ① US spot ETFs

The US Securities and Exchange Commission approved the first spot bitcoin ETFs on 2024-01-10, and they began trading on 2024-01-11. In outline:

- Investors buy and sell shares on a stock exchange, at prices that track bitcoin;
- Authorized participants (large market makers) create and redeem shares so the share count matches the fund's bitcoin;
- The fund's coins sit with custodians. For IBIT, Coinbase is the primary custodian, and a filing dated 2025-04-07 added Anchorage Digital as a second one;
- The fund charges an annual fee; IBIT's is 0.25%.

| Holder (as of 2026-09-25) | Holdings | Share of 21 M |
|---|---|---|
| All US spot ETFs | ~1,289,500 BTC | 6.1% |
| IBIT (BlackRock) | ~799,000 BTC | 3.8% |
| FBTC (Fidelity) | ~184,000 BTC | 0.9% |
| GBTC (Grayscale) | ~127,000 BTC | 0.6% |

A 0.25% fee sounds small. In terms of IBIT's holdings:

$$
799{,}000 \times 0.0025 \approx 2{,}000\ \text{BTC per year}
$$

- $799{,}000$: the bitcoin IBIT holds;
- $0.0025$: the 0.25% annual fee rate.

So the fund collects fees worth about 2,000 BTC a year — about 4.4 days of the network's entire new issuance ($2{,}000 / (144 \times 3.125) \approx 4.4$). For an individual investor, the drag over 10 years is about $1 - (1 - 0.0025)^{10} \approx 2.5\%$.

Flows swing: the first half of 2026 was reportedly the first half-year of net ETF outflows, followed by large inflows in August and September. These figures come from secondary tallies; treat them as an example of how quickly ETF shares can move in and out, not as a trend.

### ② Corporate bitcoin treasuries

As of 2026-09-20, **Strategy** (formerly MicroStrategy) holds 846,000 BTC — about 4.0% of 21 million — bought for about USD 63.8 billion in total, an average of about USD 75,416 per coin. It raised the money mainly by issuing new shares and various bonds and preferred stock, and a number of other listed companies have since copied the model.

A company's paper gain or loss is simple:

$$
\text{paper P\&L} = N \times (P - \bar c)
$$

- $N$: the number of bitcoin held;
- $P$: the current price; $\bar c$: the average purchase cost.

> [!EXAMPLE] One position, different prices
> $N = 846{,}000$, $\bar c \approx \text{USD } 75{,}416$.
> - At the course's illustrative $P = \text{USD } 100{,}000$: $846{,}000 \times 24{,}584 \approx +\text{USD } 20.8$ billion.
> - At $P = \text{USD } 60{,}000$: $846{,}000 \times (-15{,}416) \approx -\text{USD } 13.0$ billion.
>
> Moves between those two prices are not unusual (see mechanics ⑤), so holding bitcoin with borrowed money amplifies its swings into a company's share price and debt.

For the Bitcoin network, such concentrated holdings cut both ways: they take coins out of circulation, and they mean one management team's decision (a forced sale, say) could jolt the price.

### ③ Nations: reserves, seizures and a legal-tender experiment

**The United States.** Executive Order 14233, signed 2025-03-06, established the Strategic Bitcoin Reserve and a Digital Asset Stockpile funded with **forfeited** bitcoin; any further acquisition must be **budget-neutral**, and there is **no mandated buying**. In Congress, the BITCOIN Act (S.954), which would buy 1 million BTC over five years, has not passed. On 2026-09-16 the House Financial Services Committee advanced H.R. 8957 by 28–21; it would write the reserve into law but **drops a purchase target**. Estimates of US government holdings range from about 198,000 to about 328,000 BTC, with no reported purchases. At the state level, Texas has reportedly passed a law and made a small first allocation, and New Hampshire's law permits, but does not require, a reserve.

> [!HISTORY] El Salvador: from legal tender to “voluntary acceptance”
> In 2021 El Salvador became the first country to make bitcoin legal tender, and merchants were required to accept it. On 2024-12-18 it reached a staff-level agreement with the International Monetary Fund on a roughly USD 1.4 billion, 40-month loan arrangement; on 2025-01-29 the Bitcoin Law was amended so that **merchant acceptance became voluntary** and taxes cannot be paid in bitcoin (sources differ on whether it is still called “legal tender”). As of Sept 2026 the government's wallets hold about 7,786 BTC and still receive about 1 BTC a day; reports say the additions after June 2025 came from donations or wallet consolidation.

Other countries vary widely. Bhutan accumulated bitcoin by mining with hydropower, peaking at about 13,000 BTC in October 2024 and falling to about 3,119 BTC by May 2026 as it kept selling. The Czech National Bank approved a roughly USD 1 million **test portfolio** on 2025-10-30, held outside its official reserves.

### ④ Recurring themes in regulation

Specific laws change quickly, so here are only the themes that keep coming back:

- **Licensing and anti-money-laundering rules for exchanges and custodians.** Most major jurisdictions require trading platforms to register, verify customers' identities, and pass sender and receiver information between institutions (the “travel rule”).
- **Tax.** Most countries treat gains from buying and selling bitcoin as capital gains or other taxable income; paying with bitcoin can itself be a taxable disposal.
- **Self-custody and privacy software.** This is the most contested theme. The two founders of Samourai Wallet pleaded guilty in 2025 (to conspiracy to operate an unlicensed money-transmitting business) and in November 2025 were sentenced to 5 and 4 years in prison. Tornado Cash developer Roman Storm was convicted by a jury on 2025-08-06 of one count of the same kind. The Phoenix wallet left US app stores in May 2024 and later returned ([[privacy-tools]]).
- **Mining.** Energy use, grid stability and noise are the main local issues; the most extreme example is China's 2021 expulsion of mining ([[difficulty]]).

These rules govern **people and companies** — exchanges, funds, developers, mining sites. They cannot change the protocol's rules, but they deeply shape how ordinary people reach bitcoin.

### ⑤ Volatility and drawdowns

Bitcoin's price moves far more than most traditional assets. Two tools measure it:

$$
\sigma_{\text{yr}} = \sigma_{\text{day}} \sqrt{365}
\qquad\qquad
\text{DD}_t = 1 - \frac{P_t}{\max_{s \le t} P_s}
$$

- $\sigma_{\text{day}}$: the standard deviation of daily returns; bitcoin trades around the clock, so a year counts as 365 days;
- $\sqrt{365}$: if days are independent, variances add, so the variance over 365 days is 365 times one day's, and the standard deviation is $\sqrt{365} \approx 19.1$ times;
- $\text{DD}_t$: the drawdown — how far the current price $P_t$ sits below the highest price so far.

> [!EXAMPLE] What 3% daily volatility means
> - With $\sigma_{\text{day}} = 3\%$, $\sigma_{\text{yr}} = 3\% \times 19.1 \approx 57\%$; 2% daily corresponds to about 38%.
> - After a 70% fall from the peak ($\text{DD} = 0.7$), getting back to the old high requires a gain of $\dfrac{\text{DD}}{1 - \text{DD}} = \dfrac{0.7}{0.3} \approx 233\%$.
>
> Historically, bitcoin has fallen more than 70% from a peak at least four times (2011, 2014–15, 2018 and 2022).

::demo[bitcoin-world-vol]

The inline demo generates price paths as a random walk, with the average trend set to zero if you like. Even with no “crash event” at all, 57% annualized volatility alone routinely produces drawdowns of 50% or more over four years. That is why any promise of a “sure thing” fails the test.

> [!WARN] This is not investment advice
> The data in this lesson are a snapshot as of Sept 2026, and the demo is a purely statistical simulation. Institutional holdings, national reserves and legislative progress **do not** imply that the price must rise; the history of drawdowns says anyone should only put in money they can afford to lose.

### ⑥ What all this means for the protocol

- **Holding is not ruling.** However much ETFs, companies and nations hold, they can't make full nodes accept a block that breaks the rules ([[governance]]).
- **Custodial concentration is a new weak point.** With many coins at a few custodians, the risks of freezes, censorship and “paper bitcoin” (the same coin promised several times) concentrate too; in a chain split, custodians' choices carry great weight.
- **Price feeds into the security budget.** The security budget is ultimately settled in dollars ([[security-budget]]), so the price and ownership structure indirectly affect miner revenue and hashrate.
- **Self-custody still matters.** Precisely because more and more coins are held by custodians, users who hold their own keys and run their own nodes form the floor under “using bitcoin without anyone's permission”.

## @analogy
Think of bitcoin as **a city with a public land registry**.

The registry records who owns each plot, every household keeps a copy, and they cross-check every day (full nodes). In recent years some big property players have arrived: a fund buys many plots on behalf of thousands of small investors and issues “plot shares” traded on an exchange; a company borrows heavily to stockpile plots; the city government keeps confiscated plots as a reserve and announces it won't spend taxpayers' money buying more.

However big these players are, they can't change how the registry is kept: try to add a plot or move a boundary, and every other household's copy stops matching. But they do move land prices, their custodians hold thousands of deeds, and the small investors holding shares have no deeds in hand and can't transfer a plot to anyone directly.

The analogy has limits: bitcoin's “land prices” swing far more violently than real estate — losing half in a year is not unusual — and the city's plots are fixed at 21 million forever, with no new districts to develop.

## @misconceptions
- **“Wall Street has already bought most of the bitcoin.”** — As of Sept 2026, US spot ETFs hold about 1.29 million BTC and the largest listed company about 846,000, together about a tenth of 21 million. The vast majority is still spread among individuals, exchanges and other institutions.
- **“The US government is buying bitcoin in bulk.”** — The reserve created by Executive Order 14233 is funded by seizures, further acquisition must be budget-neutral, and there is no mandated buying. The bill to buy 1 million BTC has not passed, and H.R. 8957, advanced in committee in Sept 2026, drops the purchase target.
- **“Holding ETF shares is the same as holding bitcoin.”** — The price exposure is similar, but shareholders have no keys, can't withdraw or pay, bear an annual fee, and leave the choice of chain in a split to the fund ([[custody]]).
- **“Now that institutions are in, bitcoin won't crash anymore.”** — No data can guarantee that. At around 57% annualized volatility, deep drawdowns are statistically common, and falls of more than 70% have happened at least four times.
- **“El Salvador still forces every merchant to accept bitcoin.”** — Since the 2025-01-29 amendment, acceptance is voluntary and taxes cannot be paid in bitcoin. The government still holds bitcoin and adds to it slowly.

## @takeaways
- As of Sept 2026: US spot ETFs ~1.29 M BTC (IBIT ~0.8 M), Strategy 846k, the US government ~200k–330k (sources conflict), El Salvador ~7,800 — together only a small part of 21 million.
- The US Strategic Bitcoin Reserve is funded by seizures with no mandated buying; H.R. 8957 has passed committee but drops the purchase target.
- ETF shares, company stock and private keys are three different kinds of “holding”; only keys can sign a payment directly.
- Annualized volatility is $\sigma_{\text{yr}} = \sigma_{\text{day}}\sqrt{365}$, so 3% daily is about 57% a year; a 70% fall needs a 233% gain to recover.
- Large holders move prices and shape custody, but they can't change the consensus rules; none of this is investment advice.

## @quiz
1. As of Sept 2026, what share of 21 million do US spot ETFs and Strategy hold together?
   - [ ] About 50%
   - [ ] About 30%
   - [x] About 10%
   - [ ] About 1%
   > About 1.29 M + 0.846 M ≈ 2.14 M BTC, divided by 21 M, is about 10.2%. They are the largest single holders, but far from a majority.
2. Which statement about the US “Strategic Bitcoin Reserve” is correct as of Sept 2026?
   - [ ] The executive order requires the Treasury to buy 200,000 BTC a year
   - [x] The reserve is funded with seized bitcoin, further acquisition must be budget-neutral, and there is no mandated buying
   - [ ] The BITCOIN Act has passed, authorizing the purchase of 1 million BTC over 5 years
   - [ ] H.R. 8957 is law and sets a purchase target
   > Executive Order 14233 only keeps seized coins as a reserve; S.954 has not passed; H.R. 8957 has merely passed committee, and it drops the purchase target.
3. An asset's daily returns have a standard deviation of 2%, and it trades 365 days a year. What is its annualized volatility, roughly?
   - [ ] About 2%
   - [ ] About 7.3%
   - [x] About 38%
   - [ ] About 730%
   > $\sigma_{\text{yr}} = 2\% \times \sqrt{365} \approx 2\% \times 19.1 \approx 38\%$. Volatility grows with the square root of time, not linearly with the number of days, so it isn't $2\% \times 365$.
4. After a 60% fall from the peak, how much must the price rise to get back to the old high?
   - [ ] 60%
   - [ ] 100%
   - [x] 150%
   - [ ] 240%
   > The gain needed is $\text{DD}/(1-\text{DD}) = 0.6/0.4 = 150\%$. For example, from 100 down to 40, it takes a rise of 60 to get back to 100 — and 60 is 150% of 40.
5. IBIT has about 799,000 BTC in custody. Which best describes its influence over bitcoin's rules?
   - [ ] It can vote on whether a soft fork activates
   - [ ] It can require miners to include or exclude particular transactions
   - [x] It can't make full nodes accept invalid blocks, but its choice of chain in a split sways prices and the economic majority
   - [ ] Its shareholders can withdraw coins to their own wallets at any time
   > Full nodes each enforce the rules, and holdings are not votes. A large custodian's influence is economic: in a split, its choice moves prices. Shareholders can't withdraw coins.

## @further
- [The White House: Executive Order 14233 (Strategic Bitcoin Reserve)](https://www.whitehouse.gov/presidential-actions/2025/03/establishment-of-the-strategic-bitcoin-reserve-and-united-states-digital-asset-stockpile/) — the order's text; note the budget-neutrality and funding clauses.
- [SEC: statement on the approval of spot bitcoin ETPs](https://www.sec.gov/news/statement/gensler-statement-spot-bitcoin-011023) — the regulator's position when spot ETFs were approved in January 2024.
- [Bitbo: US ETF holdings tracker](https://bitbo.io/treasuries/us-etfs/) — holdings per fund, updated often.
- [IMF: staff-level agreement with El Salvador on an EFF (2024-12-18)](https://www.imf.org/en/news/articles/2024/12/18/pr-24485-el-salvador-imf-reaches-staff-level-agreement-on-an-eff-arrangement) — background to El Salvador's bitcoin policy shift.
- [US Congress: text of the BITCOIN Act (S.954)](https://www.congress.gov/bill/119th-congress/senate-bill/954/text) — the unpassed “buy 1 million BTC” proposal.
- [BitcoinTreasuries: El Salvador](https://bitcointreasuries.net/governments/el-salvador) — tracker of the government's holdings.

## @next
Institutions, governments and regulators care about who holds how much. On chain, though, every transaction is public — and Alice's payment to Bob already reveals that Alice's two coins belong to the same person. The next stage opens with [[privacy]]: bitcoin is pseudonymous, not anonymous, so how much can chain analysis see?
