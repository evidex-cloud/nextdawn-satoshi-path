# Satoshi Path · 聪之路 — Authoring Guide (v3, 2026-09 full renewal)

Read this whole file before writing a lesson. Then read the **golden example** and copy its *format* (not its content):
`content/lessons/zh/difficulty.md`, `content/lessons/en/difficulty.md`, `demos/difficulty.js`, `demos/difficulty-target.js`.

You only write **lesson Markdown files**, **demo files**, and **glossary proposals**. Never edit `app.js`, `styles.css`,
`index.html`, `content/manifest.js`, `content/glossary.js`, or the shared engine files `demos/_btc.js`, `demos/_viz.js`,
`demos/_cast.js`, `demos/_wordlist.js` (if you find a bug in them, report it in your final message instead).

---

## 0. The soul of the course

**Goal: take a complete beginner all the way to expert** — someone who can explain Bitcoin to a friend, hold coins safely,
read a raw transaction, follow a BIP discussion, and build a transaction in code.

The old version was criticised for two things. Fix both in every lesson:

1. **Disconnected topics.** → Every lesson opens by saying where we are in the story (`## @bridge`), links back to what it
   builds on and forward to what it enables (`[[lesson-id]]` links, ≥ 3 per lesson), reuses the running example
   (Alice pays Bob, §0.2), and names which of the four keys (§0.1) it forges. Close with `## @next`: why the next lesson follows.
2. **Hard to understand.** → One idea at a time. Concrete before abstract: a picture or a number example **first**, then the
   general rule, then the formula. Every formula is typeset as real math, every symbol is explained, and it is immediately
   worked with real numbers. Short paragraphs. Plain words. Define a term the first time you use it.

### 0.1 The four keys (the course's spine)

Digital cash has one root problem — *without a middleman, how do you stop the same money being spent twice?* Bitcoin splits it
into four questions. Every lesson must say (in intuition or bridge) which key(s) it forges:

| Key | Question | Where it's forged |
|---|---|---|
| ① Ownership 所有权 | Who may spend this coin? | keys, signatures, Script, wallets, multisig, Taproot |
| ② Order 顺序 | Which transaction came first? | blocks, hashing, proof of work, difficulty, confirmations |
| ③ Rules 规则 | What counts as valid, and who checks? | nodes, consensus, policy vs consensus, forks, governance |
| ④ Incentives 激励 | Why does everyone play fair? | block reward, fees, supply cap, game theory, security budget |

Chinese names: ① 所有权 ② 顺序 ③ 规则 ④ 激励 (write e.g. “这一课打磨的是第 ② 把钥匙：顺序”). English: “Key ② — Order”.

### 0.2 The running example: Alice pays Bob (use these exact numbers — they are real, see `demos/_cast.js`)

- **Alice** buys a used camera from **Bob** for **100,000 sats** (0.001 BTC). For round numbers the course assumes
  **1 BTC = USD 100,000** (always say it is illustrative), so 1 sat = USD 0.001 and the camera costs USD 100.
- Alice's wallet is a BIP84 (native SegWit) wallet. Before paying she owns **two coins (UTXOs)**:
  **80,000 sats** (withdrawn from an exchange) at `bc1qt4ymv86vm3ufpx4k2awuepeav2tx3fhkt4awv7` and
  **45,000 sats** (her brother paid her back) at `bc1q2ahcq33e2y7zrps33nznfw46qtlnx7mnsa4huy`.
- Bob's receive address: `bc1q7xrwzvr8rl04qw8hh6ss94zs8nse4ql7wplwa7`.
- Alice's transaction: **2 inputs → 2 outputs**: 100,000 sats to Bob, **23,955 sats change** back to Alice
  (`bc1qnrg53kpzn3zzh7z8v6hm3z9jns4pq299cm5qhc`), fee **1,045 sats** = **5 sat/vB × 209 vB**
  (weight 833 WU; 154 base bytes, 371 total bytes). Check: 80,000 + 45,000 = 100,000 + 23,955 + 1,045.
- txid `b8f86e95fafa9057327eefce504d9beadc17f7d2894a0acf236c7dc45dfea99b`. The full signed hex is `ALICE_TX.hex` in `_cast.js`.
- The teaching mnemonics are public (in `_cast.js`) — always warn: never send real coins to them.
- Supporting cast: **Carol** runs a mining operation / pool; **Mallory** is the attacker; **Eve** is the chain-analysis
  eavesdropper; **Dave** runs a full node at home. Use names, never gendered pronouns for them (write “Alice's wallet”, “they”).
  Chinese: keep the English names (Alice、Bob、Carol、Mallory、Eve、Dave).
- Real historical anchors you may use (verified): genesis block 2009-01-03 (header in `_cast.js`), block 170 Satoshi → Hal
  Finney (raw tx in `_cast.js`), pizza day 2010-05-22, value-overflow incident 2010-08-15 (block 74,638), SegWit activation
  2017-08-24 (block 481,824), BCH split 2017-08-01, Taproot activation 2021-11-14 (block 709,632), 4th halving
  2024-04-20 (block 840,000, 3.125 BTC).

Don't overuse the story: one or two Alice moments per lesson, usually in a `> [!ALICE]` callout, are plenty.

### 0.3 Voice and style

- **Expert-accurate, beginner-friendly.** Talk to one smart friend. Short sentences. Active voice. Concrete nouns.
- **Order inside a lesson:** hook → bridge → intuition (story/picture, no jargon without definition) → mechanics
  (precise, technical, formulas, byte-level where it matters) → demo → analogy → misconceptions → takeaways → quiz → reading → next.
- **Intuition must stand alone** for a beginner (someone can toggle “intuition only”). Put the heavy stuff in mechanics.
- **Every abstract claim gets a number example.** “Hard” → “about $2^{128}$ tries — a billion machines doing a billion tries a
  second would need ~$10^{13}$ years”.
- Bold (`**…**`) key conclusions only (they render as highlighter marks) — not whole sentences everywhere.
- No filler or AI tone: never write “值得注意的是 / 让我们深入探讨 / 总之 / 不难发现 / It's worth noting / Let's dive in /
  In conclusion / delve / crucial / robust / seamless / landscape / tapestry”. No rhetorical question chains. No emoji in prose
  (emoji are fine in demo UI).
- Chinese: full-width punctuation （，。：；！？） and curly quotes “ ”；numbers with thin commas “100,000 聪”; units: 聪 (sat),
  vB, WU, EH/s. English: US spelling, sentence-case headings, serial comma.
- Chinese and English versions carry the **same content, structure, formulas, figures and quiz** (a faithful, natural
  translation — not word-for-word). English has **zero Chinese characters**.
- Be balanced on contested topics (block-size war, Core vs Knots/OP_RETURN, covenants, security budget, quantum, ETFs):
  give each side's strongest argument; don't mock. No price predictions; no investment advice (say so where relevant).

### 0.4 Facts discipline

- Anything that can change (versions, stats, adoption, proposals' status, legal status, dates after 2021) must come from
  `_research/facts.md` and be phrased “as of Sept 2026 / 截至 2026 年 9 月”. Respect its [UNVERIFIED] tags (hedge or omit) and its
  **OLD-LESSON ERROR** notes (the old lessons contain those errors — don't copy them).
- Use the rounded “Numbers to use for illustration” table in facts.md. If something is not in facts.md and you are not
  certain, write it at order-of-magnitude level or leave it out. Never invent numbers, quotes, BIP numbers or dates.
- Protocol constants and algorithms must be exactly right — cross-check with `demos/_btc.js`, which is verified against official
  test vectors (`node tools/test_btc.mjs`). You can compute examples with it:
  `node -e "import('./demos/_btc.js').then(B=>console.log(B.subsidy(840000)))"`.
- The old lessons (`content/lessons/*.js`, `content/lessons/en/*.js`) and old demos are raw material you may mine for ideas,
  but rewrite everything; they are being deleted after the renewal.

---

## 1. Lesson file format

Each lesson = two files: `content/lessons/zh/<id>.md` and `content/lessons/en/<id>.md`. UTF-8, LF line endings.

```markdown
---
id: difficulty
prereqs: block-header, mining
demo: difficulty
---

# 目标值与难度：每 2016 块一次的自动校准

## @hook
One or two sentences (≤ 70 words / ≤ 120 字) that state the lesson's question and the punchline.

## @bridge
2–4 sentences: where we are in the story, what we just learned ([[previous-lesson]]), what question this lesson answers,
and which key (① ② ③ ④) it forges.

## @intuition
Beginner-level explanation (the “picture”). Can use ::demo[…], <figure>, callouts, simple formulas.

## @mechanics
### ① First sub-topic
…
### ② Second sub-topic
…
(3–7 “###” subsections, numbered ① ② ③ … in both languages)

## @analogy
One everyday analogy (150–400 words / 250–600 字) that compresses the whole lesson into one picture, plus where it breaks.

## @misconceptions
- **“Myth stated as people say it.”** — Correction in 1–3 sentences.
(4–6 items)

## @takeaways
- One-sentence key point.
(3–6 items)

## @quiz
1. Question text?
   - [ ] wrong option
   - [x] correct option
   - [ ] wrong option
   - [ ] wrong option
   > Explanation shown after answering (why the right one is right, and the tempting wrong one wrong).
(4–6 questions, exactly 4 options, exactly one [x]. The app shuffles options, so never refer to “option A/B”.)

## @further
- [Label of resource](https://…) — one-line note on why it's worth reading.
(3–7 items, real URLs only: BIPs on github.com/bitcoin/bips, bitcoin.org/bitcoin.pdf, learnmeabitcoin.com,
 github.com/bitcoinbook/bitcoinbook, bitcoinops.org topics, mempool.space, en.bitcoin.it, papers on arxiv.org, …)

## @next
One or two sentences that make the reader want the next lesson (the question it answers). Omit only in the very last lesson.
```

Front matter keys: `id` (must equal the manifest id), `prereqs` (comma-separated lesson ids that come **earlier**; may be
empty), `demo` (the main demo file name, without `.js`; comma-separate if more than one), optional `short: true`
(overview/appendix lessons with lower length minimums), optional `noformula: true` (topic genuinely has no formula).
The `# Title` line must equal the manifest title (`title` for zh, `titleEn` for en) character for character.

### 1.1 Markdown you can use (rendered by app.js)

- Paragraphs, `**bold**`, `*italic*`, `` `code` ``, `[text](https://…)`, `- lists`, `1. ordered lists` (one nested level via
  2-space indent), `> quotes`, GFM `| tables |`, fenced ```` ```js ```` code blocks, `### h`, `#### h`.
- Inline tags allowed: `<sub> <sup> <kbd> <br> <mark> <small>`. Other inline HTML is escaped. Don't use `<b>`.
- **Lesson links:** `[[utxo]]` renders as a link with the stage number and the lesson title in the reader's language;
  `[[utxo|custom text]]` uses your text. Use these instead of writing “Stage 4.1”. Every lesson: **≥ 3 distinct links, at least
  one to an earlier lesson and one to a later lesson.** Only ids that exist in `content/manifest.js`.
- **Inline demo:** a line containing only `::demo[difficulty-target]` mounts `demos/difficulty-target.js` right there.
- **Callouts:** a quote whose first line is `> [!TYPE] optional title`:
  - `KEY` core conclusion · `EXAMPLE` worked calculation · `THINK` pause-and-predict (put a line `> ---` between the question
    and the hidden answer; the answer is revealed on click) · `RECALL` link back to an earlier idea · `WARN` pitfall/safety ·
    `HISTORY` story from the past · `DEEP` optional expert detail · `FACT` current state of play (dated) ·
    `ALICE` the running example · `FORMULA` formula card.
  - Use 3–6 callouts per lesson; at least one `THINK` (active recall) and one `EXAMPLE` in lessons with numbers.

```markdown
> [!THINK] Hashrate doubles overnight. What happens to block times — forever?
> Try to predict before opening the answer.
> ---
> For at most one retarget window (≈ 1 week at double speed). Then the difficulty doubles and ~10 minutes returns.
```

### 1.2 Formulas (the user's #1 request: “make formulas actual formulas”)

Rendered with KaTeX 0.16.11, bundled locally in `vendor/katex` (works offline; `math.js` is the single typesetter used by the
lessons, the demos and the checker). **Every formula in prose must be real math, never `code` or plain text.**

- Inline: `$T = \dfrac{T_{\max}}{D}$`. Display (own paragraph):

  ```markdown
  $$
  T_{\text{new}} = T_{\text{old}} \times \frac{t_{\text{actual}}}{2016 \times 600\ \text{s}}
  $$
  ```
- **Right after every display formula**, explain it: a “where” list for each symbol in plain words, then plug in real numbers
  (an `> [!EXAMPLE]` callout is ideal). A formula without a legend and a worked number is not allowed.
- Prefer `\dfrac` in inline fractions that matter; `\times` for multiplication; `\approx`; `\lfloor x \rfloor`; `\text{…}` for words
  (Chinese inside `\text{}` works but keep it short: `\text{实际用时}`); `\underbrace{…}_{\text{…}}` to annotate; `\begin{aligned}…\end{aligned}` for derivations (use `&=` and `\\`);
  `\pmod{n}` or `\bmod`; `\|` for concatenation (`a \,\|\, b`); `\Hash`, `\SHA`, `\HASH` (=SHA256d), `\HASHONE` (=HASH160),
  `\sats`, `\vB`, `\BTC` are predefined macros.
- **Never write a literal dollar sign for money.** Write “USD 100”, “100 美元”. (A lone `$` starts math.) If you truly need
  one, escape it: `\$`.
- Hex, opcodes, addresses and commands stay in `` `code` ``. Math symbols and equations go in `$…$`.
- Aim: ≥ 2 display formulas in every Principles/Systems/Mastery lesson where the topic has math; Beginner lessons use 1–2 gentle ones.
- Validate: `node tools/check.mjs <id>` type-checks every formula with the same KaTeX build the site uses
  (`vendor/katex`, loaded through `math.js`), so a formula that passes the checker renders on the page.

### 1.3 Figures (inline SVG diagrams) — at least one per lesson, ideally 2–3

Put a `<figure>` block in the Markdown. Start `<figure>` at the beginning of a line; the block ends at its matching `</figure>`.
**No blank lines inside the figure.** Colours only via these classes (they switch automatically in dark mode) — never `#hex`:

- shapes: `fx-box` (neutral card), `fx-box2` (grey card), `fx-hl` (orange highlight), `fx-ok` (green), `fx-bad` (red),
  `fx-blue`, `fx-purple`, `fx-teal`; solid fills `fx-fill-orange|green|red|blue|muted|ink`
- lines: `fx-line`, `fx-line-hl`, `fx-line-ok`, `fx-line-bad`, `fx-line-blue`, add `fx-dash` for dashed; `fx-grid`, `fx-axis`
- text: `fx-t` (normal), `fx-t-b` (bold), `fx-t-sm` (small muted), `fx-t-hl`, `fx-t-ok`, `fx-t-bad`, `fx-t-blue`, `fx-mono`
- arrowheads: define a marker per SVG with a **unique id** (prefix with the lesson id) and class `fx-arrowhead`:

```html
<figure>
<svg viewBox="0 0 640 170" role="img" aria-label="Retarget feedback loop">
<defs><marker id="difficulty-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="50" width="150" height="60" rx="10" class="fx-hl"/>
<text x="85" y="85" text-anchor="middle" class="fx-t-b">Hashrate ↑</text>
<line x1="160" y1="80" x2="230" y2="80" class="fx-line" marker-end="url(#difficulty-ah)"/>
</svg>
<figcaption>Figure 1 · Caption in the lesson's language. Inline math like $T$ works here.</figcaption>
</figure>
```

- Use `viewBox` (width 560–720) and let it scale; keep text ≥ 11px in viewBox units; label everything in the lesson's language.
- Good figure types: pipelines/flows (boxes + arrows), byte layouts (coloured cells with offsets), trees (Merkle, HD, Taproot),
  number lines (target on the hash space), timelines, 2×2 comparison grids, stacks/layers, state machines, bar/curve sketches.
- A figure must teach something the text alone doesn't. Caption it with what to notice.

### 1.4 Length and depth

- zh: intuition + mechanics + analogy ≥ **2,400 Chinese characters** (counted without formulas, tables, code and SVG; typical
  2,800–4,500 — the golden example has ~2,600). en: ≥ **1,700 words** (typical 2,000–3,200). `short: true` lessons (welcome,
  cheat-sheet) ≥ 1,500 字 / 1,000 words. Advanced (★★★) lessons should sit at the upper end. Depth comes from clear
  explanation, worked numbers, figures and demos — not padding.
- Depth ladder inside mechanics: first subsection = the core mechanism precisely; middle = details/variants/edge cases with
  numbers; last = “state of play (2026)” or “why it matters / connections” where relevant.
- Expert details worth including where relevant (examples): byte sizes, BIP numbers, exact consensus constants, historical bugs
  and CVEs, Core behaviour and version numbers (from facts.md), attack costs, known limitations, open research.

---

## 1.5 Page design (UI v4, 2026-09)

The site uses the Droplet Labs brand language shared with New Finance Path: brand paper `#F2F2F0`, ink type, Outfit
(+ Noto Sans SC, Geist Mono), black floating pill nav, dark closing block, 3-column lesson page (sidebar drawer below
1080 px, "on this page" list above 1280 px). This course's accent is bitcoin orange (`--orange`), brand blue is
`--blue`. There is no dark mode. Lessons and demos only ever use the CSS variables and classes listed here, so the
look can change without touching content.

## 2. Demos — `demos/<name>.js`

```js
// Every demo: default-export mount(root, lang). Bilingual. Computes for real. No network. No hex colours.
import * as B from "./_btc.js";
import { lineChart, seg, onSeg, slider, tex, typeset, fmt } from "./_viz.js";
import { ALICE, PAYMENT } from "./_cast.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">🎯 ${T("标题", "Title")} <small>${T("副标题", "subtitle")}</small></div>
    …
    <p class="demo-tip">${T("看什么：…", "What to notice: …")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);   // ALWAYS query inside root (several demos can be on one page)
  …
}
```

Rules:
- **Naming (prevents collisions between parallel writers):** every demo file you create must be named `<lesson-id>.js` (the
  main demo) or `<lesson-id>-<something>.js` (inline demos), where `<lesson-id>` is one of *your* lessons. You may read old demos
  and copy code from them into your new files, but do not edit or delete files you don't own.
  An inline demo's name must never equal another lesson's id (e.g. lesson `mining` must not create `mining-pools.js`,
  which is lesson `mining-pools`'s main demo; lesson `security` must not create `security-budget.js`). Pick a distinct suffix.
- The main demo (front-matter `demo:`) is the lesson's big hands-on “sandbox”; it renders under “Try it yourself” after the mechanics section, unless you also place it inline with `::demo[…]`, in which case it appears only there. Add **1–2 small inline demos** (`::demo[…]`)
  inside mechanics or intuition where interacting beats reading (sliders that move a formula's variables, a step-through, a
  real hash/signature computation). Target per lesson: 1 main + 1–2 inline.
- Compute for real with the shared engine. `demos/_btc.js` API (all synchronous, verified):
  - bytes: `hex, unhex, utf8, concat, reverse, u32le, u64le, varint, bytesToBig, bigToBytes, randomBytes`
  - hashes: `sha256, hash256 (SHA256d), ripemd160, hash160, sha512, hmacSha256, hmacSha512, pbkdf2Sha512, taggedHash(tag, …msgs)`
  - math: `mod, modInv, modPow`
  - secp256k1: `CURVE {p,n,Gx,Gy}, G, INF(null), pointAdd (affine, readable), pointAddFast, pointMul(k, P=G), pointNeg, isOnCurve,
    liftX, hasEvenY, pubkeyBytes(P, compressed), xonly(P), parsePubkey, randomPrivkey, isValidPrivkey`
  - ECDSA: `rfc6979(d, z32), ecdsaSign(z32, d, {k?, lowS}) → {r,s,k,R}, ecdsaVerify(z32, {r,s}, Q), derEncode, derDecode`
  - Schnorr/Taproot: `schnorrSign(msg32, d, aux32), schnorrVerify(msg32, pk32, sig64), tapLeafHash(script), tapBranchHash(a,b),
    taprootTweak(internal32, merkleRoot?) → {Q,t,parity,output32}, taprootTweakPrivkey(d, root?)`
  - encodings/addresses: `base58Encode/Decode, base58checkEncode/Decode, bech32Encode/Decode, convertBits, segwitAddress,
    decodeSegwitAddress, addressInfo(addr) → {type, network, program, script}, p2pkhAddress, p2shAddress, p2shP2wpkhAddress,
    p2wpkhAddress, p2wshAddress, p2trAddress, wif`
  - scripts: `OP, pushData, scriptNum, decodeScriptNum, parseScript, disasm, assemble("OP_DUP OP_HASH160 <hex> …"),
    p2pkhScript, p2shScript, p2wpkhScript, p2wshScript, p2trScript, multisigScript(m, pubkeys),
    runScript(tokensOrBytes, {stack, checkSig(sig,pk)→bool, locktime, sequence}) → {ok, error, steps:[{op, stack, alt, note}]}`
  - BIP32/39: `masterFromSeed, ckd(node, i), neuter, parsePath, derivePath(node, "m/84'/0'/0'/0/0"), serializeNode(node, "xpub"|"zpub"|…),
    parseExtendedKey, HARDENED, entropyToMnemonic(entropy, WORDS), mnemonicToEntropy(m, WORDS) → {checksumOk,…}, mnemonicToSeed(m, pass)`
    (import `WORDS` from `./_wordlist.js`; nodes have `{priv, pubPt, pub, chainCode, depth, index, fingerprint, parentFingerprint, IL}`)
  - transactions: `serializeTx(tx, withWitness), parseTx(hexOrBytes) → {tx, fields:[{start,end,name,value}]}, txid, wtxid, txWeight → {base,total,weight,vsize},
    SIGHASH, sighashLegacy, sighashSegwitV0(tx, idx, scriptCode, amount, type) → {preimage, hash}, p2wpkhScriptCode, sighashTaprootKeyPath, VSIZE`
  - blocks/mining: `serializeHeader, headerHash, bitsToTarget, targetToBits, MAX_TARGET, difficultyFromBits, difficultyFromTarget,
    expectedHashes(D), retarget(oldTarget, actualSeconds), HALVING_INTERVAL, subsidy(height), supplyAtHeight(h), MAX_SUPPLY_SATS,
    merkleRoot(txids), merkleLevels, merkleProof(txids, i), verifyMerkleProof`
  - probability: `attackerSuccess(q, z)` (whitepaper §11, matches its table), `catchUpProb(q, z)`, `poissonPmf(k, λ)`,
    `probBlockWithin(min)`, `rng(seed)` (deterministic PRNG), `expSample(r, mean)`
  - formatting: `fmtSats, fmtBTC, short(hex)`
  - Performance: `hash256` ≈ 500k/s, `pointMul` ≈ 2 ms, `mnemonicToSeed` ≈ 0.2 s. For long loops, chunk work with
    `await new Promise(r => setTimeout(r))` so the page stays responsive.
- `demos/_viz.js`: `lineChart({series:[{points|f, cls:0-5, label, dashed, area, dots}], xmin, xmax, ymin, ymax, logY, xlabel, ylabel, xfmt, yfmt, markers, hlines})`,
  `barChart({bars:[{label, value, cls}], …})`, `seg(name, [[value,label]…], active)` + `onSeg(root, name, cb)`,
  `slider(id, label, min, max, step, value)` (renders an empty `<b id="id-v">` for you to fill), `texNum(x)` (number → LaTeX like `9.54 \times 10^{-7}`), `lineChart` series also accept `dotsOnly`, `r`, and chart options `xstep`, `tex(latex, display)` + `typeset(el)` (render math inside a
  demo after you change innerHTML), `hexView([{hex,name,cls}])`, `fmt, pct, clamp, niceNum, esc`.
- `demos/_cast.js`: `ALICE, BOB, ALICE_UTXOS, PAYMENT, ALICE_TX, GENESIS, BLOCK170_TX, NET_2026, PRICE_USD, teachingWallet(who)`.
- CSS classes available (styles.css): `.demo .demo-head .demo-block .demo-label .demo-row .demo-grid .demo-grid-3 .demo-slider
  .demo-seg .demo-btn .demo-btns .demo-inp(.mono) .demo-ta(.mono) .demo-sel .demo-out(.demo-out-sm) .demo-log(.ok/.bad/.warn)
  .demo-tip .demo-meta .demo-bar .demo-warn .stat-row .stat(.k/.v/.s; .v.pos/.neg/.acc) .kv(.k/.v/.v.hl) .tag(.ok/.bad/.hl) .pill(.ok/.bad)
  .hexview .chart .stepper .step(.active/.done; .sn/.st/.sd) .bar2 .coins .coin(.sel) .sm-script .sm-tok .sm-stack .sm-cell .detail .hdr
  .mk .mk-row .mk-node .mk-root .mk-leaf .bc-chain .bc-block .var-strip .var-cell .gossip-grid .gnode .mp-tx .dtree .chan .term .seed-grid .seed-word .scn .scn-q .scn-meta`.
  Custom inline styles are OK but colours must be `var(--orange)`, `var(--green)`, `var(--red)`, `var(--blue)`, `var(--purple)`,
  `var(--teal)`, `var(--muted)`, `var(--ink)`, `var(--surface)`, `var(--surface-2)`, `var(--line)`, `*-soft` variants. For SVG you
  draw in demos, use the `fx-*` classes (§1.3) or the chart classes.
- UX: responsive (works at 360 px wide), keyboard-usable buttons, no `alert()`, no `document.getElementById` (use `root.querySelector`),
  unique id prefixes, no global state leaking between mounts, no top-level `window`/`document` access (demos are imported by
  a Node checker), no timers left running when the user leaves (check `root.isConnected` in loops).
- **LaTeX inside JavaScript needs doubled backslashes**: `` tex(`D = T_{\\max}/T \\approx ${x}`) ``. A single backslash is a JS
  escape: `\times` silently becomes TAB + “imes”, `\frac` a form-feed, `\beta` a backspace, and `\approx` just loses its
  backslash. The checker flags common cases. (In lesson Markdown files you write normal single backslashes.)
- End with one `.demo-tip` sentence: what to try and what to notice.

---

## 3. Glossary proposals

Write 6–15 important terms for your lessons into the glossary-proposals file named in your assignment (e.g. `content/glossary-proposals/stage5b.json`):

```json
[{"zh":{"terms":["目标值","目标"],"def":"一句话释义（不含英文直引号）"},"en":{"terms":["target","target value"],"def":"One-sentence definition."}}]
```

Terms get a dotted underline + hover definition the first time they appear in any lesson. Chinese terms must be specific (write
“难度调整” not “调整”). English: include singular/plural variants. Definitions ≤ 2 sentences, beginner-friendly.

---

## 4. Checks (run until clean)

```bash
node tools/check.mjs <lesson-id> [<lesson-id> …]                       # structure, links, lengths, demos, every formula (KaTeX)
node tools/test_btc.mjs                                                  # engine self-test (should stay 88/88)
node tools/smoke.mjs <demo-name> [<demo-name> …]                         # bare names, e.g. utxo; mounts demos in a fake DOM (zh+en), clicks buttons
```

`tools/smoke.mjs` catches exceptions, `undefined`/`NaN` in output, missing `.demo-tip`, and Chinese text in the English mount.
**Do not use the browser tools** (several writers work in parallel and would fight over one browser pane); the lead editor
checks every page visually afterwards. Also compute-check your demo's core logic in Node where you can.

Zero errors required. Warnings are advice; fix them unless you have a reason. Also self-review:
- [ ] Hook states the question; bridge links back and names the key(s) ①②③④.
- [ ] Concrete example before every abstraction; every display formula has a legend + a worked number.
- [ ] ≥ 1 figure, 1 main demo + 1–2 inline demos, 3–6 callouts incl. a THINK.
- [ ] Numbers recomputed (with `_btc.js` where possible); current facts only from facts.md, dated.
- [ ] zh and en match in structure, formulas, figures, quiz; en has no Chinese; no literal `$` for money.
- [ ] Quiz questions test understanding (not trivia recall); wrong options are plausible; explanations teach.
- [ ] Demo works in both languages, light and dark, and at phone width.

---

## 5. Blueprint — every lesson's scope, formulas, visuals and links

Format: **id** — must cover · *formulas* · *figures* · *demos (main = `<id>.js`; inline ideas)* · *links*. “Must cover” is the
minimum; add what an expert would expect. Keep each lesson focused on its question and hand off to the linked lessons.

### Stage 0 · Why Bitcoin Exists (intro)

- **welcome** (`short: true`) — Alice wants to pay Bob 100,000 sats for a camera, online, without a bank. What must be true for
  that to work? → the four keys (§0.1). The whole system in 7 steps (keys → transaction → broadcast → mempool → mining → validation
  → confirmations), each mapped to a stage. How to use the course (bridge, intuition-only toggle, demos, quizzes, goals).
  Units: BTC and sats. · *formulas:* $1\ \text{BTC} = 10^8\ \text{sat}$; USD value of 100,000 sats at the illustrative price. ·
  *figures:* “Bitcoin at a glance” system diagram; the four keys. · *demos:* main `welcome` = clickable journey map of Alice's
  payment (each station → the question it raises → the stage that answers it) · *links:* digital-cash, keys-addresses,
  tx-journey, mining, consensus, supply, capstone.
- **money** — functions (medium of exchange, store of value, unit of account); properties (scarce, durable, portable,
  divisible, fungible, verifiable/hard to counterfeit, censorship-resistant); salability across time/space/scale; money as a
  shared ledger/memory (Yap's Rai stones — ownership recorded in the community's memory, not by moving stones); history
  shells → metal → coins → paper claims → gold standard. Stock-to-flow as a measure of *hardness* (not a price model — say so). ·
  *formulas:* $\text{SF} = \dfrac{\text{stock}}{\text{annual flow}}$ with gold (~216,000 t stock, ~3,600 t/yr ⇒ ≈ 60) and BTC after
  2024 (≈ 20.09 M / (3.125 × 52,560) ≈ 122). · *figures:* properties comparison chart; the Rai stone ledger idea. · *demos:*
  `money` scorecard (rate shells/gold/fiat/bank deposit/BTC on each property; see trade-offs) · *links:* fiat, digital-cash,
  ledger, supply.
- **fiat** — 1971 end of gold convertibility, Bretton Woods background; how money is created today (central-bank reserves;
  commercial banks create deposits when lending); inflation, CPI; purchasing-power erosion; who wins and loses (Cantillon
  effect); benefits of an elastic currency (lender of last resort) vs costs; hyperinflations (Zimbabwe 2008, Venezuela,
  Argentina, Lebanon); digital fiat = bank ledgers with trusted intermediaries (payment reversals, censorship cases such as the
  2010 WikiLeaks payment blockade, 2022 Canadian account freezes — stated neutrally). Balanced tone. ·
  *formulas:* $P_t = \dfrac{P_0}{(1+\pi)^t}$ and the rule of 72 ($t \approx 72/\pi\%$); real return $r \approx i - \pi$. ·
  *figures:* bank-lending T-account (loan creates deposit); purchasing-power curve. · *demos:* `fiat` purchasing-power/real-return
  simulator · *links:* money, digital-cash, supply, bitcoin-world.
- **digital-cash** — files copy → the double-spend problem; the standard fix is a trusted central ledger (bank/PayPal) and its
  costs (fees, reversals, censorship, KYC, single point of failure); the attempts before Bitcoin: DigiCash/eCash (Chaum, blind
  signatures, 1989–1998), e-gold (1996–2009), Hashcash (Back, 1997, proof of work for anti-spam), b-money (Dai, 1998), RPOW
  (Finney, 2004), bit gold (Szabo, 2005) — what each solved and what was missing; the Byzantine Generals Problem (Lamport et al.
  1982) in plain words; Sybil attacks (why “one IP one vote” fails). · *formulas:* hashcash cost: expected $2^k$ tries for $k$ leading
  zero bits. · *figures:* timeline of attempts; double-spend with vs without a shared ledger. · *demos:* `digital-cash` = Mallory
  tries to pay the same coin to Bob and Carol (no ledger / central ledger / broadcast ledger without ordering) · *links:* whitepaper,
  ledger, signatures, mining, consensus, l2-spectrum (ecash revival).
- **whitepaper** — publication 2008-10-31; walk its 12 sections and map each to lessons (transactions as chains of signatures,
  timestamp server, proof of work, network, incentive, reclaiming disk space, SPV, combining/splitting value, privacy,
  calculations, conclusion); genesis block 2009-01-03 with the Times headline; block 170 (2009-01-12) Satoshi → Hal Finney; what
  the paper does *not* specify (21 M cap and halving schedule live in the code; Script; 2016-block retarget). · *formulas:* §11
  catch-up probability $q_z = (q/p)^z$ (preview; full treatment in fifty-one). · *figures:* §2 “chain of digital signatures”
  redrawn; the paper→course map. · *demos:* `whitepaper` = clickable section map + mini §11 calculator (uses `attackerSuccess`);
  inline: read the genesis coinbase headline decoded from real bytes · *links:* digital-cash, signatures, mining, merkle-trees,
  node-types, privacy, fifty-one.

### Stage 1 · Using Bitcoin (intro)

- **keys-addresses** — private key = a random number in $[1, n-1]$; public key = derived one way (preview of elliptic curves);
  address = hash of public key + encoding with checksum; why the scale of $2^{256}$ makes guessing hopeless; the seed phrase as
  a backup of keys (preview bip39); addresses are safe to share, keys are not; “your coins are yours because only you can sign”.
  · *formulas:* $2^{256} \approx 1.16 \times 10^{77}$; guessing odds. · *figures:* private key → public key → address one-way pipeline.
  · *demos:* `keys-addresses` real: generate a key (random or dice-style), see compressed pubkey, P2WPKH address, change one bit →
  everything changes; show Alice's first address. · *links:* elliptic-curves, hashing, address-types, wallets, bip39.
- **wallets** — what a wallet actually does: generate/store keys, find your UTXOs (via your node or a server), show balance
  (= sum of UTXOs), build and sign transactions, back up; custodial vs non-custodial; hot (mobile/desktop), cold (hardware,
  air-gapped), watch-only (xpub/zpub), multisig, Lightning wallets; choosing: spending wallet vs savings vault. · *formulas:*
  balance $= \sum$ UTXO values (Alice: 80,000 + 45,000). · *figures:* wallet anatomy (key store, UTXO tracker, builder, signer,
  network link). · *demos:* `wallets` = “what your wallet sees”: Alice's two coins, balance, watch-only view from her zpub,
  where the private key lives in hot vs hardware setups. · *links:* keys-addresses, utxo, hd-wallets, psbt, custody.
- **send-receive** — Alice pays Bob step by step: Bob shares an address / QR / BIP21 URI; Alice's wallet selects coins, sets a
  fee rate, builds and signs a 209 vB transaction; broadcast; waiting in the mempool; first confirmation (average ~10 min but
  random); confirmations and how many to wait for by amount; stuck tx and RBF; verifying on an explorer (mempool.space);
  Lightning for small instant payments (preview). · *formulas:* $\text{fee} = \text{fee rate} \times \text{vsize} = 5 \times 209 = 1{,}045$ sats
  (≈ USD 1.05 illustrative). · *figures:* timeline of Alice's payment (broadcast → 0-conf → 1 → 6 confirmations). · *demos:*
  `send-receive` = pick a fee rate against a simulated mempool, watch confirmations arrive. · *links:* tx-journey, fees,
  mempool, block-timing, lightning.
- **custody** — three routes: exchange (an IOU; Mt. Gox 2014 ~850k BTC; FTX Nov 2022; proof of reserves and its limits),
  spot ETF (US launch 2024-01-11; you own shares, not keys; custodian model; no withdrawals of coins; fees; forks/airdrops not
  passed through; ~1.3 M BTC in US ETFs as of Sept 2026), self-custody (your keys, your responsibility); risk matrix; hybrids
  (collaborative multisig). Not investment advice. · *formulas:* ETF fee drag $V_t = V_0 (1-f)^t$ (0.25 %/yr × 10 yr ≈ 2.5 %). ·
  *figures:* who holds the keys in each route. · *demos:* `custody` = scenario engine (exchange hack, lost phone, fire, death,
  seizure, coercion…) × custody choice → outcome · *links:* wallets, security, multisig, bitcoin-world.
- **security** — threat model: theft (remote/physical), loss, scams (fake support, phishing, fake wallet apps, clipboard
  malware, address poisoning, “send 1 get 2”, romance/pig-butchering), wrench attacks; backups: seed on paper/metal, never
  photos/cloud, passphrase trade-offs, test a restore; verify addresses on the hardware screen; inheritance basics (letter of
  instructions, multisig, timelocks preview). · *formulas:* redundancy math: one backup lost with prob. $p$; with 2-of-3 shares
  $P(\text{loss}) = 3p^2(1-p) + p^3$ ($p = 5\% \Rightarrow 0.7\%$). · *figures:* threat-model map. · *demos:* `security` scam
  spotter + backup-redundancy calculator (inline) · *links:* bip39, multisig, psbt, timelocks, custody.

### Stage 2 · The Big Picture (intro)

- **ledger** — the ledger idea (who owns what); blocks as pages; each block commits to the previous one's hash → a chain;
  editing an old page breaks every later link; everyone keeps a copy (~770 GB); proof of work (preview) makes rewriting pages
  costly. · *formulas:* $h_n = \HASH(\text{header}_n)$ where $\text{header}_n$ contains $h_{n-1}$. · *figures:* blocks with prev-hash
  arrows; the tamper cascade. · *demos:* `ledger` tamper-the-chain with real SHA-256 (edit a block, watch links break, re-mine).
  · *links:* hashing, block-header, consensus, tx-journey, digital-cash.
- **tx-journey** — the 7 stations of Alice's payment (txid `b8f86e…a99b`): build → sign → broadcast (gossip reaches the network
  in seconds) → each node validates and adds to its mempool → miners pick by fee rate → block found and propagated →
  confirmations accumulate; what can go wrong at each station (fee too low, double-spend attempt, reorg). This lesson is the
  *table of contents* for Stages 4–6. · *formulas:* expected time to first confirmation; probability of no block in 30 min
  $= e^{-3} \approx 5\%$. · *figures:* swimlane journey diagram. · *demos:* `tx-journey` stepper using Alice's real tx data ·
  *links:* utxo, signatures, p2p, mempool, block-header, consensus, fifty-one.
- **mining** — a lottery: find a nonce so the header hash is below a target; expected number of tries; chance of winning ∝
  share of hashrate; the winner writes the next page and earns the block reward (3.125 BTC + fees); why burning energy is what
  makes rewriting history expensive. · *formulas:* $P(\text{win next block}) = h / H$; solo time $\mathbb{E}[T] = 10\ \text{min} \times H/h$
  (a 200 TH/s machine vs ~900 EH/s: $4.5\times10^6$ blocks ≈ 86 years). · *figures:* hash number line with the target zone. ·
  *demos:* `mining` real SHA-256 miner with adjustable difficulty (leading zero bits), counts tries vs $2^k$ expectation ·
  *links:* hashing, block-header, difficulty, mining-pools, mining-economics, fifty-one.
- **consensus** — every node checks every rule itself; two miners find blocks at once → temporary fork; nodes follow the valid
  chain with the most accumulated work (not literally “longest”); invalid blocks are rejected no matter how much work; finality
  is probabilistic; users' nodes, not miners, enforce the rules (a miner can't pay itself 100 BTC). · *formulas:*
  $\text{work}(b) = \dfrac{2^{256}}{T_b + 1}$, $\text{chainwork} = \sum \text{work}(b)$. · *figures:* fork and resolution. · *demos:*
  `consensus` = network of nodes, competing blocks, an invalid “100 BTC” block rejected · *links:* ledger, mining, fifty-one,
  forks, node-types, game-theory.
- **supply** — subsidy halving every 210,000 blocks; the 21 M cap as a geometric series (≈ 20,999,999.9769 BTC because of
  integer satoshis); schedule (50 → 25 → 12.5 → 6.25 → 3.125 now; 1.5625 at block 1,050,000 ~April 2028); ~20.09 M mined (95.7 %)
  as of Sept 2026; last satoshi around 2140; lost coins; annual inflation now ≈ 0.8 %. · *formulas:*
  $S = \sum_{i=0}^{32} 210{,}000 \times \left\lfloor \dfrac{50 \times 10^8}{2^i} \right\rfloor$ sats; $\text{subsidy}(h) = \left\lfloor 50\times10^8 / 2^{\lfloor h/210000 \rfloor}\right\rfloor$;
  issuance rate $\approx 164{,}250 / 20.09\text{M}$. · *figures:* stair-step subsidy and supply curve. · *demos:* `supply` height
  slider → subsidy, supply, inflation (uses `subsidy`, `supplyAtHeight`) · *links:* coinbase, security-budget, money, fiat,
  mining-economics.

### Stage 3 · Math & Cryptography (core)

- **math-toolkit** — the math the rest of the course uses, gently: bits, bytes, hex (base 16) and why hashes look like
  `3a7f…`; how big $2^{256}$ is; exponents and logarithms ($\log_2$ = “how many halvings/bits”); little- vs big-endian and why
  txids are shown byte-reversed; modular arithmetic (clock math, $a \bmod n$, inverses, Fermat's little theorem
  $a^{p-1} \equiv 1 \pmod p$); probability of rare events, expected tries $1/p$, independence. · *formulas:* several, each worked. ·
  *figures:* clock (mod 12) arithmetic; endianness byte flip. · *demos:* `math-toolkit` converter (dec/hex/bin/bytes LE/BE) +
  modular clock + “how big is $2^n$” scale (inline) · *links:* hashing, elliptic-curves, raw-transaction, difficulty, signatures.
- **hashing** — properties (deterministic, fast, preimage-, second-preimage- and collision-resistant, avalanche); SHA-256 at a
  high level (512-bit blocks, 64 rounds, Merkle–Damgård, length extension → one reason for SHA256d); Bitcoin's hashes: SHA256d
  (txids, block hashes, checksums), HASH160 (addresses), tagged hashes (BIP340); attack costs: preimage $2^{256}$, collision
  $\sim 2^{128}$ (birthday bound). · *formulas:* birthday $P \approx 1 - e^{-k^2/2N}$; work numbers. · *figures:* one-way funnel;
  Merkle–Damgård chain. · *demos:* `hashing` real SHA-256 with bit-level avalanche view; inline `hashing-birthday` finds collisions
  on a truncated (e.g. 24-bit) hash to show the $\sqrt N$ effect · *links:* math-toolkit, merkle-trees, block-header,
  address-types, mining, quantum.
- **elliptic-curves** — $y^2 = x^3 + 7$; point addition geometrically over the reals (chord, tangent, point at infinity); the
  algebra ($\lambda$, $x_3$, $y_3$); moving to a finite field $\mathbb{F}_p$ (points become a scatter, same rules); the group,
  order $n$, generator $G$; scalar multiplication $Q = dG$ by double-and-add (~256 doublings); why the reverse (discrete log) is
  infeasible (best known ~$\sqrt n = 2^{128}$ steps); secp256k1's parameters; compressed pubkeys (02/03 + x). · *formulas:* the
  addition and doubling formulas; $Q = d\cdot G$. · *figures:* chord-and-tangent over the reals; the same curve over $\mathbb F_{97}$. ·
  *demos:* `elliptic-curves` small-field playground (click two points → sum, walk multiples of G); inline
  `elliptic-curves-scalar` real secp256k1 double-and-add trace for a user's private key · *links:* math-toolkit, keys-addresses,
  signatures, schnorr, hd-wallets, quantum.
- **signatures** — what a signature proves; ECDSA signing ($z$, nonce $k$, $R = kG$, $r = R_x \bmod n$, $s = k^{-1}(z + r d)$) and
  verification ($u_1 = z s^{-1}$, $u_2 = r s^{-1}$, check $(u_1 G + u_2 Q)_x = r$) with a short proof of why it works; nonce reuse
  ⇒ private key recovery (formulas; PS3 2010, Android SecureRandom 2013); RFC 6979 deterministic nonces; low-S rule and
  malleability; DER encoding (71–72 bytes + sighash byte); Schnorr preview. · *figures:* sign/verify flow. · *demos:*
  `signatures` real secp256k1 sign/verify of Alice's actual sighash (from `_cast.js`), tamper test; inline
  `signatures-nonce-reuse` recovers a private key from two signatures with the same $k$ · *links:* elliptic-curves, hashing,
  sighash, segwit, schnorr.
- **merkle-trees** — pairwise hashing up to a root; the root sits in the block header; inclusion proofs of length
  $\lceil \log_2 n \rceil$; SPV; real example block 100,000 (4 txs); the odd-leaf duplication rule and CVE-2012-2459; the witness
  commitment is a second tree (preview); Taproot uses a Merkle tree of scripts (preview). · *formulas:* proof size
  $= 32 \lceil \log_2 n \rceil$ bytes (4,000 txs → 12 hashes = 384 bytes). · *figures:* tree with proof path highlighted. ·
  *demos:* `merkle-trees` real tree builder with proof highlighting & verification · *links:* hashing, block-header, node-types,
  coinbase, taproot.

### Stage 4 · Transactions (core)

- **utxo** — coins, not balances: each output = amount + lock; a transaction consumes whole outputs and creates new ones;
  change; fee = inputs − outputs (implicit); the UTXO set (~166 M entries, Sept 2026) is what nodes need to validate; account
  model (e.g. Ethereum) compared honestly; Alice's two coins → Bob's coin + her change; dust (preview). · *formulas:*
  $\text{fee} = \sum \text{in} - \sum \text{out}$ with Alice's numbers. · *figures:* coin-flow graph of Alice's transaction;
  UTXO-set before/after. · *demos:* `utxo` = Alice's wallet: choose coins, pay, see the UTXO set change; overspend is rejected ·
  *links:* keys-addresses, wallets, script, fees, privacy, raw-transaction.
- **script** — every output carries a lock (scriptPubKey); the spender supplies a key (scriptSig / witness); a stack machine
  runs them; P2PK (block 170's real scripts!), P2PKH step by step; opcode families; disabled opcodes (OP_CAT etc. 2010);
  intentionally not Turing-complete; standard templates; puzzles (hashlock). · *formulas:* optional; set `noformula: true` if
  none fit. · *figures:* stack evolution for P2PKH. · *demos:* `script` real traced interpreter (`runScript`): P2PKH with a real
  signature check, arithmetic puzzles, hashlock, a failing case · *links:* utxo, signatures, address-types, timelocks,
  taproot, covenants.
- **address-types** — P2PKH (1…), P2SH (3…), P2WPKH (bc1q…, 42 chars), P2WSH (bc1q…, 62), P2TR (bc1p…); what each commits to;
  Base58Check (4-byte SHA256d checksum) vs Bech32 (BCH code: guaranteed to detect up to 4 errors) vs Bech32m (fix for v1+);
  size and fee per input by type; adoption trend (qualitative unless in facts.md). · *formulas:* undetected-typo probability
  $2^{-32}$ vs Bech32 guarantees; per-input vB table. · *figures:* anatomy of a bech32 address (hrp, separator, version, program,
  checksum). · *demos:* `address-types` paste-any-address decoder (real) + typo test showing checksum catches it · *links:*
  hashing, script, segwit, taproot, fees.
- **sighash** — exactly which bytes a signature commits to; legacy algorithm and the quadratic-hashing problem ($O(n^2)$);
  BIP143: hash caching + committing to the input amount (why hardware wallets care); BIP341 commits to all amounts and
  scriptPubKeys; flags ALL / NONE / SINGLE / ANYONECANPAY with real uses (crowdfunding ALL|ACP; SINGLE|ACP for PSBT
  marketplaces/swaps); the SIGHASH_SINGLE bug; ANYPREVOUT preview. · *formulas:* hashing cost $\propto n^2$ vs $n$; the BIP143
  preimage as a concatenation. · *figures:* coverage matrix (which fields each flag commits to). · *demos:* `sighash` on Alice's
  real transaction: pick a flag, edit a field, see whether the (real BIP143) digest changes · *links:* signatures,
  raw-transaction, segwit, taproot, psbt, covenants.
- **timelocks** — absolute: nLockTime (block height if < 500,000,000 else Unix time) and OP_CHECKLOCKTIMEVERIFY (BIP65); relative:
  nSequence (BIP68) and OP_CHECKSEQUENCEVERIFY (BIP112); median-time-past (BIP113); encodings; uses: payment channels,
  inheritance, vaults, HTLCs; anti-fee-sniping locktime. · *formulas:* nSequence bit layout (disable bit 31, type bit 22, 16-bit
  value; time unit 512 s ⇒ max ≈ 388 days); MTP = median of last 11 timestamps. · *figures:* absolute vs relative timelines. ·
  *demos:* `timelocks` = inheritance script with CLTV/CSV run through `runScript` against a timeline slider · *links:* script,
  raw-transaction, payment-channels, multisig, descriptors, mining-attacks.
- **raw-transaction** — Alice's real transaction hex decoded field by field (version, marker/flag, inputs, outputs, witness,
  locktime); compactSize varints; little-endian integers; txid vs wtxid; weight and vsize computed from byte counts; compare with
  block 170's legacy transaction. · *formulas:* $\text{txid} = \text{reverse}(\HASH(\text{non-witness bytes}))$;
  $\text{weight} = 3 \times \text{base} + \text{total} = 3 \times 154 + 371 = 833$. · *figures:* byte-layout diagram. · *demos:* `raw-transaction`
  interactive hex viewer (hover field ↔ bytes) that also accepts any pasted tx hex (`parseTx(...).fields`) · *links:* utxo,
  math-toolkit, sighash, segwit, fees.
- **fees** — fee = fee rate × vsize; weight units and the witness discount; typical sizes by type; fee market for 4 M WU per
  block; estimation; batching and consolidation; bumping: RBF (replacement must pay more) and CPFP (package fee rate); dust
  limits; minimum relay fee 0.1 sat/vB since Core 29.1 (facts.md); coin selection (Branch-and-Bound, knapsack, single random draw)
  and the waste metric. · *formulas:* $\text{vsize} = \lceil \text{weight}/4 \rceil$; CPFP $r_{\text{pkg}} = \dfrac{f_p + f_c}{v_p + v_c}$. ·
  *figures:* Alice's 833 WU broken into base × 4 and witness × 1. · *demos:* `fees` size-and-fee calculator (input/output types
  and counts) + inline `fees-cpfp` bump calculator · *links:* utxo, raw-transaction, segwit, mempool, send-receive,
  security-budget.

### Stage 5 · Mining & Proof of Work (core)

- **block-header** — the 80 bytes (version with BIP9 bits, previous hash, Merkle root, time, bits, nonce); hashing it; why
  the 32-bit nonce isn't enough (extranonce in the coinbase, version rolling BIP320, timestamp); the real genesis header;
  header chain size for light clients. · *formulas:* $\HASH(\text{header}) < T$ (interpreted little-endian); $80 \times$ height
  ≈ 77 MB. · *figures:* header byte layout. · *demos:* `block-header` real genesis header: edit fields, recompute hash; mine a
  toy header at low difficulty · *links:* hashing, merkle-trees, difficulty, coinbase, node-types.
- **difficulty** — ✅ GOLDEN EXAMPLE (already written by the lead editor).
- **block-timing** — block discovery as a Poisson process; exponential waiting times; memorylessness and the waiting-time
  paradox; probability of long gaps; stale (orphan) blocks from propagation delay; waiting for $z$ confirmations (Erlang). ·
  *formulas:* $P(\text{block within } t) = 1 - e^{-t/10}$; $P(k \text{ blocks in } t) = \dfrac{\lambda^k e^{-\lambda}}{k!}$, $\lambda = t/10$;
  $P(\text{stale}) \approx 1 - e^{-\tau/600}$. · *figures:* exponential density with shaded probabilities. · *demos:*
  `block-timing` simulate arrivals, histogram vs theory; inline `block-timing-paradox` (random arrival → average gap 20 min) ·
  *links:* mining, difficulty, send-receive, fifty-one, p2p, mining-pools.
- **coinbase** — the first transaction; null prevout; scriptSig = BIP34 height + extranonce + tags; outputs ≤ subsidy + fees;
  100-block maturity; SegWit witness commitment (`OP_RETURN aa21a9ed…`); the unspendable genesis coinbase; the 2010 value
  overflow incident (≈184 billion BTC, block 74,638); under-claiming. · *formulas:* $\text{coinbase out} \le \text{subsidy}(h) + \sum
  \text{fees}$. · *figures:* coinbase anatomy. · *demos:* `coinbase` decode the real genesis coinbase; build a coinbase for a block
  with given fees; maturity countdown · *links:* supply, block-header, merkle-trees, mining-pools, segwit, security-budget.
- **mining-pools** — solo variance; pools and shares (easier share targets prove work); payout schemes PPS / FPPS / PPLNS
  (and luck); pool operators build templates → centralization (top 3 ≈ 55–60 % of blocks, Foundry ≈ 25 %, as of Sept 2026);
  Stratum V1 vs V2 (encryption, Job Declaration; first JD mainnet block 955,318 on 2026-06-25 — say “first Job Declaration
  block”); DATUM/OCEAN (2023/2024); block withholding (preview). · *formulas:* expected blocks/day $= 144 \times s$; coefficient
  of variation of solo income $= 1/\sqrt{144 s \cdot d}$; share difficulty. · *figures:* pool architecture. · *demos:*
  `mining-pools` solo vs pool income over a year for a chosen hashrate · *links:* mining, block-timing, coinbase,
  mining-economics, mining-attacks, governance.
- **mining-economics** — revenue = (subsidy + fees) × your share; hashprice (≈ USD 30–40 per PH/s per day, Sept 2026); capex
  vs opex; efficiency (≈ 10–13 J/TH best machines); breakeven electricity price; halving squeezes; difficulty follows price with
  a lag; energy use order of magnitude from hashrate × J/TH; flexible load, curtailment, stranded energy; fees ≈ 0.7 % of revenue
  now; balanced environmental discussion. · *formulas:* $\text{hashprice} = \dfrac{(\text{subsidy} + \bar f) \times 144 \times P}{H}$;
  $c^* = \dfrac{\text{revenue per TH per day}}{24 \times \text{kW per TH}}$. · *figures:* revenue vs cost stack. · *demos:* `mining-economics` miner
  P&L calculator with halving toggle · *links:* mining, difficulty, supply, mining-pools, security-budget.
- **fifty-one** — natural reorgs; what a majority attacker can do (double-spend own coins, censor, reorg) and cannot (steal
  others' coins, create coins, change rules for honest nodes); cost of attack (hashrate × time × hashprice, or ASICs to buy);
  whitepaper §11: gambler's ruin $(q/p)^z$ and the Poisson-weighted formula; confirmation tables; real 51 % attacks on smaller
  PoW chains (ETC 2019/2020, BTG 2018); merchants' confirmation policies. · *formulas:* §11 formula in full,
  $P = 1 - \sum_{k=0}^{z} \dfrac{\lambda^k e^{-\lambda}}{k!}\left(1 - (q/p)^{z-k}\right)$, $\lambda = z q/p$. · *figures:* the race.
  · *demos:* `fifty-one` probability table/curves from `attackerSuccess` + race simulator · *links:* consensus, block-timing,
  send-receive, game-theory, mining-attacks, security-budget.

### Stage 6 · Network & Nodes (systems)

- **p2p** — peer discovery (DNS seeds, addr gossip, fixed seeds); connection types (8 outbound full-relay + 2 block-relay-only);
  inv/getdata/tx/headers messages; compact block relay (BIP152); eclipse and Sybil attacks and defences (addrman buckets,
  anchors, diversity); BIP324 v2 encrypted transport; Tor/I2P (≈ half of reachable nodes are onion, Sept 2026); Erlay (proposal,
  status only if in facts.md). · *formulas:* gossip reaches $N$ nodes in $\sim \log_d N$ hops; compact-block bandwidth savings. ·
  *figures:* topology & message flow. · *demos:* `p2p` gossip propagation simulator (degree, latency, eclipse toggle) · *links:*
  tx-journey, node-types, mempool, block-timing, privacy.
- **node-types** — full validating vs archival vs pruned (≥ 550 MB); SPV (headers + Merkle proofs; BIP37 bloom filters' privacy
  failure); compact block filters (BIP157/158); Electrum servers; IBD (headers-first, assumevalid, assumeUTXO status per
  facts.md); utreexo (proposal); what each type verifies vs trusts. Numbers: ~770 GB chain, ~166 M UTXOs, ~25,000 reachable nodes.
  · *formulas:* SPV header storage $80 \times h$; IBD time ≈ data / throughput. · *figures:* trust spectrum of node types. ·
  *demos:* `node-types` “what does my node verify?” matrix + storage/IBD calculator · *links:* consensus, merkle-trees, p2p,
  run-node, governance.
- **mempool** — every node has its own mempool (no global one); size limit (300 MB default) and dynamic minimum fee; expiry;
  ordering by fee rate → cluster mempool (Core 31.0) linearization; RBF (full RBF is Core's default and the option was removed — see
  facts.md), replacement rules; CPFP; package relay (1p1c), TRUC/v3; pinning; block template building as a knapsack problem
  solved greedily by fee rate. · *formulas:* maximize $\sum f_i$ subject to $\sum w_i \le 4\,000\,000$; replacement condition. ·
  *figures:* fee-rate “waiting room” histogram. · *demos:* `mempool` block builder (greedy vs optimal; CPFP package lifts a parent)
  · *links:* fees, tx-journey, policy-vs-consensus, lightning, mining-pools.
- **policy-vs-consensus** — consensus rules (validity; disagreement splits the chain) vs policy (what a node relays/mines;
  local choice); examples: dust, min relay fee, standard scripts, OP_RETURN limits (Core 30 change per facts.md), TRUC; why
  policy exists (DoS protection, upgrade safety via discouraged NOPs/versions); limits of policy (out-of-band submission to
  miners); Core vs Knots and the failed BIP-110 UASF (Aug 2026) with each side's best argument. `noformula: true` is fine. ·
  *figures:* nested circles (standard ⊂ valid). · *demos:* `policy-vs-consensus` = classify transactions, then see whether a
  tx reaches a miner through a network with mixed policies · *links:* mempool, forks, governance, data-on-chain, script.
- **forks** — soft forks (tighten rules; old nodes still follow) vs hard forks (loosen; old nodes reject); history (2010
  overflow fix, P2SH 2012, BIP66, CLTV 2015, CSV 2016, SegWit 2017, Taproot 2021; the accidental 2013 split; BCH 2017); activation
  mechanisms: flag day, BIP9 (95 % of 2016 blocks = 1,916), BIP8/LOT, UASF (BIP148), Speedy Trial (90 % = 1,815); chain splits,
  replay protection. · *formulas:* thresholds; probability a window reaches threshold for a given signaling share (binomial,
  optional). · *figures:* valid-set Venn diagram for soft vs hard. · *demos:* `forks` old/new node simulator + inline
  `forks-signaling` window · *links:* consensus, policy-vs-consensus, block-size-war, segwit, taproot, governance, covenants.
- **governance** — no one can unilaterally change Bitcoin; roles and powers: developers/maintainers (propose, can't force),
  node operators and the economic majority (exchanges, custodians, merchants), miners (order transactions, signal; can't change
  rules), holders/users; the BIP process; funding (Brink, OpenSats, Spiral, Chaincode — only as facts.md allows);
  implementations (Core, Knots, btcd, libbitcoin, Floresta…); case studies: block-size war, Taproot, BIP-110; the
  ossification debate. `noformula: true` is fine. · *figures:* power map. · *demos:* `governance` = propose a change, choose which
  groups back it, see the outcome (adopted / ignored / chain split) · *links:* forks, block-size-war, policy-vs-consensus,
  game-theory, contribute.

### Stage 7 · Wallet Engineering (systems)

- **bip39** — entropy 128–256 bits; checksum (ENT/32 bits of SHA-256); 11-bit indexes into 2,048 words (first four letters
  unique); PBKDF2-HMAC-SHA512, 2,048 iterations, salt “mnemonic”+passphrase → 512-bit seed; the passphrase (25th word): hidden
  wallets, risks; checksum means only 1 in 16 random 12-word phrases is valid; security 128 bits; dice entropy; SLIP-39 and
  codex32 alternatives. · *formulas:* $\text{CS} = \text{ENT}/32$, words $= (\text{ENT}+\text{CS})/11$; $P(\text{valid}) = 2^{-\text{CS}}$. ·
  *figures:* entropy → bits → words → seed pipeline. · *demos:* `bip39` real end-to-end (entropy or dice → words with checksum bits
  highlighted → seed → first BIP84 address) + phrase validator · *links:* keys-addresses, hashing, hd-wallets,
  derivation-paths, security.
- **hd-wallets** — BIP32: master key and chain code from HMAC-SHA512(“Bitcoin seed”, seed); CKDpriv / CKDpub formulas; hardened
  vs normal children; xpubs for watch-only wallets and merchant servers; the leak: xpub + one non-hardened child private key ⇒
  parent private key; fingerprints; the 78-byte extended-key serialization (xpub/zpub). · *formulas:*
  $I = \text{HMAC-SHA512}(c, \text{data})$, $k_i = (I_L + k) \bmod n$, $K_i = I_L G + K$, leak $k = k_i - I_L$. · *figures:* key tree with
  hardened/normal edges. · *demos:* `hd-wallets` real derivation from Alice's teaching mnemonic; xpub-only derivation matches;
  inline `hd-wallets-leak` performs the parent-key recovery · *links:* bip39, elliptic-curves, derivation-paths, descriptors, psbt.
- **derivation-paths** — `m / purpose' / coin_type' / account' / change / index`; BIP44/49/84/86 ↔ address types; testnet coin
  type 1'; gap limit 20; why a restored wallet “shows zero” (wrong path or script type); account discovery; BIP48 multisig paths.
  · *formulas:* hardened index $i' = i + 2^{31}$. · *figures:* labelled path segments. · *demos:* `derivation-paths` path decoder
  + real addresses from Alice's mnemonic for each purpose; gap-limit scanner simulation · *links:* hd-wallets, address-types,
  descriptors, multisig, bip39.
- **descriptors** — why an xpub isn't enough (which script? which path?); descriptor syntax
  `wpkh([0f8847fa/84h/0h/0h]xpub…/0/*)#checksum`, `tr()`, `wsh(sortedmulti())`; descriptor checksums; Core wallets are
  descriptor-only now (facts.md); Miniscript: composable policies (`and`, `or`, `thresh`, `after`, `older`, `pk`), compiling a
  policy to Script, analysis (malleability, max witness size); an inheritance policy example. `noformula: true` allowed. ·
  *figures:* descriptor anatomy. · *demos:* `descriptors` descriptor builder that produces a real checksum (implement the BIP380
  checksum in the demo) + miniscript policy → script templates · *links:* hd-wallets, derivation-paths, multisig, timelocks,
  taproot, psbt.
- **psbt** — BIP174 roles (creator, updater, signer, combiner, finalizer, extractor) and what's inside; why signers need input
  amounts (fee attacks; BIP143 amount commitment; the 2020 SegWit fee vulnerability); air-gapped flows (QR, microSD); verify the
  destination on the device screen; PSBTv2 (BIP370); magic bytes `70736274ff` (“psbt” + 0xff, base64 `cHNidP8`). ·
  *figures:* PSBT moving between devices. · *demos:* `psbt` walk Alice's payment through the roles (structure view, real signing at
  the signer step); a malware-swapped output caught on the device screen · *links:* wallets, sighash, multisig, descriptors,
  security.
- **multisig** — m-of-n; P2WSH multisig vs Taproot (MuSig2 key path, script tree); the failure math (loss vs theft) for 1-of-1,
  2-of-3, 3-of-5 with binomial probabilities; key distribution (places, vendors, people); collaborative custody; inheritance with
  timelock-decaying policies; backups must include all xpubs/the descriptor. · *formulas:*
  $P(\text{lose}) = \sum_{k > n-m} \binom{n}{k} p^k (1-p)^{n-k}$, $P(\text{theft}) = \sum_{k \ge m} \binom{n}{k} q^k (1-q)^{n-k}$. ·
  *figures:* geographic 2-of-3 layout. · *demos:* `multisig` scheme comparison calculator + a real 2-of-3 `runScript` check ·
  *links:* psbt, descriptors, timelocks, taproot, schnorr, security.

### Stage 8 · Protocol Upgrades (systems)

- **block-size-war** — 2010 1 MB limit; 2015 XT, 2016 Classic, the Hong Kong roundtable; SegWit proposal; BIP148 UASF (Aug 1
  2017); New York Agreement / SegWit2x; BCH split 2017-08-01; SegWit activation 2017-08-24; 2X cancelled Nov 2017; the trade-off
  (capacity vs cost of running a node vs decentralization vs fees); what it taught about who decides. Balanced. · *formulas:*
  yearly growth $= \text{block size} \times 52{,}560$; orphan-risk link to block-timing. · *figures:* timeline. · *demos:*
  `block-size-war` block-size slider → storage/yr, IBD time, stale rate, capacity (tx/s) · *links:* segwit, forks, governance,
  fees, lightning, block-timing.
- **segwit** — transaction malleability (e.g. $s \to n - s$ changes the txid) and why it blocked chained unconfirmed txs and
  Lightning; moving witness data out of the txid; soft-fork trick (anyone-can-spend to old nodes, witness commitment in the
  coinbase); weight = 3×base + total, 4 M WU; rationale for the discount (UTXO-set cost); bech32; script versioning (enables
  Taproot); adoption. · *formulas:* weight, effective capacity. · *figures:* legacy vs SegWit layout. · *demos:* `segwit` real
  malleability demo: flip $s$ to $n-s$ on a legacy tx (txid changes) vs a SegWit tx (txid stable) · *links:* raw-transaction,
  fees, signatures, payment-channels, taproot, block-size-war.
- **schnorr** — BIP340: $s = k + e d$, verify $sG = R + eP$; linearity; simpler security proof; 32-byte x-only keys and the
  even-Y convention; batch verification; naive key aggregation and the rogue-key attack → MuSig2 (BIP327, coefficients
  $a_i = \Hash(L, P_i)$, two nonces); FROST thresholds (status hedged); adaptor signatures / PTLCs. · *figures:* equation diagram
  sign ↔ verify. · *demos:* `schnorr` real BIP340 sign/verify; inline `schnorr-aggregate` 2-party aggregation incl. the rogue-key
  attack and the MuSig-coefficient fix (teaching version) · *links:* signatures, elliptic-curves, taproot, multisig,
  payment-channels, lightning.
- **taproot** — BIP341/342: output key $Q = P + \Hash_{\text{TapTweak}}(P \| m) G$; key-path spend (one signature, looks like any
  single-sig); script-path spend (leaf + control block = Merkle proof); MAST; Tapscript changes (OP_CHECKSIGADD, OP_SUCCESSx for
  upgrades); privacy and efficiency; activation 2021-11-14 (Speedy Trial, block 709,632); adoption only from facts.md. ·
  *formulas:* tweak; leaf hash; control block size $33 + 32m$ bytes. · *figures:* taptree. · *demos:* `taproot` real builder:
  internal key + leaves → root → tweak → bc1p address (matches BIP86 when no scripts); key-path vs script-path size comparison ·
  *links:* schnorr, merkle-trees, script, address-types, descriptors, covenants.

### Stage 9 · Layer 2 (systems)

- **payment-channels** — 2-of-2 funding output; commitment transactions updated off-chain; revocation keys and penalties for
  broadcasting old states; `to_self_delay` (CSV); cooperative vs force close; watchtowers; why routing needs HTLCs (next lesson).
  · *formulas:* balance conservation $a + b = C$ (minus fees/reserves); n payments for 2 on-chain txs. · *figures:* channel
  lifecycle. · *demos:* `payment-channels` pay back and forth; Bob broadcasts an old state → penalty · *links:* multisig,
  timelocks, segwit, lightning, sighash.
- **lightning** — multi-hop payments with HTLCs (hash of a secret preimage; timeouts decrease along the route by
  cltv_expiry_delta); onion routing (Sphinx); invoices (BOLT11), offers (BOLT12, status per facts.md); pathfinding and liquidity
  (inbound/outbound), fees (base + proportional), MPP; LSPs, splicing, anchors, zero-conf; network size (~3,700–3,800 BTC public
  capacity, Aug 2026); limitations. · *formulas:* $\text{fee} = \text{base} + \text{ppm} \times \text{amount}/10^6$; timeout chain. ·
  *figures:* HTLC chain across hops. · *demos:* `lightning` route Alice → Bob over 2 hops with real SHA-256 preimage/hash, liquidity
  constraints and fees · *links:* payment-channels, timelocks, hashing, privacy-tools, l2-spectrum, mempool.
- **l2-spectrum** — axes: who can steal or freeze, can you exit unilaterally, on-chain footprint, privacy; custodial,
  ecash (Cashu, Fedimint — Chaumian blind signatures, callback to DigiCash), federated sidechains (Liquid), statechains, Ark
  (Arkade; Second's Bark mainnet 2026-06-09), Spark, BitVM bridges & rollups (Citrea mainnet per facts.md), Lightning; drivechain
  proposals. `noformula: true` allowed (or m-of-n trust math). · *figures:* the spectrum. · *demos:* `l2-spectrum` scenario ×
  system outcome grid (operator vanishes / turns malicious / fees spike) · *links:* lightning, digital-cash, covenants, multisig,
  custody.

### Stage 10 · Incentives & Economics (mastery)

- **game-theory** — honest mining as a Nash equilibrium (assumptions!); the attacker's payoff; costly-signalling; Schelling
  points (21 M, the rules); why attacks are self-defeating for large holders of ASICs/BTC; limits of the argument (bribes,
  outside motives, short-sellers); social consensus as the last line. · *formulas:*
  $\mathbb{E}[\text{attack}] = P_{\text{success}} V - C$ vs honest $s \times (\text{subsidy} + \text{fees})$ per block. · *figures:* payoff matrix. ·
  *demos:* `game-theory` payoff calculator/matrix with q, V, C sliders · *links:* fifty-one, mining-attacks, security-budget,
  governance, consensus.
- **mining-attacks** — selfish mining (Eyal–Sirer 2013) and its threshold $\alpha > \dfrac{1-\gamma}{3-2\gamma}$ (1/3 at γ=0, 1/4 at
  γ=½); fee sniping and anti-fee-sniping locktimes; the timewarp attack and BIP54's fix (not activated, facts.md); block
  withholding against pools; censorship. · *formulas:* threshold; relative revenue curve. · *figures:* selfish-mining state
  machine. · *demos:* `mining-attacks` selfish-mining Monte-Carlo (α, γ) vs honest share · *links:* game-theory, difficulty,
  mining-pools, timelocks, security-budget, covenants.
- **security-budget** — security ≈ what miners are paid; subsidy halves every ~4 years; fees ≈ 0.7 % of revenue (Sept 2026);
  scenarios (price growth, fee demand, L2 settlement); attack cost vs value secured; tail-emission and other debates stated
  fairly. · *formulas:* revenue per block $= \text{subsidy}(h) + F$; annual security spend; attack-cost ratio. · *figures:* revenue
  composition across halvings. · *demos:* `security-budget` projection to 2040 with price/fee assumptions (uses `subsidy`) ·
  *links:* supply, mining-economics, fifty-one, fees, game-theory.
- **bitcoin-world** — US spot ETFs (2024-01-11; ~1.3 M BTC, IBIT ~0.8 M), corporate treasuries (Strategy ~846k BTC), the US
  Strategic Bitcoin Reserve (EO 2025-03-06; H.R. 8957 advanced in committee 2026-09-16), El Salvador (~7.8k BTC; status per
  facts.md), regulation themes; volatility and drawdowns; concentration caveats (custodian addresses ≠ individuals); not
  investment advice. · *formulas:* annualized volatility $\sigma_{\text{yr}} = \sigma_{\text{day}}\sqrt{365}$; drawdown. · *figures:* who holds
  bitcoin (with uncertainty). · *demos:* `bitcoin-world` holdings explorer + volatility/drawdown calculator on a seeded path ·
  *links:* custody, supply, security-budget, fiat, governance.

### Stage 11 · The Frontier (mastery)

- **privacy** — pseudonymity; heuristics: common-input ownership (Alice's two inputs reveal both coins are hers!), change
  detection (round amounts, script types, reuse), address reuse, amount/timing correlation, network-level (IP); KYC links;
  analysis industry; good habits. · *formulas:* anonymity set; linkage entropy (optional). · *figures:* transaction graph
  clustering. · *demos:* `privacy` chain-analysis game on a small tx graph including Alice's payment · *links:* utxo, fees,
  privacy-tools, p2p, custody.
- **privacy-tools** — CoinJoin (equal-output mixing, anonymity sets; coordinators; the Samourai case and the 2024 coordinator
  shutdowns per facts.md; JoinMarket/NG), PayJoin (BIP78/BIP77 v2 breaks the common-input heuristic), silent payments (BIP352:
  ECDH-derived one-time outputs; status per facts.md — merged into Core master, not released), Lightning privacy, coin control &
  labels, Tor/BIP324. · *formulas:* silent-payment output $P = B_{\text{spend}} + \Hash(a \cdot B_{\text{scan}} \| k) \cdot G$ (simplified,
  say so); ECDH $aB = bA$. · *figures:* silent-payment flow. · *demos:* `privacy-tools` real ECDH silent-payment toy (sender derives
  an output key, receiver scans and finds it) + inline `privacy-tools-coinjoin` anonymity-set simulation · *links:* privacy,
  elliptic-curves, taproot, lightning, p2p.
- **data-on-chain** — ordinal theory (sat numbering by mining order; convention, not consensus); inscriptions (Taproot witness
  envelope `OP_FALSE OP_IF … OP_ENDIF`), BRC-20, Runes (OP_RETURN, 2024-04-20); effects on fees and the UTXO set; the OP_RETURN
  debate (Core 30 policy change, Knots, failed BIP-110) with each side's strongest case; limits of policy filtering. · *formulas:*
  cost of $N$ bytes in witness ($N/4$ vB) vs OP_RETURN ($N$ vB) at a fee rate. · *figures:* inscription envelope. · *demos:*
  `data-on-chain` data-cost calculator (witness vs OP_RETURN vs fake-pubkey outputs) + sat-number finder (from `subsidy`) ·
  *links:* segwit, taproot, policy-vs-consensus, fees, governance.
- **covenants** — what a covenant is; proposals and status (facts.md): CTV (BIP119; CTV-only activation client Feb 2026, ~0 %
  signaling), CSFS (BIP348), OP_CAT (BIP347 “Complete”, not active), APO (BIP118), LNHANCE, OP_VAULT (withdrawn); uses: vaults,
  congestion control, channel factories, Ark, better bridges; BitVM (fraud proofs with today's opcodes, Lamport bit
  commitments, challenge/response; BitVM2 bridges); the Great Consensus Cleanup (BIP54); risks and objections. · *formulas:*
  CTV template hash commits to fields; Lamport commitment $h_0 = \Hash(x_0), h_1 = \Hash(x_1)$. · *figures:* vault flow. ·
  *demos:* `covenants` vault with/without covenant: thief attempt → clawback within the CSV delay · *links:* script, sighash,
  taproot, timelocks, forks, l2-spectrum, mining-attacks.
- **Quantum chapter (five lessons, rewritten 2026-12-09).** Shared engine `demos/_quantum.js` (Grover/Shor scaling,
  exposure by output type, short-exposure race, signature sizes and P2MR leaf vsize, the Dec 2026 leaf design, red-flag score,
  break-claim challenge, holder plan), tested by `node tools/test_quantum.mjs`. Facts: `_research/facts.md` §G2, each tagged
  verified/unverified and dated; keep that split in the lessons.
- **quantum** — Grover ($\sqrt N$, SHA-256 preimage $2^{128}$) vs Shor ($k^3$; P-521 only ~8× harder); logical vs physical
  qubits; resource estimates as doublings from today's hardware (largest EC key broken: 15 bits); a quantum break vs a
  classical math weakness; Mosca's inequality. · *demos:* `quantum` reality check; inline `quantum-speedup`.
- **quantum-exposure** — exposure by output type (P2PK, reused, P2TR long; fresh hash addresses short; P2MR none); hidden
  leaks (xpubs); long vs short attack; short race as a Poisson sum; dated estimates of exposed BTC. · *demos:*
  `quantum-exposure`; inline `quantum-exposure-check` (paste an address).
- **quantum-hype** — the Dec 2026 timeline (NSA, NIST, Cloudflare, AI-lab joint statement, market drop, Bitcoin devs'
  statement); known vs unknown; Bayes odds on break claims; scam catalog and red-flag score; how a real upgrade travels. ·
  *demos:* `quantum-hype` red-flag scorer; inline `quantum-hype-proof` (prove a break by signing a fresh challenge).
- **quantum-upgrades** — BIP360 P2MR; Lamport → WOTS → XMSS → SLH-DSA → SHRINCS (state rule); the 7 Dec 2026 design
  (mandatory SHRINCS leaf, optional P-521 / hybrid leaves, tripwire); why P-521, why not ML-DSA; vsize per input; BIP361
  sunset and the freeze debate. · *demos:* `quantum-upgrades` leaf/world explorer; inline `quantum-capacity`.
- **quantum-holder** — calm facts first; audit (types, spent-from addresses, xpubs); move cost
  $v = 10.5 + n_{in} v_{in} + n_{out} v_{out}$ and the privacy rule; savings output choice; custodial coins; inheritance;
  migrating safely once a real upgrade activates. Not investment advice. · *demos:* `quantum-holder` checklist; inline
  `quantum-exposure-check`. · *next:* run-node.

### Stage 12 · Build It Yourself (mastery)

- **run-node** — why (verify, privacy, sovereignty, policy choice); hardware (1 TB+ SSD or prune, RAM, bandwidth); Bitcoin Core
  (latest 31.1; 32.0 in RC as of Sept 2026); `bitcoin.conf` basics (prune, dbcache, txindex, listen, onion); node packages
  (Umbrel, Start9, RaspiBlitz — qualitative); connecting a wallet (Sparrow → your node or an Electrum server); signet/regtest.
  · *formulas:* disk/IBD estimates. · *figures:* node + wallet architecture. · *demos:* `run-node` setup planner that outputs a
  `bitcoin.conf` · *links:* node-types, p2p, rpc, privacy, governance.
- **rpc** — bitcoin-cli and JSON-RPC; key calls (getblockchaininfo, getblockhash/getblock, getrawtransaction,
  decoderawtransaction, getmempoolinfo, estimatesmartfee, testmempoolaccept, sendrawtransaction, createwallet, getnewaddress,
  walletcreatefundedpsbt, walletprocesspsbt); regtest workflow (`generatetoaddress 101` — coinbase maturity!). `noformula: true`
  ok. · *figures:* RPC architecture. · *demos:* `rpc` simulated regtest console whose decode commands really decode (via `_btc.js`)
  · *links:* run-node, raw-transaction, psbt, build-tx, mempool.
- **build-tx** — build Alice's transaction in code from scratch: derive keys (BIP84), outputs, unsigned serialization, BIP143
  sighash, RFC 6979 ECDSA, low-S, DER + sighash byte, witness, final bytes, txid, weight — and verify each; equivalents in
  Python (embit / python-bitcoinlib), JavaScript (bitcoinjs-lib), Rust (rust-bitcoin), BDK; testing with regtest/signet and
  `testmempoolaccept`. · *formulas:* recap of sighash and signing. · *figures:* the pipeline. · *demos:* `build-tx` interactive
  stepper that rebuilds `ALICE_TX` byte-for-byte · *links:* raw-transaction, sighash, signatures, hd-wallets, rpc, fees.
- **capstone** — Alice's payment seen through every layer, from money to incentives, with one link per layer back to the lesson;
  a “what could go wrong” tour; reading an explorer page top to bottom. · *formulas:* the handful that tie it together. ·
  *figures:* layered stack. · *demos:* `capstone` full-stack explorer of Alice's transaction (click a layer, see the real data) ·
  *links:* ≥ 10 lessons across all stages.
- **contribute** — tour of the Bitcoin Core codebase (validation.cpp `GetBlockSubsidy`, pow.cpp `CalculateNextWorkRequired` /
  `CheckProofOfWork`, script/interpreter.cpp `EvalScript`, net_processing.cpp, wallet/); building and running tests; review culture
  (PR Review Club); the BIP process; other projects (BDK, LDK, rust-bitcoin, Sparrow, Liana, Fedimint, Cashu); learning
  resources (Mastering Bitcoin 3rd ed., Programming Bitcoin, learnmeabitcoin, Chaincode seminars, Optech); careers and grants.
  `noformula: true` ok. · *figures:* codebase map. · *demos:* `contribute` concept → source-file/function map · *links:* many.
- **cheat-sheet** (`short: true`) — every key constant and formula of the course in tables, each linked to its lesson;
  live numbers dated Sept 2026. · *demos:* `cheat-sheet` quick calculators (sats↔BTC↔USD, fee, subsidy/supply at height,
  attacker probability) · *links:* many.
