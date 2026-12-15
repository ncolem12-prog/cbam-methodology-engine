// Integration test in mock mode (no API key): the whole pipeline produces a valid trace for each outcome.
import { test } from "node:test";
import assert from "node:assert/strict";
// Mode is decided per request from ANTHROPIC_API_KEY; tests run without it.
delete process.env.ANTHROPIC_API_KEY;
import { ask } from "../lib/pipeline";

test("live route answers with a full trace", async () => {
  const t = await ask("We run a steam methane reformer and buy grid electricity. Does it count?");
  assert.equal(t.mode, "mock");
  assert.equal(t.route?.id, "h2_steam_reforming");
  assert.equal(t.card?.id, "card-01");
  assert.ok(["answered", "blocked_by_guard"].includes(t.outcome));
  assert.ok(t.guards.length === 4);
});

test("route that is not live returns a status message, not an answer", async () => {
  const t = await ask("How do I count emissions for electrolysis hydrogen?");
  assert.equal(t.outcome, "route_not_live");
  assert.equal(t.composed, null);
});

test("another CBAM good gets 'not covered yet', not 'out of scope'", async () => {
  const t = await ask("How do I report embedded emissions for our steel exports?");
  assert.equal(t.outcome, "not_covered_yet");
  assert.match(t.shown_to_user, /feedback/);
});

test("unclear question asks for clarification", async () => {
  const t = await ask("What equation do I use?");
  assert.equal(t.outcome, "clarify");
});

test("ammonia with no process named says 'not live', not clarify (decided in code)", async () => {
  const t = await ask("Is the ammonia we make compliant?");
  assert.equal(t.outcome, "route_not_live");
  assert.match(t.shown_to_user, /Ammonia/);
});
