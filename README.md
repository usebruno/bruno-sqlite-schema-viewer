# bruno-sqlite-schema-viewer

Static site that draws the `@usebruno/sqlite` schema as a diagram, with a dropdown for `main` and each release. Built with Vite, React and React Flow.

## Data

Each version is a committed file, `data/schemas/<version>.json` (`main.json`, `v4.4.0.json`, ...). The build bundles every file in that folder; it makes no network calls.

The files come from `packages/bruno-sqlite/SCHEMA.json` in `teambruno/bruno-enterprise-edition`, which generates it from the migrations:

1. When `SCHEMA.json` changes on `main`, or a `vX.Y.Z` release is published, the source repo's `notify-schema-viewer` workflow sends it here as a `repository_dispatch` event (`schema-updated`).
2. `.github/workflows/receive-schema.yml` runs `scripts/ingest-schema.mjs`, which validates the payload and commits `data/schemas/<version>.json` to `main`.
3. Vercel deploys that push.

Payload (`client_payload`):

```json
{ "version": "main | vX.Y.Z", "commit": "<sha>", "date": "YYYY-MM-DD", "schema": { "formatVersion": 1, "migrations": [], "tables": [] } }
```

Ingest rejects anything that doesn't match `formatVersion` 1: wrong field types, duplicate tables, or foreign keys pointing at missing tables or columns. A missed or failed update can be resent by running the source repo's workflow by hand with that version.

## Run locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # static site in dist/
npm run ingest -- payload.json
```

## Setup

- **Source repo:** secret `SCHEMA_VIEWER_TOKEN`, a fine-grained token with **Contents: read and write** on `usebruno/bruno-sqlite-schema-viewer`.
- **This repo:** Actions need write access to `main` (Settings → Actions → General → Workflow permissions). If `main` is protected, let `github-actions[bot]` bypass it.
- **Vercel:** Vite preset (build `npm run build`, output `dist`). No env vars or deploy hooks; it builds on every push to `main`.
