import test from "node:test";
import assert from "node:assert/strict";

import { MAX_LEN, cleanSequence, isValidSequence } from "../src/utils/sequence.js";

test("cleanSequence upper-cases and strips whitespace", () => {
  assert.equal(cleanSequence(" acgt\nacgt "), "ACGTACGT");
  assert.equal(cleanSequence(undefined), "");
});

test("cleanSequence caps the length after removing whitespace", () => {
  const wrapped = "ACGTACGTAC\nACGTACGTAC\nGG";
  assert.equal(cleanSequence(wrapped), "ACGTACGTACACGTACGTAC");
  assert.equal(cleanSequence(wrapped).length, MAX_LEN);
});

test("isValidSequence accepts DNA/RNA letters only", () => {
  assert.equal(isValidSequence("ACGTU"), true);
  assert.equal(isValidSequence(""), true);
  assert.equal(isValidSequence("ACGN"), false);
  assert.equal(isValidSequence("acgt"), false); // callers clean first
});
