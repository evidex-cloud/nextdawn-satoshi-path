---
id: money
prereqs: welcome
demo: money
---

# What Money Is: From Shells and Gold to Ledgers

## @hook
No king invented money. It is a group's shared record of who did what for whom. Whether something can serve as money depends on whether people will accept it across time, distance and amounts, and above all on one question: **can anyone easily make more of it?**

## @bridge
In [[welcome]], Alice pays 100,000 sats for a camera. Before asking how Bitcoin works, we ask an older question: what is money, and what makes money good? This lesson lays the foundation for Key ④ — Incentives (why a fixed supply matters) and previews Key ③ — Rules (who keeps the ledger). Next, [[fiat]] looks at today's government money, and [[digital-cash]] shows why building money on the internet was so hard.

## @intuition
### A world without money

You raise chickens and want shoes. The shoemaker doesn't want chickens but rice. The rice farmer has plenty of rice and wants a knife. So you trade chickens for a knife, the knife for rice, and the rice for shoes. Economists call this need for “I happen to want yours and you happen to want mine” the **double coincidence of wants**, and it makes barter crawl.

There is a quieter problem too: too many prices. With $N$ kinds of goods in a market, every pair needs its own exchange rate:

$$
\text{number of exchange rates} = \frac{N(N-1)}{2}
$$

- $N$: the number of kinds of goods in the market;
- $N(N-1)/2$: the number of ways to pick two goods out of $N$; each pair needs a rate like “so many chickens per pair of shoes”.

> [!EXAMPLE] How many prices for 100 goods?
> Under barter, $N = 100$ means $100 \times 99 / 2 = 4{,}950$ exchange rates. If everyone prices things in one common good, you need only $N - 1 = 99$ prices. At 1,000 goods it is 499,500 versus 999. **A common unit of account turns a problem that grows with the square into one that grows in a straight line.**

So people spontaneously pick out one thing that “everyone is happy to take”, swap their goods for it first, and then use it to buy what they want. That go-between is money. Shells, salt, cattle and metals have all served, and the winner is always the thing **other people most readily accept**.

### Money's three jobs

Money does three jobs at once:

- **Medium of exchange:** the go-between in trade, which dissolves the double coincidence;
- **Store of value:** a way to save today's work and spend it next year or in ten years;
- **Unit of account:** the common yardstick for pricing everything, turning 4,950 rates into 99 prices.

Each job asks something different of money. A medium of exchange should be portable and divisible; a store of value should be durable and hard to dilute; a unit of account should hold steady purchasing power. Nothing scores full marks on all of them, which is why money has kept changing through history.

### The stones of Yap: money is really a ledger

The Pacific island of Yap used a peculiar money: **Rai stones**, limestone discs with a hole in the middle, the largest taller than a person. The stone had to be quarried on the Palau islands hundreds of kilometers away and brought back by canoe at real risk, so making more was hard.

The interesting part is that big stones hardly ever moved. When a stone changed owners, it stayed standing in the same yard; what changed was **the whole village's memory of who owned it now**. The most famous story concerns a huge stone that sank to the seabed during transport. Everyone agreed it existed, so its owner's family was still counted as wealthy, and a stone nobody could see kept working as payment.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Rai stones: the stone stays put, the shared memory changes">
<defs><marker id="money-en-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<circle cx="110" cy="115" r="62" class="fx-box2"/><circle cx="110" cy="115" r="14" class="fx-box"/>
<text x="110" y="205" text-anchor="middle" class="fx-t-sm">the stone never moves</text>
<rect x="250" y="30" width="170" height="160" rx="10" class="fx-hl"/>
<text x="335" y="56" text-anchor="middle" class="fx-t-b">The village's memory</text>
<text x="262" y="88" class="fx-mono">stone #7 → family A</text>
<line x1="262" y1="84" x2="408" y2="84" class="fx-line-bad"/>
<text x="262" y="116" class="fx-mono">stone #7 → family B</text>
<text x="262" y="144" class="fx-mono">sunken stone → C</text>
<text x="335" y="176" text-anchor="middle" class="fx-t-sm">payment = edit one line</text>
<line x1="175" y1="115" x2="246" y2="112" class="fx-line fx-dash" marker-end="url(#money-en-ah1)"/>
<rect x="490" y="30" width="170" height="160" rx="10" class="fx-blue"/>
<text x="575" y="56" text-anchor="middle" class="fx-t-b">The Bitcoin ledger</text>
<text x="502" y="88" class="fx-mono">80,000 sat → Alice</text>
<line x1="502" y1="84" x2="650" y2="84" class="fx-line-bad"/>
<text x="502" y="116" class="fx-mono">100,000 sat → Bob</text>
<text x="502" y="144" class="fx-mono">23,955 sat → Alice</text>
<text x="575" y="176" text-anchor="middle" class="fx-t-sm">nothing actually “moves”</text>
<line x1="420" y1="110" x2="487" y2="110" class="fx-line" marker-end="url(#money-en-ah1)"/>
</svg>
<figcaption>Figure 1 · Yap's money lived not in the stones but in the shared agreement about who owned which stone. Bitcoin turns the same idea into a worldwide shared ledger: a payment carries nothing anywhere, it just changes the ownership records.</figcaption>
</figure>

The story makes one thing plain: **money is, at heart, a shared ledger**. The stone is only a token that is hard to fake; what does the work is everyone's agreement about the records. The economist Narayana Kocherlakota formalized this in a 1998 paper titled “Money Is Memory”: money is a kind of social memory of who has contributed what.

> [!ALICE] Alice's coins don't move either
> The 100,000 sats Alice pays Bob do not fly from Alice's pocket into Bob's. On the Bitcoin ledger, the two records locked to Alice are crossed out, and two new ones appear: one locked to Bob and one returning change to Alice. As with the Rai stones, only the records change. The difference is that this ledger is kept by nodes all over the world instead of by one village's memory.

## @mechanics
### ① Seven properties of good money

Every money in history had strengths and weaknesses. Putting them side by side shows which properties good money needs:

| Property | Meaning | Counterexample |
|---|---|---|
| Scarce (hard to produce more) | Nobody can easily make more of it | Shells you can pick up on any beach |
| Durable | Keeps for a long time | Grain molds, cattle die |
| Portable | Cheap to carry and transfer | A cow won't fit in a pocket |
| Divisible | Splits into small amounts and combines into large ones | A diamond loses value when cut |
| Fungible | Every unit is equivalent to every other | Cattle vary, so each one is haggled over |
| Verifiable | The receiver can cheaply check it is genuine | A gold coin cut with copper needs an assayer |
| Censorship-resistant | Hard for a third party to freeze, seize or refuse | A transfer that needs a middleman's approval |

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="Rough comparison of five monies on seven properties">
<text x="190" y="30" text-anchor="middle" class="fx-t-b">Shells</text><text x="275" y="30" text-anchor="middle" class="fx-t-b">Gold</text><text x="360" y="30" text-anchor="middle" class="fx-t-b">Banknotes</text><text x="450" y="30" text-anchor="middle" class="fx-t-b">Deposits</text><text x="545" y="30" text-anchor="middle" class="fx-t-b">Bitcoin</text>
<text x="20" y="62" class="fx-t">Hard to produce</text><text x="20" y="92" class="fx-t">Durable</text><text x="20" y="122" class="fx-t">Portable</text><text x="20" y="152" class="fx-t">Divisible</text><text x="20" y="182" class="fx-t">Fungible</text><text x="20" y="212" class="fx-t">Verifiable</text><text x="20" y="242" class="fx-t">Censorship-resistant</text>
<circle cx="190" cy="58" r="7" class="fx-bad"/><circle cx="275" cy="58" r="7" class="fx-ok"/><circle cx="360" cy="58" r="7" class="fx-bad"/><circle cx="450" cy="58" r="7" class="fx-bad"/><circle cx="545" cy="58" r="7" class="fx-ok"/>
<circle cx="190" cy="88" r="7" class="fx-hl"/><circle cx="275" cy="88" r="7" class="fx-ok"/><circle cx="360" cy="88" r="7" class="fx-hl"/><circle cx="450" cy="88" r="7" class="fx-ok"/><circle cx="545" cy="88" r="7" class="fx-hl"/>
<circle cx="190" cy="118" r="7" class="fx-hl"/><circle cx="275" cy="118" r="7" class="fx-bad"/><circle cx="360" cy="118" r="7" class="fx-ok"/><circle cx="450" cy="118" r="7" class="fx-ok"/><circle cx="545" cy="118" r="7" class="fx-ok"/>
<circle cx="190" cy="148" r="7" class="fx-hl"/><circle cx="275" cy="148" r="7" class="fx-hl"/><circle cx="360" cy="148" r="7" class="fx-ok"/><circle cx="450" cy="148" r="7" class="fx-ok"/><circle cx="545" cy="148" r="7" class="fx-ok"/>
<circle cx="190" cy="178" r="7" class="fx-hl"/><circle cx="275" cy="178" r="7" class="fx-ok"/><circle cx="360" cy="178" r="7" class="fx-ok"/><circle cx="450" cy="178" r="7" class="fx-ok"/><circle cx="545" cy="178" r="7" class="fx-hl"/>
<circle cx="190" cy="208" r="7" class="fx-hl"/><circle cx="275" cy="208" r="7" class="fx-hl"/><circle cx="360" cy="208" r="7" class="fx-hl"/><circle cx="450" cy="208" r="7" class="fx-hl"/><circle cx="545" cy="208" r="7" class="fx-ok"/>
<circle cx="190" cy="238" r="7" class="fx-hl"/><circle cx="275" cy="238" r="7" class="fx-hl"/><circle cx="360" cy="238" r="7" class="fx-ok"/><circle cx="450" cy="238" r="7" class="fx-bad"/><circle cx="545" cy="238" r="7" class="fx-ok"/>
<circle cx="615" cy="118" r="6" class="fx-ok"/><text x="627" y="122" class="fx-t-sm">strong</text>
<circle cx="615" cy="148" r="6" class="fx-hl"/><text x="627" y="152" class="fx-t-sm">medium</text>
<circle cx="615" cy="178" r="6" class="fx-bad"/><text x="627" y="182" class="fx-t-sm">weak</text>
</svg>
<figcaption>Figure 2 · A rough teaching score, not a precise measurement. Notice that no column is all green: gold is hard to produce but heavy, deposits are portable but can be frozen, and bitcoin is hard to produce and easy to verify, but every coin's history is public, which dents its fungibility.</figcaption>
</figure>

“Stability” is missing from the table on purpose. Steady short-term purchasing power matters a lot for a unit of account, but it is not a built-in property of a thing; it is the result of supply meeting demand. Bitcoin's supply is fixed while its demand swings wildly, so its price is volatile. In the main demo you can add “short-term price stability” to the scorecard and watch how the verdict shifts with your weights.

### ② Salability across time, space and scale

The 19th-century economist Carl Menger explained the origin of money with **salability**: the good that ends up as money is the one you can sell at any time at close to a fair price. Salability has three directions:

- **Across time:** saved today, still valuable in ten years. That takes durability and, above all, **not being diluted by new supply**.
- **Across space:** still usable far away. That takes portability, and people there who recognize it and can check it.
- **Across scale:** able to buy a loaf of bread or a house. That takes divisibility and easy combining.

Gold is superb across time and weaker across space and scale, so people invented gold certificates: paper saying “redeemable for so much gold”, easy to carry and split. The price was that you now had to **trust whoever wrote the certificate** to really hold that gold. [[fiat]] shows how that crack split wide open.

### ③ Hardness: the stock-to-flow ratio

Whether a money will be diluted depends less on how much of it exists now and more on how much can be added each year. A common measure is the **stock-to-flow ratio** (SF):

$$
\text{SF} = \frac{\text{stock}}{\text{annual flow}}
$$

- stock: the total amount that already exists and can be used;
- annual flow: the new amount produced in one year;
- $\text{SF}$: how many years, at today's production rate, it would take to produce another full copy of the existing stock. The bigger the SF, the less new supply dilutes the stock, and the “harder” the money.

> [!EXAMPLE] Gold's and bitcoin's SF
> **Gold:** humanity has mined about 216,000 tonnes in total and mines about 3,600 tonnes a year, so
> $$\text{SF}_{\text{gold}} \approx \frac{216{,}000}{3{,}600} = 60$$
> The world's mines would have to dig for 60 years to double the existing stock. New supply adds only about $1/60 \approx 1.7\%$ a year.
>
> **Bitcoin** (after the 2024 halving): about 20.09 million BTC had been mined as of Sept 2026. A year has about $365 \times 144 = 52{,}560$ blocks, each with a 3.125 BTC subsidy, so the annual flow is $3.125 \times 52{,}560 = 164{,}250$ BTC and
> $$\text{SF}_{\text{BTC}} \approx \frac{20{,}090{,}000}{164{,}250} \approx 122$$
> New supply adds about 0.8% a year. After the next halving, around April 2028, the flow drops to 82,125 BTC a year and the SF jumps to about 250.

::demo[money-s2f]

SF explains several episodes in history. Parts of West Africa long used **cowrie shells** from the Maldives as money. When merchant ships began bringing shells in by the shipload, the annual flow exploded, the SF collapsed, and shell money lost value. The shells themselves hadn't changed; what changed was **how fast others could make more**.

> [!THINK] Suppose someone discovers a cheap way to turn lead into gold tomorrow. Is gold still good money?
> Think first: every existing gold bar is exactly as it was.
> ---
> Probably not. The stock is unchanged, but the annual flow can now be scaled at will, the SF collapses, and gold loses its power to carry value across time. What makes money “hard” is not its physics but **the cost of adding supply**. Bitcoin's supply is set by rules: minting an extra coin is not merely expensive, it gets rejected by every node, as [[supply]] shows.

> [!WARN] SF measures how hard the supply is; it is not a price model
> A model that used SF to forecast bitcoin's price was popular in 2019, and its later forecasts missed by wide margins. The reason is simple: price comes from supply **and demand**, and SF describes only supply. Note too that lost coins still count in the “stock”, so bitcoin's effective stock is a bit smaller than 20.09 million and its SF slightly overstated.

### ④ A short history: from shells to paper claims

<figure>
<svg viewBox="0 0 700 200" role="img" aria-label="Timeline of the forms of money">
<defs><marker id="money-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="20" y1="100" x2="685" y2="100" class="fx-axis" marker-end="url(#money-en-ah2)"/>
<circle cx="60" cy="100" r="7" class="fx-fill-muted"/><text x="60" y="75" text-anchor="middle" class="fx-t-b">Shells, beads</text><text x="60" y="130" text-anchor="middle" class="fx-t-sm">prehistory</text>
<circle cx="165" cy="100" r="7" class="fx-fill-muted"/><text x="165" y="75" text-anchor="middle" class="fx-t-b">Metal by weight</text><text x="165" y="130" text-anchor="middle" class="fx-t-sm">millennia ago</text>
<circle cx="270" cy="100" r="7" class="fx-fill-orange"/><text x="270" y="75" text-anchor="middle" class="fx-t-b">Coins</text><text x="270" y="130" text-anchor="middle" class="fx-t-sm">c. 600 BCE</text>
<circle cx="375" cy="100" r="7" class="fx-fill-orange"/><text x="375" y="75" text-anchor="middle" class="fx-t-b">Paper claims</text><text x="375" y="130" text-anchor="middle" class="fx-t-sm">Song China, 11th c.</text>
<circle cx="485" cy="100" r="7" class="fx-fill-blue"/><text x="485" y="75" text-anchor="middle" class="fx-t-b">Gold standard</text><text x="485" y="130" text-anchor="middle" class="fx-t-sm">c. 1870s–1914</text>
<circle cx="605" cy="100" r="7" class="fx-fill-red"/><text x="605" y="75" text-anchor="middle" class="fx-t-b">Pure fiat</text><text x="605" y="130" text-anchor="middle" class="fx-t-sm">after 1971</text>
<text x="350" y="175" text-anchor="middle" class="fx-t-sm">further right = more portable and divisible, but more reliant on trusting the issuer</text>
</svg>
<figcaption>Figure 3 · Each step improved portability and divisibility while handing more trust to the issuer. Once paper claims can be over-issued, their hardness depends on the issuer's restraint.</figcaption>
</figure>

- **Shells and beads:** attractive, durable and hard to fake, they became money independently in many regions. Their weakness: a cheap new source dilutes them.
- **Metal by weight:** gold, silver and copper are hard to produce and can be melted and divided. But every trade needs weighing and an assay.
- **Coins:** the kingdom of Lydia in Asia Minor struck some of the first coins around 600 BCE, with the ruler's stamp vouching for weight and purity. A new problem came with them: the mint could quietly reduce the precious-metal content. Over a few centuries the Roman Empire drove the silver content of its coins down and down.
- **Paper claims:** Song China's *jiaozi*, among the first paper monies, began as deposit receipts. In 17th-century London, goldsmiths gave receipts to customers who stored gold with them, and the receipts gradually circulated as money. The goldsmiths soon noticed that not everyone came for their gold at once, so they could write more receipts than they had gold: the seed of fractional-reserve banking.
- **The gold standard and after:** in the late 19th century the major currencies were tied directly to gold. After 1944 the US dollar was tied to gold and other currencies to the dollar; in 1971 that chain broke. [[fiat]] picks up the story there.

### ⑤ Why this matters for Bitcoin

Compress this lesson into one sentence: **money is a shared ledger, and good money is a ledger that nobody can add entries to at will.**

Yap's ledger lived in the village's memory, and adding entries was hard because quarrying far away was dangerous. Gold's ledger is written into the metal itself, and adding entries is hard because of geology and the cost of mining. Banknotes and bank deposits are written in the issuer's books, and adding entries is hard only as long as the issuer holds back.

Bitcoin aims for a ledger that depends on neither a village nor an issuer: anyone in the world can check it, and the rate at which new coins appear is locked by rules that every node enforces ([[supply]]). The catch is that keeping such a ledger on the internet first requires solving the problem of records that can be copied and spent twice. That is the subject of [[digital-cash]], and how the ledger gets written page by page is the subject of [[ledger]].

## @analogy
Money is like a giant **scoreboard** recording who has done how much for others.

You fix a neighbor's roof, and the neighbor adds 100 points to your score. You spend those 100 points at the bakery: the bakery's score goes up and yours goes down. Points can't be eaten or worn, but as long as everyone honors the scoreboard, it lets strangers help each other. Yap's stones, gold and banknotes are all ways of writing this scoreboard in different eras.

The worst thing that can happen to a scoreboard is that someone **adds points to their own score**. If the scorekeeper can quietly award themselves 1,000 points, everyone else's points are worth less. Gold's answer is that adding points requires the real cost of mining. Fiat's answer is to ask the scorekeeper for restraint. Bitcoin's answer is to publish the whole board and let everyone check every new point against the same rules.

Where the analogy breaks: a real scoreboard needs someone to maintain it, and “who maintains it, and why should anyone believe them” is exactly the hardest part. Yap could rely on the village's memory because the village was small and everyone knew each other. Billions of strangers around the world cannot.

## @misconceptions
- **“Governments invented money and give it its value.”** — Money is far older than modern states and began as something markets chose on their own. Governments later minted coins, printed notes and decided what taxes are paid in, which does boost acceptance, but it is not where money came from.
- **“Money must have intrinsic value.”** — Yap's sunken stone was invisible and still worked as payment. Money is first of all a widely accepted way of keeping score. Gold's industrial uses account for only a small part of its value; most of that value also comes from its role as money.
- **“Scarce just means there's not much of it.”** — What matters is being **hard to produce more of**. A shell can start out rare and stop being scarce the moment a cheap, abundant source appears. The measure is the stock-to-flow ratio, not the current quantity.
- **“A higher stock-to-flow ratio guarantees a higher price.”** — SF describes supply only; price also depends on demand. Models that forecast price straight from SF have been proven unreliable by events.
- **“Bitcoin beats gold on every property.”** — It doesn't. Bitcoin is strong on scarcity, portability and verifiability, but its price is volatile, each coin's history is public (which dents fungibility), and using it depends on electricity and networks. Every money involves trade-offs.

## @takeaways
- Money fixes two problems of barter: the double coincidence of wants and the $N(N-1)/2$ exchange rates.
- Money does three jobs at once (medium of exchange, store of value, unit of account), and each asks something different of it.
- At heart money is a shared ledger (Yap's Rai stones); good money is a ledger nobody can add entries to at will.
- Hardness is about how hard it is to add supply: $\text{SF} = \text{stock}/\text{annual flow}$ is about 60 for gold and about 122 for bitcoin after the 2024 halving. SF measures supply hardness, not price.
- From coins to paper claims, money became more portable and more dependent on trusting the issuer, setting the stage for fiat and for Bitcoin.

## @quiz
1. A market has 20 kinds of goods and everyone barters. Compared with pricing everything in one money, how many prices must people keep track of?
   - [ ] 1 more
   - [ ] 20 more
   - [x] 190 instead of 19
   - [ ] The same number
   > Barter needs $20 \times 19 / 2 = 190$ exchange rates; a common unit needs only $20 - 1 = 19$ prices. The gap grows with the square of the number of goods.
2. Yap's sunken stone could still be used for payment. What does that show?
   - [ ] A stone's value comes from its weight
   - [x] What matters is the shared record of who owns what, not physically moving an object
   - [ ] The islanders didn't know the stone had sunk
   - [ ] Only invisible things can be money
   > The stone never moved; a payment just changed the ownership the village remembered. Money is a shared ledger at heart, and Bitcoin likewise only edits records, with nothing actually moving.
3. A kind of shell is rare locally and has long served as money. Then merchant ships start bringing in, every year, half as many shells as the existing local stock. What is most likely next, judging by stock-to-flow?
   - [ ] SF rises and the shells become harder
   - [x] SF drops from very high to about 2, and shell money quickly loses value
   - [ ] SF is unchanged because the shells themselves haven't changed
   - [ ] The shells automatically become more durable
   > The annual flow is half the stock, so $\text{SF} = \text{stock}/(0.5 \times \text{stock}) = 2$. Hardness is about how hard supply is to add; the shells didn't change, but they are no longer hard to produce.
4. After the 2024 halving, bitcoin's SF is about 122 and gold's about 60. Which conclusion is reasonable?
   - [ ] Bitcoin's price must be twice gold's
   - [ ] Bitcoin is better than gold in every respect
   - [x] At current issuance rates, bitcoin's yearly new supply is a smaller fraction of its stock than gold's
   - [ ] Gold mining will stop soon
   > SF only says how fast supply dilutes the stock: about 0.8% a year for bitcoin and about 1.7% for gold. It doesn't set price and says nothing about volatility, fungibility or the other properties.
5. In 17th-century London, goldsmiths wrote more receipts than they held gold. What does that teach about good money?
   - [ ] Receipts are harder than gold
   - [ ] As long as receipts are portable, their quantity doesn't matter
   - [x] The hardness of a paper claim depends on the issuer's restraint, because it can be over-issued
   - [ ] It proves gold is unsuitable as money
   > Claims solved portability and divisibility but introduced trust in the issuer: there could be more claims than gold. That is where the next lesson's story of fiat begins.

## @further
- [Wikipedia: Rai stones](https://en.wikipedia.org/wiki/Rai_stones) — how the stones were quarried and transported, and the story of the sunken stone.
- [Wikipedia: Coincidence of wants](https://en.wikipedia.org/wiki/Coincidence_of_wants) — the core problem of barter and the debates around it.
- [World Gold Council: How much gold has been mined?](https://www.gold.org/goldhub/data/how-much-gold) — authoritative figures on gold's stock and annual production, the data behind the SF example.
- [Wikipedia: Shell money](https://en.wikipedia.org/wiki/Shell_money) — shells as money on several continents, and what happened when they were imported in bulk.
- [Wikipedia: History of money](https://en.wikipedia.org/wiki/History_of_money) — the long thread from commodity money to credit money.

## @next
Gold certificates made money lighter and handed trust to the issuer. In 1971 the last thread tying the US dollar to gold was cut. How is money created today, and who bears the cost of inflation? Next: [[fiat]].
