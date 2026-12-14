// MOCK MODE: used only when ANTHROPIC_API_KEY is not set (local development and unit tests).
// It is labelled "mock" in every trace and on screen. It is NOT the product's routing logic.
import type { Classification, Composed, RuleCard } from "./schema";

export function mockClassify(q: string): Classification {
  const t = q.toLowerCase();
  const streams: string[] = [];
  if (/grid|electricity|power/.test(t)) streams.push("grid_electricity");
  if (/natural gas|fuel/.test(t)) streams.push("natural_gas_fuel");
  if (/boiler|steam/.test(t)) streams.push("steam_boiler");
  const smr = /reform|smr|partial oxidation/.test(t);
  if (/steel|iron|alumin|cement|urea/.test(t)) {
    return { good: "other_cbam_good", route_id: "other_cbam_good", topics: ["other"], streams_mentioned: [], clarifying_question: null, reason: "MOCK: keyword match for local development only." };
  }
  return {
    good: /ammonia/.test(t) ? "ammonia" : /hydrogen|h2|smr|reform/.test(t) ? "hydrogen" : "unknown",
    route_id: smr ? "h2_steam_reforming" : /electroly/.test(t) ? "h2_water_electrolysis" : /ammonia/.test(t) ? "nh3_haber_bosch_reforming" : "unclear",
    topics: ["boundary"],
    streams_mentioned: streams,
    clarifying_question: smr ? null : "Which production process makes your hydrogen or ammonia (for example steam methane reforming or electrolysis)?",
    reason: "MOCK: keyword match for local development only.",
  };
}

export function mockCompose(_q: string, card: RuleCard, streams: string[]): Composed {
  const s = card.streams.find((x) => streams.includes(x.id)) ?? card.streams[0];
  return {
    answer: `MOCK ANSWER. ${s.name}: ${s.boundary}. ${s.chain}`,
    citations: [{ claim: `${s.name} is ${s.boundary}`, card_field: `streams.${s.id}` }],
    not_covered: [],
  };
}
