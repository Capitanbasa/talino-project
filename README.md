# TALINO — Client Insights Dashboard

A locally-run insights dashboard demo for TALINO. It replaces the raw-number
Looker Studio report with a readable client view: campaign and LANU performance,
social listening, and one plain-language AI summary per section that a human
reviews and approves before it is shown.

Built for the **ZYN Philippines** demo. User accounts, reports, and report data
are stored in BigQuery; the authenticated Express API is the only application
path to that data.

---

## Quick start

```bash
npm install
Copy-Item .env.example .env
# Set SESSION_SECRET to a random value; authenticate with Google ADC (below).
npm run migrate:bigquery
npm run users:add -- --username admin --role admin
npm run demo
```

`npm run demo` starts the API on `http://localhost:3001` and the client on
`http://localhost:5173` (the client proxies `/api`). Vite opens the browser.

### BigQuery setup

Configure Google Application Default Credentials. On Windows, run
`gcloud auth application-default login` in PowerShell; if `gcloud` is not on
PATH but installed in the default location, use:

```powershell
& 'C:\Program Files (x86)\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd' auth application-default login
```

For deployment, use workload identity or an attached service account. The
identity needs BigQuery job access plus dataset/table creation and data-edit
permissions. Set these values in `.env`:

```env
DATA_BACKEND=bigquery
BIGQUERY_PROJECT_ID=kumon-reporting
BIGQUERY_DATASET=talino_samples
BIGQUERY_LOCATION=asia-southeast1
SESSION_SECRET=<random secret of at least 32 bytes>
```

Generate the session secret locally with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

The server stores client profiles in `clients`, report metadata in `reports`,
report sections in `report_data`, and login accounts in `auth_users`. Report
sections use the business keys `client_slug`, `report_id`, and `data_type`
(such as `kpis` or `mentions`) rather than filesystem paths or filenames.
Flexible profile, metadata, and report-section values use BigQuery's native
`JSON` type. Seed and source files can be retained in `sample_assets`.
Passwords are stored as per-user salted scrypt hashes; the signing secret
stays in `.env` and is never stored in BigQuery.

For an existing BigQuery dataset, copy data from the old `documents` and
`report_documents` tables into the business tables before starting the updated
server:

```bash
npm run migrate:bigquery:schema
```

The migration keeps the old tables as backups; verify the new tables before
removing the legacy tables. For a fresh dataset, upload the local report data
and seed JSON with:

```bash
npm run migrate:bigquery
```

This migration upserts local JSON files under `data/store/` into the business
tables and seed files into `sample_assets`. To also upload the raw source CSVs,
run `npm run migrate:bigquery -- --include-source`. After migrating an existing
BigQuery dataset, use `npm run migrate:bigquery -- --assets-only --include-source`
to upload local seed/source assets without overwriting live client or report
data. Source CSVs may contain internal links; review their contents and Cloud
access controls before uploading. The app uses BigQuery as its source of truth
after `DATA_BACKEND=bigquery`; it will not silently fall back to local JSON.
The `profile`, `metadata`, and `payload` columns are native BigQuery JSON.

### User accounts

There are no default login credentials. Create the first admin after setting up
ADC and migrating the report data. The CLI asks for passwords in a hidden
interactive prompt; never put passwords in command arguments or `.env`.

```bash
# Create an admin (can access all clients and the workspace)
npm run users:add -- --username admin --role admin

# Create a client user restricted to one client slug. If that client does not
# exist yet, the app creates a basic profile in BigQuery's shared `clients` table.
npm run users:add -- --username client-user --role client --client zyn

# Disable an account, re-enable it, or reset its password
npm run users:disable -- --username client-user
npm run users:enable -- --username client-user
npm run users:reset-password -- --username client-user
```

Admins can also manage accounts in the app at `#/workspace/users`: add accounts,
edit username/role/client assignment/status, change passwords, or delete
accounts. The page and its API require an admin session; the last active admin
cannot be disabled, demoted, or deleted. Client accounts can read reports only
for their assigned client; only admins can access the workspace or make changes.
API requests are authenticated with an HttpOnly, signed session cookie.
Account disablement takes effect within 30 seconds for active sessions.

Then open:

| View | URL |
| --- | --- |
| Home / client list | `http://localhost:5173/#/` |
| Campaign report (client view) | `http://localhost:5173/#/report/rpt-campaign-demo` |
| Listening report (client view) | `http://localhost:5173/#/report/rpt-listening-demo` |
| Workspace (internal tools) | `http://localhost:5173/#/workspace` |

The two route groups are deliberately separate: `#/report/...` is what a client
sees, `#/workspace/...` is internal (import, AI review, data quality, audit log).

---

## What is in the demo

**Campaign report** — KPIs, LANU performance, campaign table, platform mix,
format mix, top posts, and data-quality notes. Uses the real numbers extracted
from the ZYN report. AI is **off** by default on this report; summaries show a
pending state until someone generates them.

**Listening report** — 1,265 ZYN mentions (plus 215 Ploom mentions for share of
voice) across 12 sections: volume, sentiment, emotion, topics, drivers,
objections, language, platform, geography, campaign share, top posts, and
narratives. Every section is marked **Sample data** because the mentions are
synthetic. All 12 summaries are pre-seeded in BigQuery.

**Workspace** — import CSVs, generate/approve AI summaries, inspect data quality,
and read the audit log.

---

## AI setup

The AI layer is optional and provider-agnostic.

- **No key:** the app runs fully. AI endpoints return `503` with a clear message,
  and pre-seeded summaries are shown.
- **Gemini (default, free tier):** put `GEMINI_API_KEY` in `.env`. The default
  model is `gemini-3.5-flash-lite` (Google's current fast, low-cost model).
- **Claude (production):** set `AI_PROVIDER=claude` and `ANTHROPIC_API_KEY`.
  Model comes from `AI_MODEL`; nothing is hard-coded.

Numbers always come from `server/lib/metrics.js`. The AI only writes words.

### Free-tier rule (important)

Sending real client data to a free-tier consumer AI service may violate the
client's data terms. The app enforces this:

- AI is allowed freely only when a report is marked `is_sample: true`.
- A report with real data has an **Allow AI on this report** toggle in the
  workspace. Turning it on shows an explicit free-tier warning, records
  `ai_allowed_at`, and must be an informed choice by the account team.
- The warning disappears automatically when `AI_PROVIDER=claude`.

### Approval flow

AI never publishes. Each section stores a `draft` and a `final`. The client view
only renders `final`. Approval copies draft → final and records who approved and
when. Every generation and approval is written to the audit log with provider,
model, and prompt version.

---

## Project layout

```
server/
  index.js              Express API (reports, import, AI, quality, audit)
  lib/
    store.js            Local JSON or BigQuery document storage
    csv-import.js       CSV parsing + normalizers for the 6 report files
    data-quality.js     Duplicates, copied metrics, EMV outliers, tag checks
    metrics.js          Single source of truth for every computed number
    audit.js            Append-only audit log
  ai/
    provider.js         Provider factory + batching/retry orchestration
    gemini.js           Gemini adapter
    claude.js           Claude adapter
    prompts.js          Versioned prompts (PROMPT_VERSION)
src/
  main.js               Routes + app shell
  pages/                home, report, workspace, import, report admin, review
  components/           Sidebar, shared UI primitives
  lib/                  Router, API client, formatting, icons, chart theme, metrics
  styles/main.css       Tailwind v4 tokens, dark mode, print, motion
scripts/
  reset.js              Rebuilds the demo store from data/source-pdf
  migrate-bigquery.js   Uploads local reports and sample assets to BigQuery
  migrate-bigquery-schema.js  Copies legacy BigQuery rows into business tables
  make-sample-listening.js  Seeded synthetic listening dataset
data/
  source-pdf/           CSVs extracted from the client's report (see its README)
  seed/                 Committed sample AI output + mentions
  store/                Seed data used only by the BigQuery migration (gitignored)
```

### Storage

The app requires `DATA_BACKEND=bigquery`; it fails to start if a different
backend is configured. The server uses Google ADC and `BIGQUERY_PROJECT_ID` to
read and write the `clients`, `reports`, and `report_data` tables. Browser code
only calls the authenticated Express API. It must not connect to BigQuery
directly because that would expose server credentials and bypass access checks.
Local seed files are used only by the explicit BigQuery migration scripts and
are never a runtime fallback.

---

## Data caveats (worth repeating to the client)

- `format_mix.csv` is **approximate**: format counts sum to ~6,563 against 5,873
  posts. Show it as a mix, not an exact total.
- The source report has **no weekly over-time data**. The volume chart falls back
  to monthly and shows an honest empty state for anything unsupported.
- Seven rows have metrics copied between posts (Heart Evangelista ×2, Lella Ford
  ×3, Atasha Muhlach ×2). The data-quality panel surfaces all seven; don't
  quietly "fix" them.
- `proof_url` values are internal links and are hidden behind the off-by-default
  **Show internal links** toggle.
- Listening mentions are synthetic and use fictional accounts. Campaign names
  and the Ploom brand reference are real public context.

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run demo` | API + client together (the demo command) |
| `npm run dev:server` | API only |
| `npm run dev:client` | Vite only |
| `npm run demo:reset` | Rebuild seed store |
| `npm run migrate:bigquery` | Upload report and seed data |
| `npm run migrate:bigquery:schema` | Copy legacy BigQuery data into business tables |
| `npm run users:add -- --username <name> --role admin` | Add an admin account |
| `npm run users:disable -- --username <name>` | Disable an account |
| `npm run users:enable -- --username <name>` | Re-enable an account |
| `npm run users:reset-password -- --username <name>` | Reset an account password |
| `npm run seed:listening` | Regenerate synthetic mentions (seeded, deterministic) |
| `npm run build` | Production bundle |
| `npm run preview` | Preview the production build |

---

## Deployment

GitHub Pages publishing is disabled because it cannot run the authenticated
Express API required for BigQuery access. Deploy the client and Express API
behind the same origin on a trusted host that supports server-side Google ADC,
configure the BigQuery project/dataset and session secret there, and route
`/api` requests to the API. Static demo builds are rejected by Vite.
Set `BASE_PATH` only if the client is served from a URL sub-path.

---

## Accessibility & print

- Every chart has an `aria-label` summary and a **View as table** toggle.
- Light / Dark / System theme, no flash on load; charts re-theme on toggle.
- Print is always light mode and hides navigation and controls.
- Layout is verified at 375px (sidebar collapses to a top bar).
- Colors target WCAG AA against both themes.

---

## Before this goes live

1. Deploy the authenticated API and client together (or configure a trusted API
   origin); do not publish static snapshots of report data.
2. Switch `AI_PROVIDER` to `claude` and confirm the client's data-processing
   terms.
3. Remove or replace the synthetic listening dataset with a real export.
4. Reconcile `format_mix.csv` with the platform totals.
