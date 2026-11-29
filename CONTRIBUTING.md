# Contributing to StayDeal

Thanks for taking the time to contribute.

## Development setup

```bash
cp .env.example .env
npm install
npm run db:push && npm run db:seed
npm run dev
```

## Before opening a pull request

Run the same checks as CI:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e   # needs `npx playwright install chromium` once
```

## Guidelines

- **Keep business rules pure.** Pricing, deal scoring and alert rules live in `src/lib` and `src/server/providers` without I/O, so they can be unit-tested. Database access goes in `src/server/services`.
- **Validate at the boundary.** Every search param, form and server action input goes through a Zod schema in `src/lib/validation.ts`.
- **Translate every string.** Add new copy to both `src/lib/i18n/dictionaries/en.ts` and `zh.ts`. The parity test fails if a key or placeholder is missing.
- **New providers** implement `ProviderAdapter` (`src/server/providers/types.ts`) and are registered in `registry.ts`. Never scrape third-party sites.
- **Tests:** add or update unit tests for logic changes and an e2e test for new user flows.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/), e.g. `feat(search): add map view`, `fix(cron): skip hotels without snapshots`.

## Reporting bugs

Open an issue with steps to reproduce, expected and actual behaviour, and your environment (OS, Node version, browser).
