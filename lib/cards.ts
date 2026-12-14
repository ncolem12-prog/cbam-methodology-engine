// Loads and validates the catalog and approved rule cards. Cards are static JSON in /content,
// imported at build time so the deployed app can never serve an unvalidated card.
import catalogJson from "../content/catalog.json";
import card01Json from "../content/cards/card-01-hydrogen-steam-reforming.json";
import { Catalog, RuleCard } from "./schema";

export const catalog: Catalog = Catalog.parse(catalogJson);

const cardFiles: Record<string, unknown> = {
  "card-01-hydrogen-steam-reforming.json": card01Json,
};

export const cards: Record<string, RuleCard> = {};
for (const route of catalog.routes) {
  if (route.status !== "live") continue;
  if (!route.card || !(route.card in cardFiles)) {
    throw new Error(`Live route ${route.id} has no card file`);
  }
  const card = RuleCard.parse(cardFiles[route.card]);
  if (card.status !== "approved") throw new Error(`Live route ${route.id} uses a card that is not approved`);
  if (card.route_id !== route.id) throw new Error(`Card ${card.id} route_id does not match ${route.id}`);
  cards[route.id] = card;
}

export function findRoute(id: string) {
  return catalog.routes.find((r) => r.id === id) ?? null;
}

// Resolve a dotted card path like "streams.grid_electricity" or "caveats.type_order" to its text.
export function resolveField(card: RuleCard, path: string): string | null {
  const [section, id] = path.split(".");
  if (section === "chain") {
    const step = card.chain.find((s) => `step${s.step}` === id || String(s.step) === id);
    return step ? `${step.equation}${step.formula ? ` (${step.formula})` : ""}: ${step.text}` : null;
  }
  const list = (card as unknown as Record<string, unknown>)[section];
  if (!Array.isArray(list)) return null;
  const item = (list as Array<Record<string, unknown>>).find((x) => x.id === id);
  if (!item) return null;
  return JSON.stringify(item);
}

// Source references for a card field, for display next to citations.
export function sourcesForField(card: RuleCard, path: string) {
  const [section, id] = path.split(".");
  let keys: string[] = [];
  if (section === "chain") {
    keys = card.chain.find((s) => `step${s.step}` === id || String(s.step) === id)?.src ?? [];
  } else {
    const list = (card as unknown as Record<string, unknown>)[section];
    if (Array.isArray(list)) {
      keys = ((list as Array<{ id: string; src?: string[] }>).find((x) => x.id === id)?.src) ?? [];
    }
  }
  return keys.map((k) => ({ key: k, ...card.sources[k] }));
}
