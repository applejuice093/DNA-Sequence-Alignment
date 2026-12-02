import test from "node:test";
import assert from "node:assert/strict";

import { postJson, requestJson } from "../src/utils/api.js";

const BASE = "http://localhost:5000/api";

function fakeFetch(status, jsonImpl) {
  const calls = [];
  const impl = async (url, options) => {
    calls.push({ url, options });
    return { ok: status >= 200 && status < 300, status, json: jsonImpl };
  };
  return { impl, calls };
}

test("postJson sends JSON and returns the parsed body", async () => {
  const { impl, calls } = fakeFetch(200, async () => ({ score: 3 }));
  const data = await postJson(BASE, "/align", { seqA: "AC" }, "failed", impl);
  assert.deepEqual(data, { score: 3 });
  assert.equal(calls[0].url, `${BASE}/align`);
  assert.equal(calls[0].options.method, "POST");
  assert.equal(calls[0].options.headers["Content-Type"], "application/json");
  assert.equal(calls[0].options.body, '{"seqA":"AC"}');
});

test("postJson surfaces the server's error message", async () => {
  const { impl } = fakeFetch(400, async () => ({ message: "seqA and seqB are required." }));
  await assert.rejects(postJson(BASE, "/align", {}, "failed", impl), /seqA and seqB are required/);
});

test("postJson falls back when the error body has no message", async () => {
  const { impl } = fakeFetch(500, async () => ({}));
  await assert.rejects(postJson(BASE, "/align", {}, "Alignment request failed.", impl), /Alignment request failed/);
});

test("postJson explains network failures", async () => {
  const impl = async () => {
    throw new TypeError("Failed to fetch");
  };
  await assert.rejects(postJson(BASE, "/align", {}, "failed", impl), /Could not reach the API at http:\/\/localhost:5000\/api/);
});

test("postJson reports non-JSON replies with their status", async () => {
  const { impl } = fakeFetch(502, async () => {
    throw new SyntaxError("Unexpected token <");
  });
  await assert.rejects(postJson(BASE, "/align", {}, "failed", impl), /unexpected response \(HTTP 502\)/);
});

test("requestJson sends GET/DELETE without a body or JSON header", async () => {
  const { impl, calls } = fakeFetch(200, async () => []);
  assert.deepEqual(await requestJson(BASE, "/history", {}, "failed", impl), []);
  await requestJson(BASE, "/history/abc", { method: "DELETE" }, "failed", impl);
  assert.deepEqual(calls.map((c) => [c.url, c.options]), [
    [`${BASE}/history`, { method: "GET" }],
    [`${BASE}/history/abc`, { method: "DELETE" }],
  ]);
});
