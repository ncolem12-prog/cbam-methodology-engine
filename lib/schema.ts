// Schemas for every data object in the system. See docs/03-data-model.md.
// Validated at load time (cards, catalog) and at run time (model outputs, traces).
import { z } from "zod";

export const Confidence = z.enum(["certain", "likely", "guessing"]);

export const SourceRef = z.object({
  doc: z.string(),
  ref: z.string(),
  page: z.number().int().positive().nullable(),
  tier: z.union([z.literal(1), z.literal(2)]), // Tier 3 sources are never shown to users
});

const Item = z.object({
  id: z.string(),
  text: z.string(),
  src: z.array(z.string()).min(1),
  confidence: Confidence.optional(),
  unit: z.string().optional(), // data_to_monitor
  how: z.string().optional(), // data_to_monitor
  as_of: z.string().optional(), // values that can go stale (e.g. Commission default values)
});

export const Stream = z.object({
  id: z.string(),
  name: z.string(),
  aliases: z.array(z.string()).optional(), // cut in v1.1.0 (Nicole 2026-12-13); may return from user feedback
  boundary: z.string(),
  chain: z.string(),
  trap: z.string(),
  src: z.array(z.string()).min(1),
  confidence: Confidence,
  note: z.string().optional(),
  evals: z.array(z.number().int()).optional(),
});

export const ChainStep = z.object({
  step: z.number().int().positive(),
  equation: z.string(),
  formula: z.string().optional(), // symbol form, shown next to the plain-words text
  text: z.string(),
  src: z.array(z.string()).min(1),
});

export const RuleCard = z
  .object({
    id: z.string(),
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    status: z.enum(["approved", "draft"]),
    approved_by: z.string().optional(),
    approved_on: z.string().optional(),
    route_id: z.string(),
    title: z.string(),
    sources: z.record(z.string(), SourceRef),
    scope: z.array(Item),
    streams: z.array(Stream),
    chain: z.array(ChainStep),
    data_to_monitor: z.array(Item),
    caveats: z.array(Item),
    not_covered: z.array(z.string()),
    evals: z.array(z.number().int()).optional(),
    as_of: z.string().optional(),
  })
  .superRefine((card, ctx) => {
    // Every citation key used anywhere in the card must exist in card.sources.
    const keys = new Set(Object.keys(card.sources));
    const used: string[] = [
      ...card.scope.flatMap((i) => i.src),
      ...card.streams.flatMap((i) => i.src),
      ...card.chain.flatMap((i) => i.src),
      ...card.data_to_monitor.flatMap((i) => i.src),
      ...card.caveats.flatMap((i) => i.src),
    ];
    for (const k of used) {
      if (!keys.has(k)) ctx.addIssue({ code: "custom", message: `Unknown source key: ${k}` });
    }
  });
export type RuleCard = z.infer<typeof RuleCard>;

export const RouteStatus = z.enum(["live", "in_review", "coming", "not_in_v1"]);
export const Catalog = z.object({
  rules_version: z.string(),
  law: z.string(),
  applies_to: z.string(),
  routes: z.array(
    z.object({
      id: z.string(),
      good: z.enum(["hydrogen", "ammonia"]),
      label: z.string(),
      section: z.string(),
      status: RouteStatus,
      card: z.string().nullable(),
    }),
  ),
});
export type Catalog = z.infer<typeof Catalog>;

export const Topic = z.enum([
  "boundary",
  "emissions_scope",
  "equations",
  "data_to_monitor",
  "standard_values",
  "defaults",
  "verification",
  "other",
]);

// What the model must return when classifying a question.
export const Classification = z.object({
  good: z.enum(["hydrogen", "ammonia", "other_cbam_good", "other", "unknown"]),
  route_id: z.string(), // a catalog id, "unclear", "other_cbam_good", or "out_of_scope"
  topics: z.array(Topic),
  streams_mentioned: z.array(z.string()),
  clarifying_question: z.string().nullable(),
  reason: z.string(),
});
export type Classification = z.infer<typeof Classification>;

// What the model must return when answering from a card.
export const Composed = z.object({
  answer: z.string(),
  citations: z.array(z.object({ claim: z.string(), card_field: z.string() })),
  not_covered: z.array(z.string()),
});
export type Composed = z.infer<typeof Composed>;

export const GuardResult = z.object({
  name: z.string(),
  passed: z.boolean(),
  detail: z.string(),
});
export type GuardResult = z.infer<typeof GuardResult>;

// The trace: one record per question. Shown in the trace panel and used as the eval record format.
export const Trace = z.object({
  trace_id: z.string(),
  created_at: z.string(),
  app_version: z.string(),
  rules_version: z.string(),
  mode: z.enum(["live", "mock"]),
  model: z.string().nullable(),
  prompt_versions: z.object({ classify: z.string(), compose: z.string() }),
  input: z.string(),
  classification: Classification.nullable(),
  route: z
    .object({ id: z.string(), label: z.string(), section: z.string(), status: RouteStatus })
    .nullable(),
  card: z.object({ id: z.string(), version: z.string(), status: z.string() }).nullable(),
  composed: Composed.nullable(),
  guards: z.array(GuardResult),
  outcome: z.enum(["answered", "blocked_by_guard", "route_not_live", "not_covered_yet", "clarify", "out_of_scope", "error"]),
  shown_to_user: z.string(),
  duration_ms: z.number(),
});
export type Trace = z.infer<typeof Trace>;
