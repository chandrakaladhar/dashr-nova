# Working in dashr-nova (humans and AI agents)

This repository is **spec-driven**. Read `specs/README.md` and
`specs/constitution.md` before changing behavior.

## Rules
1. **No behavior change without a spec.** If a user, operator or other system
   could observe the difference, the change starts in `specs/changes/NNNN-slug/`
   (proposal and spec delta) and ends with the delta merged into
   `specs/capabilities/`. Refactors, typo fixes and dependency bumps are exempt.
2. **Don't invent requirements.** If the spec is silent or ambiguous, ask, or
   write the question under "Open questions" in the proposal. Don't guess in code.
3. **Check the design against the constitution** (`design.md` has the table).
   Breaking a principle means amending the constitution first.
4. **Tag tests** with the requirements they prove: `// @req REQ-PRJ-004`.
5. **Run `npm run spec:check`** (and `npm run typecheck`) before finishing.
6. **Contracts change additively**: `specs/contracts/openapi.yaml`, workflow
   contracts in dashr-provisioning-common.
7. **Record lasting decisions** as ADRs in `specs/decisions/`.
8. **Keep `CATALOG.md` current**: adding, removing or repurposing a file
   updates its entry in the same change.
9. **UI must meet WCAG 2.2 AA.** Follow "Accessibility" below, and run
   `npm run lint:a11y`, `npm run a11y:contrast` and (after `npm run build`)
   `npm run test:a11y` before finishing UI work. CI runs all three.

## Accessibility (WCAG 2.2 AA)
Every page and component must meet WCAG 2.2 level AA in the light and the
dark theme. Three checks enforce it; they catch different things, so a
change has to pass all of them:

| Check | Command | Catches |
|---|---|---|
| Lint | `npm run lint:a11y` | Missing `alt`, invalid ARIA, click handlers on non-interactive elements, bad `href`s |
| Colour tokens | `npm run a11y:contrast` | Text below 4.5:1, control borders and focus ring below 3:1, in both themes |
| Rendered pages | `npm run test:a11y` | Unlabelled fields, landmarks, headings, contrast as rendered, missing focus outline |

When writing UI:
- **Colours:** only the tokens in `src/app/globals.css`, never hex values in
  components. A new token used for text or borders gets a pair in
  `scripts/a11y-contrast.mjs`. `--line` is decorative only; form controls use
  `--control`.
- **Forms:** every control has a visible `<label>` (`htmlFor`/`id`, `useId`).
  Hints and errors are separate elements linked with `aria-describedby`; an
  invalid control gets `aria-invalid`. Mark required fields in text, not only
  colour. Show a form-level error in a `role="alert"` region
  (`src/app/projects/new/ProjectForm.tsx` is the pattern).
- **Status:** never colour alone; badges carry a text label. Text that changes
  without a page load (polling, `AutoRefresh`) sits in an `aria-live="polite"`
  region.
- **Structure:** one `<h1>` per page, headings in order, content in `<main>`,
  data in `<table>` with `<th>` (an empty-looking header gets
  `.visually-hidden` text).
- **Interaction:** native `<button>`/`<a>` over `div` with handlers; everything
  usable by keyboard; don't remove the focus outline (`:focus-visible` in
  `globals.css`).
- **New pages:** add them, and important states such as a form with errors,
  to `tests/a11y/pages.spec.ts`. Pages that need data can't run in CI yet:
  check them by hand with `A11Y_BASE_URL=http://localhost:3000 npm run test:a11y`
  against `npm run dev` with data, or the axe browser extension.

Automated checks find roughly half of WCAG issues. Before a release, also try
the main flows with only a keyboard and with VoiceOver (macOS: Cmd+F5).

## Steps (agent skills)
The steps are portable skills in `.claude/skills/` (Agent Skills format);
`.agents/skills` links to the same folder for Codex and other tools. In Claude
Code type the command; in other tools pick the skill by name.

| Step | Command | Produces |
|---|---|---|
| Propose | `/spec-propose <idea>` | `changes/NNNN-slug/proposal.md`, `spec-delta.md` |
| Design | `/spec-design NNNN` | `design.md`, ADRs, contract changes |
| Plan | `/spec-tasks NNNN` | `tasks.md` |
| Implement | `/spec-implement NNNN` | code and tagged tests, tasks ticked |
| Archive | `/spec-archive NNNN` | delta merged into capabilities, folder moved to `archive/` |

Each step stops for human review before the next.

## Where things are
Full per-file map: `CATALOG.md`.
- `src/lib/`: domain functions; every entry point goes through them (ADR 0003)
- `src/app/`: pages, server actions, API routes (thin adapters)
- `src/orchestrator/`: the worker process: `worker.ts`, `workflows/`, `activities/` (ADR 0005)
- `db/migrations/`: schema
- `specs/`: capabilities, changes, decisions, contracts, templates
