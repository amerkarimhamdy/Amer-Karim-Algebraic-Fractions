(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AlgFrac = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function near(a, b) { return Math.abs(a - b) < 1e-9; }

  // a x^2 + b x + c with whole roots
  function factor(a, b, c) {
    num(a, 'معامل x²'); num(b, 'معامل x'); num(c, 'الحد المطلق');
    if (a === 0) throw new Error('المعامل لازم يكون مختلف عن صفر، وإلا مش كثيرة حدود من الدرجة التانية');
    var disc = b * b - 4 * a * c;
    if (disc < 0) throw new Error('المميز سالب، فمفيش جذور حقيقية');
    var s = Math.sqrt(disc);
    if (!near(s, Math.round(s))) throw new Error('الجذور مش أعداد صحيحة، فالتجزيب مش هيطلع بسيط');
    var r1 = (-b + s) / (2 * a), r2 = (-b - s) / (2 * a);
    if (!near(r1, Math.round(r1)) || !near(r2, Math.round(r2))) {
      throw new Error('الجذور مش أعداد صحيحة، فالتجزيب مش هيطلع بسيط');
    }
    r1 = Math.round(r1); r2 = Math.round(r2);
    return { a: a, roots: [r1, r2].sort(function (x, y) { return x - y; }), discriminant: disc };
  }

  function factorText(a, root) {
    if (a === 1) return '(x ' + (root > 0 ? '- ' + root : '+ ' + (-root)) + ')';
    return '(' + a + 'x ' + (root > 0 ? '- ' + (a * root) : '+ ' + (-a * root)) + ')';
  }

  // (n2 x^2 + n1 x + n0) / (d2 x^2 + d1 x + d0) reduced
  function simplify(numTop, numMid, numConst, denTop, denMid, denConst) {
    var top = factor(numTop, numMid, numConst);
    var bottom = factor(denTop, denMid, denConst);
    var excluded = [];
    bottom.roots.forEach(function (r) { if (excluded.indexOf(r) < 0) excluded.push(r); });
    var cancel = null, i, j;
    for (i = 0; i < top.roots.length && cancel === null; i++) {
      for (j = 0; j < bottom.roots.length; j++) {
        if (top.roots[i] === bottom.roots[j]) { cancel = top.roots[i]; break; }
      }
    }
    if (cancel === null) {
      return {
        cancelled: false,
        topRoots: top.roots,
        bottomRoots: bottom.roots,
        excluded: excluded.sort(function (x, y) { return x - y; }),
        topText: factorText(top.a, top.roots[0]) + factorText(1, top.roots[1]),
        bottomText: factorText(bottom.a, bottom.roots[0]) + factorText(1, bottom.roots[1])
      };
    }
    var topLeft = top.roots.filter(function (r, k) { return !(r === cancel && k === top.roots.indexOf(cancel)); });
    var bottomLeft = bottom.roots.filter(function (r, k) { return !(r === cancel && k === bottom.roots.indexOf(cancel)); });
    var topA = top.a / 1, bottomA = bottom.a / 1;
    return {
      cancelled: true,
      cancelledRoot: cancel,
      topRoots: top.roots,
      bottomRoots: bottom.roots,
      excluded: excluded.sort(function (x, y) { return x - y; }),
      topText: factorText(top.a, top.roots[0]) + factorText(1, top.roots[1]),
      bottomText: factorText(bottom.a, bottom.roots[0]) + factorText(1, bottom.roots[1]),
      reducedTop: topLeft,
      reducedBottom: bottomLeft,
      reducedText: factorText(topA, topLeft[0]) + ' / ' + factorText(bottomA, bottomLeft[0])
    };
  }

  // the value of the fraction at a point, refusing a point that makes the bottom zero
  function valueAt(numTop, numMid, numConst, denTop, denMid, denConst, x) {
    num(x, 'قيمة x');
    var top = numTop * x * x + numMid * x + numConst;
    var bottom = denTop * x * x + denMid * x + denConst;
    if (bottom === 0) throw new Error('عند x = ' + x + ' المقام بيبقى صفر، فالكسر مش معرّف');
    return { value: top / bottom, top: top, bottom: bottom };
  }

  return { factor: factor, simplify: simplify, valueAt: valueAt };
}));
