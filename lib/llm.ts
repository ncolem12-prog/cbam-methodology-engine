// The only file that talks to the model. Both calls force a tool so the output is structured,
// and both outputs are validated with zod before anything else uses them.
import Anthropic from "@anthropic-ai/sdk";
import { Classification, Composed, Topic, type RuleCard } from "./schema";
import { catalog } from "./cards";
import { classifySystem, composeSystem } from "./prompts";

export const MODEL = process.env.CBAM_MODEL || "claude-sonnet-5-5";

function client() {
  return new Anthropic(); // reads ANTHROPIC_API_KEY from the server environment only
}

const routeIds = [...catalog.routes.map((r) => r.id), "unclear", "other_cbam_good", "out_of_scope"];

// Structured output. First choice: the API's structured-output mode (output_config.format, JSON schema).
// Fallback (if the model refuses that): offer one tool with tool_choice "auto" and require that it is called.
// Forced tool_choice ("tool"/"any") is NOT used: the production model rejects it (400, found 2026-12-14, TD-10).
// Either way the output is validated with zod by the caller; anything else fails closed.
async function structured(system: string, user: string, name: string, schema: Record<string, unknown>): Promise<unknown> {
  const base = { model: MODEL, max_tokens: 1500, system, messages: [{ role: "user" as const, content: user }] };
  try {
    const msg = await client().messages.create({
      ...base,
      output_config: { format: { type: "json_schema", schema } },
    });
    const text = msg.content.filter((b) => b.type === "text").map((b) => (b as { text: string }).text).join("");
    return JSON.parse(text);
  } catch (err) {
    const status = (err as { status?: number }).status;
    if (status !== 400) throw err;
    const msg = await client().messages.create({
      ...base,
      system: `${system}\n\nYou MUST respond by calling the tool "${name}" exactly once. Do not write any other text.`,
      tools: [{ name, description: `Return the ${name} result.`, input_schema: schema as Anthropic.Tool.InputSchema }],
      tool_choice: { type: "auto" },
    });
    const block = msg.content.find((b) => b.type === "tool_use");
    if (!block || block.type !== "tool_use") throw new Error(`Model did not return structured output (${name})`);
    return block.input;
  }
}

export async function classify(question: string): Promise<Classification> {
  const raw = await structured(classifySystem(), question, "classification", {
    type: "object",
    properties: {
      good: { type: "string", enum: ["hydrogen", "ammonia", "other_cbam_good", "other", "unknown"] },
      route_id: { type: "string", enum: routeIds },
      topics: { type: "array", items: { type: "string", enum: Topic.options } },
      streams_mentioned: { type: "array", items: { type: "string" } },
      clarifying_question: { type: "string", description: "Empty string if no clarification is needed." },
      reason: { type: "string" },
    },
    required: ["good", "route_id", "topics", "streams_mentioned", "clarifying_question", "reason"],
    additionalProperties: false,
  });
  const r = raw as Record<string, unknown>;
  if (r && r.clarifying_question === "") r.clarifying_question = null;
  return Classification.parse(r);
}

export async function compose(question: string, card: RuleCard): Promise<Composed> {
  const user = `RULE CARD (JSON):\n${JSON.stringify(card)}\n\nQUESTION:\n${question}`;
  const raw = await structured(composeSystem(), user, "answer", {
    type: "object",
    properties: {
      answer: { type: "string" },
      citations: {
        type: "array",
        items: {
          type: "object",
          properties: { claim: { type: "string" }, card_field: { type: "string" } },
          required: ["claim", "card_field"],
          additionalProperties: false,
        },
      },
      not_covered: { type: "array", items: { type: "string" } },
    },
    required: ["answer", "citations", "not_covered"],
    additionalProperties: false,
  });
  return Composed.parse(raw);
}
