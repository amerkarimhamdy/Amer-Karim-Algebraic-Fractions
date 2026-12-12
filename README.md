# Amer Karim · Algebraic Fractions

Factoring the top and the bottom of an algebraic fraction, cancelling the common factor, and the values of `x` that stay excluded. In Arabic.

**Live:** https://amerkarimhamdy.github.io/Amer-Karim-Algebraic-Fractions/

## What it does

1. **The fraction.** Six coefficients: `(a x² + b x + c) / (d x² + e x + f)`. Both quadratics are factored with whole roots, and the page shows the factors, the common factor if there is one, and the excluded values.
2. **The reduced form.** After the common factor is cancelled, the simplest form is printed beside the roots of the top and of the bottom.
3. **The value at a point.** The top, the bottom and the quotient at any `x`, with the point refused if it zeroes the bottom.

The point the page exists for: `(x² - 9)/(x² + 2x - 3)` cancels to `(x - 3)/(x - 1)`, and `x = -3` stays excluded even though the reduced fraction would happily take it.

Refused in Arabic: a zero leading coefficient, a negative discriminant, roots that are not whole numbers (so the factoring would not come out simple), a point that zeroes the bottom, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
AlgFrac.factor(1, 0, -4).roots                      // [-2, 2]
AlgFrac.simplify(1, 0, -9, 1, 2, -3).reducedText    // '(x - 3) / (x - 1)'
AlgFrac.simplify(1, 0, -9, 1, 2, -3).excluded        // [-3, 1]
AlgFrac.valueAt(1, 0, -9, 1, 2, -3, 4).value         // 7/21
```

## Tests

```bash
npm test
```

The 11 tests cover the factoring with whole roots, a fraction with nothing in common, a common factor cancelled with its root still excluded, the excluded values coming from the original bottom, a negative root printed as a plus, the value at a point, a point that zeroes the bottom, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without taking a square root itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
