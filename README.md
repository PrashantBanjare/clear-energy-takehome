# Clear Energy — 3-App Take-Home

Three React Native (Expo) apps — **Customer**, **Driver**, **Admin Mobile** — that share one
design language, one set of types, one API client, and one `OrderCard` component from a single
`packages/shared` workspace. The point of the repo is that the three apps **cannot drift**: change
a type once and all three apps pick it up.

## Structure

```
clear-energy-apps/
├── apps/
│   ├── customer/       # "Today's Orders"   -> GET /orders?customerId=c-001
│   ├── driver/         # "Today's Trip"     -> GET /trips?driverId=d-101
│   └── admin-mobile/   # "Pending Actions"  -> GET /pending-actions?adminId=a-201
├── packages/
│   └── shared/         # types, API client, OrderCard, theme, StatusView, money formatter + test
├── mock-api.json       # json-server data
└── package.json        # npm workspaces root
```

## Setup

```bash
npm install

# Terminal 1 — mock backend
npx json-server mock-api.json --port 4000

# Terminal 2 — run any app (press "w" for web)
cd apps/customer      # or apps/driver, apps/admin-mobile
npx expo start
```

Run the one unit test:

```bash
npm test --workspace packages/shared
```

## Tech choices (and why)

- **npm workspaces** — zero extra tooling, native to npm, enough for three apps sharing one
  package. Considered Turborepo for build caching but cut it: with one source-only shared package
  there's nothing to cache yet. I'd add it at Phase 2 when build times grow.
- **TypeScript everywhere**, types derived by hand from `openapi.yaml` and living only in
  `packages/shared/types`. All three apps import them — the anti-drift guarantee.
- **One typed API client** (`packages/shared/api`) using `fetch`. Handles success, network error,
  non-2xx, and **abort on unmount** (the `AbortSignal` is passed straight from React Query).
  An **idempotency key** is attached on writes — wired now even though this slice is read-only, so
  the pattern exists when writes arrive.
- **React Query** for server state — gives loading/error/refetch and unmount-abort cleanly.
- **React Navigation** native stack in each app (single screen for now).
- **One `<OrderCard />`, three variants** via a discriminated-union prop (`customer | driver | admin`),
  so TypeScript enforces that each mode gets the right data object. Shared colours come from one
  `theme` file. Loading / empty / error states come from one shared `StatusView`.
- **Money formatter** does Indian lakh grouping manually rather than via `Intl('en-IN')`, because
  React Native's Hermes engine ships without full ICU and Intl grouping is inconsistent on device.

## What I cut (and would add with more time)

- No Turborepo / codegen — types are hand-derived from the spec; I'd generate them from
  `openapi.yaml` next.
- Web is used to run and record the demo; I did not configure device builds or the LAN IP for
  Expo Go.
- Only the one required unit test (money formatter). I'd add tests for the API client error
  branches and a render test per screen.
- Filter chips (customer) and the map / ETA header (driver) from the mockups are decorative and
  were left out to focus on the shared architecture.

## Assumptions logged

- The provided `mock-api.json` was used as-is. Endpoints are served by json-server's default
  filtering (`?customerId=`, `?driverId=`, `?adminId=`).
- `trips` is a flat array of stops; the driver screen sorts by `seq`.
- The admin list is sorted by SLA-breach risk (breached first, then most overdue relative to SLA).

## AI usage

- **Tool:** Claude (Anthropic), used as a pair-programmer throughout.
- **Scaffolding & shared package** (`types`, `api client`, `OrderCard`, `theme`, `StatusView`,
  `money` + test): largely AI-generated, then I reviewed, ran, and corrected (e.g. fixed a package
  name mismatch and a screen filename).
- **Three screens:** AI-generated from one pattern; I wired each to its endpoint and verified output.
- **README:** drafted with AI, edited by me.
- Everything in this repo was run and verified locally before committing.

## Submitting to

GitHub: [PrashantBanjare]