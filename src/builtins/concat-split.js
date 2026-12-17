// L055-concat-split: concat, split, strings.split_n. Its row is in DESIGN.md "Leaves".
//
// OPA v1.23.0 (topdown/strings.go): concat joins an array or a set of strings with a delimiter (a
// set in compare order, as every enumeration here); split is Go's strings.Split, so an empty
// delimiter answers the code points (none for the empty string) and a delimiter at either end
// leaves an empty part. strings.split_n splits whole, then keeps the first n parts for a positive
// n, the last |n| for a negative one, and none for zero; n goes through IntOperand, so a number
// that is not a 64-bit integer is "must be integer number but got floating-point number".

import { toBigInt } from '../core/number.js';
import { operandElementError, operandError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf, isArray, isString } from '../core/value.js';

const MIN_INT = -(2n ** 63n);
const MAX_INT = 2n ** 63n - 1n;

function concat([delim, coll]) {
  operandOf('concat', 1, delim, 'string');
  operandOf('concat', 2, coll, 'array', 'set');
  const items = isArray(coll) ? coll : coll.values();
  for (const item of items) {
    if (!isString(item)) throw operandElementError('concat', 2, coll, item, 'string');
  }
  return items.join(delim);
}

function parts(s, delim) {
  return delim === '' ? [...s] : s.split(delim);
}

function split([s, delim]) {
  operandOf('split', 1, s, 'string');
  operandOf('split', 2, delim, 'string');
  return arrayOf(parts(s, delim));
}

function splitN([s, delim, n]) {
  operandOf('strings.split_n', 1, s, 'string');
  operandOf('strings.split_n', 2, delim, 'string');
  operandOf('strings.split_n', 3, n, 'number');
  const count = toBigInt(n);
  if (count === null || count < MIN_INT || count > MAX_INT) {
    throw operandError('strings.split_n', 3, 'must be integer number but got floating-point number');
  }
  const all = parts(s, delim);
  if (count === 0n) return arrayOf([]);
  if (count > 0n) return arrayOf(all.slice(0, Number(count > BigInt(all.length) ? all.length : count)));
  const keep = -count > BigInt(all.length) ? all.length : Number(-count);
  return arrayOf(all.slice(all.length - keep));
}

defineBuiltin('concat', { fn: concat });
defineBuiltin('split', { fn: split });
defineBuiltin('strings.split_n', { fn: splitN });
