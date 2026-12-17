// L059-search: contains, indexof, indexof_n, strings.count (code point indices). Its row is in DESIGN.md "Leaves".
//
// OPA v1.23.0 (topdown/strings.go) over Go's strings package: contains is strings.Contains (an empty
// needle is found); indexof and indexof_n refuse an empty needle with the builtin error
// "empty search character", else answer the code point index (or every non-overlapping one, in
// order) of the needle, -1 or [] when it does not occur; strings.count is strings.Count, which
// counts non-overlapping occurrences and answers the code point count plus one for an empty needle.

import { num } from '../core/number.js';
import { builtinError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf } from '../core/value.js';

function operands(name, [a, b]) {
  operandOf(name, 1, a, 'string');
  operandOf(name, 2, b, 'string');
  return [a, b];
}

function needle(name, args) {
  const [a, b] = operands(name, args);
  if (b === '') throw builtinError(name, 'empty search character');
  return [a, b];
}

const codePoints = (s) => [...s].length;

function contains(args) {
  const [a, b] = operands('contains', args);
  return a.includes(b);
}

function indexof(args) {
  const [a, b] = needle('indexof', args);
  const at = a.indexOf(b);
  return num(at === -1 ? -1 : codePoints(a.slice(0, at)));
}

function indexofN(args) {
  const [a, b] = needle('indexof_n', args);
  const out = [];
  let from = 0;
  for (;;) {
    const at = a.indexOf(b, from);
    if (at === -1) return arrayOf(out);
    out.push(num(codePoints(a.slice(0, at))));
    from = at + b.length;
  }
}

function count(args) {
  const [a, b] = operands('strings.count', args);
  if (b === '') return num(codePoints(a) + 1);
  let n = 0;
  let from = 0;
  for (;;) {
    const at = a.indexOf(b, from);
    if (at === -1) return num(n);
    n += 1;
    from = at + b.length;
  }
}

defineBuiltin('contains', { fn: contains });
defineBuiltin('indexof', { fn: indexof });
defineBuiltin('indexof_n', { fn: indexofN });
defineBuiltin('strings.count', { fn: count });
