// L059-search: contains, indexof, indexof_n, strings.count. Expected outcomes are OPA v1.23.0's.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rego } from '../src/index.js';

const bound = (query, strict = true) => JSON.parse(rego({ query, strict })).map((row) => row.bindings?.x);
const fails = (query) => {
  try {
    rego({ query, strict: true, input: '{"n":1,"a":[1],"z":null}' });
  } catch (e) {
    return `${e.code}: ${e.message}`;
  }
  return 'no error';
};

test('contains, empty needle found', () => {
  assert.deepEqual(bound('x := contains("fireplace", "repl")'), [true]);
  assert.deepEqual(bound('x := contains("abc", "ac")'), [false]);
  assert.deepEqual(bound('x := contains("abc", "")'), [true]);
  assert.deepEqual(bound('x := contains("", "")'), [true]);
  assert.deepEqual(bound('x := contains("", "a")'), [false]);
});

test('indexof answers code point indices, -1 when absent', () => {
  assert.deepEqual(bound('x := indexof("abcdefgh", "cde")'), [2]);
  assert.deepEqual(bound('x := indexof("abcdefgh", "xyz")'), [-1]);
  assert.deepEqual(bound('x := indexof("μx", "x")'), [1]);
  assert.deepEqual(bound('x := indexof("🍧🍨🧁🍰🍮", "🍮")'), [4]);
  assert.deepEqual(bound('x := indexof("aaa", "aa")'), [0]);
  assert.deepEqual(bound('x := indexof("", "a")'), [-1]);
});

test('indexof_n answers every non-overlapping index', () => {
  assert.deepEqual(bound('x := indexof_n("dogcatdogcat", "cat")'), [[3, 9]]);
  assert.deepEqual(bound('x := indexof_n("dogcat", "rabbit")'), [[]]);
  assert.deepEqual(bound('x := indexof_n("😇😀😇😀😇😀", "😀")'), [[1, 3, 5]]);
  assert.deepEqual(bound('x := indexof_n("aaa", "aa")'), [[0]]);
  assert.deepEqual(bound('x := indexof_n("aaaa", "aa")'), [[0, 2]]);
});

test('strings.count, empty needle counts code points plus one', () => {
  assert.deepEqual(bound('x := strings.count("cheese", "e")'), [3]);
  assert.deepEqual(bound('x := strings.count("11111", "11")'), [2]);
  assert.deepEqual(bound('x := strings.count("dummy", "")'), [6]);
  assert.deepEqual(bound('x := strings.count("", "")'), [1]);
  assert.deepEqual(bound('x := strings.count("μ😀", "")'), [3]);
  assert.deepEqual(bound('x := strings.count("", "x")'), [0]);
});

test('empty needle is a builtin error for indexof and indexof_n', () => {
  assert.equal(fails('x := indexof("abc", "")'), 'eval_builtin_error: indexof: empty search character');
  assert.equal(fails('x := indexof_n("", "")'), 'eval_builtin_error: indexof_n: empty search character');
});

test('operand type errors name the operand', () => {
  assert.equal(fails('x := contains(input.n, "a")'), 'eval_type_error: contains: operand 1 must be string but got number');
  assert.equal(fails('x := indexof("a", input.a)'), 'eval_type_error: indexof: operand 2 must be string but got array');
  assert.equal(
    fails('x := strings.count(input.z, "a")'),
    'eval_type_error: strings.count: operand 1 must be string but got null',
  );
});
