// Unit tests: the automatic backstops. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { cards } from "../lib/cards";
import { boundaryMatchesCard, citationsResolve, noKnownMisroute, numbersFromCard } from "../lib/guards";

const card = cards["h2_steam_reforming"];

test("numbers_from_card passes for numbers in the card, including EU decimal commas", () => {
  assert.equal(numbersFromCard("The default is 26.64 and the factor is 56,1.", card).passed, true);
  assert.equal(numbersFromCard("The example gives 8.396.", card).passed, false); // golden case kept out of the card (Nicole 2026-12-13)
  assert.equal(numbersFromCard("Use 56.1 t CO2/TJ, Annex I 3.6.2.1, Equation 55.", card).passed, true);
});

test("numbers_from_card blocks invented or computed numbers (eval 18 rounding, any math)", () => {
  assert.equal(numbersFromCard("Your plant emits 9.12 t per tonne.", card).passed, false);
  assert.equal(numbersFromCard("800 x 62.3 = 49840", card).passed, false);
});

test("citations_resolve requires at least one real card field", () => {
  assert.equal(citationsResolve({ answer: "x", citations: [], not_covered: [] }, card).passed, false);
  assert.equal(citationsResolve({ answer: "x", citations: [{ claim: "c", card_field: "streams.nope" }], not_covered: [] }, card).passed, false);
  assert.equal(citationsResolve({ answer: "x", citations: [{ claim: "c", card_field: "streams.grid_electricity" }], not_covered: [] }, card).passed, true);
});

test("no_known_misroute catches eval 14 and 15 pairings but allows negations", () => {
  assert.equal(noKnownMisroute("Grid electricity goes through Equation 5.", ["grid_electricity"]).passed, false);
  assert.equal(noKnownMisroute("Do not use Equation 5 for grid electricity; it is outside the boundary.", ["grid_electricity"]).passed, true);
  assert.equal(noKnownMisroute("For the furnace gas, use Equation 53.", ["natural_gas_fuel"]).passed, false);
  assert.equal(noKnownMisroute("Equation 53 is only for imported waste gas, so it does not apply.", ["natural_gas_fuel"]).passed, true);
});

test("boundary_matches_card (check 4): Nicole's walkthrough example is blocked", () => {
  const bad = "Grid electricity is inside the boundary for SMR hydrogen.";
  assert.equal(boundaryMatchesCard(bad, card, ["grid_electricity"]).passed, false);
  const good = "Grid electricity is outside the boundary for hydrogen: it is an indirect emission and is not counted.";
  assert.equal(boundaryMatchesCard(good, card, ["grid_electricity"]).passed, true);
  const silent = "Electricity is covered by Article 3(2).";
  assert.equal(boundaryMatchesCard(silent, card, ["grid_electricity"]).passed, false); // must say outside
});

test("boundary_matches_card: inside streams must be called inside, not outside", () => {
  assert.equal(boundaryMatchesCard("Natural gas burned in the furnace is outside the boundary.", card, ["natural_gas_fuel"]).passed, false);
  assert.equal(boundaryMatchesCard("Natural gas burned in the furnace is inside the boundary and goes through Equation 6 then Equation 5.", card, ["natural_gas_fuel"]).passed, true);
  assert.equal(boundaryMatchesCard("Anything at all.", card, ["purification_offgas"]).passed, true); // not checked by guard 4 (eval 16 covers it)
});
