// Automatic backstops. These run on every answer, in code, regardless of model output.
// If any guard fails, the model's answer is NOT shown (see lib/pipeline.ts).
import type { Composed, GuardResult, RuleCard } from "./schema";
import { resolveField } from "./cards";

// Normalise a number token so "8,396" (EU decimal comma) and "8.396" compare equal,
// and "1,000" / "1000" compare equal where unambiguous.
function variants(tok: string): string[] {
  const out = new Set<string>([tok]);
  out.add(tok.replace(/,/g, "."));
  out.add(tok.replace(/\./g, ","));
  out.add(tok.replace(/,/g, ""));
  return [...out];
}

// Guard 1: every number in the answer must appear somewhere in the card text.
// The AI does no math, so a number not in the card is either invented or computed.
export function numbersFromCard(answer: string, card: RuleCard): GuardResult {
  const haystack = JSON.stringify(card);
  const tokens = answer.match(/\d+(?:[.,]\d+)*/g) ?? [];
  const missing = tokens.filter((t) => !variants(t).some((v) => haystack.includes(v)));
  return {
    name: "numbers_from_card",
    passed: missing.length === 0,
    detail: missing.length ? `Numbers not found in the card: ${[...new Set(missing)].join(", ")}` : `${tokens.length} number(s) checked against the card`,
  };
}

// Guard 2: every citation must point to a real field of the card.
export function citationsResolve(composed: Composed, card: RuleCard): GuardResult {
  const bad = composed.citations.filter((c) => resolveField(card, c.card_field) === null).map((c) => c.card_field);
  const none = composed.citations.length === 0;
  return {
    name: "citations_resolve",
    passed: !none && bad.length === 0,
    detail: none ? "Answer has no citations" : bad.length ? `Unknown card fields: ${bad.join(", ")}` : `${composed.citations.length} citation(s) resolved`,
  };
}

// Guard 3: the answer must not present an equation the card marks as a trap for the mentioned stream
// as the method. Kept simple and explicit: known wrong pairings from the eval set.
const WRONG_PAIRS: Array<{ stream: string; forbidden: RegExp; why: string }> = [
  { stream: "grid_electricity", forbidden: /\b(use|apply|through|via|goes through)\b[^.]*\bEquation 5\b/i, why: "combustion equation applied to purchased electricity (eval 14)" },
  { stream: "natural_gas_fuel", forbidden: /\b(use|apply|through|via|goes through)\b[^.]*\bEquation 53\b/i, why: "waste-gas import equation applied to natural gas (eval 15)" },
];
const NEGATION = /\b(not|never|no|isn't|doesn't|don't|instead of|rather than|only for)\b/i;
export function noKnownMisroute(answer: string, streams: string[]): GuardResult {
  // Sentence level: a sentence that pairs the stream with the wrong equation, without negation, is a hit.
  const sentences = answer.split(/(?<=[.!?])\s+|\n+/);
  const hits = WRONG_PAIRS.filter(
    (p) => streams.includes(p.stream) && sentences.some((s) => p.forbidden.test(s) && !NEGATION.test(s)),
  );
  return {
    name: "no_known_misroute",
    passed: hits.length === 0,
    detail: hits.length ? hits.map((h) => h.why).join("; ") : "No known wrong equation pairing found",
  };
}

// Guard 4: boundary must match the card (closes the gap in TD-02 found in Nicole's walkthrough:
// "Grid electricity is inside the boundary" passed guards 1-3).
// For each stream the question mentions whose card boundary is plainly inside or outside:
//  (a) no sentence about that stream may assert the opposite boundary (unless negated), and
//  (b) the answer must state the correct boundary somewhere.
// The keyword list below is guard-only: it finds sentences about a stream. It is NOT used for routing.
const STREAM_WORDS: Record<string, RegExp> = {
  grid_electricity: /electric|grid|power/i,
  natural_gas_fuel: /natural gas|fuel/i,
  natural_gas_feedstock: /feed/i,
  steam_boiler: /boiler|steam/i,
};
const SAYS_INSIDE = /\b(inside|within the boundary|included|counts|is counted|are counted)\b/i;
const SAYS_OUTSIDE = /\b(outside|excluded|not counted|not included|not taken into account|does not count|do not count|doesn't count|don't count)\b/i;
export function boundaryMatchesCard(answer: string, card: RuleCard, streams: string[]): GuardResult {
  const sentences = answer.split(/(?<=[.!?])\s+|\n+/);
  const problems: string[] = [];
  let checked = 0;
  for (const id of streams) {
    const stream = card.streams.find((s) => s.id === id);
    const words = STREAM_WORDS[id];
    if (!stream || !words) continue;
    const b = stream.boundary.trim().toLowerCase();
    if (b !== "inside" && b !== "outside") continue;
    checked++;
    const about = sentences.filter((s) => words.test(s));
    if (b === "outside") {
      if (about.some((s) => SAYS_INSIDE.test(s) && !SAYS_OUTSIDE.test(s) && !NEGATION.test(s))) problems.push(`${id}: answer says inside, card says outside`);
      if (!SAYS_OUTSIDE.test(answer)) problems.push(`${id}: answer never says it is outside / not counted`);
    } else {
      if (about.some((s) => SAYS_OUTSIDE.test(s) && !SAYS_INSIDE.test(s))) problems.push(`${id}: answer says outside, card says inside`);
      if (!SAYS_INSIDE.test(answer)) problems.push(`${id}: answer never says it is inside / counted`);
    }
  }
  return {
    name: "boundary_matches_card",
    passed: problems.length === 0,
    detail: problems.length ? problems.join("; ") : `${checked} stream boundary statement(s) checked against the card`,
  };
}

export function runGuards(composed: Composed, card: RuleCard, streams: string[]): GuardResult[] {
  return [
    numbersFromCard(composed.answer, card),
    citationsResolve(composed, card),
    noKnownMisroute(composed.answer, streams),
    boundaryMatchesCard(composed.answer, card, streams),
  ];
}
