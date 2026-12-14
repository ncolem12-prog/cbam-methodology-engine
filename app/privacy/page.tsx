export const metadata = { title: "Privacy | CBAM Ready" };

export default function Privacy() {
  return (
    <main>
      <h1>Privacy</h1>
      <p>Last updated: 13 December 2026. Operator: NM Systems LLC (Foundry AI Ops).</p>
      <h3>What happens to your question</h3>
      <p>
        When you press Ask, your question is sent from our server to Anthropic&apos;s API so an AI model can classify it and
        write an answer from our rule cards. This site does not store your question, the answer, or the trace in a database.
        The trace is shown in your browser, and you can download it.
      </p>
      <p>
        Our hosting provider (Vercel) and Anthropic may keep operational logs under their own terms. Do not enter confidential
        plant data, personal data, or anything you would not want to leave your organisation.
      </p>
      <h3>Feedback (opt-in)</h3>
      <p>
        Under each answer you can choose to send feedback. Only if you tick the consent box and press Send, we receive your
        question, the answer, the trace, your comment, and your email if you give one. These are stored by our form provider,
        Formspree, and read by NM Systems LLC to fix errors and decide what to build next. We do not sell them or use them for
        marketing. To have your feedback deleted, email <a href="mailto:hello@foundryaiops.com">hello@foundryaiops.com</a> and quote the trace ID.
      </p>
      <h3>Opting out</h3>
      <p>Not sending feedback is opting out: without it, nothing you type is kept by this site.</p>
      <h3>Not legal advice</h3>
      <p>This tool explains how the CBAM rules count embedded emissions, with sources. It is not legal or compliance advice and does not calculate your plant&apos;s emissions.</p>
      <p><a href="/">Back</a></p>
    </main>
  );
}
