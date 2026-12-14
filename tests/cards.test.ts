// Unit tests: data integrity. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { cards, catalog, resolveField, sourcesForField } from "../lib/cards";

test("every live route has an approved card that matches its id", () => {
  const live = catalog.routes.filter((r) => r.status === "live");
  assert.ok(live.length >= 1);
  for (const r of live) {
    assert.equal(cards[r.id].route_id, r.id);
    assert.equal(cards[r.id].status, "approved");
  }
});

test("no Tier 3 source is ever referenced", () => {
  for (const c of Object.values(cards)) for (const s of Object.values(c.sources)) assert.ok(s.tier === 1 || s.tier === 2);
});

test("card 01 core facts (regression: errors made during the build)", () => {
  const c = cards["h2_steam_reforming"];
  const scope = JSON.stringify(c.scope);
  assert.match(scope, /Article 3\(2\)|act_art3/); // was miscited as Art. 4(2) once
  assert.equal(c.sources.act_art3.ref, "Article 3(2)");
  const grid = c.streams.find((s) => s.id === "grid_electricity")!;
  assert.equal(grid.boundary, "outside");
  const ng = c.streams.find((s) => s.id === "natural_gas_fuel")!;
  assert.equal(ng.boundary, "inside");
  assert.match(ng.trap, /Equation 53/);
});

test("resolveField and sourcesForField work for each section type", () => {
  const c = cards["h2_steam_reforming"];
  assert.ok(resolveField(c, "streams.grid_electricity"));
  assert.ok(resolveField(c, "caveats.type_order"));
  assert.ok(resolveField(c, "chain.step4"));
  assert.equal(resolveField(c, "streams.does_not_exist"), null);
  assert.ok(sourcesForField(c, "chain.step4").length > 0);
});

test("card 01 v1.1.0 review fixes (Nicole 2026-12-13)", () => {
  const c = cards["h2_steam_reforming"];
  assert.equal(c.streams.find((s) => s.id === "steam_boiler")!.confidence, "likely");
  assert.ok(c.streams.every((s) => !s.aliases || s.aliases.length === 0));
  assert.ok(!c.caveats.some((x) => x.id === "worked_example"));
  assert.ok(!JSON.stringify(c).includes("8.396") && !JSON.stringify(c).includes("8,396"));
  assert.equal(c.caveats.find((x) => x.id === "us_default")!.as_of, "December 2026");
  assert.ok(c.data_to_monitor.some((x) => x.id === "electricity_produced"));
  assert.ok(c.chain.every((s) => s.formula));
});
