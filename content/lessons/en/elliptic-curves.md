---
id: elliptic-curves
prereqs: math-toolkit, keys-addresses, hashing
demo: elliptic-curves
---

# Elliptic Curves: The One-Way Street from Private to Public Key

## @hook
Your private key is just a number $d$; your public key is a point on a curve, $Q = d \cdot G$. Going from $d$ to $Q$ takes a phone a few milliseconds; going from $Q$ back to $d$ would take every computer on Earth about $2^{128}$ steps. How does a curve build a street that only runs one way? This lesson draws it on the real numbers first, moves it to a tiny clock with 97 marks, and finally scales it up to secp256k1, the curve Bitcoin uses.

## @bridge
[[hashing]] gave every piece of data a fingerprint, but a fingerprint anyone can compute can't prove who owns a coin. In [[keys-addresses]] we only said that “the public key is derived one way from the private key”; in [[math-toolkit]] we prepared modular arithmetic, inverses and square-and-multiply. This lesson connects the two and forges the core part of Key ① — Ownership: a mathematical relationship that anyone can check but nobody can reverse. The next lesson, [[signatures]], signs with it; later, [[hd-wallets]], [[schnorr]] and [[taproot]] all build on the same point arithmetic.

## @intuition
### A curve, and a strange kind of “addition”

The curve Bitcoin uses has a remarkably simple equation:

$$
y^2 = x^3 + 7
$$

- $x, y$: the coordinates of a point in the plane;
- all points that satisfy the equation form a curve.

Because the equation has $y^2$, whenever $(x, y)$ is on the curve, so is $(x, -y)$: **the curve is mirror-symmetric about the $x$-axis**. At $x = 2$, for example, $y^2 = 15$ and $y = \pm 3.873$.

The remarkable thing about this curve is that you can define an “addition” between its points:

1. draw the straight line through $P$ and $Q$;
2. that line always meets the curve at exactly **one more point**;
3. reflect that third point across the $x$-axis; the result is called $P + Q$.

<figure>
<svg viewBox="0 0 640 360" role="img" aria-label="Chord addition on the real curve">
<line x1="40" y1="180" x2="420" y2="180" class="fx-axis"/><line x1="201.9" y1="14" x2="201.9" y2="346" class="fx-axis"/>
<text x="414" y="196" class="fx-t-sm">x</text><text x="208" y="24" class="fx-t-sm">y</text>
<path d="M420,337.3 L408.3,327.3 L396.9,317.9 L385.6,309.2 L374.5,301 L363.7,293.5 L353,286.6 L342.5,280.4 L332.2,274.8 L322.1,269.8 L312.2,265.5 L302.5,261.7 L293,258.6 L283.7,255.9 L274.6,253.8 L265.7,252.2 L256.9,250.9 L248.4,250 L240.1,249.4 L232,249 L224,248.8 L216.3,248.7 L208.7,248.6 L201.4,248.6 L194.2,248.6 L187.3,248.6 L180.5,248.5 L173.9,248.3 L167.6,248.1 L161.4,247.7 L155.4,247.2 L149.6,246.6 L144.1,245.9 L138.7,245 L133.5,244 L128.5,242.8 L123.7,241.5 L119.1,240.1 L114.7,238.6 L110.5,236.9 L106.4,235.1 L102.6,233.1 L99,231.1 L95.6,228.9 L92.3,226.6 L89.3,224.2 L86.4,221.7 L83.8,219.2 L81.3,216.5 L79.1,213.7 L77,210.9 L75.2,208 L73.5,205.1 L72,202 L70.8,199 L69.7,195.9 L68.8,192.8 L68.1,189.6 L67.6,186.4 L67.3,183.2 L67.2,180 L67.3,176.8 L67.6,173.6 L68.1,170.4 L68.8,167.2 L69.7,164.1 L70.8,161 L72,158 L73.5,154.9 L75.2,152 L77,149.1 L79.1,146.3 L81.3,143.5 L83.8,140.8 L86.4,138.3 L89.3,135.8 L92.3,133.4 L95.6,131.1 L99,128.9 L102.6,126.9 L106.4,124.9 L110.5,123.1 L114.7,121.4 L119.1,119.9 L123.7,118.5 L128.5,117.2 L133.5,116 L138.7,115 L144.1,114.1 L149.6,113.4 L155.4,112.8 L161.4,112.3 L167.6,111.9 L173.9,111.7 L180.5,111.5 L187.3,111.4 L194.2,111.4 L201.4,111.4 L208.7,111.4 L216.3,111.3 L224,111.2 L232,111 L240.1,110.6 L248.4,110 L256.9,109.1 L265.7,107.8 L274.6,106.2 L283.7,104.1 L293,101.4 L302.5,98.3 L312.2,94.5 L322.1,90.2 L332.2,85.2 L342.5,79.6 L353,73.4 L363.7,66.5 L374.5,59 L385.6,50.8 L396.9,42.1 L408.3,32.7 L420,22.7" class="fx-line-blue"/>
<line x1="47" y1="146.4" x2="413" y2="63.6" class="fx-line-hl"/>
<line x1="87.6" y1="137.2" x2="87.6" y2="222.8" class="fx-line fx-dash"/>
<circle cx="201.9" cy="111.4" r="6" class="fx-fill-blue"/><text x="208" y="104" class="fx-t-blue">P = (0, √7)</text>
<circle cx="342.6" cy="79.5" r="6" class="fx-fill-blue"/><text x="300" y="66" class="fx-t-blue">Q = (2, √15)</text>
<circle cx="87.6" cy="137.2" r="6" class="fx-box2"/><text x="96" y="128" class="fx-t-sm">third point</text>
<circle cx="87.6" cy="222.8" r="7" class="fx-fill-orange"/><text x="96" y="244" class="fx-t-hl">P + Q ≈ (−1.62, −1.65)</text>
<text x="450" y="60" class="fx-t-b">Adding in three steps</text>
<text x="450" y="88" class="fx-t">① line through P and Q</text>
<text x="450" y="112" class="fx-t">② find the third crossing</text>
<text x="450" y="136" class="fx-t">③ reflect → P + Q</text>
<text x="450" y="182" class="fx-t-b">Two special cases</text>
<text x="450" y="208" class="fx-t">P = Q: use the tangent</text>
<text x="450" y="232" class="fx-t">vertical line: meets “at infinity”</text>
<text x="450" y="256" class="fx-t">→ P + (−P) = O</text>
</svg>
<figcaption>Figure 1 · Point addition on $y^2 = x^3 + 7$. The orange point is $P + Q$. It is not the sum of the coordinates but the result of a geometric rule: draw a line, find the third crossing, reflect.</figcaption>
</figure>

Two special cases have rules too. To add $P$ to itself (**doubling**, $2P$), use the tangent line at $P$ instead of a chord. And if the line is vertical — say, through $P = (x, y)$ and $-P = (x, -y)$ — there is no third crossing. Mathematicians declare that it meets a special point $O$ “at infinity”, and that $P + (-P) = O$. $O$ plays the role of 0 in ordinary addition: adding $O$ to any point leaves it unchanged.

In the demo below you can drag $P$ and $Q$ and watch the line, the third crossing and the result move together.

::demo[elliptic-curves-real]

### The same rules on a clock with 97 marks

Real numbers have decimals and rounding errors, which is no good for cryptography. So we put everything on the “clock” from [[math-toolkit]]: coordinates are whole numbers from $0$ to $96$ and all arithmetic is modulo 97. The equation becomes

$$
y^2 \equiv x^3 + 7 \pmod{97}
$$

- $\equiv \pmod{97}$: both sides leave the same remainder when divided by 97;
- $x, y \in \{0, 1, \dots, 96\}$: the 97 marks on the clock.

Checking all $97 \times 97$ cells one by one, exactly **78 points** satisfy the equation. Add the point at infinity $O$ and there are **79 points — and 79 is prime**. The curve is no longer a smooth line but a scatter of seemingly random dots.

<figure>
<svg viewBox="0 0 640 360" role="img" aria-label="The curve modulo 97 as a scatter of points">
<defs><marker id="elliptic-curves-en-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>
<rect x="46" y="33" width="306" height="306" rx="4" class="fx-box"/>
<line x1="46" y1="184.7" x2="352" y2="184.7" class="fx-line fx-dash"/>
<circle cx="53.1" cy="121.1" r="2.8" class="fx-fill-blue"/><circle cx="65.5" cy="223.4" r="2.8" class="fx-fill-blue"/><circle cx="65.5" cy="145.9" r="2.8" class="fx-fill-blue"/><circle cx="87.2" cy="217.2" r="2.8" class="fx-fill-blue"/><circle cx="87.2" cy="152.1" r="2.8" class="fx-fill-blue"/><circle cx="90.3" cy="276.1" r="2.8" class="fx-fill-blue"/><circle cx="90.3" cy="93.2" r="2.8" class="fx-fill-blue"/><circle cx="93.4" cy="223.4" r="2.8" class="fx-fill-blue"/><circle cx="93.4" cy="145.9" r="2.8" class="fx-fill-blue"/><circle cx="102.7" cy="276.1" r="2.8" class="fx-fill-blue"/><circle cx="102.7" cy="93.2" r="2.8" class="fx-fill-blue"/><circle cx="112" cy="269.9" r="2.8" class="fx-fill-blue"/><circle cx="112" cy="99.4" r="2.8" class="fx-fill-blue"/><circle cx="115.1" cy="269.9" r="2.8" class="fx-fill-blue"/><circle cx="115.1" cy="99.4" r="2.8" class="fx-fill-blue"/><circle cx="121.3" cy="313.3" r="2.8" class="fx-fill-blue"/><circle cx="121.3" cy="56" r="2.8" class="fx-fill-blue"/><circle cx="133.7" cy="266.8" r="2.8" class="fx-fill-blue"/><circle cx="133.7" cy="102.5" r="2.8" class="fx-fill-blue"/><circle cx="139.9" cy="313.3" r="2.8" class="fx-fill-blue"/><circle cx="139.9" cy="56" r="2.8" class="fx-fill-blue"/><circle cx="149.2" cy="217.2" r="2.8" class="fx-fill-blue"/><circle cx="149.2" cy="152.1" r="2.8" class="fx-fill-blue"/><circle cx="152.3" cy="235.8" r="2.8" class="fx-fill-blue"/><circle cx="152.3" cy="133.5" r="2.8" class="fx-fill-blue"/><circle cx="158.5" cy="248.2" r="2.8" class="fx-fill-blue"/><circle cx="158.5" cy="121.1" r="2.8" class="fx-fill-blue"/><circle cx="161.6" cy="201.7" r="2.8" class="fx-fill-blue"/><circle cx="161.6" cy="167.6" r="2.8" class="fx-fill-blue"/><circle cx="186.4" cy="319.5" r="2.8" class="fx-fill-blue"/><circle cx="186.4" cy="49.8" r="2.8" class="fx-fill-blue"/><circle cx="189.5" cy="313.3" r="2.8" class="fx-fill-blue"/><circle cx="189.5" cy="56" r="2.8" class="fx-fill-blue"/><circle cx="211.2" cy="285.4" r="2.8" class="fx-fill-blue"/><circle cx="211.2" cy="83.9" r="2.8" class="fx-fill-blue"/><circle cx="214.3" cy="152.1" r="2.8" class="fx-fill-blue"/><circle cx="220.5" cy="242" r="2.8" class="fx-fill-blue"/><circle cx="220.5" cy="127.3" r="2.8" class="fx-fill-blue"/><circle cx="223.6" cy="269.9" r="2.8" class="fx-fill-blue"/><circle cx="223.6" cy="99.4" r="2.8" class="fx-fill-blue"/><circle cx="226.7" cy="242" r="2.8" class="fx-fill-blue"/><circle cx="226.7" cy="127.3" r="2.8" class="fx-fill-blue"/><circle cx="236" cy="195.5" r="2.8" class="fx-fill-blue"/><circle cx="236" cy="173.8" r="2.8" class="fx-fill-blue"/><circle cx="239.1" cy="248.2" r="2.8" class="fx-fill-blue"/><circle cx="239.1" cy="121.1" r="2.8" class="fx-fill-blue"/><circle cx="242.2" cy="201.7" r="2.8" class="fx-fill-blue"/><circle cx="242.2" cy="167.6" r="2.8" class="fx-fill-blue"/><circle cx="245.3" cy="195.5" r="2.8" class="fx-fill-blue"/><circle cx="245.3" cy="173.8" r="2.8" class="fx-fill-blue"/><circle cx="251.5" cy="319.5" r="2.8" class="fx-fill-blue"/><circle cx="251.5" cy="49.8" r="2.8" class="fx-fill-blue"/><circle cx="257.7" cy="276.1" r="2.8" class="fx-fill-blue"/><circle cx="257.7" cy="93.2" r="2.8" class="fx-fill-blue"/><circle cx="260.8" cy="285.4" r="2.8" class="fx-fill-blue"/><circle cx="270.1" cy="195.5" r="2.8" class="fx-fill-blue"/><circle cx="270.1" cy="173.8" r="2.8" class="fx-fill-blue"/><circle cx="273.2" cy="266.8" r="2.8" class="fx-fill-blue"/><circle cx="273.2" cy="102.5" r="2.8" class="fx-fill-blue"/><circle cx="276.3" cy="235.8" r="2.8" class="fx-fill-blue"/><circle cx="276.3" cy="133.5" r="2.8" class="fx-fill-blue"/><circle cx="279.4" cy="285.4" r="2.8" class="fx-fill-blue"/><circle cx="279.4" cy="83.9" r="2.8" class="fx-fill-blue"/><circle cx="291.8" cy="223.4" r="2.8" class="fx-fill-blue"/><circle cx="291.8" cy="145.9" r="2.8" class="fx-fill-blue"/><circle cx="304.2" cy="242" r="2.8" class="fx-fill-blue"/><circle cx="304.2" cy="127.3" r="2.8" class="fx-fill-blue"/><circle cx="313.5" cy="319.5" r="2.8" class="fx-fill-blue"/><circle cx="313.5" cy="49.8" r="2.8" class="fx-fill-blue"/><circle cx="322.8" cy="235.8" r="2.8" class="fx-fill-blue"/><circle cx="322.8" cy="133.5" r="2.8" class="fx-fill-blue"/><circle cx="344.5" cy="266.8" r="2.8" class="fx-fill-blue"/><circle cx="344.5" cy="102.5" r="2.8" class="fx-fill-blue"/><circle cx="347.6" cy="201.7" r="2.8" class="fx-fill-blue"/><circle cx="347.6" cy="167.6" r="2.8" class="fx-fill-blue"/>
<line x1="56" y1="245" x2="256" y2="88" class="fx-line-hl fx-dash" marker-end="url(#elliptic-curves-en-ah2)"/>
<line x1="258" y1="89" x2="217" y2="212" class="fx-line-hl fx-dash" marker-end="url(#elliptic-curves-en-ah2)"/>
<circle cx="53.1" cy="248.2" r="6" class="fx-fill-orange"/><text x="60" y="266" class="fx-t-hl">G</text>
<circle cx="260.8" cy="83.9" r="6" class="fx-fill-orange"/><text x="268" y="80" class="fx-t-hl">2G</text>
<circle cx="214.3" cy="217.2" r="6" class="fx-fill-orange"/><text x="222" y="232" class="fx-t-hl">3G</text>
<text x="46" y="354" class="fx-t-sm">x = 0</text><text x="352" y="354" text-anchor="end" class="fx-t-sm">x = 96</text>
<text x="372" y="60" class="fx-t-b">y² ≡ x³ + 7 (mod 97)</text>
<text x="372" y="88" class="fx-t">78 points + the point at infinity O</text>
<text x="372" y="110" class="fx-t">= 79 (a prime)</text>
<text x="372" y="146" class="fx-t-hl">G = (1, 28)</text>
<text x="372" y="168" class="fx-t-hl">2G = (68, 81)</text>
<text x="372" y="190" class="fx-t-hl">3G = (53, 38)</text>
<text x="372" y="226" class="fx-t-sm">dashed line y = 48.5: the mirror axis</text>
<text x="372" y="246" class="fx-t-sm">(x, y) and (x, 97 − y) come in pairs</text>
<text x="372" y="282" class="fx-t-sm">multiples of G jump around with no pattern</text>
</svg>
<figcaption>Figure 2 · The same curve on a mod-97 clock. The smooth line has become 78 scattered dots, but the algebraic rule — line, third crossing, reflection — is unchanged. Starting from $G$ and adding $G$ again and again lands on points that look random.</figcaption>
</figure>

### A one-way street: forward is fast, backward means counting

Start from an agreed point $G$ and keep adding $G$: $G, 2G, 3G, \dots$ On the mod-97 curve this sequence visits all 79 points and then returns to the start. Call the number of additions $d$ and the end point $Q = d \cdot G$.

- **Forward**: knowing $d$, compute $Q$. With “double and add”, $d$ steps take only about $\log_2 d$ doublings.
- **Backward**: knowing only $Q$, find $d$. The landing spots follow no pattern, so you must count from $G$ one step at a time, or use somewhat cleverer methods that are still a search at heart.

On the 79-point toy curve, counting back takes at most 79 steps — instant. On secp256k1 there are about $1.16 \times 10^{77}$ points, and the best methods need about $2^{128}$ steps. **That asymmetry is the one-way street from private key to public key.** $d$ is the private key; $Q$ is the public key.

> [!THINK] On the mod-97 curve, the multiples of $G$ take 79 different values. So what is $79 \cdot G$? And $80 \cdot G$?
> Think first, then reveal.
> ---
> $79 \cdot G = O$ (the point at infinity), and $80 \cdot G = O + G = G$. The 79 points form a loop; one full lap brings you back to the start, just as a clock returns to 0 after 12 hours. The loop length 79 is called the **order** $n$ of $G$. That's why a private key only needs to lie between $1$ and $n - 1$ — a bigger number just runs extra laps.

## @mechanics
### ① The algebra of addition: from geometry to computation

The geometric recipe has to become formulas a computer can run. Let $P = (x_1, y_1)$ and $Q = (x_2, y_2)$. First find the slope $\lambda$ of the line:

$$
\lambda = \begin{cases} \dfrac{y_2 - y_1}{x_2 - x_1}, & P \ne Q \ \text{(chord)} \\[2ex] \dfrac{3x_1^2}{2y_1}, & P = Q \ \text{(tangent)} \end{cases}
$$

- chord slope: the difference in $y$ divided by the difference in $x$;
- tangent slope: differentiate both sides of $y^2 = x^3 + 7$ to get $2y\,y' = 3x^2$, so $y' = 3x^2/(2y)$.

Then

$$
x_3 = \lambda^2 - x_1 - x_2, \qquad y_3 = \lambda\,(x_1 - x_3) - y_1
$$

- $(x_3, y_3)$: the result $P + Q$;
- $\lambda$: the slope found above.

Why does $x_3$ look like that? Substitute the line $y = \lambda x + \nu$ into the curve:

$$
\begin{aligned}
(\lambda x + \nu)^2 &= x^3 + 7 \\
x^3 - \lambda^2 x^2 - 2\lambda\nu\, x + (7 - \nu^2) &= 0
\end{aligned}
$$

The three roots of this cubic are exactly the $x$-coordinates of the three crossings, $x_1, x_2, x_3$. By Vieta's formulas, the sum of the roots equals minus the coefficient of $x^2$: $x_1 + x_2 + x_3 = \lambda^2$, so $x_3 = \lambda^2 - x_1 - x_2$. The third crossing has $y$-coordinate $\lambda x_3 + \nu$; reflecting flips its sign, which simplifies to $y_3 = \lambda(x_1 - x_3) - y_1$.

Check with the numbers from Figure 1: $P = (0, 2.646)$, $Q = (2, 3.873)$, $\lambda = (3.873 - 2.646)/2 = 0.6136$, $x_3 = 0.3765 - 0 - 2 = -1.6235$, $y_3 = 0.6136 \times 1.6235 - 2.646 = -1.6496$. Plug back in: $(-1.6235)^3 + 7 = 2.721$ and $(-1.6496)^2 = 2.721$ — the point is on the curve.

### ② Moving to a finite field: division becomes multiplying by an inverse

Modulo $p$, the formulas stay word for word the same, with one translation: **“divide by $a$” becomes “multiply by $a^{-1} \bmod p$”** (the inverse from [[math-toolkit]]). Because $p$ is prime, every number except 0 has an inverse, so the formulas always go through.

> [!EXAMPLE] Computing $2G$ and $3G$ on the mod-97 curve
> Take $G = (1, 28)$. First check that it's on the curve: $28^2 = 784 = 8 \times 97 + 8 \equiv 8$ and $1^3 + 7 = 8$. ✓
> **Doubling, $2G$:** $\lambda = \dfrac{3 \times 1^2}{2 \times 28} = 3 \times 56^{-1}$. Since $56 \times 26 = 1456 = 15 \times 97 + 1$, we have $56^{-1} \equiv 26$ and $\lambda \equiv 78$.
> $x_3 = 78^2 - 1 - 1 = 6082 \equiv 68$ and $y_3 = 78 \times (1 - 68) - 28 = -5254 \equiv 81$. So $2G = (68, 81)$.
> **Adding, $3G = G + 2G$:** $\lambda = \dfrac{81 - 28}{68 - 1} = 53 \times 67^{-1} \equiv 53 \times 42 \equiv 92$, $x_3 = 92^2 - 1 - 68 \equiv 53$, $y_3 = 92 \times (1 - 53) - 28 \equiv 38$. So $3G = (53, 38)$.

Notice how the coordinates “jump”: $G$ is at the bottom left, $2G$ at the top right, $3G$ back near the middle (Figure 2). On the real curve, neighboring multiples sit close together; modulo $p$ that continuity is gone entirely, which is the intuitive reason why going backwards is hard.

### ③ The group: points, the point at infinity, order and generators

With this addition, the curve's points (together with $O$) form a mathematical **group**:

- **closure**: adding two points gives another point on the curve (or $O$);
- **identity**: $P + O = P$;
- **inverses**: $-P = (x, -y)$, and $P + (-P) = O$;
- **associativity**: $(P + Q) + R = P + (Q + R)$. This is hard to see geometrically but can be verified algebraically, and it is what guarantees that “compute $4G$, then add $9G$” gives the same answer as “compute $13G$ directly”.

How many points does a curve have? Hasse's theorem gives a tight range:

$$
\#E(\mathbb{F}_p) = p + 1 - t, \qquad |t| \le 2\sqrt{p}
$$

- $\#E(\mathbb{F}_p)$: the number of points on the curve modulo $p$, including $O$;
- $t$: a “deviation” no bigger than $2\sqrt p$.

For 97: $79 = 97 + 1 - 19$, so $t = 19$, just inside $2\sqrt{97} \approx 19.7$. **The number of points is always close to $p$.** For secp256k1, $p \approx 1.16 \times 10^{77}$, and so is the number of points.

The number of times a point $G$ must be added to itself to reach $O$ is its **order** $n$. When the total number of points is itself prime — as with 79 on the mod-97 curve, and with secp256k1's $n$ — **every point except $O$ generates the entire group**. There are no “small loops” for an attacker to exploit, which is why curve designers demand a large prime order and a cofactor $h = 1$.

> [!DEEP] Why the mod-97 points share each $y$ in threes
> In Figure 2 three points have $y = 28$: $x = 1, 35, 61$. The reason is that $35^3 \equiv 1 \pmod{97}$: multiplying $x$ by $\beta = 35$ leaves $x^3$ unchanged, so $(\beta x, y)$ is also on the curve. This needs $p \equiv 1 \pmod 3$, which secp256k1's $p$ satisfies too. This “free map” (an endomorphism) speeds up legitimate point multiplication noticeably and speeds up an attacker's search slightly — by the equivalent of about one bit, nowhere near enough to matter.

### ④ Scalar multiplication: double and add

$Q = d \cdot G$ means “add $G$ to itself $d$ times”. Doing $d$ additions literally is impossible — $d$ has 256 bits. The trick is the same as square-and-multiply in [[math-toolkit]]: write $d$ in binary.

$$
d = \sum_{i} b_i\, 2^i \quad\Longrightarrow\quad d \cdot G = \sum_{i:\ b_i = 1} 2^i\, G
$$

- $b_i$: the $i$-th binary digit of $d$ (0 or 1);
- $2^i G$: obtained by doubling $G$ $i$ times, not by adding one at a time.

Scan from the most significant bit down: for each bit, **double** once; if the bit is 1, also **add** $G$. For $13 = 1101_2$:

<figure>
<svg viewBox="0 0 680 150" role="img" aria-label="Computing 13G by double-and-add">
<defs><marker id="elliptic-curves-en-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="40" y="26" class="fx-t-sm">binary digits</text>
<text x="70" y="50" text-anchor="middle" class="fx-t-hl">1</text><text x="250" y="50" text-anchor="middle" class="fx-t-hl">1</text><text x="400" y="50" text-anchor="middle" class="fx-t-b">0</text><text x="550" y="50" text-anchor="middle" class="fx-t-hl">1</text>
<rect x="40" y="64" width="60" height="36" rx="8" class="fx-hl"/><text x="70" y="87" text-anchor="middle" class="fx-t-b">G</text>
<rect x="150" y="64" width="60" height="36" rx="8" class="fx-box"/><text x="180" y="87" text-anchor="middle" class="fx-t-b">2G</text>
<rect x="220" y="64" width="60" height="36" rx="8" class="fx-hl"/><text x="250" y="87" text-anchor="middle" class="fx-t-b">3G</text>
<rect x="370" y="64" width="60" height="36" rx="8" class="fx-box"/><text x="400" y="87" text-anchor="middle" class="fx-t-b">6G</text>
<rect x="480" y="64" width="60" height="36" rx="8" class="fx-box"/><text x="510" y="87" text-anchor="middle" class="fx-t-b">12G</text>
<rect x="560" y="64" width="80" height="36" rx="8" class="fx-ok"/><text x="600" y="87" text-anchor="middle" class="fx-t-b">13G</text>
<line x1="100" y1="82" x2="147" y2="82" class="fx-line" marker-end="url(#elliptic-curves-en-ah3)"/><text x="124" y="120" text-anchor="middle" class="fx-t-sm">×2</text>
<line x1="210" y1="82" x2="217" y2="82" class="fx-line" marker-end="url(#elliptic-curves-en-ah3)"/><text x="228" y="120" text-anchor="middle" class="fx-t-sm">+G</text>
<line x1="280" y1="82" x2="367" y2="82" class="fx-line" marker-end="url(#elliptic-curves-en-ah3)"/><text x="324" y="120" text-anchor="middle" class="fx-t-sm">×2</text>
<line x1="430" y1="82" x2="477" y2="82" class="fx-line" marker-end="url(#elliptic-curves-en-ah3)"/><text x="454" y="120" text-anchor="middle" class="fx-t-sm">×2</text>
<line x1="540" y1="82" x2="557" y2="82" class="fx-line" marker-end="url(#elliptic-curves-en-ah3)"/><text x="552" y="120" text-anchor="middle" class="fx-t-sm">+G</text>
<text x="340" y="144" text-anchor="middle" class="fx-t">3 doublings + 2 additions = 5 operations instead of 12 additions</text>
</svg>
<figcaption>Figure 3 · Start at the top bit: for each bit double (×2), and for each 1 also add G. On the mod-97 curve, $13G = (13, 19)$. The work depends only on how many **bits** $d$ has, not on how large it is.</figcaption>
</figure>

A $k$-bit private key needs $k - 1$ doublings, plus one addition for each 1 bit after the first. A 256-bit key takes about 255 doublings and 127 additions — a few hundred point operations, done in milliseconds.

> [!ALICE] Alice's private key becomes a public key
> The private key behind Alice's first receive address (a public teaching wallet — never send real coins to it) is a 252-bit number starting `0f66560b9…`, with 110 ones in binary. Double-and-add takes 251 doublings and 109 additions and lands on a point whose compressed form is `02945066885dffd5…15665e`. Those 33 bytes appear in the witness of Alice's transaction, where nodes use them to check the signature ([[signatures]]). The demo below lists all 360 steps.

::demo[elliptic-curves-scalar]

### ⑤ Why going backwards is so hard: the discrete logarithm problem

“Given $G$ and $Q = dG$, find $d$” is the **elliptic curve discrete logarithm problem** (ECDLP). Points can't be divided; writing $Q/G$ means nothing. The best known general algorithms (baby-step giant-step, Pollard's rho) need about $\sqrt{n}$ steps:

$$
\text{cost} \approx \sqrt{\frac{\pi n}{4}} \approx 2^{127.8} \quad (n \approx 1.16 \times 10^{77})
$$

- $n$: the order of $G$ on secp256k1;
- $\sqrt{\pi n / 4}$: the expected number of steps of Pollard's rho (after exploiting the symmetry between $P$ and $-P$);
- the result is about $2^{128}$, which is why secp256k1 is said to offer “128-bit security”.

What does $2^{128}$ steps mean? We worked it out in [[hashing]]: even if each step were as cheap as one hash, the whole Bitcoin network would need about 12 billion years — and a point operation costs far more than a hash.

Two honest caveats. First, “hard” is an empirical conclusion, not a theorem: nobody has proved that no faster classical algorithm exists; decades of effort by very clever people simply haven't found one. Second, Shor's algorithm on a quantum computer solves discrete logarithms in polynomial time.

> [!FACT] As of Sept 2026
> No cryptographically relevant quantum computer is known to exist. The largest elliptic-curve key publicly broken on quantum hardware has 15 bits; Bitcoin uses 256. A March 2026 estimate by Google Quantum AI and co-authors puts breaking secp256k1 at about 1,200–1,450 logical qubits — fewer than 500,000 physical qubits — and such estimates keep falling. See [[quantum]].

### ⑥ secp256k1: Bitcoin's particular curve

Bitcoin's curve is called **secp256k1** and comes from the SEC 2 standard: “sec” names the standards body, “p” means a prime modulus, “256” is the size in bits, “k” means a Koblitz-type curve (its coefficients have special structure), and “1” is a sequence number. Its parameters:

| Parameter | Value | Meaning |
|---|---|---|
| $p$ | $2^{256} - 2^{32} - 977$ | the prime modulus for coordinates |
| $a, b$ | $0, 7$ | the curve $y^2 = x^3 + ax + b$ |
| $G$ | compressed `0279be667e…16f81798` | the agreed generator (starting point) |
| $n$ | `ffff…fffebaaedce6af48a03bbfd25e8cd0364141` | order of $G$, about $1.158 \times 10^{77}$, prime |
| $h$ | 1 | cofactor: every point lies in the group generated by $G$ |

Why this curve? Satoshi left no explanation. A common reading: its parameters are simple and transparent ($a = 0$, $b = 7$, $p$ just below $2^{256}$), leaving little room for a designer to hide a backdoor, and its special structure makes computation faster. Bitcoin developers later wrote libsecp256k1, a heavily optimized and carefully reviewed library that Bitcoin Core uses for all curve arithmetic.

**How is a public key written as bytes?** A point has two 32-byte coordinates, $x$ and $y$. The uncompressed format is `04` + $x$ + $y$, 65 bytes. But once $x$ is known, $y^2$ is fixed and $y$ has only two possible values (one odd, one even modulo $p$). So storing $x$ plus a flag is enough: `02` if $y$ is even, `03` if odd — 33 bytes in total, the **compressed public key**. Recovering $y$ means taking a square root, and because $p \equiv 3 \pmod 4$ there is a ready-made formula:

$$
y \equiv \pm\,(x^3 + 7)^{\frac{p+1}{4}} \pmod{p}
$$

- $(x^3 + 7)^{(p+1)/4}$: a square root modulo $p$ (when one exists);
- $\pm$: the two roots, one odd and one even; the `02`/`03` prefix says which one.

Taproot goes further and stores only the 32-byte $x$, with the convention that $y$ is even (BIP340 x-only keys, see [[schnorr]]).

> [!WARN] Don't write your own curve code to guard real money
> The code in this lesson and its demos is for seeing how things work. Production implementations must also resist side channels (timing or power use that leaks key bits), check that incoming points really lie on the curve (or face “invalid-curve attacks”), and handle many edge cases. Real wallets should use a well-reviewed library such as libsecp256k1.

## @analogy
Picture the points of the curve as $n$ stations around a gigantic circular track — with the station numbers completely scrambled.

You start at the agreed station $G$, hop forward a secret number of stations $d$, stop at station $Q$, and announce $Q$ to the world. You have a secret weapon: the **double-hop**. From any station you can jump straight to the one “twice as far along”, so even a billion-billion-billion hops take only a few hundred jumps. Onlookers see only where you stopped. The station numbers are scrambled, so nothing tells them how far that is from the start, and there is no “half-hop” to run backwards. To learn $d$ they must count stations from the start — or use a somewhat cleverer method that still needs at least about $\sqrt{n}$ stations. With $10^{77}$ stations, that is $2^{128}$ steps.

The analogy breaks in two places. On a real track stations have distances, so an onlooker could tell roughly how far you ran; points on the curve modulo $p$ have no sense of distance at all — $2G$ and $3G$ may sit half the plane apart. And the track hides the beauty of associativity: precisely because $(aG) + (bG) = (a + b)G$, the next lesson's signatures can convince others that the signer knows $d$ without revealing it.

## @misconceptions
- **“Elliptic curves are ellipses.”** — No. The name comes from “elliptic integrals” in the history of mathematics; the curve looks nothing like an ellipse. Over the real numbers, Bitcoin's curve is a mirror-symmetric line that keeps going as $x$ grows, without end.
- **“The public key is the private key encrypted, and it can be decrypted.”** — The public key is a point $Q = dG$, and there is no decryption. Getting $d$ from $Q$ is the discrete logarithm problem, about $2^{128}$ steps.
- **“Adding points means adding their coordinates.”** — No. Modulo 97, $(1, 28) + (68, 81) = (53, 38)$, via the slope $\lambda$ and $x_3 = \lambda^2 - x_1 - x_2$.
- **“Knowing $Q$ and $G$, divide $Q$ by $G$ to get the private key.”** — Points can't be divided. You can only add and double; “division” is exactly the problem nobody can solve.
- **“A fast enough computer could just try every private key.”** — The best algorithm still needs about $2^{128}$ steps. Even the whole Bitcoin network's power, converted, would need tens of billions of years; the bottleneck is math, not hardware.
- **“Compressed and uncompressed public keys are two different keys.”** — They are two encodings of the same point and belong to the same private key. But early addresses hashed the public-key bytes, so the two encodings produce two different addresses.

## @takeaways
- Points on $y^2 = x^3 + 7$ can be “added”: draw a line, take the third crossing, reflect; doubling uses the tangent; $P + (-P) = O$.
- The formulas $\lambda$, $x_3 = \lambda^2 - x_1 - x_2$, $y_3 = \lambda(x_1 - x_3) - y_1$ work unchanged modulo $p$, with division replaced by multiplying by an inverse.
- The points and this addition form a group; with a prime order $n$ every point generates the whole group. The mod-97 example has 79 points; secp256k1 has about $1.16 \times 10^{77}$.
- A public key $Q = d \cdot G$ takes a few hundred double-and-add steps to compute; recovering $d$ is the discrete logarithm problem, about $2^{128}$ classical steps.
- Public keys are written as 33-byte compressed points (`02`/`03` + $x$); Taproot uses 32-byte x-only keys.

## @quiz
1. The curve $y^2 = x^3 + 7$ modulo 97 has 79 points including $O$, and 79 is prime. With $G = (1, 28)$, how many different points are among $1G, 2G, \dots, 79G$?
   - [ ] 39
   - [ ] 78
   - [x] 79 — every point on the curve
   - [ ] It depends on which point is chosen as $G$
   > The group has prime order 79, so every point except $O$ has order exactly 79. The multiples of $G$ visit all 79 points without repeating, the 79th being $O$. Any other non-$O$ point as $G$ gives the same result.
2. Computing $Q = d \cdot G$ by double-and-add for a random 256-bit $d$ takes about how many point operations?
   - [ ] About $2^{256}$
   - [ ] About $2^{128}$
   - [x] About 380 (about 255 doublings plus about 127 additions)
   - [ ] Exactly 256 additions
   > The work depends only on the number of bits: one doubling per bit, one addition per 1 bit. A random 256-bit number is about half ones, so roughly 255 + 127. $2^{128}$ is the cost in the **other** direction.
3. Why does a compressed public key need only the $x$ coordinate plus one byte?
   - [ ] Because the $y$ coordinate is always 0
   - [x] Because once $x$ is known the curve equation leaves only two options for $y$, and the `02`/`03` prefix says whether it is the even or the odd one
   - [ ] Because $y$ can be computed from the private key
   - [ ] Because Bitcoin only uses $x$ and throws $y$ away
   > $y^2 = x^3 + 7$ fixes the square of $y$, leaving two solutions (one odd, one even modulo $p$). The prefix says which; nodes recover it with $y = \pm(x^3+7)^{(p+1)/4}$ and verify signatures with the full point.
4. What do you get when you add $P = (x, y)$ and $(x, p - y)$?
   - [ ] $(2x, 0)$
   - [ ] $2P$
   - [x] The point at infinity $O$
   - [ ] The midpoint between them
   > $(x, p - y)$ is $(x, -y) = -P$. The line through them is vertical and has no third crossing, so by definition $P + (-P) = O$. $O$ plays the role of zero in this group.
5. Given a public key $Q$ on secp256k1, about how many steps does the best known classical algorithm need to recover the private key?
   - [ ] About $2^{32}$ — a few seconds on one mining rig
   - [ ] About $2^{64}$ — a year in a big data center
   - [x] About $2^{128}$ — far beyond all the computing power on Earth
   - [ ] About $2^{256}$ — every private key must be tried
   > General algorithms like Pollard's rho exploit a birthday-style effect and take the square root of $n \approx 2^{256}$: about $2^{128}$ steps. Much faster than $2^{256}$, but still hopelessly out of reach.
6. When computing $2G$ on the mod-97 curve, the slope is $\lambda = 3/56$. How is “divide by 56” actually done?
   - [ ] Compute 0.0536 and round
   - [ ] Drop the remainder and keep the integer quotient
   - [x] Multiply by 26, the inverse of 56 modulo 97, since $56 \times 26 \equiv 1 \pmod{97}$
   - [ ] You can't divide modulo 97, so you pick another point
   > A finite field has no decimals; “divide by $a$” means “multiply by $a^{-1}$”. So $\lambda = 3 \times 26 = 78$. Because 97 is prime, every number from 1 to 96 has an inverse and the formula always works.

## @further
- [Andrea Corbellini: Elliptic Curve Cryptography, a gentle introduction](https://andrea.corbellini.name/2015/05/17/elliptic-curve-cryptography-a-gentle-introduction/) — a four-part series from real-number pictures to finite fields and discrete logs, beautifully illustrated.
- [SEC 2: Recommended Elliptic Curve Domain Parameters](https://www.secg.org/sec2-v2.pdf) — the original source of secp256k1's parameters.
- [Bitcoin Wiki: Secp256k1](https://en.bitcoin.it/wiki/Secp256k1) — parameters and background for Bitcoin's curve.
- [learnmeabitcoin: Public Key](https://learnmeabitcoin.com/technical/cryptography/public-key/) — compressed and uncompressed key formats with real examples.
- [libsecp256k1](https://github.com/bitcoin-core/secp256k1) — the curve library Bitcoin Core uses; its comments are full of implementation detail.

## @next
You now have a secret number $d$ and a public point $Q = dG$. But owning them is not enough: to spend, you must prove to the whole world that you know $d$ without leaking a single bit of it. The next lesson, [[signatures]], signs Alice's real transaction with ECDSA — and then shows, live, how one badly chosen random number lets anyone compute the private key on the spot.
