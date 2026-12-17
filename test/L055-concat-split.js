// L055-concat-split: concat, split, strings.split_n. Expected outcomes are OPA v1.23.0's.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rego } from '../src/index.js';

const bound = (query) => JSON.parse(rego({ query, strict: true })).map((row) => row.bindings?.x);
const fails = (query) => {
  try {
    rego({ query, strict: true, input: '{"n":1,"a":["x",1]}' });
  } catch (e) {
    return `${e.code}: ${e.message}`;
  }
  return 'no error';
};

test('concat joins arrays and sets of strings', () => {
  assert.deepEqual(bound('x := concat("/", ["", "foo", "bar"])'), ['/foo/bar']);
  assert.deepEqual(bound('x := concat("-", [])'), ['']);
  assert.deepEqual(bound('x := concat("-", {"b", "a"})'), ['a-b']);
  assert.deepEqual(bound('x := concat("", ["f", "o", "o"])'), ['foo']);
});

test('split, empty delimiter answers code points', () => {
  assert.deepEqual(bound('x := split("foo.bar.baz", ".")'), [['foo', 'bar', 'baz']]);
  assert.deepEqual(bound('x := split("", ".")'), [['']]);
  assert.deepEqual(bound('x := split("test", "")'), [['t', 'e', 's', 't']]);
  assert.deepEqual(bound('x := split("", "")'), [[]]);
  assert.deepEqual(bound('x := split("μ😀x", "")'), [['μ', '😀', 'x']]);
  assert.deepEqual(bound('x := split(".a.", ".")'), [['', 'a', '']]);
});

test('strings.split_n keeps first n or last |n| parts', () => {
  assert.deepEqual(bound('x := strings.split_n("a.b.c.d", ".", 2)'), [['a', 'b']]);
  assert.deepEqual(bound('x := strings.split_n("a.b.c.d", ".", 1)'), [['a']]);
  assert.deepEqual(bound('x := strings.split_n("a.b.c.d", ".", 10)'), [['a', 'b', 'c', 'd']]);
  assert.deepEqual(bound('x := strings.split_n("a.b.c.d", ".", 0)'), [[]]);
  assert.deepEqual(bound('x := strings.split_n("a.b.c.d", ".", -2)'), [['c', 'd']]);
  assert.deepEqual(bound('x := strings.split_n("a.b.c.d", ".", -10)'), [['a', 'b', 'c', 'd']]);
  assert.deepEqual(bound('x := strings.split_n("abc", "", 2)'), [['a', 'b']]);
  assert.deepEqual(bound('x := strings.split_n("abc", "", -2)'), [['b', 'c']]);
  assert.deepEqual(bound('x := strings.split_n("", ".", 2)'), [['']]);
});

test('operand errors', () => {
  assert.equal(
    fails('x := strings.split_n("a.b.c", ".", 1.5)'),
    'eval_type_error: strings.split_n: operand 3 must be integer number but got floating-point number',
  );
  assert.equal(
    fails('x := concat("-", input.a)'),
    'eval_type_error: concat: operand 2 must be array of strings but got array containing number',
  );
  assert.equal(fails('x := split(input.n, ".")'), 'eval_type_error: split: operand 1 must be string but got number');
});
