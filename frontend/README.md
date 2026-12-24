# WorkSphere frontend
Angular standalone application for the WorkSphere interactive demo.

## Prerequisites
- Node.js 24.15 or newer in the Node 24 line
- npm

## Local development
```bash
npm ci
npm start
```

The repository commits `package-lock.json`; use `npm ci` to install the exact dependency tree. Run `npm install` only when intentionally changing dependencies, then commit both `package.json` and `package-lock.json`.
Open http://localhost:4200.

## Quality commands
```bash
npm run check:architecture
npm run test:unit
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
npm run verify
```

## Architecture
Feature pages are lazy-loaded from `src/app/features`. App-wide configuration and deterministic demo data live in `core`; dependency-light reusable UI, models and utilities live in `shared`. Features may depend on `core`, `shared`, and their own feature only. The architecture check enforces this boundary.

See [Frontend architecture](../docs/architecture/frontend-architecture.md) and [Automated testing strategy](../docs/quality/automated-testing-strategy.md).

## Demo boundary
The current frontend uses in-memory sample data. It does not provide real authentication, server-side authorization, persistence, email delivery or live analytics. UI-only role visibility is not a security boundary.
