// POST /api/ask  { question: string } -> Trace (+ card excerpt for display)
// Storage: NOTHING is stored server-side (open decision #6 in the project brief; default is no storage).
import { NextResponse } from "next/server";
import { ask, MAX_INPUT_CHARS } from "@/lib/pipeline";
import { cards, sourcesForField } from "@/lib/cards";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Send JSON: { \"question\": \"...\" }" }, { status: 400 });
  }
  const question = (body as { question?: unknown })?.question;
  if (typeof question !== "string" || question.trim().length < 3) {
    return NextResponse.json({ error: "Please type a question." }, { status: 400 });
  }
  if (question.length > MAX_INPUT_CHARS) {
    return NextResponse.json({ error: `Please keep questions under ${MAX_INPUT_CHARS} characters.` }, { status: 400 });
  }
  const trace = await ask(question);
  const card = trace.route ? cards[trace.route.id] : undefined;
  const citations =
    card && trace.composed
      ? trace.composed.citations.map((c) => ({ ...c, sources: sourcesForField(card, c.card_field) }))
      : [];
  return NextResponse.json({ trace, citations });
}
