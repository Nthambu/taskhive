# TaskHive Web

Angular 22 frontend for TaskHive, a Kenyan AI-training microtask platform. Built with PrimeNG, Bootstrap 5 and Font Awesome. Talks to the separate `taskhive-api` (NestJS + PostgreSQL) repo.

**Workers never pay to work.** The free qualification test unlocks projects; pay per task is shown before starting; withdrawals go to M-Pesa from KES 500 with no fee.

## Run locally

```bash
npm install --legacy-peer-deps
npm start            # http://localhost:4200
```

The dev server proxies `/api` to `http://localhost:3000` (see `proxy.conf.json`), so start `taskhive-api` first. In production, serve the built app and route `/api` to the backend from the same origin, or change `API_URL` in `src/app/core/api.service.ts`.

Demo logins (when the API runs with `SEED=true`): `admin@taskhive.local` and `reviewer@taskhive.local`, password from the API's `SEED_PASSWORD`.

## PrimeNG licence key

PrimeNG 22 is under the PrimeUI License and shows a red "Invalid PrimeUI License" badge until a key is set. A free **Community License** is available to individuals and organisations under $1M revenue, fewer than 5 developers and fewer than 10 employees; larger organisations need a paid licence. Get a key at <https://primeui.dev/licenses>, confirm you're eligible, and paste it into `src/app/primeng-license.ts`.

## Structure

```
src/app/
  core/        api client, auth (signals), interceptor + guards, models, KES pipe
  layout/      sidebar + topbar shell
  pages/       landing, auth, dashboard, qualification, jobs, work, history,
               wallet, profile, review (reviewer), admin
  app.config.ts   PrimeNG theme (indigo preset), HTTP, auth bootstrap
  app.routes.ts   lazy routes, auth and role guards
src/styles.scss   TaskHive theme (indigo + honey amber)
```

## Screens

| Route | Who | What |
| --- | --- | --- |
| `/` | public | Landing page with the no-fees promise |
| `/login`, `/register` | public | Account creation, no payment step |
| `/app/dashboard` | all | Balance, progress to the KES 500 minimum, stats |
| `/app/qualification` | worker | Free 8-question test (75% to pass, 3 tries a day) |
| `/app/jobs` | worker | Projects with pay per task shown up front |
| `/app/jobs/:id/work` | worker | Task workspace (rating, comparison, classification) |
| `/app/history` | all | Submissions with status and reviewer feedback |
| `/app/wallet` | all | Withdraw to M-Pesa, withdrawals and ledger |
| `/app/review` | reviewer | Approve or reject with feedback; fast answers flagged |
| `/app/admin` | admin | Create projects, add tasks, process payouts |

## Build

```bash
npm run build
```
