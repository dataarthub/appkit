# Appkit public repository

This is the independent public repository dataarthub/appkit. It owns exactly two
npm packages: @alneas/appkit-core and @alneas/appkit-react, both initially 0.1.0.
Keep package.json, bun.lock, turbo.json and CI local to this repository. Never
create a workspace, production source alias or file/link dependency to the sibling
appkit-private repository. Library dependencies use compatible published registry constraints by default;
keep exact resolutions/integrity in bun.lock and review narrower exceptions.
Private consumers use published versions; only selected disposable verification
fixtures replace them with reviewed archives. Never copy Private sources or
operational evidence into public packages or the approved documentation manifest.

Core owns framework-free storage, data, schema, graph, AI and regional contracts.
React owns UI, forms, tables, providers and React AI bindings. Keep optional SDKs
behind explicit feature entries, host React contexts external, and CSS explicit.
Preserve native ESM, CommonJS, NodeNext declarations and the published runtime
minimum Node 24.0.0. Development/test tools require ^24.15.0 || >=26.0.0; use the
latest Node 24 patch from .nvmrc. Keep the isolated Node 24.0.0 packed-consumer
verification independent. Normal no-emit checks use TypeScript 7; keep
`typescript` Compiler API imports and declaration generation on the TypeScript 6
compatibility alias. Run `typecheck:6` when checking compiler compatibility.

Run only checks matching changed inputs. Reuse recorded passes for unchanged
implementations. Turbo caches deterministic build/type/unit tasks; do not fabricate
cache results from logs. Run packed consumers for changed exports, dependencies or
package boundaries. Select browser/DB checks when those integrations change; do
not rerun them for prose edits. No commits, pushes, publication or deployment
without explicit authorization.

Canonical documentation is English; portal translation and deployment belong to
github-docs. Each feature guide must show its exact published import subpath and
required peers/providers/styles. Install package names, not subpaths. Keep JSDoc,
examples and consumer instructions aligned. Read CONTRIBUTING.md and RELEASING.md.

## Optional development skills

When Superpowers is available in the agent's environment, use its relevant skills
for planning, implementation, debugging, review and verification. Read the applicable
skill instructions and explain which skills are being used. Follow the user's
instructions and repository requirements when adapting the workflow. If Superpowers
is unavailable, continue with the repository's documented workflow.

Keep project decisions and useful plans in the appropriate repository documentation.
Do not copy external skill instructions or templates into the repository unless
needed; preserve the required attribution and license notices when doing so.

## Shared standards

### Documentation
- Policy: https://tech-docs.alneas.com/policies/documentation-policy.md
- Skill: https://tech-docs.alneas.com/skills/document-authoring/SKILL.md

### Development and release
For implementation and verification selection, read:
- Policy: https://tech-docs.alneas.com/policies/development-policy.md
- Skill: https://tech-docs.alneas.com/skills/developing-projects/SKILL.md

For automated testing and verification setup (UI & non-UI):
- UI, Storybook, Playwright & Kratos auth: https://tech-docs.alneas.com/skills/testing-ui-services/SKILL.md (Boilerplate: https://tech-docs.alneas.com/templates/testing/README.md)
- Logic, Hono, Oracle DB & contracts: https://tech-docs.alneas.com/skills/testing-logic-services/SKILL.md (Boilerplate: https://tech-docs.alneas.com/templates/testing-logic/README.md)

For release preparation, publication or partial-release recovery, read:
- Policy: https://tech-docs.alneas.com/policies/release-policy.md
- Skill: https://tech-docs.alneas.com/skills/preparing-releases/SKILL.md

Keep local commands, architecture and release conditions in this repository's
CONTRIBUTING.md, RELEASING.md and executable configuration. Preserve stronger
local gates. Follow existing user authorization for Git and external writes.

Generated exports references, AI metadata and indexes come from
scripts/generate-docs.mjs. Edit their source manifests, guides and consumer skill,
then regenerate. The GitHub README is plain Markdown; portal landing pages carry
frontmatter. docs.manifest.json selects approved Public documents only.
Use .verification/tmp for normal fixtures and .verification/logs for receipts.
Packed consumers use system temp to avoid ancestor node_modules resolution and
must clean up in finally. Keep verification evidence ignored and out of manifests.

### Project README verification

- README target list: `readme-policy.json`
- README validation: `bun run docs:readmes`
- Portal README metadata is generated from its owning source; update and verify it through the project documentation commands.

- Generated README/documentation freshness: `bun run docs:generated` (temporary regeneration; does not repair normal output).

- Generated output configuration: `generated-policy.json`.


## Verification handoff and merge

Push checks are lightweight security/workflow checks. Before handoff, satisfy the
affected checks locally or in Ready PR CI through execution or validated reuse.
Before an authorized merge, run `bun run merge:check --pr <number>` from the clean
reviewed checkout and confirm every other required PR check and review. Keep the
existing required up-to-date branch rule enabled. The command is read-only and
source-specific; success does not authorize a merge. Raw logs without reusable
input/run bindings remain historical records, never manufactured cache passes.

## Dependency constraints and AI review

Follow CONTRIBUTING.md for published minima, compatible ranges, isolated consumer
lanes and temporary coordinated-version exceptions. Follow its AI-assisted review
section for independent context, evidenced findings, disposition and bounded
re-review. Author self-review is not independent review or human approval.

### Verification outcome reuse

Preserving stronger gates means preserving required outcomes and provenance, not
unconditionally repeating suites. Reuse requires authenticated current-attempt
success, matching source/workflow/tree/runtime and immutable unexpired artifact
bytes. PR/main inheritance keeps current base/head/tree and fresh safety guards.
Release source reuse permits only an explicit image-dependent fallback; missing
or incompatible authority blocks staging. Reviewed incident recovery remains full
fresh. npm approval waiting ends at staging; dispatch completion explicitly with
the original producer ID after approval.
