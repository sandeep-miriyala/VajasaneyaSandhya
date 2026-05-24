# Unit Testing Guide for VajasaneyaSandhya

## 1. What this project already has

This repository currently uses Playwright for end-to-end (E2E) testing.
- The test runner is configured in `playwright.config.ts`
- Test files live in `src/tests/*.spec.ts`
- The package script `npm run test:dev` runs those tests
- The tool `tools/generate-e2e-results.js` converts Playwright JSON output into `public/e2e/results.json`

That means the current project verifies the app from the browser side, not by testing individual JavaScript functions.

## 2. What is a Markdown-based test concept?

In some teams, Markdown files are used for one of these reasons:

1. **Manual test case documentation**
   - A `TESTS.md` file describes what to test and what should happen.
   - It is a readable checklist for QA or reviewers.

2. **Data-driven tests**
   - A test runner reads a Markdown file with input-output examples.
   - The Markdown file becomes the source of truth for test cases.
   - Example: a table with columns `Input`, `Expected Output`, `Comments`.

3. **Report generation**
   - Tests produce human-readable `.md` reports after running.
   - This is useful for showing results in documentation or on a wiki.

So the concept behind `.md` in unit testing is usually not about the test assertion itself, but about
- documenting test cases
- storing test input data
- generating readable output

## 3. How to add unit tests in this project

This project is a Next.js/React app, so a good unit test setup is different from .NET.

### Recommended approach

1. Install a unit test runner
   - `vitest` is a good choice for modern Next.js and TypeScript projects.
   - Optionally add React test utilities:
     - `@testing-library/react`
     - `@testing-library/jest-dom`

2. Create a folder for unit tests
   - Example: `src/tests/unit/`

3. Write tests for pure functions and components
   - Start with utility logic such as date/time formatting, panchanga calculations, or helper functions.
   - Keep UI tests as E2E or component tests.

4. Add a package script
   - Example: `"test:unit": "vitest run"`

### Example installation

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

### Example `package.json` scripts

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "test:dev": "playwright test && node tools/generate-e2e-results.js",
  "test:unit": "vitest run"
}
```

### Example unit test file

Create a file like `src/tests/unit/panchanga-utils.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { fmtHHMM, slotTime } from "@/lib/panchanga-utils";

describe("Panchanga util helpers", () => {
  it("formats hour:minute correctly", () => {
    expect(fmtHHMM(6.5)).toBe("ఉ 06:30");
    expect(fmtHHMM(18.25)).toBe("రా 06:15");
  });

  it("creates a slot time string", () => {
    expect(slotTime(6, 18, 1)).toContain("ఉ 06:00");
  });
});
```

### Example helper file

If current functions are in `src/components/PanchangaCard.tsx`, extract them to a helper file:

`src/lib/panchanga-utils.ts`

```ts
export function fmtHHMM(h: number): string {
  const hh24 = ((Math.floor(h) % 24) + 24) % 24;
  const mm = Math.round((h - Math.floor(h)) * 60) % 60;
  const suf = hh24 >= 18 ? "రా" : hh24 >= 12 ? "సా" : hh24 >= 6 ? "ఉ" : "రా";
  return `${suf} ${String(hh24 % 12 || 12).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}
```

Then test that helper directly.

## 4. How to use Markdown for this project

### Option 1: Test documentation only
Create `TESTS.md` with test scenarios and acceptance notes.

Example:

```md
# VajasaneyaSandhya Test Plan

## Home page
- [ ] హోమ్ పేజీ ఓపెన్ అవుతుంది
- [ ] పంచాంగం టాబ్ కనిపిస్తుంది
- [ ] స్థానం బటన్ పనిచేస్తుంది

## Practice Tracker
- [ ] తేదీ ఎంచుకోవచ్చు
- [ ] డేటా సేవ్ అవుతుంది
- [ ] స్ట్రీక్ కౌంట్ సరైనది
```

This is useful for manual QA and for sharing with colleagues.

### Option 2: Markdown as test input
You can create a Markdown table and parse it inside tests.

Example `src/tests/data/format-cases.md`:

```md
| input | expected |
|-------|----------|
| 6.5   | ఉ 06:30 |
| 18.25 | రా 06:15 |
```
```

Then write a small parser to convert the table into test cases.

### Option 3: Markdown test reports
You can generate `.md` files after tests run.
- Run tests
- Convert results into readable markdown
- Save into `public/test-report.md`

This is similar to what your colleague may have done: use markdown as a human-readable report.

## 5. What is the real concept in your office project?

Likely your colleague used Markdown to make test cases or test results easier to read.

In .NET, teams often do this for:
- live test documentation
- acceptance criteria in the same repo
- data-driven tests using plain text files
- markdown reports for testers or managers

That is not required for the code to run, but it helps the team understand what is being tested.

## 6. Practical next step for this repo

If you want to add unit testing here, do this first:
1. install `vitest`
2. export pure utilities from existing code
3. write a small test file for the utilities
4. keep Playwright for browser-level checks
5. optionally add `TESTS.md` to describe scenarios

If you want, I can also create a sample `vitest` setup and one example test file for this repo.

## 7. Added project scripts

- `npm run test:unit` — runs Vitest unit tests
- `npm run test:e2e` — runs Playwright E2E tests and generates JSON results
- `npm run test:ci` — builds the app, runs unit tests, then runs E2E tests

## 8. GitHub Actions

A new workflow is included in `.github/workflows/ci.yml`.
It installs dependencies, installs Playwright browsers, builds the app, runs unit tests, and then runs E2E tests.
The workflow is configured with a long timeout so it can execute on GitHub Actions within extended runtime limits.
