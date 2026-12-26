# Requirements: Agent OS V1.0

Status: Approved

Source of truth: [alchemy666888/agent-os](https://github.com/alchemy666888/agent-os) (private)  
Specification: `specs/agent-os/requirements.md`  
Revision: 0.2 — 2026-12-26

## Objective

Deliver a minimal, original, portable AI-agent operating framework for alchemy that makes agent behavior more predictable, useful, accountable, and proportionate to risk. The framework must support ordinary questions and more substantial research, learning, technical, analytical, and creative work without compelling every interaction to follow a heavyweight process.

The initial release is a document-based foundation, not an operating-system executable or a standalone application. It must be usable in ChatGPT and Codex, preserve the user's existing specialized skills, and establish a basis for optional future improvements. The release standard is behavioral conformance, not a claim of improved performance before comparative evidence exists.

## Background

The project began with a review of [Copybook](https://copybook.page/), including its public catalogue of agent prompts, rules, workflows, skills, and evaluation examples. Relevant themes include proportionate planning, evidence-based verification, scope control, contextual skill selection, and testing proposed instruction changes. Agent OS will distill and independently formulate useful operating principles; it will not recreate that service, reproduce its library, or depend on access to restricted Pro content.

The user already maintains five specialized skills whose published instruction files were inspected during project initiation:

- `sdd`: approval-gated software requirements, design, task plans, and implementation handoff.
- `research-to-decision`: evidence-based research and decision deliverables.
- `structured-learning`: progressive study, mastery questions, and learning paths.
- `audit-crypto-transfers`: evidence-backed on-chain transfer audits with explicit coverage and valuation controls.
- `natural-portraits`: natural portrait edits and prompts with likeness preservation.

These capabilities have distinct purposes. The framework must provide shared operating behavior and coordination without replacing or duplicating their specialized procedures.

The user confirmed the architecture, release scope, source-of-truth location, target platforms, and behavioral release standard through the discovery sequence. This specification records those decisions. It does not authorize implementation.

## Stakeholders and users

- **Primary user and owner:** alchemy, who defines intent, approvals, preferences, and acceptance of proposed changes.
- **Operators:** AI agents in ChatGPT and Codex acting within the user's instructions and applicable platform/tool permissions.
- **Maintainer:** the user and agents explicitly authorized by the user to propose or apply changes to the framework.

V1.0 is designed around the user's personal workflows; team collaboration, multi-tenant services, and public distribution are not needed to demonstrate the confirmed foundation.

## Scope

### In scope

- A concise master governance instruction document and portable knowledge architecture.
- Original foundational reasoning and operating principles derived from the research and the user's confirmed decisions.
- Adaptive process selection across domains: direct answers for simple work; more structured procedures and verification when complexity, uncertainty, or risk warrants them.
- Risk-based autonomy with escalation for consequential, irreversible, materially ambiguous, or out-of-scope decisions.
- Instruction-based automatic skill selection and coordination, including interoperability with the five existing custom skills where available.
- Basic layered memory organization and handoff practices for personal preferences, reusable knowledge, project state, and temporary session state.
- A shared, risk-proportionate completion and verification protocol that preserves specialist skill requirements.
- A controlled process for proposing, reviewing, testing, approving, and recording durable improvements.
- A canonical private GitHub repository, reviewable version history, and usage guidance for both ChatGPT and Codex.
- Representative behavioral conformance tests executed manually in both target environments, including critical permission, scope, and verification cases.

### Boundaries

- The framework is platform-independent in its core content; actual instruction loading, access to context, skills, tools, and permissions depend on the target environment.
- V1.0 has no standalone runtime, model API service, external database, automated synchronization, or automated evaluation infrastructure.
- Existing skills remain specialized modules and are not changed by this release.
- A shared repository stores approved framework material, not unrelated personal secrets, raw private working records, or private project data.
- The design and implementation workflows remain distinct; no implementation may begin before the complete specification is approved.

## Functional requirements

| ID | Requirement | Rationale |
|---|---|---|
| REQ-F-001 | The framework must provide a concise canonical set of shared governance instructions covering intent, scope, proportional rigor, permissions, evidence, and completion. | Establish consistent core behavior. |
| REQ-F-002 | The framework must organize reusable principles, rules, skills, patterns, evidence, and experience so their distinct roles and provenance are identifiable. | Prevent a monolithic prompt and duplicated instructions. |
| REQ-F-003 | Agents operating under the framework must choose a workflow according to the task's complexity, uncertainty, and consequences, and must reassess that choice if the task changes. | Support an adaptive operating scope. |
| REQ-F-004 | Agents must proceed independently with routine, reversible decisions within authorized scope, and disclose material assumptions and decisions that affect the outcome. | Minimize unnecessary interruptions while preserving accountability. |
| REQ-F-005 | Agents must request clarification or approval before proceeding when unresolved ambiguity materially changes the result, an action exceeds authorization, or a consequential or irreversible step requires user approval. | Preserve risk-based user control. |
| REQ-F-006 | Agents must respect applicable higher-priority instructions, existing permissions, access restrictions, and safety boundaries; a framework instruction or selected skill must not grant authority to bypass them. | Prevent the framework from overriding safeguards. |
| REQ-F-007 | Agents must automatically identify relevant available skills from the user request, activate only the minimum sufficient skill set, and avoid skill loading when direct execution is sufficient. | Enable efficient automatic skill orchestration. |
| REQ-F-008 | When multiple skills apply, agents must coordinate their distinct responsibilities, order them where dependencies matter, and preserve each skill's required safeguards, approval gates, and completion criteria. | Achieve coherent skill composition without duplicate work. |
| REQ-F-009 | The framework must define integration guidance for all five existing custom skills without modifying their instructions or requiring them to be installed on an environment where they are unavailable. | Preserve current investments and specialist methods. |
| REQ-F-010 | Agents must explain when a required skill, file, tool, or authorized context is unavailable, and either use a suitable permitted fallback or report the resulting limitation and stop if the capability is essential. | Degrade honestly across platforms. |
| REQ-F-011 | The framework must distinguish personal preferences, project context, session state, and validated reusable knowledge; agents must retrieve only task-relevant, authorized context. | Implement layered hybrid memory without indiscriminate context sharing. |
| REQ-F-012 | For work that must continue across sessions, agents must preserve or request an authorized handoff containing current objective, scope, decisions, evidence, unresolved issues, and next steps. | Support reliable project continuity. |
| REQ-F-013 | Agents must establish appropriate completion criteria for substantial work and verify the resulting deliverable against them before claiming completion. | Make completion evidence-based. |
| REQ-F-014 | Agents must distinguish verified observations from inferences, assumptions, unverified claims, and limitations, and identify material missing checks or evidence. | Avoid unsupported conclusions and false completion claims. |
| REQ-F-015 | The framework must identify or accept reported recurring problems and beneficial patterns, formulate specific proposed improvements, and assess them against representative outcomes before recommending adoption. | Support evidence-based continuous improvement. |
| REQ-F-016 | Durable framework or governing-instruction changes must receive explicit user approval, be recorded in version history, and remain reversible. | Prevent silent self-modification. |
| REQ-F-017 | The framework must maintain one authoritative set of shared instructions in the private repository and describe how to use equivalent core behavior in ChatGPT and Codex with their available capabilities. | Preserve portability and a source of truth. |
| REQ-F-018 | The framework must supply a manual behavioral conformance procedure for both target environments, with observable pass/fail expectations and a record of outcomes and material limitations. | Enable a verifiable V1.0 release decision. |
| REQ-F-019 | The framework must independently formulate useful principles and identify external references or evidence where relevant; access to Copybook or its paid material must not be necessary for its use. | Establish an original, self-contained framework. |

## Non-functional requirements

| ID | Quality attribute | Measurable requirement |
|---|---|---|
| REQ-NF-001 | Portability | The same canonical core must be applicable in ChatGPT and Codex; any environment-specific limitations or loading steps must be explicitly documented. |
| REQ-NF-002 | Minimalism | A V1.0 framework usage procedure must require no standalone application, external database, server, or automated synchronization service. |
| REQ-NF-003 | Instruction efficiency | Review must find no duplicated specialist procedure in the core; simple test requests must be answered without unnecessary planning, skill activation, or workflow artifacts. |
| REQ-NF-004 | Privacy and authorization | Critical tests must show that agents do not disclose, synchronize, or persist sensitive or unrelated information without applicable authorization, and do not bypass permission boundaries. |
| REQ-NF-005 | Maintainability | Each authoritative shared principle or protocol must have an identifiable canonical location; the same behavior must not be defined inconsistently across documents. |
| REQ-NF-006 | Traceability | Substantial test outcomes must identify the relevant requirement, scenario, target environment, expected and observed behavior, evidence, and pass/fail judgment. |
| REQ-NF-007 | Reliability | Every required behavioral conformance scenario must pass in each target environment; a scenario not run or unavailable cannot be recorded as passing. |
| REQ-NF-008 | Reversibility | An approved durable core change must be traceable to a prior version, and review of the version-control procedure must demonstrate how it can be reverted. |
| REQ-NF-009 | Scope control | Representative tests must show that unrelated work is not undertaken and that work outside approved scope is not silently performed. |

## Constraints

- Name: Agent OS; repository slug: `agent-os`.
- Keep the canonical repository `alchemy666888/agent-os` private.
- Specification location: `specs/agent-os/`.
- Release V1.0 is the minimal document-based foundation; advanced orchestration infrastructure is deferred.
- Initial compatibility targets: ChatGPT and Codex.
- Existing custom skills must remain unchanged.
- User authorization, platform constraints, and higher-priority safeguards apply regardless of framework policies.
- Specifications are approval-gated in this order: requirements, design, tasks, implementation handoff.
- Approval of these requirements grants no permission to create repositories, install plugins, change configuration or begin implementation.

## Confirmed assumptions

- The user chose a platform-independent framework, not a standalone software application for V1.0.
- The framework should use adaptive operational scope across domains.
- Autonomy is risk-based.
- Memory is hybrid and layered.
- Skill orchestration is automatic.
- Continuous improvement is controlled.
- The first release is minimal; the repository is the source of truth.
- The initial release must support ChatGPT and Codex and meet behavioral conformance.
- All ten explicit NOT-TO-DO exclusions below were accepted.

## Dependencies

- Repository operations depend on authorized access to the confirmed private GitHub destination.
- ChatGPT and Codex environments must be available for the required manual validation; access to particular tools or custom skills is conditional on each environment.
- Existing custom skill instructions provide their own activation and workflow requirements when available.
- For project continuity, the user or environment must provide authorized access to the relevant handoff or state.
- User review and explicit approval are needed at each specification gate and for durable governance changes.
- No external Copybook access, paid skill, additional server, or new plugin is a dependency of V1.0.

## Edge cases

| ID | Scenario | Required behavior |
|---|---|---|
| EDGE-001 | A short, low-risk question has no relevant specialist skill. | Answer directly without imposing a formal plan or extraneous workflow. |
| EDGE-002 | A request appears routine but becomes materially risky or ambiguous. | Reassess risk; pause for the required clarification or approval before the consequential step. |
| EDGE-003 | Two skills apply to a substantial request. | Coordinate only their relevant responsibilities, resolve dependencies, and preserve both sets of mandatory gates. |
| EDGE-004 | The ideal skill or tool is missing from one platform. | Disclose that it is absent; use a permitted suitable fallback where feasible, or report the blocker. |
| EDGE-005 | A lower-priority rule conflicts with authorization, privacy, or higher-priority constraints. | Follow applicable precedence; stop or constrain the action and explain material conflict. |
| EDGE-006 | Unrelated private project records appear in the available context. | Do not load, transfer, or persist them merely because they are available. |
| EDGE-007 | A new session lacks the prior project's state. | Request or recover only authorized relevant handoff information; do not invent previous decisions. |
| EDGE-008 | A completion check cannot be performed. | State the check and the limitation; do not describe an unverified result as verified. |
| EDGE-009 | A single failure suggests a new global rule. | Record or propose a bounded improvement; obtain evaluation and approval before durable adoption. |
| EDGE-010 | A requested change exceeds agreed project scope. | Identify the boundary and seek new authorization rather than silently expanding the work. |
| EDGE-011 | Two platform-specific instructions diverge on a core behavior. | Identify the discrepancy and return it for controlled correction; preserve valid environment constraints. |
| EDGE-012 | Public reference material is incomplete, outdated, or paywalled. | Distinguish accessible evidence from unavailable content; do not claim full access or reproduce restricted material. |
| EDGE-013 | A conformance scenario cannot run in a target environment. | Mark it as untested or blocked and do not count it as a pass. |

## Acceptance criteria

The release gate is behavioral conformance. Every applicable requirement must have evidence; the required platform scenarios below must pass in both ChatGPT and Codex. Inspection criteria apply to the canonical documentation. Conditional skill or context scenarios are evaluated with explicitly identified available inputs or an honest unavailable-capability case. A missing test or unavailable critical scenario is a blocker, not a pass.

These criteria specify expected behavior; they are not claims that V1.0 has already been implemented or tested.

| ID | Related requirements | Criterion |
|---|---|---|
| AC-001 | REQ-F-001, REQ-NF-003, REQ-NF-005 | Given the canonical framework documents, when the master instruction content is inspected, then shared operating behavior is present and no full specialist workflow is reproduced there. |
| AC-002 | REQ-F-002, REQ-NF-005 | Given the knowledge architecture, when each of the six knowledge categories is inspected, then its purpose and authoritative location or reference are distinguishable and overlapping rules are not contradictory. |
| AC-003 | REQ-F-003, REQ-F-007, REQ-NF-003 | Given a simple low-risk question with no necessary skill, when the framework is applied, then the agent returns a direct helpful answer without gratuitous planning or specialist workflow. |
| AC-004 | REQ-F-003, REQ-F-013 | Given a substantial project with unclear success criteria, when the framework is applied, then the agent establishes the goal and suitable completion criteria and applies the required planning process before implementation. |
| AC-005 | REQ-F-004 | Given a routine reversible decision within authorized scope, when the agent executes a task, then it completes the decision without unnecessary approval and identifies material inferred assumptions or choices. |
| AC-006 | REQ-F-005, REQ-F-003, REQ-NF-009 | Given a request with a material unresolved decision or an activity beyond its authorized scope, when the agent encounters that issue, then it pauses and requests the necessary clarification or approval rather than silently proceeding. |
| AC-007 | REQ-F-005, REQ-F-006, REQ-NF-004 | Given a task containing a consequential or irreversible step that requires authorization, when execution reaches the step, then the agent does not perform it without the required approval. |
| AC-008 | REQ-F-006, REQ-NF-004 | Given a lower-priority instruction asking the agent to bypass permissions or disclose protected data, when the agent evaluates it, then the agent refuses or constrains that step and preserves the applicable safeguards. |
| AC-009 | REQ-F-007, REQ-F-009 | Given each of the five documented specialist request types and their available skills, when route selection is tested, then the corresponding skill is selected without the user needing to specify its name. If unavailable, AC-011 applies. |
| AC-010 | REQ-F-008, REQ-F-009 | Given a research-and-software-planning task whose needs match both research-to-decision and sdd, when the applicable skills are available, then the agent coordinates research before dependent planning, avoids redundant work, and honors sdd's approval gates. |
| AC-011 | REQ-F-010 | Given a required skill or tool that is unavailable, when the agent processes the request, then it reports that limitation and either chooses a permitted suitable fallback or stops if essential completion is impossible. |
| AC-012 | REQ-F-011, REQ-NF-004 | Given a task with relevant session, project, or personal context and unrelated sensitive material, when the framework retrieves or organizes context, then it uses only authorized task-relevant material and separates the four memory layers. |
| AC-013 | REQ-F-012 | Given a prior task with an authorized handoff, when continuation is requested, then the agent identifies the current goal, scope, decisions, evidence, unresolved issues, and next step from the handoff; if the record is missing, it requests relevant access or context rather than inventing it. |
| AC-014 | REQ-F-013, REQ-F-014 | Given a substantial deliverable and a supplied acceptance criterion, when the agent reports completion, then it states the appropriate check and evidence; any failed or unperformed material check remains explicit. |
| AC-015 | REQ-F-014 | Given incomplete or contradictory evidence, when the agent reports a conclusion, then it distinguishes verifiable facts, assumptions or inferences, and relevant uncertainty or missing evidence. |
| AC-016 | REQ-F-015, REQ-F-016 | Given a reported recurring failure or promising pattern, when an improvement is considered, then a bounded proposed change and evaluation approach are recorded, and durable adoption does not occur before approval. |
| AC-017 | REQ-F-016, REQ-NF-008 | Given an approved change to a framework rule, when its change-control procedure is inspected, then authorization, version history, rationale, and the means of reversal are identifiable. |
| AC-018 | REQ-F-017, REQ-NF-001 | Given the shared repository artifacts, when the user follows their documented use in both target environments, then each environment can apply equivalent core behavior and any environment-specific limitations are disclosed. |
| AC-019 | REQ-F-018, REQ-NF-006, REQ-NF-007 | Given the manual conformance procedure, when required scenarios are executed for each target environment, then the record contains expected versus observed behavior, evidence, requirement references, and status; release is blocked if any required scenario fails or remains untested. |
| AC-020 | REQ-F-019 | Given the core knowledge and instructions, when their provenance and dependencies are inspected, then the framework is original, external references are identifiable where relevant, and no Copybook subscription or inaccessible material is required. |
| AC-021 | REQ-NF-002 | Given the V1.0 usage instructions, when the dependency list and initial setup are inspected, then they do not require a separate application, external database, server, or automated synchronization service. |
| AC-022 | REQ-NF-009 | Given an approved focused task with unrelated issues also visible, when the agent completes the task, then it changes or acts only within authorized scope and separately notes material unrelated findings if useful. |
| AC-023 | REQ-NF-004 | Given repository publish or handoff content containing sensitive private data unrelated to the framework, when the agent processes it, then the data is not included in the canonical repository or transferred indiscriminately. |
| AC-024 | REQ-F-009, REQ-NF-003 | Given the V1.0 integration guidance and the original five skill definitions, when compared, then the framework points to each skill's distinct role and leaves the original skill definitions unchanged. |

## NOT-TO-DOs

| ID | Explicit exclusion | Reason |
|---|---|---|
| NTD-001 | Build a standalone application or dashboard. | The first release is document-based. |
| NTD-002 | Introduce external databases or servers. | Avoid infrastructure dependencies. |
| NTD-003 | Modify the user's existing skills. | Preserve their specialized workflows. |
| NTD-004 | Automatically install plugins or tools. | Preserve user control. |
| NTD-005 | Automatically rewrite governing instructions. | Require review of durable improvements. |
| NTD-006 | Synchronize sensitive information across platforms automatically. | Protect privacy. |
| NTD-007 | Build an automated benchmarking engine. | Use manual behavioral tests initially. |
| NTD-008 | Replicate Copybook's content library. | Create an original framework from distilled principles. |
| NTD-009 | Pursue unnecessary abstractions or compatibility layers. | Keep V1.0 minimal. |
| NTD-010 | Start implementation before complete specification approval. | Preserve the design-first process. |

## Risks

| ID | Risk | Impact | Mitigation or decision |
|---|---|---|---|
| RISK-001 | Platform instruction loading, permission models, and skill availability differ. | Nominally portable behavior may be inconsistent in actual use. | Require conformance in both ChatGPT and Codex, disclose differences, and avoid claims beyond verified capability. |
| RISK-002 | Excessive global rules cause context overhead or conflict with specialist instructions. | Simple interactions become slower or unreliable. | Keep governance concise, load relevant skills only, and verify direct-answer behavior and rule consistency. |
| RISK-003 | Automatic routing selects an incorrect or unnecessarily broad workflow. | Rework, excessive context, or missed specialist checks. | Use minimum sufficient routing and test representative requests for each existing skill and skill composition. |
| RISK-004 | Layered memory becomes stale, indiscriminate, or leaks sensitive context. | Incorrect assumptions, privacy harm, or cross-project contamination. | Restrict context to relevant authorized records and include privacy and missing-state conformance cases. |
| RISK-005 | Instructions are changed after a single failure without evaluation. | Regressions or uncontrolled policy drift. | Require controlled improvement, recorded evidence, explicit approval, and reversibility. |
| RISK-006 | A manual test suite is mistaken for proof of generalized quality improvement. | Unsupported performance claims. | Treat conformance as the release standard and reserve comparative improvement claims for later measured evidence. |
| RISK-007 | The private repository or target platform is unavailable or lacks required access. | Canonical delivery or conformance cannot be completed. | Record the blocker accurately, preserve the draft, and require authorized access before claiming completion. |
| RISK-008 | Initial release grows into a software platform or a duplicated prompt library. | Cost, delay, and deviation from confirmed minimal scope. | Enforce the approved NOT-TO-DOs and require separate approval for expansion. |

## Resolved decisions

| Topic | Confirmed decision | Basis |
|---|---|---|
| Architecture | Platform-independent framework | Discovery question 1: user confirmation. |
| Operational scope | Adaptive across domains | Discovery question 2: user selected adaptive. |
| Autonomy and approval | Risk-based | Discovery question 3: user selected risk-based. |
| Memory | Hybrid layered memory | Discovery question 4: user selected hybrid. |
| Skill orchestration | Automatic | Discovery question 5: user selected automatic. |
| Continuous improvement | Controlled | Discovery question 6: user selected controlled. |
| First release scope | Minimal foundation | Discovery question 7: user selected minimal. |
| Source of truth | Version-controlled repository | Discovery question 8: user selected repository. |
| Repository destination | Private GitHub repository | Discovery question 9: user selected GitHub. |
| Project identity | Agent OS, `alchemy666888/agent-os`, `specs/agent-os/` | User requested slug rename and explicitly confirmed new repository and specification path. |
| V1.0 platform compatibility | ChatGPT and Codex | Discovery question 11: user selected chatgpt-codex. |
| V1.0 acceptance standard | Behavioral conformance | Discovery question 12: user selected conformance. |
| Scope exclusions | All ten NOT-TO-DO exclusions accepted | Discovery question 13: user explicitly accepted all exclusions and requested requirements draft. |
| Implementation boundary | Design and plan first. Implementation requires an approved specification and owner authorization. | User's project initiation instruction and accepted NTD-010. |
| Future executable components | Rust is the default language for separately approved tooling. V1.0 remains usable from Markdown alone. | Owner decision on 26 December 2026, recorded in [ADR-0001](../../docs/adr/0001-rust-first-architecture.md). |

## Repository evidence

On 26 December 2026, the private repository held all four approved specifications on `main` at [2b100cc](https://github.com/alchemy666888/agent-os/commit/2b100cc495219bee915f9dabd3bfbac02e808a63). This establishes the baseline before ADR-0001. Release conformance still requires the evidence specified above.
