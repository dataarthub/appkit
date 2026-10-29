---
title: "Contributing"
description: "Appkit contributing requirements and verification commands."
sidebar:
  order: 20
archetype: reference
project: appkit
tags: ["appkit", "maintenance"]
---

# Contributing

Use the latest Node 24 patch for development (`nvm install` reads `.nvmrc`) and Bun 1.4.0. Development and test tools require `^24.15.0 || >=26.0.0`; Node 25 is not supported by jsdom 30. Then run `bun install --frozen-lockfile --ignore-scripts`. For one package use `bun run turbo run build typecheck --filter=@alneas/appkit-core` (or appkit-react). Do not rerun unrelated integration tests for unchanged implementations.

Published package engines remain `>=24.0.0`. CI resolves fresh Node 24 and 26 patches; `bun run test:consumer` separately verifies the packed packages on Node 24.0.0 without development dependencies. The private workspace engine does not raise the public runtime minimum. Ref compatibility assertions are compiled under both TypeScript versions by `bun run test:typescript-tooling`, with a 30-second deadline per compiler subprocess. Keep compiler startup outside the UI unit tests; their default five-second deadline remains unchanged.

1. Change the owning source and API JSDoc.
2. Update its English feature guide, including the exact public import subpath. Install commands use package names, not subpaths.
3. Run affected tests and packaging/type checks. Record commands and identify reused evidence in the PR.
4. Open a PR explaining the problem and resulting behavior. Version 0.1.0 is already published; review later version changes together with dependency constraints. Working-tree changes are candidates for a future release, not updates to the existing npm version.

`bun run check:release` checks public entry loading, root APIs and packaged files. `bun run check:docs` checks selected sources, subpaths and relative links. Builds generate the export reference and AI indexes; do not hand-edit generated files.

Routine CI uses Turbo caching for builds, types and unit tests. Browser/database checks are selected when their integration boundaries change. Releases reuse the exact source commit's successful main quality run for browser evidence. Cache hits are prior passing results for matching source, helpers, dependencies and Node/Bun/platform runtime.

Keep temporary fixtures in .verification/tmp and logs in .verification/logs. Packed consumers use a disposable system-temp directory so undeclared imports cannot resolve through checkout node_modules. Both are excluded from Git and public manifests. Public and private remain independent repositories with separate lockfiles; private uses published registry constraints with exact locked resolutions. Only explicitly selected disposable consumer fixtures replace registry versions with reviewed tarballs.

Ignored files are not automatically safe to share. Verification receipts, including `archives.json`, can contain absolute archive paths and environment details. Keep original receipts local so their hashes remain usable; inspect and redact a separate copy before sharing it. Do not upload raw `.verification/` files as CI artifacts or force-add them to Git. Check logs for credentials without printing matching values; revoke an exposed credential if one is confirmed.

Before committing, check `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT`. Use your GitHub-provided noreply address in repository-local Git configuration if you do not want a personal email in future public commits. Changing configuration does not remove an address from existing history; coordinate any history rewrite separately.

The portal owns translation, ingestion and deployment. Follow https://tech-docs.alneas.com/policies/documentation-policy.md and https://tech-docs.alneas.com/skills/document-authoring/SKILL.md. The root GitHub README is plain Markdown; portal landing pages carry their own frontmatter.

## Local quality checks

After `bun install --frozen-lockfile --ignore-scripts`, run `bun run secrets:setup`
and `bun run hooks:install` once in each clone. The installer downloads the pinned
Gitleaks release and verifies its SHA-256; macOS and Linux on arm64/x64 are supported.
Other platforms can supply the same Gitleaks version on PATH or through
`APPKIT_GITLEAKS_BINARY`. No provider credentials are needed.

Husky runs `bun run quality:commit` before each commit. A missing scanner or failed
check blocks the commit. The maintained gate scans the indexed Git patch with
redacted Gitleaks diagnostics and runs Biome on isolated copies of indexed
JavaScript, TypeScript and JSON files. It does not format files or change staging.
Unstaged changes stay untouched, including partially staged files. The hook
regression fixture installs this same command only in its disposable Git repository
and verifies both lint rejection and a clean indexed commit.

Before a push, Husky runs `bun run verify:push`: fresh secret-history and workflow
consistency checks only. Staged commit checks remain read-only. Run affected checks
locally or satisfy them in Ready PR CI before handoff; a successful lightweight
push check does not establish source verification. Use `bun run quality:ci` for
explicit local selection and `bun run verify:full` for an explicit full run.

Source quality runs against the actual Ready PR merge candidate, merge queues,
main and manual dispatch. Draft PRs omit heavy matrices. The required up-to-date
branch setting remains enabled. `bun run merge:check --pr <number>` separately
validates latest base/head, all Node source jobs and immutable source artifacts;
it does not perform a merge or replace other required checks and human review.

A trusted main job can inherit completed source checks after comparing the actual
Git tree and execution identity with authenticated PR evidence. Changed trees can
only reuse individual checks whose inputs match. Immutable artifacts are bound to
repository/workflow, latest run/attempt, required jobs and digest; ordinary writable
caches do not grant release authority. Independently passed checks in a failed run
can be restored without marking the failed workflow or whole gate successful.
Changes to verifier/workflow controls require a conservative bootstrap run.

### Selecting verification by impact

Local selection compares the merge base of HEAD and `origin/main` with the working
copy, including staged, unstaged and untracked files. Fetch main before starting
work. CI compares its exact commit with the latest successful **main-push** Public
quality run that is an ancestor. Failed, cancelled and superseded runs do not
advance that baseline: the next run includes all outstanding changes. If history
or API evidence cannot establish a baseline, run the full gate. Manual dispatch
also runs the full gate; it cannot substitute for main-push release evidence.

| Changed inputs | Selected checks |
| --- | --- |
| Prose or source comments/JSDoc with unchanged parsed code | Documentation checks and their build prerequisites; no browser or package unit tests |
| Story or its local helper | Importing stories, plus Storybook contract/type checks |
| React implementation | Package contracts, builds/types/unit tests, docs, Core compatibility and transitively importing stories |
| Core implementation | Package contracts, builds/types/unit tests, docs, Core compatibility and transitively importing stories; no browser test when no Story/preview imports the changed Core module |
| Package unit tests only | Package builds/types/unit tests |
| Publish/Deployment helpers or their workflows | Their tooling tests; no browser suite |
| Known verification orchestration | Verification tooling tests; no browser suite |
| Known docs/generator/readme helpers and root docs-only script edits | Documentation plus owning tooling checks; no unrelated browsers |
| Known packed-consumer/dependency/pair helpers | Package/release and owning tooling checks; no unrelated browsers |
| Quality workflow/runtime configuration | Full gate, because Node/Bun/runner/install changes can affect execution |
| Package version-only change, or lockfile workspace versions with identical resolved dependencies | Release/docs checks and build prerequisites; no browser or unit suite |
| Actual dependency/lock resolution changes | Full gate; not treated as release metadata |
| Global CSS/assets, dependencies, shared configuration, deleted UI modules or unknown inputs | Full gate |

Story selection follows relative imports/re-exports, literal dynamic imports and
React and Core public subpath exports, including NodeNext `.js` specifiers that
resolve to TypeScript sources. Explicit `import type`/`export type` declarations
are erased at runtime and covered by package typechecks. Preview decorators/loaders/setup are shared by
all stories. Generated Paraglide modules are opaque dependencies; changing their
locale/configuration inputs selects the full gate. JSX/TypeScript/Vite compiler
directives are code inputs even when written in comments.
Unresolved imports, computed dynamic imports, glob imports and unsupported mappings
fall back to all stories. Cyclic imports are traversed safely. Every selected story
still runs in all four browser conditions with the same memory guards and fatal
accessibility checks. The selector does not use test-name guesses or silently drop
unknown files. Each CI job summarizes its baseline and selection; the local plan
is recorded in ignored `.verification/quality-plan.json`.

Selected Storybook suites run as the React `test:browser` Turbo task. Its key
includes the canonical sorted Story selection, React/Core sources and built
entries, Storybook/Vitest configuration, translations/assets, memory-guard helpers,
lockfile, Node/Bun/platform/architecture, CI image and relevant environment. A partial
suite cannot satisfy another selection or the full suite; only successful task
execution is cached. Cache hits suppress old browser output so replayed logs do
not look like a fresh browser run. A cache miss runs the unchanged four browser conditions with
six-file batches, executing one viewport/theme condition per guarded invocation.
Each viewport project retains one worker and sequential files. Core-only changes still run relevant unit/types
and the two-Core matrix; import analysis determines whether UI tests are needed.
Unknown inputs, unreadable metadata and changed resolved dependencies remain
conservative. Version-only detection compares file contents, not commit messages
or filenames. Source quality from a successful ancestor remains usable only when
all accumulated changes are covered by the selector.

Use `bun run verify:full` to request every normal check, or
`bun run quality:ci --dry-run` to inspect the local selection and commands.
`bun run test:consumer` remains an explicit packed-consumer check and a mandatory
publication check. Source quality success proves the selected changes were checked;
it does not claim that every story was rerun for every prose change.

Package-specific stable GitHub Releases use the separate `publish.yml` workflow.
Publishing an `appkit-core-vX.Y.Z` or `appkit-react-vX.Y.Z` Release starts verification
and stages only that package for npm maintainer approval with 2FA. A manual
completion dispatch confirms approved bytes/tags and records the Deployment. See [Releasing](releasing.md) before publishing
a Release; tag pushes alone do not publish npm packages.

The full gate also runs `bun run check:react-core`: React types, unit tests and
packed-consumer SSR/load checks against both its minimum registry Core dependency and
the new Core archive in separate temporary installations. Network access is required.
For Core fixes that must reach React users, add an ID, the first required Core
version, a reason and the planned React adoption version to `react-core-policy.json`.
Core preparation can retain the published React dependency until that adoption
version; the gate reports the requirement as pending. An outdated dependency blocks
CI at the deadline, and `bun run check:react-core --release` blocks every React
publication until all required fixes are adopted, even if compatibility tests pass. See [the release procedure](releasing.md#react-compatibility-with-independently-versioned-core).

Biome starts with four blocking rules: unreachable code, unsafe finally blocks,
debugger statements and duplicate parameter names. Broader style rules can be added
in separately reviewed changes. Use `bun run format -- path/to/file.ts` when explicitly
formatting selected files. Generated outputs, build artifacts and local verification
files are outside the Biome source scope; do not exempt application tests or examples
from secret scanning merely because a credential is labeled a dummy.

Two narrow source comments suppress Biome compatibility diagnostics: TypeScript's
`resolution-mode` type import in the AI SDK transport, and a reachable block after
a labeled resource-search loop. These suppressions do not change emitted runtime
behavior or exclude either whole file from linting. Tailwind directives are enabled
in the CSS parser. Review these exceptions when upgrading Biome.

## Storybook development

Run `bun run storybook` from the repository root, then open
http://localhost:6006. The command builds public Core and generates React's
translations before starting the isolated Vite workspace.
`bun run check:storybook` checks story types and public import boundaries;
`bun run build-storybook` creates the static preview in
`packages/appkit-react/storybook-static/`.

Stories and their in-memory providers live in `packages/appkit-react/stories/`,
outside the library build and npm payload. Keep both individual stories and
composed examples limited to components and dependencies owned by this public
repository. Enterprise-only screens stay in their owning private repository.

The preview supplies Appkit CSS, theme state and a separate QueryClient for each
selected story. Authentication and form stories add their own mock authentication
and in-memory data providers. These fixtures demonstrate isolated UI states;
they do not verify hosted authentication, durable persistence or backend access
controls. Component descriptions identify their exact public import and required
setup. Keep technical descriptions in English and preserve localized UI fixtures.


After changing this guide, run `bun run docs:generate` and `bun run check:docs`
to update and validate the generated portal copy. Documentation generation needs
both package builds: run `bun run build` first in a clean checkout.

### Browser verification

Install the pinned Chromium once with `bunx --no-install playwright install chromium`
(on Linux CI, add `--with-deps`). Run `bun run test:storybook` for the full suite.
The affected subset is selected by `quality:ci` and the Node 24 quality job.
Use `bun run verify:full` or a manual quality dispatch for full coverage.
Publication requires the target commit's successful main-push Source quality run
and does not rerun this browser suite.

Every CSF3 story runs with fatal axe checks in Chromium at 1280×900 and 390×844,
in both light and dark mode. The preview and browser runner compile the real
Appkit CSS with Tailwind. Palette stories cover default, blue, green, rose, orange
and future in both modes, assert the active classes and check semantic text-token
contrast (including alpha compositing). Open modal/select/popover stories audit
their real portals. Arbitrary host custom colors require host validation.

The HTTP lifecycle stories use browser MSW with unhandled requests rejected,
Fetch-based host adapters, shared Zod response schemas and the real public auth,
profile, data and file components. Auth/profile, table, form and file-browser
compositions cover loading, success, empty, error, signed-out, restricted and
privileged states. Native file previews cover loading, text, zero-byte data,
network rejection and non-2xx HTTP responses. Interaction stories use real clicks,
keyboard navigation and focus return; layout checks measure containment, overflow,
tap targets, clipping and overlap. These are isolated component/host-contract tests,
not hosted identity, database authorization or seeded-backend E2E evidence.

The runner executes up to six story files at a time in one viewport/theme
condition. Each project uses one worker with file parallelism disabled; all four
conditions and successive file batches run sequentially. The current 75-file suite uses
52 guarded invocations. Using one viewport at a time avoids
concurrent browser memory peaks while sharing startup across more files. The first
batch in each condition contains only two files to leave room for initial
dependency optimization; later batches contain up to six.
Turbo streams fresh
browser output immediately, including batch start/completion, duration and RSS;
cache hits still suppress replayed test logs. Each batch gets a fresh process
tree. Aggregate RSS is capped at the smaller of 3 GiB and one-third of physical
memory, the Node heap at 1 GiB (tightened from 1.5 GiB), and a batch at ten minutes. A resource limit or
failed process inspection fails the run; no stories are skipped. The guard kills
only its invocation's process groups, including detached browser descendants,
on completion, failure or interruption. Do not start another browser suite in a
parallel agent. Reduce batch size/concurrency after a limit failure; do not raise
the limit or weaken assertions to obtain a pass. The runner prints measured peaks.
`node --test scripts/guarded-process.test.mjs` checks guard failure and cleanup.
The guard and its regression tests are imported github-docs templates;
`scripts/lib/README.md` records their canonical repository, pinned revision, file
mappings and update procedure. Maintain shared behavior in github-docs and keep
Appkit-specific budgets and batching in this repository’s runner.

Axe cannot replace assistive-technology or design review. No screenshot baselines
are generated by this suite; intended visual changes still need human approval.

## Generated workflow maintenance

See [workflow supply and local quality](workflow-supply.md) for `quality:commit`, `quality:push`, generated workflow checks and the actual selection/reuse limits.

## Contract evidence and host responsibilities

Use the owning [development policy](https://tech-docs.alneas.com/policies/development-policy.md#security-operations-and-lifecycle-contracts)
for coding and lifecycle review. Inspect existing Core abstractions before adding a
provider connection; keep provider SDKs behind optional entries. Core's adapter
and action tests exercise malformed input, explicit failures, cancellation and
cleanup. Packed consumers verify the distributed import boundary separately.
`conformance:check` inspects public manifest/import/alias/symlink boundaries; its
pinned clause catalog predates newer policy clauses and is not current whole-policy
certification. Computed import findings require review.

`test:verification-tooling` exercises the unit runner with real passing, failing,
empty and skipped fixtures. Package unit tasks require fresh nonempty JUnit output
without failures or skips, and remove their temporary reports on exit. Runner edits
select package checks and verification tooling through the maintained push/CI
selector; the Turbo test key includes the runner and test configuration. A process
exit alone does not prove a suite ran.

The approval example's tests cover changed arguments/registration/session, rejection,
revocation while authorization is pending, concurrent approval and replay. Tool
bridges enforce explicit exposure, output projection and per-session call limits;
execution sessions retain cancellation ownership until work settles. These are
in-memory application contracts. Trusted server authorization, expiring approval
credentials, durable replay protection and authorization across MCP/plugin hosts
remain the consuming service's responsibility. Injected instructions are data, not
host authorization; no live-model safety evaluation is implied by these tests.

For implemented AI/data capabilities, applications own applicable outbound
destination/data-class approval, retention and
delete propagation, equivalent fallback policy and a budget shared across retries
and delegation. A bridge call limit is not a token/cost budget, and cancellation
does not prove remote billing or effects stopped. Tenant isolation in file/search
indexes, exports, queues, signed links and offboarding requires service-specific
tests; generic adapter fixtures do not verify those delivery surfaces.

Policy adoption adds no triage/remediation deadline, recurring monitoring duty,
backport or future security-support guarantee. Describe a reporting contact only
if one is actually offered; do not invent one or imply availability. Existing
published or contractual commitments remain separate. For a security fix chosen
for release, identify affected consumers, deliver it under the release policy and
verify delivery. This gate establishes no response SLA. Supported runtime/package declarations and compatibility consumers
are checked, while deprecation decisions and consequential API/security/data/CI
review still require human review. No reviewer approval is inferred from a green
suite. Recovery targets, isolated restores, persisted-schema migrations, durable-job
deduplication/quarantine/replay and plugin suspension are host capabilities, not
provided by the in-memory execution history. Verify affected implemented behavior in the owning service; adopting this
policy does not require absent platforms, RTO/RPO targets or periodic restore
exercises.
Public documentation/asset/search/AI withdrawal and cache invalidation belong to
the publishing service and portal; local builds do not establish deployed removal.

Reviewed no-release rationale for the contract-verification update: changes affect
maintainer tests, verification orchestration and contributor guidance only. Package
exports and runtime behavior are unchanged; no package version bump or consumer
upgrade is required.

## Dependency constraints

Apply the shared [dependency-range contract](https://tech-docs.alneas.com/policies/development-policy.md#dependency-ranges-and-reproducible-resolution).
Distributed runtime dependencies and peers default to compatible caret ranges,
starting at a published version with all required APIs/fixes. Frozen installs keep
exact resolutions and integrity in bun.lock. Range edits do not authorize an
unrelated dependency upgrade. Pre-1.0 caret ranges stay within their minor line;
`^0.0.x` does not admit the next patch. Package versions remain independent.

React 0.3.1 uses the confirmed published Core minimum `^0.2.2`. `check:react-core` tests that published
minimum and the current packed Core separately, verifying exact installed version,
archive integrity, shared module identity, types and runtime behavior. A required
fix raises the minimum; allowing the fixed version is insufficient. These lanes
currently accept explicit exact/caret/tilde constraints; other forms need an
explicitly reviewed verifier extension. Do not infer whole-range verification
from one locked installation. Changed constraints require packed-consumer checks.

Existing narrower constraints remain scoped exceptions: the dnd-kit 0.5.1 family
and TanStack Query/Table paired packages retain their reviewed coordinated
versions, with Query host/provider identity checked in the existing consumers.
Revisit them in a dedicated dependency update with aligned-pair and singleton
checks; this policy adoption does not establish compatibility for untested
combinations. The pre-1.0 excelize-wasm peer remains 0.1.3 until another compatible
version has been exercised by its feature consumer. Tooling and isolated-fixture
pins keep their existing contracts.

The packed-consumer gate records separate archive, documentation and dependency
results. Its dependency checks exercise the changed Core constraint against its
published minimum, updated compatible registry selection and the explicit candidate
archive, with supported minimum/locked/updated React host peers. Unchanged runtime
dependencies resolve through their natural peer-compatible installation graph;
the receipt retains their actual selected versions and integrity. Passing these
bounded lanes does not certify unselected optional SDK combinations. A failed
exploratory optional-feature check remains an independent diagnostic; it cannot be
relabelled as a passing required lane. Keep strict declaration checks enabled.

## AI-assisted review

Apply the shared [AI-assisted review contract](https://tech-docs.alneas.com/policies/development-policy.md#ai-assisted-code-review)
in the existing PR/task record. Give an independent reviewer the current diff,
intent, applicable instructions and relevant code/check evidence, without the
implementation conversation. Record severity, trigger, impact and file/line
evidence for actionable findings; distinguish introduced defects, existing issues
and optional improvements. Record each disposition with reasons and verification.
A closed thread alone does not resolve a defect; verified blocking defects must
be fixed or covered by an existing authorized narrow exception.

Focus re-review on fixes and affected dependencies. Count review/fix rounds for
the same change across commits; stop automatic iteration after three rounds and
reassess. Further rounds need the maintainer's recorded rationale and bounded
scope. The cap never clears outstanding checks. Scale depth to consequences;
retain existing human approval requirements and bind evidence to the reviewed
head/base. A no-findings report states scope and limits. Author self-review must
be labeled and does not establish independent review. Confirmed escapes become
focused regressions or concise review instructions where useful.

This is the project review procedure, not a newly deployed AI gate. The shared
[review controller](https://tech-docs.alneas.com/templates/review-control/README.md)
requires protected persistent state, a fresh read-only provider session and real
host approval adapters. Those integrations are not configured here. Existing
`merge:check`, required CI and human decisions remain in force; no synthetic
approvals, new fixed reviewer count, automatic repair loop or unattended merge
is introduced. Evaluate maintained reviewer model/prompt/tool changes with the
shared [review-evals procedure](https://tech-docs.alneas.com/templates/review-evals/README.md),
keeping clean examples and confirmed defect cases within their owning visibility.
