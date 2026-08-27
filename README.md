# orangetestAItest

Playwright end-to-end tests for [https://opensource-demo.orangehrmlive.com/](https://opensource-demo.orangehrmlive.com/).

Generated and maintained by `tools/testgen`.

## Running the suite from a fresh clone

```bash
git clone <this repository>
cd orangetestAItest
npm ci
npx playwright install --with-deps
npm test
```

Two things about that `cd` line, because both have cost someone an afternoon:

- **Run from this directory, not from the one above it.** `git clone <url>` puts
  the project in a subdirectory named after the repository. Playwright only
  finds `playwright.config.ts` by looking in the working directory, and without
  the config there is no `baseURL` - so a relative `page.goto('/login')` fails
  with `Cannot navigate to invalid URL`, which reads like a broken test and is
  not one.
- **A positional argument is a filter, not a path.** `npx playwright test
  tests/some.spec.ts` is matched as a pattern against every discovered
  file, so it can appear to work from the wrong directory while ignoring the
  config entirely.

No `.env` is required. The target URL and the sign-in are in
[`src/config/environment.ts`](src/config/environment.ts), which is committed, so
a clone runs as-is. Override any of it with a real environment variable or a
local `.env` - see [`.env.example`](.env.example) for the names.

## Layout

```
src/config/environment.ts     target URL and sign-in, committed
src/pages/                    page objects; every one extends BasePage
src/components/               shared regions (header, nav, dialogs)
src/fixtures/test-fixtures.ts the barrel that exposes page objects to specs
src/utils/navigation.ts       retry helpers for JS-driven controls
src/data/                     test data builders
tests/                        specs, one directory per Playwright project
playwright.config.ts          projects, timeouts, reporters
testgen.config.json           what the generator needs to know about this project
```

## Commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs every project. |
| `npx playwright test --project=public` | Runs one project. |
| `npx playwright test --headed` | Watch it drive the browser. |
| `npm run report` | Opens the HTML report of the last run. |
| `npm run typecheck` | `tsc --noEmit` over specs and page objects. |
