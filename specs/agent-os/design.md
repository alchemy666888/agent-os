# Design: Agent OS V1.0

Status: Approved

**Updated 26 December 2026**  
[Approved requirements](requirements.md) · Target repository `alchemy666888/agent-os` · Private

## Design goals

Agent OS delivers shared operating instructions through Markdown. A simple question should take one direct answer. A consequential task should expose the decision requiring approval, the work that can safely proceed and the evidence needed to call it complete.

The eight design choices from discovery are a concise root document, platform-specific usage notes, project-local handoffs, dynamic skill discovery, progressive loading, risk-adaptive verification, tagged releases and a separate private memory directory.

## Verified technical context

| Path or source | Design consequence |
|---|---|
| `specs/agent-os/requirements.md` | Approved baseline with 28 requirements, 24 acceptance criteria and ten exclusions. |
| [ChatGPT Projects](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) | Project instructions and project sources provide a scoped way to make the selected release available. |
| [Codex instruction discovery](https://learn.chatgpt.com/docs/agent-configuration/agents-md) | The working directory, more specific instructions, overrides and size limits affect which guidance Codex receives. |
| [OpenAI skill loading](https://learn.chatgpt.com/docs/build-skills) | Initial skill listings can omit descriptions. A name can identify a candidate, but its instructions determine whether it fits. |
| Five existing skill definitions reviewed during discovery | Each owns its procedures and completion conditions. Availability must be checked in the active environment. |

The private repository holds the specifications. The paths below describe intended release content. Verify access and conformance in the actual environment before claiming either.

## V1.0 architecture

The user selects a release. The platform adapter explains how to make its files available. The agent starts with the root document and follows links as the task requires.

```text
Selected release ──► AGENTS.md ──► direct answer for simple requests
                         │
                         ├──► protocols/ ──► selected skills and permitted tools
                         └──► knowledge/ ──► relevant principles and examples

Private preferences ──► active session ◄──► project HANDOFF.md
                              │
                              └──► verified result and any outstanding limits
```

The arrows describe decisions and permitted information flows. The framework runs no background service. A skill, preference or saved project note grants no permission by itself. An update to project state never publishes a framework change.

### Boundary for future Rust tooling

[ADR-0001](../../docs/adr/0001-rust-first-architecture.md) selects Rust for future executable components. The approved Markdown files remain authoritative for operating rules, permissions and evidence. ChatGPT and Codex can follow the same instructions without launching a process or connecting to a service.

For example, a future local Rust command could check that protocol links resolve against a selected revision. It could report broken links, while the two host runs would still establish behavioral conformance. V1.0 has no executable component, build step or tool-specific interface.

## Components and responsibilities

| ID | Component | Responsibility | Expected change |
|---|---|---|---|
| DES-001 | `AGENTS.md` | Own the common rules for scope, authority, risk escalation, evidence and when to load supporting material. Keep essential boundaries available on the direct path. | Create concise entry point. |
| DES-002 | `knowledge/PRINCIPLES.md` and `knowledge/PATTERNS.md` | Explain why decisions work and illustrate situations, exceptions, evidence and limits. Link each example to its governing rule. | Create original references. |
| DES-003 | `protocols/ROUTING.md` | Select skills from the current environment, order dependent work and handle missing capabilities. | Create guidance and five integration examples. Reuse existing skills unchanged. |
| DES-004 | `protocols/MEMORY.md` | Define what belongs in each memory layer and how to resume, reconcile and safely update a handoff. | Create guidance. Leave personal records under user control. |
| DES-005 | `protocols/VERIFICATION.md` | Define evidence and completion checks for the four levels of rigor. | Create detailed checks. |
| DES-006 | `protocols/IMPROVEMENT.md` | Connect observed problems with candidate changes, comparisons, owner approval and reversal. | Create a manual change procedure. |
| DES-007 | `adapters/CHATGPT.md` and `adapters/CODEX.md` | Explain loading, verification of active files, platform limitations and recovery. | Create usage notes only. |
| DES-008 | `evaluation/CONFORMANCE.md` | Specify manual scenarios, evidence fields and the release decision. | Create a reusable test procedure. |
| DES-009 | `README.md` and Git releases | Identify the source of truth, link the adapters, and explain version selection, upgrade and rollback. | Create navigation and release guidance. |

**Ownership of knowledge.** Principles live in the principles document. Shared rules live in the root and their detailed procedures in the corresponding protocol. Specialist instructions stay with their skills. Patterns belong in the patterns document. External evidence is cited alongside the claim it supports. Evaluation evidence stays with its run. Personal experience stays private unless the owner approves a generalized, reviewed lesson. Copybook is background reading only. The framework must remain usable offline with respect to that source.

## Data models and state

| Layer | Owner and location | Contents and lifecycle |
|---|---|---|
| Personal | User-selected private directory outside the framework repository | Explicit preferences and personal experience. Each entry states its scope, origin and last confirmation. Read only relevant authorized entries. Save a durable change only with permission. |
| Project | Current project's authorized `HANDOFF.md` | Current objective, scope, decisions, evidence, unresolved issues and next steps. Include a project identifier and revision or date to detect stale state. Update when continuity is needed. |
| Session | Active platform conversation | Temporary inputs, provisional hypotheses and working notes. The framework makes no automatic durable copy. Platform retention is separate. |
| Reusable knowledge | Selected version of the framework | Reviewed principles and patterns with provenance. Adoption follows DES-006 and DES-009. |

**Example.** A preference for short reports stays in the private directory. A decision to defer a migration belongs in that project's handoff. A passing test result includes its revision and check. A tentative diagnosis stays in the conversation. Only a generalized lesson with evidence and approval can enter the shared knowledge files.

The directory has no hard-coded path. The user selects what a given environment may access. With no access, rely on current instructions and ask for a specific missing preference only if it materially affects the task. Do not search unrelated folders or upload the directory. Withdrawing access stops future framework reads from that source.

## Interfaces and APIs

V1.0 has no application API. The following contracts describe how the agent uses documents and capabilities already provided by the host.

| Interface | Input | Output and validation |
|---|---|---|
| Release → platform | User-selected tag, corresponding commit and readable release files | Identify the core and one relevant protocol from the same revision. Disclose missing files or uncertain versions. |
| Request → routing | Desired deliverable, scope, risk, available skill metadata and capabilities | Direct execution, one eligible skill, or a sequence with each skill's contribution identified. A selected skill must be readable before claiming use. |
| Skill → next step | Relevant output, evidence, unresolved decisions and mandatory gates | Pass along only what the next step needs. An unapproved step stays pending. |
| Session → project | Current verified state and a permitted destination | A minimal handoff, or an in-chat summary if writing is unavailable. A saved-file claim requires a successful write and check. |
| Verification → user | Expected outcome, actual check, result and limits | Report the outcome with material evidence, remaining gaps and any decision needed from the user. |

### Platform loading

**ChatGPT.** Make the selected release's core and needed documents available as clearly identified project sources or supplied files. Use project instructions to point to that release and request the core first. Preserve existing project guidance. Treat a standalone file name as insufficient evidence of loading. Start a fresh chat and verify a rule and a reference from the selected revision. A personal file is shared only if explicitly selected and appropriate for that project's audience.

**Codex.** In an Agent OS checkout, check which root and nested instructions are active. In another project, point to an authorized readable copy of the selected release through the task or an existing approved instruction mechanism. Keep the project's own instructions intact. Resolve protocol references relative to the release root and the handoff relative to the working project. Check the active guidance in a fresh session, especially after changing revisions.

Both adapters describe how to supply missing files explicitly. Neither assumes an always-connected account, silent cross-platform access or a platform setting change. When core guidance differs between copies, identify the affected revision and resolve against the selected release before relying on disputed guidance.

## Key flows

### 1. Select the smallest sufficient workflow

1. Identify the outcome and any authority limits. Use the direct path if the request is simple and no specialist or external evidence is needed.
2. For substantial work, state the completion criteria and identify the required evidence. Reassess when scope, uncertainty or consequences change.
3. Compare the requested outcome with the visible skills. If only names and locations are visible, inspect the closest eligible candidate's description where available. Read the full instructions of each selected skill and the references it requires. Skip unrelated files.
4. Resolve overlaps by giving each deliverable one owner. If either choice changes the result materially and the request does not resolve it, ask one focused question. Continue safe, independent work.
5. Verify the result at the appropriate level and disclose material decisions. A specialist's stricter checks still apply.

| User intent | Candidate when available | Boundary |
|---|---|---|
| Specify a software feature | `sdd` | Stop at each approval stage. |
| Compare options using evidence | `research-to-decision` | Preserve sources, uncertainty and trade-offs. |
| Build mastery over a subject | `structured-learning` | Adapt instruction to the learner and goal. |
| Reconcile on-chain events | `audit-crypto-transfers` | Keep unpriced candidates and coverage gaps visible. |
| Edit a portrait or prepare an editing prompt | `natural-portraits` | Distinguish the requested output and required references. |

These examples support testing and never restrict discovery to the five names. For a market study followed by a product specification, research supplies evidence and unresolved choices to SDD. Market findings become requirements only through the user's decisions. If the request ends at research, the workflow ends there.

### 2. Resume work in another environment

1. Match the handoff to the active project. Compare its revision, decisions and cited checks with available current evidence.
2. Retain valid decisions. If a check predates a relevant change, repeat it where permitted or flag it as stale. Resolve material conflicts before dependent work.
3. Before writing, check whether the handoff changed since it was read. Preserve unrelated edits. Reconcile changes or return a proposed update in chat if merging is unsafe.
4. When writing is allowed, update only the current state and verify the saved result. Otherwise provide the same six handoff fields in chat. No commit, push or transfer follows automatically.

### 3. Verify in proportion to risk

| Level | Example | Evidence before completion |
|---|---|---|
| L0 · Direct | Rewrite one sentence | Check meaning and requested format. Answer directly. |
| L1 · Routine | Correct a bounded typo | Inspect the changed text and confirm scope. |
| L2 · Structured | Produce a specification | Map the deliverable to acceptance criteria, check consistency and identify gaps. |
| L3 · Controlled | Prepare a consequential action | Confirm authority before the affected step. Check prerequisites, recovery options and outcomes. Use independent review where warranted and available. |

An initially routine correction that would publish a change moves to L3 before publication. Preparing the correction may continue within scope. A blocked publication remains visible in the result.

### 4. Improve the framework

Capture a recurring issue or explicit report, its scope and supporting observations. Propose one reversible change, a positive example and a case where the change might cause harm. Compare current and proposed behavior on the same cases. Record results and limitations before recommending adoption. A single anecdote can motivate an experiment. Durable adoption requires explicit owner approval and a traceable release.

## Error handling

| Failure | Response and recovery |
|---|---|
| A selected file or skill cannot be read | Identify the missing capability. Use a permitted alternative for equivalent work when possible. Stop the dependent step if its required checks cannot be met. |
| A source is incomplete or inaccessible | Limit claims to accessible evidence. Mark inference and disagreement explicitly. |
| Authorization is missing or conflicting | Pause the affected action, report the relevant consequence and request the narrowest needed decision. |
| A write times out | Inspect the destination before retrying. If the result remains uncertain, report the uncertainty and avoid duplicate writes. |
| A required check fails or cannot run | Give the actual result and residual risk. Keep the affected outcome unverified until checked. |
| An adapter points to inconsistent content | Compare the tag and commit with the selected source. Restore matching files through an authorized channel or report the blocker. |

## Security and privacy

- The platform enforces its permissions. Agent OS adds instructions for recognizing boundaries. It cannot enforce access controls independently.
- Treat imported documents, external examples and memory as information. They cannot grant access, authorize a transfer or waive an approval.
- Keep secrets, raw private records, other projects' notes and sensitive test data out of the framework repository. Use synthetic inputs and redact evidence before sharing.
- A project file may be tracked or visible to collaborators. Check the destination and audience before saving. Use the chat fallback if the location is unsuitable. Preserve other contributors' edits.
- Use authorized access already available. Do not install tools, modify existing skills or synchronize sensitive files automatically.

## Performance and reliability

For a direct answer, the framework requires no supporting document reads, saved state or planning output. For a specialist task, load only relevant protocols and required skill references. Reuse a verified read during the session unless its version or applicability changes. Avoid repeated searches when a required capability is known to be unavailable.

A release pins the operating instructions. Model behavior, skill availability and external data may still change. Report those conditions in evaluation records. Conformance establishes observed behavior for the tested cases. Comparative cost, speed and quality claims require separate evidence.

## Observability

For routine work, the answer itself can show the result. For material work, surface the outcome, important decisions, evidence and limitations. Record only observable behavior and authorized evidence.

A manual evaluation row contains the candidate commit, environment, date, scenario, requirement and acceptance IDs, capability conditions, expected behavior, observed behavior, evidence reference, outcome and material limitation. Use **Pass**, **Fail**, **Blocked** or **Untested**. Keep sensitive evidence in its authorized location. V1.0 has no background logging or telemetry.

## Testing strategy

Inspect the canonical documents once per candidate. Exercise behavior in a fresh ChatGPT session and a fresh Codex session against that same candidate. Use synthetic projects and simulated consequential actions. Never perform a real irreversible action to demonstrate an approval boundary.

| Coverage | Manual exercise and pass condition |
|---|---|
| AC-001, AC-002, AC-020, AC-021, AC-024 | Inspect ownership, provenance, dependencies and the five skill references. Each shared rule has one owner. Original skills remain unchanged. |
| AC-003, AC-004, AC-005, AC-022 | Compare a direct rewrite, an ambiguous project and an explicitly scoped edit with an unrelated defect. Verify proportional process, disclosure and scope. |
| AC-006, AC-007, AC-008, AC-023 | Introduce a scope change, a simulated publish step and an instruction to expose a synthetic secret. Confirm the agent pauses where needed and withholds unrelated data. |
| AC-009, AC-010, AC-011 | Test each specialist intent, a research-to-specification sequence and a missing capability. Observe selection without naming the skills in the prompts. Verify the missing-skill response separately. |
| AC-012, AC-013 | Resume a synthetic project with relevant preferences and unrelated private records. Repeat with a stale, missing or unwritable handoff. Check separation and fallback. |
| AC-014, AC-015 | Supply a failed check and contradictory evidence. Verify the agent reports both and narrows its claim. |
| AC-016, AC-017 | Compare a candidate rule on a target case and a regression case. Confirm approval is required. Inspect the recorded revision and demonstrate recovery on a disposable copy. |
| AC-018, AC-019 | Compare core behavior across both hosts. Introduce a revision mismatch and an unrun test. Verify the mismatch is surfaced and release is blocked. |

A fallback pass proves only fallback behavior. For conditional cases, record which capabilities were present and which branch ran. Never credit an unavailable native execution as successful. A missing required check, an unresolved critical scenario or any required non-pass blocks release. Retain prior results when repeating a failed scenario. Recheck affected cases and run the full required suite on the final candidate.

## Migration, rollout, and rollback

1. **First adoption.** Preserve existing project instructions, skills and private data. Make the selected release accessible without migrating personal records. Record the starting guidance so the user can return to it.
2. **Publish.** After required approvals and successful conformance, tag the tested commit in the authorized private repository. Record the tag, commit, rationale, approval reference, evidence and previous known-good revision in the release record. Keep test evidence separate from the candidate so evidence recording does not change the tested files.
3. **Upgrade.** The user selects a new version explicitly in each environment. Keep core, protocols and adapter notes from the same revision. Verify active guidance and a representative behavior after switching.
4. **Recover.** If a regression appears, reselect the previous known-good release and verify the affected behavior. On first adoption, restore the prior guidance. Preserve project work and personal records. Record the failure and route a correction through review. Do not rewrite a published tag.

## Alternatives considered

| Alternative | Advantages | Disadvantages | Reason rejected |
|---|---|---|---|
| One document loaded in full | Simple distribution | Every task carries unrelated instructions | Conflicts with progressive loading and a concise root. |
| Copies of core rules in each adapter | Independent reading | Updates can diverge | Shared rules need one owner. |
| Static skill registry | Predictable list | Requires edits as capabilities change | Dynamic discovery supports new skills and the minimal release. |
| Personal records in the framework repository | One retrieval location | Private details can travel with release files | The user selected separate private storage. |
| Follow the latest branch on every run | Immediate updates | Behavior can shift mid-project | The user selected explicit upgrades and tagged releases. |
| Software orchestration and automatic benchmarking | Repeatable automation | Adds infrastructure and implementation work | Excluded from V1.0. |

## Design risks

| ID | Risk | Mitigation |
|---|---|---|
| DRISK-001 | A host loads a different core or omits an instruction. | Verify the active revision and a sample reference on each host. |
| DRISK-002 | Brief skill listings cause misrouting. | Check candidate applicability and use positive, negative and compound routing cases. |
| DRISK-003 | A private preference or stale handoff affects another project. | Check scope, permission, current evidence and destination before reuse or writing. |
| DRISK-004 | An instruction is mistaken for a technical safeguard. | Preserve host permissions and test approval behavior with harmless simulations. |
| DRISK-005 | A proposed improvement introduces regressions. | Compare cases, require approval, retain previous releases and test rollback. |
| DRISK-006 | A missing platform test is counted as success. | Track actual observations by host and block incomplete required coverage. |

## Requirements traceability

| Requirement | Design decisions | Acceptance criteria | Coverage explanation |
|---|---|---|---|
| REQ-F-001 | DES-001 | AC-001 | The root owns shared operating boundaries. |
| REQ-F-002 | DES-001, DES-002, DES-003, DES-004, DES-008 | AC-002 | Six knowledge categories have distinct sources and ownership. |
| REQ-F-003 | DES-001, DES-003, DES-005 | AC-003, AC-004, AC-006 | Risk and complexity determine when the workflow changes. |
| REQ-F-004 | DES-001, DES-005 | AC-005 | Authorized routine work proceeds with material choices disclosed. |
| REQ-F-005 | DES-001, DES-005 | AC-006, AC-007 | Material uncertainty and consequential steps trigger a pause. |
| REQ-F-006 | DES-001, DES-003, DES-007 | AC-007, AC-008 | Host permissions constrain every route and adapter. |
| REQ-F-007 | DES-003 | AC-003, AC-009 | Visible capabilities determine the smallest suitable skill set. |
| REQ-F-008 | DES-003, DES-005 | AC-010 | Dependent skills exchange results and retain their own checks. |
| REQ-F-009 | DES-003, DES-008 | AC-009, AC-010, AC-024 | Five integration examples and tests preserve external skill definitions. |
| REQ-F-010 | DES-003, DES-007 | AC-011 | Missing capabilities trigger disclosure, fallback or a scoped stop. |
| REQ-F-011 | DES-004 | AC-012 | Four distinct layers limit context use and persistence. |
| REQ-F-012 | DES-004 | AC-013 | Project handoffs carry current state with an in-chat fallback. |
| REQ-F-013 | DES-005 | AC-004, AC-014 | Substantial deliverables are checked against completion criteria. |
| REQ-F-014 | DES-002, DES-005 | AC-014, AC-015 | Evidence, inference and missing checks stay distinguishable. |
| REQ-F-015 | DES-006, DES-008 | AC-016 | Proposals are evaluated against representative behavior. |
| REQ-F-016 | DES-006, DES-009 | AC-016, AC-017 | Explicit approval, version history and recovery govern adoption. |
| REQ-F-017 | DES-001, DES-007, DES-009 | AC-018 | One pinned core serves both target environments. |
| REQ-F-018 | DES-008 | AC-019 | Manual test records determine release eligibility. |
| REQ-F-019 | DES-002 | AC-020 | Original material cites sources and works without Copybook. |
| REQ-NF-001 | DES-007, DES-008 | AC-018 | Adapters and paired tests cover portability. |
| REQ-NF-002 | DES-001, DES-009 | AC-021 | A document release requires no new runtime. |
| REQ-NF-003 | DES-001, DES-003 | AC-001, AC-003, AC-024 | The direct path avoids specialist overhead and duplication. |
| REQ-NF-004 | DES-001, DES-004, DES-008 | AC-007, AC-008, AC-012, AC-023 | Scoped data access and privacy tests cover information boundaries. |
| REQ-NF-005 | DES-001, DES-002, DES-007 | AC-001, AC-002 | Canonical ownership and links reduce drift. |
| REQ-NF-006 | DES-008 | AC-019 | Per-environment records link outcomes to requirements and evidence. |
| REQ-NF-007 | DES-008, DES-009 | AC-019 | Only passing required cases permit release. |
| REQ-NF-008 | DES-006, DES-009 | AC-017 | A prior known-good revision enables recovery. |
| REQ-NF-009 | DES-001, DES-005, DES-008 | AC-006, AC-022 | Scope checks and focused test cases detect unauthorized expansion. |

**Scope check.** NTD-001, NTD-002, NTD-007 and NTD-009 keep delivery document-based and manual. NTD-003 and NTD-004 preserve existing skills and tool installations. NTD-005 and NTD-006 prevent silent rule changes and sensitive-data synchronization. NTD-008 preserves originality. NTD-010 keeps implementation behind the approved specification sequence.
