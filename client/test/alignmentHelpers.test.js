// Unit tests for the pure formatting helpers used by the Result, DP Matrix and
// History tabs. They import no React code, so they run with Node's built-in
// test runner and need no client dependencies: `npm test` from client/.
import test from "node:test";
import assert from "node:assert/strict";

import {
  buildMatchLine,
  formatSimilarity,
  getHeatmapColor,
  relativeTime,
} from "../src/utils/alignmentHelpers.js";

test("buildMatchLine marks matches, mismatches and gaps", () => {
  assert.equal(buildMatchLine("AG-TACG", "ACATACG"), "|X ||||");
  assert.equal(buildMatchLine("ACGT", "ACGT"), "||||");
  assert.equal(buildMatchLine("A-C", "AGC"), "| |");
});

test("buildMatchLine treats an overhang as gaps, not mismatches", () => {
  assert.equal(buildMatchLine("ACG", "A"), "|  ");
  assert.equal(buildMatchLine("A", "ACG"), "|  ");
});

test("buildMatchLine tolerates missing input", () => {
  assert.equal(buildMatchLine(), "");
  assert.equal(buildMatchLine("", ""), "");
});

test("getHeatmapColor buckets values between min and max", () => {
  assert.equal(getHeatmapColor(0, 0, 10), "#1e3a8a99");
  assert.equal(getHeatmapColor(3, 0, 10), "#1d4ed899");
  assert.equal(getHeatmapColor(5, 0, 10), "#0891b299");
  assert.equal(getHeatmapColor(7, 0, 10), "#05966999");
  assert.equal(getHeatmapColor(10, 0, 10), "#10b98199");
});

test("getHeatmapColor handles empty cells and flat tables", () => {
  assert.equal(getHeatmapColor(null, 0, 10), "#131827");
  assert.equal(getHeatmapColor(undefined, 0, 10), "#131827");
  assert.equal(getHeatmapColor(4, 4, 4), "#00ff9d66");
});

test("getHeatmapColor ignores non-finite values and bounds", () => {
  assert.equal(getHeatmapColor(Number.NaN, 0, 10), "#131827");
  assert.equal(getHeatmapColor(Infinity, 0, 10), "#131827");
  assert.equal(getHeatmapColor(3, Number.NaN, 10), "#00ff9d66");
});

test("formatSimilarity shows one decimal place", () => {
  assert.equal(formatSimilarity(66.666), "66.7%");
  assert.equal(formatSimilarity(0), "0.0%");
  assert.equal(formatSimilarity(undefined), "0.0%");
  assert.equal(formatSimilarity("50"), "50.0%");
  assert.equal(formatSimilarity("abc"), "0.0%");
  assert.equal(formatSimilarity(Number.NaN), "0.0%");
});

test("relativeTime describes the age of a history entry", () => {
  const ago = (seconds) => new Date(Date.now() - seconds * 1000).toISOString();
  assert.equal(relativeTime(ago(5)), "just now");
  assert.equal(relativeTime(ago(60)), "1 minute ago");
  assert.equal(relativeTime(ago(2 * 3600 + 10)), "2 hours ago");
  assert.equal(relativeTime(ago(3 * 86400)), "3 days ago");
  assert.equal(relativeTime("not a date"), "");
});

test("relativeTime treats slight clock skew as just now and hides far-future dates", () => {
  const ahead = (seconds) => new Date(Date.now() + seconds * 1000).toISOString();
  assert.equal(relativeTime(ahead(20)), "just now");
  assert.equal(relativeTime(ahead(86400)), "");
});
