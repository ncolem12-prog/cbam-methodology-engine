"use client";
// Opt-in feedback (ADR 0006). Nothing is sent unless the user ticks consent and presses Send.
// Submissions go to Formspree (form id in NEXT_PUBLIC_FORMSPREE_ID; a form id is public by design, not a secret).
import { useState } from "react";

const FORM_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID;

type Props = { trace: Record<string, unknown> & { trace_id: string; input: string; shown_to_user: string; outcome: string } };

export default function Feedback({ trace }: Props) {
  const [verdict, setVerdict] = useState<string>("");
  const [comment, setComment] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  if (!FORM_ID) return null; // feature off until the form id is configured

  async function send() {
    setState("sending");
    try {
      const r = await fetch(`https://formspree.io/f/${FORM_ID}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          verdict, comment, email: email || undefined,
          question: trace.input, answer: trace.shown_to_user, outcome: trace.outcome, trace_id: trace.trace_id,
          trace: JSON.stringify(trace),
        }),
      });
      setState(r.ok ? "sent" : "error");
    } catch { setState("error"); }
  }

  if (state === "sent") return <p className="pass">Thank you. Sent to Foundry.</p>;

  return (
    <details>
      <summary>Was this right? Tell us</summary>
      <div style={{ marginTop: 8 }}>
        {["Right", "Partly right", "Wrong", "I need a route or good you don't cover"].map((v) => (
          <label key={v} style={{ display: "block" }}>
            <input type="radio" name="verdict" value={v} checked={verdict === v} onChange={() => setVerdict(v)} /> {v}
          </label>
        ))}
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1500}
          placeholder="What was wrong or missing? (optional)" style={{ minHeight: 70, marginTop: 8 }} />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email, if you want a reply (optional)"
          style={{ width: "100%", padding: 8, marginTop: 8, border: "1px solid var(--line)", borderRadius: 8 }} />
        <label style={{ display: "block", marginTop: 8, fontSize: ".9rem" }}>
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> Send my question, the answer,
          and the trace to Foundry AI Ops (NM Systems LLC) to improve the tool. Stored with our form provider, Formspree. See <a href="/privacy">Privacy</a>.
        </label>
        <button onClick={send} disabled={!consent || !verdict || state === "sending"}>{state === "sending" ? "Sending..." : "Send"}</button>
        {state === "error" && <p className="fail">Could not send. Please try again later.</p>}
      </div>
    </details>
  );
}
