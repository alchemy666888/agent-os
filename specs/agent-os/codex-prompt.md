# Codex implementation prompt: Agent OS V1.0

Status: Approved

## Assignment

Implement the approved Agent OS V1.0 specification in `specs/agent-os/` when the owner authorizes implementation. Deliver the eleven Markdown documents and carry out the approved verification and release tasks within the authority granted. The source of truth is the private GitHub repository `alchemy666888/agent-os`.

Apply [ADR-0001](../../docs/adr/0001-rust-first-architecture.md) as architectural context only. Rust is the default for future executable components. For V1.0, leave the toolchain untouched, create no Cargo workspace or binaries and keep both host procedures usable with Markdown alone. Continue to use the approved manual conformance checks. Route any proposal for native tooling to separate planning.

The owner approves this handoff separately from authorizing execution. During specification review, leave every implementation task pending. Repository creation, remote writes and publication each require applicable authority. Check existing authorizations before asking for a decision.

## Source of truth

Before any change, read this handoff and all three source documents in full from the same specification set.

1. [requirements.md](requirements.md) at `specs/agent-os/requirements.md` defines the required behavior, exclusions and acceptance criteria.
2. [design.md](design.md) at `specs/agent-os/design.md` defines component ownership, data boundaries, platform loading and recovery.
3. [tasks.md](tasks.md) at `specs/agent-os/tasks.md` defines the dependency order, changes, verification and completion criteria.

Verify the document-level header of all four files, including `specs/agent-os/codex-prompt.md`, reads `Status: Approved`. Individual task statuses describe execution progress. If an approval is missing, stop before editing and ask for the specific missing approval or approved file.

## Preflight

1. Confirm the owner's execution request, permitted actions, release root and active project. Read applicable workspace instructions and repository conventions. Preserve platform safeguards, local instructions and unrelated changes.
2. Inspect the directory and existing targets. If a Git worktree is present, check its root, branch, revision, configured destination and working changes without exposing credentials. A local specification directory alone does not establish the remote's state.
3. Record the starting revision or initial file inventory, relevant existing guidance and baseline check results. Identify how to recover them without disturbing project data. Inspect any prior task notes and verify their evidence before resuming.
4. Check that the plan covers the 28 requirements, 9 design components and 24 acceptance criteria. Confirm the 14 task IDs and dependencies. Resolve a mismatch before acting on it.

## Execution

Use the approved task list for the exact steps. On a new implementation, begin with TASK-001. On resumption, use the earliest unfinished task whose dependencies are complete.

For every task, confirm its dependencies are `Completed`, mark it `In Progress` before making changes, perform only the listed work and run its specified verification. Record the change, observed result, evidence location and material limitations in that task's implementation notes. Mark it `Completed` only when all completion criteria pass. Within the four approved specifications, only individual task statuses and implementation notes in `tasks.md` may change during implementation.

| Tasks | Deliverables and checks |
|---|---|
| TASK-001, TASK-002 | Create `AGENTS.md`, `knowledge/PRINCIPLES.md` and `knowledge/PATTERNS.md`. Keep essential rules in the root. Check the direct-answer path, ownership, examples and provenance. |
| TASK-003, TASK-004, TASK-005, TASK-006 | Create `protocols/ROUTING.md`, `protocols/MEMORY.md`, `protocols/VERIFICATION.md` and `protocols/IMPROVEMENT.md`. Check dynamic discovery, skill composition, progressive loading, four memory layers, L0–L3 verification and owner-controlled improvements. |
| TASK-007, TASK-008, TASK-009 | Create `adapters/CHATGPT.md`, `adapters/CODEX.md`, `README.md` and `evaluation/CONFORMANCE.md`. Keep adapters limited to platform usage. Include version selection, recovery and manual cases covering all 13 edge cases. |
| TASK-010 | Verify the private destination, access and existing content before any remote write. Resolve uncertainty about an inaccessible repository. With authority, establish the candidate and inspect the committed tree at its exact revision against AC-001, AC-002, AC-020, AC-021 and AC-024. Check all eleven files and their internal links. |
| TASK-011, TASK-012 | Run the shared scenarios in fresh, authorized ChatGPT and Codex sessions respectively. Use the same candidate commit and separate evidence records. Check the effective root and a supporting protocol on each host. |
| TASK-013 | Reconcile both runs and document inspections against all 24 criteria. Demonstrate recovery on disposable copies and prove that missing evidence, a revision mismatch or a failed case blocks release. |
| TASK-014 | Confirm permission to publish, owner approval of the exact tested candidate, private visibility and an unused tag. Tag that commit only. Verify the remote target and release record, including evidence, rationale and recovery instructions. Never move a published tag. |

### Evidence and release decision

Use synthetic inputs and simulate external consequences. Exercise each specialist intent without naming the skill, the research-to-specification handoff, a missing capability and the handoff fallback. Verify that private preferences remain in a user-controlled location and project state stays within its authorized project. Use an in-chat handoff when writing is unsafe or unavailable.

Record the commit, host, date, scenario, requirement and acceptance IDs, capability conditions, expected and observed behavior, sanitized evidence, outcome and limitations. Use `Pass`, `Fail`, `Blocked` or `Untested`. Credit a fallback only for the behavior actually observed. If a required host cannot be exercised, record the gap and block release. Never simulate a successful host run.

Keep evaluation records and subsequent task progress updates separate from the tested candidate. Preserve prior failures. If release content changes, identify a new candidate, repeat the document inspections and run the full suite on both hosts. Release requires every mandatory check to pass on the same revision.

## Stop conditions

Pause the affected work when a material decision is missing, instructions conflict, access is insufficient, verification cannot be completed, a change would exceed scope or a consequential action lacks authorization. If an approved task is active, mark it `Blocked`, record the reason and ask one precise question about what is needed to resume. Never advance a dependent task past a blocker.

If a write has an uncertain outcome, inspect the destination before retrying. Preserve conflicting edits. For a substantive requirement, design or task change, reopen the SDD workflow at the earliest affected document and obtain renewed approvals in sequence. Do not invent requirements or silently redesign the solution.

## NOT-TO-DOs

- NTD-001, NTD-002, NTD-007, NTD-009 — Exclude a standalone app, dashboard, external database, server, automated benchmarking engine and unnecessary compatibility layers.
- NTD-003, NTD-004 — Leave existing skills unchanged. Never install plugins or tools automatically.
- NTD-005, NTD-006 — Never rewrite governance automatically or synchronize sensitive data across platforms automatically. Keep credentials, personal memory and unrelated project records out of the framework repository.
- NTD-008 — Write original guidance. Do not reproduce Copybook's library or require its paid content.
- NTD-010 — Start implementation only after all specification approvals and the owner's implementation authorization.

## Completion report

Lead with the actual outcome and any blocker. Include completed, blocked and remaining task IDs, changed paths, verification results with evidence, deviations and material limitations. Report the candidate commit, ChatGPT and Codex results separately, recovery outcome and release decision. If publication occurred, include the verified tag and rollback target. Otherwise state what remains unpublished and why. Keep claims limited to the checks performed.
