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

async function forcedTool<T>(system: string, user: string, name: string, schema: Record<string, unknown>): Promise<unknown> {
  const msg = await client().messages.create({
    model: MODEL,
    max_tokens: 1200,
    system,
    messages: [{ role: "user", content: user }],
    tools: [{ name, description: `Return the ${name} result.`, input_schema: schema as Anthropic.Tool.InputSchema }],
    tool_choice: { type: "tool", name },
  });
  const block = msg.content.find((b) => b.type === "tool_use");
  if (!block || block.type !== "tool_use") throw new Error("Model did not return a tool call");
  return block.input as T;
}

export async function classify(question: string): Promise<Classification> {
  const raw = await forcedTool(classifySystem(), question, "classification", {
    type: "object",
    properties: {
      good: { type: "string", enum: ["hydrogen", "ammonia", "other_cbam_good", "other", "unknown"] },
      route_id: { type: "string", enum: routeIds },
      topics: { type: "array", items: { type: "string", enum: Topic.options } },
      streams_mentioned: { type: "array", items: { type: "string" } },
      clarifying_question: { type: ["string", "null"] },
      reason: { type: "string" },
    },
    required: ["good", "route_id", "topics", "streams_mentioned", "clarifying_question", "reason"],
  });
  return Classification.parse(raw);
}

export async function compose(question: string, card: RuleCard): Promise<Composed> {
  const user = `RULE CARD (JSON):\n${JSON.stringify(card)}\n\nQUESTION:\n${question}`;
  const raw = await forcedTool(composeSystem(), user, "answer", {
    type: "object",
    properties: {
      answer: { type: "string" },
      citations: {
        type: "array",
        items: {
          type: "object",
          properties: { claim: { type: "string" }, card_field: { type: "string" } },
          required: ["claim", "card_field"],
        },
      },
      not_covered: { type: "array", items: { type: "string" } },
    },
    required: ["answer", "citations", "not_covered"],
  });
  return Composed.parse(raw);
}
