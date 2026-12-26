# ADR-0001 — Use Rust for future Agent OS executables

**Accepted on 26 December 2026** by the project owner.

## Decision

Keep the portable framework in Markdown. Use Rust by default for future executable components developed by Agent OS. The first candidate for native tooling is a local command-line tool, subject to a separately approved need. This decision authorizes no implementation or release.

Agent OS V1.0 remains usable in ChatGPT and Codex with the eleven framework documents alone. Users need no Rust installation, Cargo project, binary, service or additional plugin. The four specifications and this record are project documentation outside those eleven deliverables.

## Boundary between guidance and execution

| Concern | Markdown owns | Future Rust tooling may do |
|---|---|---|
| Knowledge and routing | Principles, skill selection rules and fallback behavior | Index authorized files and identify matching candidates. |
| Authority and state | Approval rules, memory boundaries and handoff conventions | Check permissions before actions and validate local records. |
| Verification | Required evidence, expected behavior and release criteria | Detect broken links, missing identifiers or inconsistent records. |

Keep each rule in one authoritative place. A derived index must be rebuildable from the selected revision. If a tool disagrees with that revision, report the mismatch and use the approved guidance. A tool cannot grant permission, rewrite policy or certify live platform behavior from static checks.

For example, a future link checker could identify a missing protocol file locally. A clean link report would still leave the ChatGPT and Codex behavior checks to be performed on the same candidate.

## Rationale and trade-offs

Rust supports native distribution, explicit error handling and control over resource use. Those properties suit local checks and repeated indexing. They come with compilation time, platform-specific builds and additional maintenance. Language choice alone cannot reduce the time a remote model or external service takes to respond.

| Alternative considered | Why it was deferred |
|---|---|
| Require Rust in V1.0 | Adds setup and build work before a local bottleneck has been demonstrated. |
| TypeScript or Python as the default | Both support rapid prototyping. For local distribution, the project prefers native binaries and direct control over resource usage. |
| Keep every future workflow manual | Preserves simplicity, but leaves repeated, deterministic checks to people even when their cost becomes significant. |

## When to introduce a tool

1. Identify a repeated problem and propose the smallest local command that addresses it. Define its inputs, outputs, permissions, failure behavior and Markdown fallback.
2. Measure the current workflow on representative, non-sensitive inputs. For a performance claim, set a target before testing and compare the same workload, hardware and revision. Report elapsed time, peak memory and any setup cost. Separate local work from model and network time.
3. Specify how both hosts can continue using the documents without the tool. Prefer local processing and minimal dependencies. Justify each new dependency by its function, maintenance cost and permissions. Avoid automatic installation and silent data transfer.
4. Obtain approval for the implementation scope and acceptance criteria before building. Record results against the baseline before adoption. Keep the manual path if the benefit does not justify the added complexity.

Revisit this decision if measurements, platform limits or distribution costs favor another approach. Record any exception and its rationale in a follow-up decision. No release date, crate, storage engine or host integration is selected here.

## Related specifications

- [V1.0 requirements](../../specs/agent-os/requirements.md) define portability and behavioral conformance.
- [V1.0 design](../../specs/agent-os/design.md) defines the document boundaries.
- [Implementation plan](../../specs/agent-os/tasks.md) and [Codex handoff](../../specs/agent-os/codex-prompt.md) govern the current release.
