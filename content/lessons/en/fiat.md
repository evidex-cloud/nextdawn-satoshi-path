---
id: fiat
prereqs: money
demo: fiat
---

# Fiat Money: Who Prints It, and Who Pays

## @hook
Since 1971 the world's major currencies can't be exchanged for anything physical. Most of today's money is deposits that commercial banks write into their books when they lend. This elastic money has real benefits and real costs: 2% inflation a year eats half your purchasing power in 35 years, and whoever receives new money first gets the head start.

## @bridge
[[money]] ended with paper claims that can be over-issued, leaving their hardness to the issuer's restraint. This lesson shows where that road ends: how money is created once it is cut loose from gold, who bears the cost of inflation, and what it means for your money to live on someone else's ledger. It supplies the motive for Key ④ — Incentives (a supply written in stone) and previews Key ① — Ownership (nobody can freeze it for you). Next, [[digital-cash]] explains why electronic cash without a bank was so hard, and [[supply]] shows how Bitcoin writes its issuance rules into code.

## @intuition
### From “redeemable in gold” to “because we say so”

In 1944, delegates from 44 countries met at Bretton Woods in the United States to set the postwar monetary order. The US dollar was tied to gold at USD 35 per ounce (foreign central banks could exchange dollars for US gold), and other currencies were tied to the dollar. Money was still a claim ticket, just one step removed.

More and more of those tickets were written. By the late 1960s the dollars held abroad far exceeded US gold reserves, and countries began lining up to redeem them. On 15 August 1971, President Nixon **closed the gold window**, and the dollar could no longer be exchanged for anything. Within a few years every major currency had entered the era of **fiat money**.

“Fiat” is Latin for “let it be done”. Fiat money's value no longer comes from metal behind it but from three things: the law makes it legal tender and requires taxes to be paid in it; everyone uses it, which creates a network effect; and people trust the central bank not to overissue it.

> [!EXAMPLE] What is a 1971 dollar worth today?
> US consumer prices rose roughly eightfold between 1971 and the mid-2020s. Today's dollar buys about one-eighth of what it did in 1971. Working backwards, the average inflation rate was about
> $$8^{1/53} - 1 \approx 4\%$$
> Four percent a year doesn't sound like much, but compounded over 50-plus years it removes almost 90% of the purchasing power.

### How money is “printed”

Many people picture money creation as a central bank running the printing press. In fact, notes and coins are only a small part of broad money. **Most money is deposits that commercial banks create when they lend.**

Bob borrows 10,000 from a bank to buy a car. The bank doesn't take 10,000 out of someone else's account and hand it over. It makes two entries in its own books at the same moment: on the asset side, a new loan (“Bob owes the bank 10,000”); on the liability side, a new deposit (“the bank owes Bob 10,000”). Bob's account now holds 10,000 that didn't exist before, and the world has 10,000 more money. When Bob repays the loan, that money disappears again.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="A bank creates a loan and a deposit at the same time">
<rect x="130" y="20" width="420" height="36" rx="8" class="fx-box2"/>
<text x="340" y="44" text-anchor="middle" class="fx-t-b">The bank's balance sheet (T-account)</text>
<line x1="340" y1="60" x2="340" y2="210" class="fx-axis"/>
<line x1="130" y1="90" x2="550" y2="90" class="fx-axis"/>
<text x="235" y="80" text-anchor="middle" class="fx-t-b">Assets (owed to the bank)</text>
<text x="445" y="80" text-anchor="middle" class="fx-t-b">Liabilities (owed by the bank)</text>
<text x="150" y="118" class="fx-t">Reserves 1,000</text><text x="360" y="118" class="fx-t">Other deposits 1,000</text>
<rect x="145" y="135" width="185" height="40" rx="6" class="fx-hl"/>
<text x="155" y="160" class="fx-t-hl">+ Loan to Bob 10,000</text>
<rect x="355" y="135" width="185" height="40" rx="6" class="fx-ok"/>
<text x="365" y="160" class="fx-t-ok">+ Bob's deposit 10,000</text>
<text x="340" y="200" text-anchor="middle" class="fx-t-sm">both sides grow at once: new deposit = new money</text>
<text x="585" y="150" class="fx-t-sm">reserves</text><text x="585" y="166" class="fx-t-sm">unchanged</text>
</svg>
<figcaption>Figure 1 · At the moment of lending, the bank writes a loan on the asset side and a deposit on the liability side. Bob's deposit is newly created money, and the bank's reserves haven't moved at all.</figcaption>
</figure>

::demo[fiat-bank]

### Inflation: a slowly leaking bucket

When money keeps growing and goods don't keep pace, the same basket of goods costs more money. That is **inflation**: less “prices are rising” than “money is losing value”.

Most advanced-economy central banks aim for about 2% inflation a year. That sounds gentle, but it compounds: after 35 years, today's 100 buys only what 50 buys today. Cash under the mattress and deposits earning less than inflation are all in that leaking bucket.

## @mechanics
### ① Where today's money comes from

Modern money comes in two layers:

- **Central-bank money:** notes and coins, plus the **reserves** commercial banks hold at the central bank. Only the central bank can create this layer.
- **Commercial-bank money:** the deposits in your account, which make up most of the money people actually use. Commercial banks create it when they lend, and it disappears when loans are repaid.

The textbook “money multiplier” story says banks first take in deposits and then lend out a fraction according to a reserve ratio. A 2014 Bank of England Quarterly Bulletin article set out to correct that order: **loans create deposits**, not the other way round. Banks' money creation still has limits: regulatory capital requirements, the need for lending to be profitable, borrowers' demand for loans, and the central bank setting the cost of borrowing through interest rates.

Central banks have another tool called **quantitative easing** (QE): the central bank buys large amounts of government bonds and other assets and pays by crediting new reserves to the sellers' banks. The major central banks used large-scale QE after the 2008 financial crisis and during the 2020 pandemic.

### ② Compound erosion of purchasing power

With a yearly inflation rate $\pi$, an amount $P_0$ today has this much purchasing power after $t$ years:

$$
P_t = \frac{P_0}{(1+\pi)^t}
$$

- $P_0$: what the money buys today (say, 100);
- $\pi$: the yearly inflation rate (2% is written 0.02);
- $t$: the number of years;
- $P_t$: what the money will buy after $t$ years, measured in today's prices.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Purchasing power falling over time at different inflation rates">
<line x1="60" y1="210" x2="650" y2="210" class="fx-axis"/><line x1="60" y1="25" x2="60" y2="210" class="fx-axis"/>
<line x1="60" y1="120" x2="640" y2="120" class="fx-grid fx-dash"/>
<text x="52" y="34" text-anchor="end" class="fx-t-sm">100%</text><text x="52" y="124" text-anchor="end" class="fx-t-sm">50%</text><text x="52" y="214" text-anchor="end" class="fx-t-sm">0</text>
<text x="60" y="228" text-anchor="middle" class="fx-t-sm">0</text><text x="205" y="228" text-anchor="middle" class="fx-t-sm">10</text><text x="350" y="228" text-anchor="middle" class="fx-t-sm">20</text><text x="495" y="228" text-anchor="middle" class="fx-t-sm">30</text><text x="640" y="228" text-anchor="middle" class="fx-t-sm">40 yr</text>
<path d="M60,30.0 L89,37.0 L118,43.7 L147,50.2 L176,56.4 L205,62.3 L234,68.1 L263,73.6 L292,78.9 L321,84.0 L350,88.9 L379,93.6 L408,98.1 L437,102.4 L466,106.6 L495,110.6 L524,114.5 L553,118.2 L582,121.8 L611,125.2 L640,128.5" class="fx-line-ok"/>
<path d="M60,30.0 L89,43.6 L118,56.1 L147,67.7 L176,78.5 L205,88.4 L234,97.6 L263,106.1 L292,113.9 L321,121.1 L350,127.9 L379,134.0 L408,139.8 L437,145.1 L466,150.0 L495,154.5 L524,158.7 L553,162.6 L582,166.1 L611,169.4 L640,172.5" class="fx-line-hl"/>
<path d="M60,30.0 L89,52.8 L118,72.7 L147,90.1 L176,105.2 L205,118.5 L234,130.1 L263,140.2 L292,149.0 L321,156.7 L350,163.5 L379,169.4 L408,174.5 L437,179.0 L466,182.9 L495,186.4 L524,189.3 L553,192.0 L582,194.2 L611,196.2 L640,198.0" class="fx-line-bad"/>
<circle cx="568" cy="120" r="5" class="fx-fill-green"/><circle cx="317" cy="120" r="5" class="fx-fill-orange"/><circle cx="208" cy="120" r="5" class="fx-fill-red"/>
<text x="540" y="140" class="fx-t-ok">2%: halves in 35 yr</text>
<text x="300" y="100" class="fx-t-hl">4%: about 18 yr</text>
<text x="215" y="160" class="fx-t-bad">7%: about 10 yr</text>
</svg>
<figcaption>Figure 2 · The purchasing power of the same 100 under 2%, 4% and 7% inflation. Dots mark where purchasing power halves: double the inflation rate and the halving time roughly halves.</figcaption>
</figure>

> [!EXAMPLE] What is left after 35 years at 2%?
> $$P_{35} = \frac{100}{(1.02)^{35}} \approx \frac{100}{2.0} = 50$$
> Today's 100 will be worth 50 in today's money after 35 years.

The **rule of 72** gives a mental shortcut: purchasing power halves after roughly

$$
t_{1/2} \approx \frac{72}{\pi\%}
$$

- $t_{1/2}$: the number of years until purchasing power halves;
- $\pi\%$: the yearly inflation rate written as a percentage (plug in 2 for 2%).

It comes from $(1+\pi)^t = 2$, so $t = \ln 2 / \ln(1+\pi)$. Since $\ln 2 \approx 0.693$ and $\ln(1+\pi)$ is a bit smaller than $\pi$, using 72 instead of 69.3 in the numerator makes the rule most accurate at common rates of a few percent. And 72 divides evenly by 2, 3, 4, 6, 8, 9 and 12, which makes mental math easy.

> [!EXAMPLE] How long does 7% inflation take to halve your money?
> Rule of 72: $72 / 7 \approx 10.3$ years. Exact: $\ln 2 / \ln 1.07 \approx 10.24$ years. The error is under 1%.

Inflation is measured with the **consumer price index** (CPI): statisticians regularly price a basket of typical goods and services and track how its total cost changes. How CPI is built is itself debated: substitution between goods, quality adjustments and the treatment of housing all move the result. Some argue that official CPI understates the rise in ordinary people's living costs; some economists argue that it overstates it. This lesson uses it only for orders of magnitude.

### ③ Real return: did the interest beat inflation?

If you keep money in a bank for interest, what matters is the **real return** after inflation:

$$
r \approx i - \pi
$$

- $i$: the nominal interest rate, the number the bank advertises;
- $\pi$: inflation over the same period;
- $r$: the real return, how much your purchasing power actually grows each year. The exact formula is $r = \dfrac{1+i}{1+\pi} - 1$; at modest rates the two are nearly identical.

> [!EXAMPLE] 4% interest, 3% inflation
> Approximate: $r \approx 4\% - 3\% = 1\%$. Exact: $1.04 / 1.03 - 1 \approx 0.97\%$.
> With 5% interest and 8% inflation: $r \approx -3\%$ (exactly $-2.78\%$). The balance goes up every year while what it buys shrinks by almost 3% a year. Such **negative real rates** appeared in many countries in 2021–2023.

The main demo below lets you drag $i$, $\pi$ and the number of years and watch the purchasing power of cash and of a savings account side by side.

### ④ Winners and losers: the Cantillon effect

Inflation is not a rain that shrinks everyone equally. The 18th-century economist Richard Cantillon noticed that **new money enters the economy at particular places**. Those who get it first can spend it at the old prices; by the time it reaches everyone else, prices have risen. This is the **Cantillon effect**.

- **Tend to gain:** debtors (inflation erodes their debt), holders of assets such as property and shares, and financial institutions close to the source of new money.
- **Tend to lose:** holders of cash and deposits, wage earners and retirees whose incomes adjust slowly, and lenders.

To be fair, elastic money has real benefits, which is why nearly every country today chooses it:

- **Lender of last resort:** in a bank run, the central bank can supply unlimited reserves so that one failing bank doesn't drag down the whole system. That is what happened in 2008.
- **Fighting recessions:** cutting rates and expanding money in a downturn can reduce unemployment. Many economic historians find that countries that left the gold standard earlier in the 1930s recovered faster from the Great Depression.
- **Avoiding deflationary spirals:** when prices keep falling, people postpone spending and the real burden of debt grows, which can feed on itself.

Critics answer that these benefits cost steady dilution of savings, an implicit safety net for risk-taking (moral hazard), and wealth gaps driven by rising asset prices. The debate has no easy answer; this lesson's job is to lay out both sides' reasons.

### ⑤ When elasticity becomes a runaway: hyperinflation

In 1956 the economist Phillip Cagan gave a widely used definition of **hyperinflation**: monthly inflation above 50%. As a yearly rate:

$$
(1 + 0.5)^{12} - 1 \approx 129 = 12{,}875\%
$$

In other words, 50% a month means prices rise about 130-fold in a year.

| Case | What happened |
|---|---|
| Germany 1923 | A loaf of bread went from hundreds of marks to hundreds of billions; wages were paid twice a day |
| Hungary 1946 | The worst hyperinflation on record, with prices doubling about every 15 hours |
| Zimbabwe 2008 | Monthly inflation in the billions of percent by late 2008; a 100-trillion-dollar note in 2009, after which the currency was abandoned |
| Venezuela 2016–2019 | Annual inflation in 2018 estimated on the order of a million percent; millions of people left the country |
| Argentina 2023 | Annual inflation above 200%; savers routinely swapped pesos for dollars |
| Lebanon from 2019 | The pound lost over 95% against the dollar, and banks restricted depositors from withdrawing their own dollar deposits |

The causes differ: war reparations, collapsing regimes, deficits financed by the printing press, bankrupt banking systems. The common thread is this: **when holders cannot leave a currency, its purchasing power depends entirely on its issuer**.

### ⑥ Digital fiat: a number on someone else's ledger

Most of the money you use today is just a line in a bank's ledger. Legally, **a deposit is the bank's liability to you**, an IOU. That gives whoever keeps the ledger real power over your money:

- **It can be reversed:** a card payment can be charged back or recalled. That protects consumers and pushes fraud risk onto merchants.
- **It can be frozen:** for compliance reviews, court orders or government orders. In February 2022 the Canadian government invoked the Emergencies Act and directed banks to freeze accounts linked to the trucker-convoy protests, affecting a few hundred accounts; the move was later challenged in court.
- **It can be refused:** in December 2010, Visa, Mastercard, PayPal and Bank of America stopped processing donations to WikiLeaks.
- **It can fail:** if a bank collapses, deposit insurance covers only up to a limit (in the US, USD 250,000 per depositor per bank), and anything above that is a claim on a bankrupt institution.

People judge these events differently: some see necessary law enforcement and risk control, others see overreach. This lesson cares about one technical fact: **as long as your money lives on someone else's ledger, the ledger's owner can change it.**

Those are exactly the two questions Bitcoin tries to answer. First, can there be money whose supply rules are fixed, so that nobody can print more ([[supply]])? Second, can there be electronic payments that need nobody's approval and that nobody can freeze ([[digital-cash]])? Bitcoin's answers carry costs of their own, such as wild price swings, which [[bitcoin-world]] discusses in a balanced way. Nothing in this course is investment advice.

> [!THINK] Inflation is 2% and the deposit rate is 2%, so the real return is 0. Does that mean savers lose nothing?
> Think first: what has been left out?
> ---
> Usually they still lose. Many countries tax interest income, and the tax is charged on the nominal interest. With a 30% tax rate, the after-tax interest is only 1.4%, so the real return is about $1.4\% - 2\% = -0.6\%$. Inflation takes a second bite through the tax system, because the tax base is the nominal return rather than the real one.

## @analogy
Fiat money is like a **pizza that keeps getting sliced thinner**.

You hold 3 slices, someone else holds 5, and everyone assumes their share is fixed. But whoever holds the knife can make extra cuts at any time. The pizza is the same size; there are more slices, and every slice is thinner. You still have 3 slices, yet they no longer fill you up. The newly cut slices always go first to the people standing nearest the knife, and they eat theirs before anyone notices the slices have thinned. That is the Cantillon effect.

Sometimes extra cuts make sense: the pizza itself is growing (the economy grows), or someone is about to faint from hunger (a lender of last resort in a financial crisis). The argument is about who holds the knife and whether they can resist cutting too often.

The analogy falls short because in a real economy the size of the pizza (output) changes too, and prices move with supply shocks, expectations and much else, not just the number of cuts. Also, mild and predictable inflation can be priced into wages and interest rates in advance, so it does less harm than the picture suggests.

## @misconceptions
- **“Printing money means the central bank runs the printing press.”** — Notes are a small part of money. Most money is deposits created by commercial banks when they lend, and it vanishes again when loans are repaid.
- **“2% inflation is negligible.”** — It compounds: it halves purchasing power in 35 years and quietly eats a large part of a lifetime's savings. Whether mild inflation does more good than harm is debated, but the cost is real.
- **“Money in the bank is locked in my own safe.”** — A deposit is the bank's liability to you. Banks can freeze accounts and can fail, and deposit insurance only goes up to a limit.
- **“Inflation makes everyone poorer by the same proportion, so it's fair.”** — Whoever receives new money first spends it at old prices (the Cantillon effect). Debtors and asset holders often gain; holders of cash and people on fixed incomes lose.
- **“Elastic money has only downsides.”** — It lets a central bank act as lender of last resort in a crisis and ease money in a recession, which is why nearly every country uses it. The debate is over whether the costs outweigh the benefits.
- **“Hyperinflation only happens in faraway poor countries.”** — Germany in 1923 and Hungary in 1946 were industrial nations. What hyperinflations share is an issuer that lost all restraint, not a location.

## @takeaways
- In 1971 the dollar stopped being convertible into gold, and the world entered the era of pure fiat money, valued through legal status, network effects and trust in central banks.
- Most money is deposits created by commercial banks when they lend: loans create deposits, and repayment destroys them.
- Purchasing power shrinks as $P_t = P_0/(1+\pi)^t$. Rule of 72: the halving time is about $72/\pi\%$ years, so about 35 years at 2%.
- Real return is $r \approx i - \pi$. When interest is below inflation, the balance grows while its purchasing power falls.
- Elastic money can fight crises but dilutes savings and favors those who get new money first, and money on someone else's ledger can be reversed, frozen or refused.

## @quiz
1. Inflation holds steady at 3% a year. By the rule of 72, roughly when will today's savings have lost half their purchasing power?
   - [ ] In 3 years
   - [ ] In 12 years
   - [x] In 24 years
   - [ ] In 72 years
   > $72 / 3 = 24$ years; exactly, $\ln 2 / \ln 1.03 \approx 23.4$ years. Double the inflation rate and the halving time roughly halves.
2. Carol takes out a bank loan of 50,000, and the money lands in Carol's account. What happens to the total amount of money in the economy?
   - [ ] Nothing, because the money was moved from other savers
   - [x] It grows by about 50,000, because the bank created a new deposit when it lent
   - [ ] It falls by 50,000, because the bank's reserves went down
   - [ ] It depends on how many notes the central bank printed that day
   > When lending, the bank books a loan (an asset) and a deposit (a liability) at the same time; Carol's deposit is new money. When the loan is repaid, it disappears again.
3. The nominal interest rate is 5% and inflation is 8%. What is a saver's real return, approximately?
   - [ ] +13%
   - [ ] +3%
   - [x] −3%
   - [ ] 0%
   > $r \approx i - \pi = 5\% - 8\% = -3\%$, or exactly $1.05/1.08 - 1 \approx -2.8\%$. The number in the account grows while what it buys shrinks.
4. A central bank injects a large amount of new money by buying assets. By the Cantillon effect, who is most likely to benefit first?
   - [ ] Retirees living on a fixed pension
   - [ ] People keeping cash at home
   - [x] Institutions and asset holders closest to the new money, who can use it before prices rise
   - [ ] Everyone, at the same time and in the same proportion
   > New money enters the economy at specific points. Early receivers spend at old prices; by the time the money reaches others, prices have already risen.
5. A country's monthly inflation rate is 50%. Roughly how much do prices rise over a year?
   - [ ] 50%
   - [ ] 600%
   - [x] About 130-fold (about 12,900%)
   - [ ] About 12-fold
   > Monthly inflation compounds: $1.5^{12} \approx 130$. Multiplying by 12 to get 600% is the common mistake; it ignores that each month's rise builds on the previous month's higher prices.

## @further
- [Bank of England: Money creation in the modern economy (2014)](https://www.bankofengland.co.uk/quarterly-bulletin/2014/q1/money-creation-in-the-modern-economy) — a central bank explaining in its own words that loans create deposits; the main source for section ①.
- [Wikipedia: Nixon shock](https://en.wikipedia.org/wiki/Nixon_shock) — the background to closing the gold window in 1971.
- [Wikipedia: Bretton Woods system](https://en.wikipedia.org/wiki/Bretton_Woods_system) — how the 1944–1971 dollar–gold system was designed and how it came apart.
- [US Bureau of Labor Statistics: Consumer Price Index](https://www.bls.gov/cpi/) — how CPI is compiled, with historical data.
- [Wikipedia: Hyperinflation in Zimbabwe](https://en.wikipedia.org/wiki/Hyperinflation_in_Zimbabwe) — a complete modern case study of hyperinflation.
- [Wikipedia: Cantillon effect](https://en.wikipedia.org/wiki/Cantillon_effect) — the distributional effects of new money and the debates around them.

## @next
Half of fiat's problem is supply; the other half is the ledger: money on someone else's ledger can be changed by them. Can we do without that middleman and simply send a “digital coin” over the internet? The next lesson, [[digital-cash]], shows why that is much harder than it sounds.
