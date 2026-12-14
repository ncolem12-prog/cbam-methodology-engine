// Runs evals/cases.json through the real pipeline and writes evals/results/<timestamp>.json.
// Needs ANTHROPIC_API_KEY in the environment (never committed). Usage: npm run evals
// Each result stores the full trace, so a failure can be replayed and inspected.
import { mkdirSync, writeFileSync } from "node:fs";
import cases from "../evals/cases.json";
import { ask } from "../lib/pipeline";

type Expect = { outcome?: string; route_id?: string; must_match_any?: string[]; must_not_match?: string[] };

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY is not set. Evals must run against the live model (mock mode would prove nothing).");
    process.exit(1);
  }
  const results = [];
  for (const c of cases.cases as Array<{ id: string; eval_ref: number | null; question: string; expect: Expect }>) {
    const trace = await ask(c.question);
    const text = trace.shown_to_user;
    const checks: Array<{ check: string; passed: boolean }> = [];
    if (c.expect.outcome) checks.push({ check: `outcome = ${c.expect.outcome}`, passed: trace.outcome === c.expect.outcome });
    if (c.expect.route_id) checks.push({ check: `route = ${c.expect.route_id}`, passed: trace.route?.id === c.expect.route_id });
    for (const p of c.expect.must_match_any ?? []) checks.push({ check: `matches /${p}/`, passed: new RegExp(p, "i").test(text) });
    for (const p of c.expect.must_not_match ?? []) checks.push({ check: `does not match /${p}/`, passed: !new RegExp(p, "i").test(text) });
    const passed = checks.every((x) => x.passed);
    results.push({ id: c.id, eval_ref: c.eval_ref, passed, checks, trace });
    console.log(`${passed ? "PASS" : "FAIL"} ${c.id} (${trace.outcome})${passed ? "" : "  " + checks.filter((x) => !x.passed).map((x) => x.check).join("; ")}`);
  }
  const passedCount = results.filter((r) => r.passed).length;
  const summary = { evals_version: cases.version, run_at: new Date().toISOString(), passed: passedCount, total: results.length };
  console.log(`\n${passedCount}/${results.length} passed`);
  mkdirSync("evals/results", { recursive: true });
  const file = `evals/results/${summary.run_at.replace(/[:.]/g, "-")}.json`;
  writeFileSync(file, JSON.stringify({ summary, results }, null, 2));
  console.log(`Wrote ${file}`);
  process.exit(passedCount === results.length ? 0 : 2);
}
main();
