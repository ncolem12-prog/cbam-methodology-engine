"use client";
// Single-page UI: question box, short answer with citations, and the "How this answer was built" trace panel.
import { useState } from "react";
import catalogJson from "../content/catalog.json";
import Feedback from "./Feedback";

type Source = { key: string; doc: string; ref: string; page: number | null; tier: number };
type Citation = { claim: string; card_field: string; sources: Source[] };
type Guard = { name: string; passed: boolean; detail: string };
type Trace = {
  trace_id: string; created_at: string; app_version: string; rules_version: string; mode: string; model: string | null;
  prompt_versions: { classify: string; compose: string }; input: string;
  classification: { good: string; route_id: string; topics: string[]; streams_mentioned: string[]; reason: string } | null;
  route: { id: string; label: string; section: string; status: string } | null;
  card: { id: string; version: string; status: string } | null;
  guards: Guard[]; outcome: string; shown_to_user: string; duration_ms: number;
};

const STATUS_LABEL: Record<string, string> = { live: "live", in_review: "in review", coming: "coming", not_in_v1: "not in v1" };

export default function Home() {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [trace, setTrace] = useState<Trace | null>(null);
  const [cites, setCites] = useState<Citation[]>([]);

  async function submit(text?: string) {
    const question = text ?? q;
    if (text) setQ(text);
    setBusy(true); setErr(null); setTrace(null); setCites([]);
    try {
      const r = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Request failed");
      setTrace(j.trace); setCites(j.citations);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Request failed");
    } finally { setBusy(false); }
  }

  function download() {
    if (!trace) return;
    const blob = new Blob([JSON.stringify({ trace, citations: cites }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `cbam-trace-${trace.trace_id}.json`; a.click();
  }

  return (
    <main>
      <h1>CBAM Ready</h1>
      <p className="sub">
        Ask how the EU CBAM counts embedded emissions for hydrogen and ammonia. Answers come only from approved rule cards
        built from {catalogJson.law}. Every answer is cited, and you can see how it was built. This tool explains the method; it does no math.
      </p>

      <div>
        {catalogJson.routes.map((r) => (
          <span key={r.id} className={`tag ${r.status === "live" ? "live" : "pending"}`} title={r.section}>
            {r.label}: {STATUS_LABEL[r.status]}
          </span>
        ))}
      </div>

      <div className="card">
        <label htmlFor="q"><strong>Your question</strong></label>
        <textarea id="q" value={q} onChange={(e) => setQ(e.target.value)} maxLength={2000}
          placeholder="Example: We make hydrogen by steam methane reforming and buy grid electricity. Does the electricity count?" />
        <p className="sub" style={{ margin: "6px 0 0", fontSize: ".85rem" }}>
          Do not enter confidential plant data. Your question is sent to an AI model to be answered and is not stored by this site unless you choose to send feedback. <a href="/privacy">Privacy</a>
        </p>
        <button onClick={() => submit()} disabled={busy || q.trim().length < 3}>{busy ? "Checking the rules..." : "Ask"}</button>
      </div>

      {err && <div className="card fail">{err}</div>}

      {trace && (
        <div className="card">
          {trace.mode === "mock" && <p className="fail"><strong>MOCK MODE</strong>: no AI model connected. For development only.</p>}
          <div className="answer">{trace.shown_to_user}</div>

          {trace.outcome === "clarify" && (
            <div style={{ marginTop: 10 }}>
              <p className="sub" style={{ margin: "0 0 6px" }}>Pick your process and we will ask again:</p>
              {catalogJson.routes.map((r) => (
                <button key={r.id} style={{ marginRight: 8, background: r.status === "live" ? "var(--accent)" : "#6b7280" }}
                  onClick={() => submit(`Production route: ${r.label}. ${trace.input}`)}>
                  {r.label}{r.status === "live" ? "" : ` (${STATUS_LABEL[r.status]})`}
                </button>
              ))}
            </div>
          )}

          {cites.length > 0 && (
            <>
              <h3 style={{ marginBottom: 0 }}>Sources</h3>
              <table><tbody>
                {cites.map((c, i) => (
                  <tr key={i}><td>{c.claim}</td><td>{c.sources.map((s) => `${s.doc}, ${s.ref}${s.page ? `, p. ${s.page}` : ""}${s.tier === 2 ? " (Commission guidance)" : ""}`).join("; ")}</td></tr>
                ))}
              </tbody></table>
            </>
          )}

          <details>
            <summary>How this answer was built</summary>
            <table><tbody>
              <tr><th>You asked</th><td>{trace.input}</td></tr>
              <tr><th>Routed to</th><td>{trace.route ? `${trace.route.label} (${trace.route.section}), status: ${STATUS_LABEL[trace.route.status]}` : trace.classification?.route_id ?? "none"}</td></tr>
              <tr><th>Why</th><td>{trace.classification?.reason ?? "n/a"}</td></tr>
              <tr><th>Streams recognised</th><td>{trace.classification?.streams_mentioned.join(", ") || "none"}</td></tr>
              <tr><th>Rule card</th><td>{trace.card ? `${trace.card.id} v${trace.card.version} (${trace.card.status})` : "none used"}</td></tr>
              <tr><th>Automatic checks</th><td>{trace.guards.length ? trace.guards.map((g) => (
                <div key={g.name} className={g.passed ? "pass" : "fail"}>{g.passed ? "Passed" : "Failed"}: {g.name}. {g.detail}</div>
              )) : "none ran"}</td></tr>
              <tr><th>Outcome</th><td>{trace.outcome}</td></tr>
              <tr><th>Versions</th><td>app {trace.app_version}; rules {trace.rules_version}; model {trace.model ?? "none (mock)"}; prompts {trace.prompt_versions.classify}, {trace.prompt_versions.compose}</td></tr>
              <tr><th>Trace ID</th><td>{trace.trace_id} ({trace.created_at}, {trace.duration_ms} ms)</td></tr>
            </tbody></table>
            <button onClick={download}>Download this trace (JSON)</button>
          </details>
          <Feedback trace={trace} />
        </div>
      )}

      <footer>
        Built by Foundry AI Ops (NM Systems LLC). Not legal advice. Rules version: {catalogJson.rules_version}. {catalogJson.applies_to}.
      </footer>
    </main>
  );
}
