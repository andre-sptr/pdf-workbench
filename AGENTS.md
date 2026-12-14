# PDF Tools (`pdf-workbench`)

> Project instructions for `/opt/apps/pdf-workbench` (`https://pdf.andresptr.id`).

## Overview & Layout

- **Frontend** (repo root): Vite 5 + React 19 + TypeScript + Tailwind CSS (`src/`, static build output in `dist/`).
- **Backend** (`server/`): Express 5 API (`server/server.js`) handling PDF manipulation, conversion, security, and OCR endpoints under `/api/*`.

## Runtime & System Dependencies

- **Node.js**: 26.x on the VPS
- **Host CLI tools required on `PATH` by `server/server.js`**: `gs` (Ghostscript), `libreoffice` / `soffice`, `pdftk`, and `java` (for `tabula-js`).

## Package Manager

- Use `npm` (`npm ci` / `npm install`), **not** `pnpm`.
- Although `package.json` declares `"packageManager": "pnpm@8.10.0"`, this repository tracks `package-lock.json` and `server/package-lock.json` (no `pnpm-lock.yaml`).

## Verification Commands

Run from `/opt/apps/pdf-workbench`:

```bash
npm run lint
npm run test:run
npm run build
node --check server/server.js
npm test --prefix server
```

- `npm run lint` runs `eslint --quiet ./src`.
- `npm run test:run` runs `vitest run`.
- `npm run build` runs `vite build` into `dist/`; confirm `dist/index.html` exists after building.
- **Note on `tsc`**: Do not run `tsc -p tsconfig.app.json --noEmit` directly under the locked TypeScript 5.9.3, because `tsconfig.app.json` contains `"ignoreDeprecations": "6.0"`, which fails with `TS5103`. For a read-only check, use `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit --ignoreDeprecations 5.0`. If Vite cannot open protected environment files, run Vitest in a clean checkout with the example configuration.

## Production Deployment & Guardrails

- **Static frontend root**: `/opt/1panel/apps/openresty/openresty/www/sites/pdf.andresptr.site/index` (sync `dist/` per `vps-deploy-site`).
- **Live backend API**: `/opt/1panel/apps/openresty/openresty/www/sites/pdf.andresptr.site/server`, managed by PM2 `pdf-workbench-api` bound to `127.0.0.1:3001` behind OpenResty `/api` reverse proxy.
- **Loopback bind**: Keep `server/server.js` bound to `process.env.HOST || '127.0.0.1'` (never `0.0.0.0`, since `ufw` is inactive).
- **Secrets hygiene**: Never read, echo, overwrite, or commit `.env`, `server/.env`, or production `/opt/1panel/apps/openresty/openresty/www/sites/pdf.andresptr.site/server/.env`.
- **Production changes**: Pause for user confirmation before restarting PM2 `pdf-workbench-api` or modifying live production directories.
