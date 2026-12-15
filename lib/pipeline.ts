// The request pipeline: classify -> look up route -> compose from card -> guards -> trace.
// Deterministic steps are plain code. The model is called in exactly two places (lib/llm.ts).
import { randomUUID } from "node:crypto";
import { cards, catalog, findRoute } from "./cards";
import { runGuards } from "./guards";
import { classify, compose, MODEL } from "./llm";
import { mockClassify, mockCompose } from "./mock";
import { CLASSIFY_VERSION, COMPOSE_VERSION } from "./prompts";
import { Trace, type Classification, type Composed, type GuardResult } from "./schema";
import pkg from "../package.json";

export const MAX_INPUT_CHARS = 2000;

function statusMessage(label: string, status: string): string {
  const live = catalog.routes.filter((r) => r.status === "live").map((r) => r.label).join("; ");
  const why =
    status === "in_review" ? "its rule card is written and in review"
    : status === "coming" ? "its rule card is not written yet"
    : "it is outside version 1";
  return `That route (${label}) is not live yet: ${why}. Live today: ${live}.`;
}

export async function ask(input: string): Promise<Trace> {
  const t0 = Date.now();
  const mode: "live" | "mock" = process.env.ANTHROPIC_API_KEY ? "live" : "mock";
  const question = input.trim().slice(0, MAX_INPUT_CHARS);
  let classification: Classification | null = null;
  let composed: Composed | null = null;
  let guards: GuardResult[] = [];
  let outcome: Trace["outcome"] = "error";
  let shown = "Something went wrong. Nothing was stored. Please try again.";
  let routeInfo: Trace["route"] = null;
  let cardInfo: Trace["card"] = null;

  try {
    classification = mode === "live" ? await classify(question) : mockClassify(question);
    const route = findRoute(classification.route_id);

    if (classification.route_id === "other_cbam_good") {
      outcome = "not_covered_yet";
      shown = "That is a CBAM good, but this tool does not cover it yet. Today it covers hydrogen made by steam reforming; ammonia is coming (see the route list above). If you need it, tell us with the feedback form below: it decides what we build next.";
    } else if (classification.good === "ammonia" && !route) {
      // Decided in code (Nicole 2026-12-14): an ammonia question with no process named is not a clarify;
      // no ammonia route is live, so say so instead of asking which one.
      outcome = "route_not_live";
      shown = statusMessage("Ammonia", "coming");
    } else if (classification.route_id === "out_of_scope") {
      outcome = "out_of_scope";
      shown = "This tool answers questions about how CBAM counts embedded emissions for hydrogen and ammonia. That question looks outside it.";
    } else if (!route) {
      outcome = "clarify";
      shown = classification.clarifying_question ?? "Which production process makes your hydrogen or ammonia?";
    } else {
      routeInfo = { id: route.id, label: route.label, section: route.section, status: route.status };
      const card = cards[route.id];
      if (route.status !== "live" || !card) {
        outcome = "route_not_live";
        shown = statusMessage(route.label, route.status);
      } else {
        cardInfo = { id: card.id, version: card.version, status: card.status };
        composed = mode === "live" ? await compose(question, card) : mockCompose(question, card, classification.streams_mentioned);
        guards = runGuards(composed, card, classification.streams_mentioned);
        if (guards.every((g) => g.passed)) {
          outcome = "answered";
          shown = composed.answer;
        } else {
          outcome = "blocked_by_guard";
          shown = "The answer failed an automatic check, so it is not shown. The rule card sections for this route are listed in the trace panel. See the guard results for what failed.";
        }
      }
    }
  } catch (err) {
    outcome = "error";
    guards.push({ name: "pipeline", passed: false, detail: err instanceof Error ? err.message.slice(0, 300) : "Unknown error" });
  }

  return Trace.parse({
    trace_id: randomUUID(),
    created_at: new Date().toISOString(),
    app_version: pkg.version,
    rules_version: catalog.rules_version,
    mode,
    model: mode === "live" ? MODEL : null,
    prompt_versions: { classify: CLASSIFY_VERSION, compose: COMPOSE_VERSION },
    input: question,
    classification,
    route: routeInfo,
    card: cardInfo,
    composed,
    guards,
    outcome,
    shown_to_user: shown,
    duration_ms: Date.now() - t0,
  });
}
