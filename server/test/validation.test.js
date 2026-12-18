// Unit tests for request-body validation helpers.
const test = require("node:test");
const assert = require("node:assert/strict");

const { readAlgorithm, readSequences, readScoring, DEFAULT_SCORING } = require("../routes/validation");

test("readScoring falls back to defaults for missing values", () => {
  assert.deepEqual(readScoring({}), { scoring: DEFAULT_SCORING, error: null });
  assert.deepEqual(readScoring({ match: "", gap: null }).scoring, DEFAULT_SCORING);
});

test("readScoring accepts numeric strings", () => {
  assert.deepEqual(readScoring({ match: "2", mismatch: "-3", gap: "-1" }), {
    scoring: { match: 2, mismatch: -3, gap: -1 },
    error: null,
  });
});

test("readScoring rejects out-of-range values", () => {
  assert.match(readScoring({ match: 1e300 }).error, /match must be between/);
  assert.match(readScoring({ mismatch: -101 }).error, /mismatch must be between/);
});

test("readScoring rejects a positive gap penalty", () => {
  assert.match(readScoring({ gap: 1 }).error, /gap must be zero or negative/);
  assert.equal(readScoring({ gap: 0 }).error, null);
});

test("readSequences accepts mixed case and surrounding whitespace", () => {
  assert.deepEqual(readSequences({ seqA: " gatTaca ", seqB: "acgu" }), {
    seqA: "GATTACA",
    seqB: "ACGU",
    error: null,
  });
});

test("readSequences accepts sequences wrapped across lines (FASTA style)", () => {
  const { seqA, seqB, error } = readSequences({ seqA: "GATT\r\nACA", seqB: "ac gu" });
  assert.equal(error, null);
  assert.equal(seqA, "GATTACA");
  assert.equal(seqB, "ACGU");
});

test("readSequences checks the length after whitespace is removed", () => {
  assert.equal(readSequences({ seqA: `${"A ".repeat(100)}`, seqB: "A" }).error, null);
  assert.match(readSequences({ seqA: "A".repeat(101), seqB: "A" }).error, /at most 100/);
});

test("readAlgorithm normalises case and whitespace", () => {
  assert.deepEqual(readAlgorithm({ algorithm: " Global " }), { algorithm: "global", error: null });
  assert.deepEqual(readAlgorithm({ algorithm: "LOCAL" }), { algorithm: "local", error: null });
});

test("readAlgorithm rejects missing, non-string and unknown values", () => {
  for (const algorithm of [undefined, 1, ["global"], "semi-global"]) {
    assert.match(readAlgorithm({ algorithm }).error, /global' or 'local/);
  }
});

test("readSequences rejects non-string sequences instead of coercing them", () => {
  assert.equal(readSequences({ seqA: ["ACGT"], seqB: "ACGT" }).error, "seqA must be a string.");
  assert.equal(readSequences({ seqA: "ACGT", seqB: 1234 }).error, "seqB must be a string.");
  assert.equal(readSequences({ seqA: { toString: () => "ACGT" }, seqB: "ACGT" }).error, "seqA must be a string.");
  // Missing values keep the existing "required" message.
  assert.equal(readSequences({ seqA: null, seqB: "ACGT" }).error, "seqA and seqB are required.");
});

test("readScoring rejects booleans, arrays and blank strings", () => {
  assert.equal(readScoring({ match: true }).error, "match must be a number.");
  assert.equal(readScoring({ mismatch: [2] }).error, "mismatch must be a number.");
  assert.equal(readScoring({ gap: false }).error, "gap must be a number.");
  assert.equal(readScoring({ match: "   " }).error, "match must be a number.");
  // Numeric strings and plain numbers still work.
  assert.equal(readScoring({ gap: " -2 " }).scoring.gap, -2);
  assert.equal(readScoring({ match: 3 }).scoring.match, 3);
});
