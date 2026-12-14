# Runbook

Repo: github.com/ncolem12-prog/cbam-methodology-engine (public). Local clone: ~/Projects/cbam-methodology-engine. Domain: cbamready.tech (Namecheap, paid through Dec 2028). Host: Vercel.

## 0. Before every commit: secrets check
```bash
cd ~/Projects/cbam-methodology-engine
git status                       # .env.local must NOT appear. If it does, stop.
grep -rn "sk-ant-" --exclude-dir=node_modules --exclude-dir=.next . || echo "no keys found"
```

## Pre-deploy checks
- [x] /privacy: contact address is hello@foundryaiops.com (TD-19, done 2026-12-14)
- [ ] Vercel env: ANTHROPIC_API_KEY set; NEXT_PUBLIC_FORMSPREE_ID = xeakgrzz (form "CBAM Ready Feedback", project FOUNDRY AI)
- [ ] Formspree: spam filtering on; notification email goes to you

## 1. First commit of the new app
```bash
cd ~/Projects/cbam-methodology-engine
git status                       # review: new app files, legacy/ folder, docs/
git add -A
git commit -m "v0.1.0: CBAM Ready app skeleton, rule card 01, trace panel, guards, tests, docs"
git push
```

## 2. Connect Vercel (once)
1. vercel.com > Add New > Project > Import `cbam-methodology-engine` from GitHub.
2. Framework preset: Next.js (auto). Root directory: the repo root. Build command and output: defaults.
3. Environment Variables: add `ANTHROPIC_API_KEY` = your key, for Production (and Preview if you want previews to work). This is the ONLY place the key goes. Also add `NEXT_PUBLIC_FORMSPREE_ID` = your Formspree form id (not a secret).
4. Deploy. Open the `*.vercel.app` URL and ask one question. The answer must NOT say "MOCK MODE".

## 3. Connect cbamready.tech (once)
1. Vercel > Project > Settings > Domains > add `cbamready.tech` (and `www.cbamready.tech`, redirecting to the apex).
2. Vercel shows the DNS records it needs. Typically an A record for `@` and a CNAME for `www` [use exactly what Vercel shows].
3. Namecheap > Domain List > cbamready.tech > Advanced DNS: delete any parking records, add Vercel's records.
4. Wait for Vercel to show "Valid Configuration" (minutes to a few hours). HTTPS is automatic.
The fund requires the product to live on the .tech domain as its main site: no redirect from another domain.

## 4. Every later change
Edit, `npm test`, commit, push. Vercel deploys automatically on push to the main branch.

## 5. Roll back
Vercel > Project > Deployments > pick the last good deployment > "Promote to Production". Then fix forward in git.

## 6. Rotate the API key (if it ever leaks, or yearly)
Anthropic console > create a new key in workspace `cbam-tool` > Vercel env var: replace > redeploy > delete the old key. Spend limit stays on the workspace.

## 7. Run evals
```bash
npm install                      # first time only (needs Node 20+)
cp .env.example .env.local       # put the key in .env.local
npm run evals                    # writes evals/results/<timestamp>.json (git-ignored)
```
