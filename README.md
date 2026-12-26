# Agent OS

Agent OS is a Markdown framework for deciding how much process a request needs, when to pause and what evidence supports completion. The canonical source is the private [alchemy666888/agent-os repository](https://github.com/alchemy666888/agent-os). The eleven documents work without installing tools, plugins, a runtime, a database, a server or a synchronization service.

## Start with one version

1. Preserve current instructions and record the starting setup for each host. Leave skills, project data and personal records in place.
2. Choose an approved release tag in the private repository. A tag is a version name. Follow it to the commit and compare the full commit ID with the release record. Take every file from that commit. A moving branch cannot identify a fixed release. If there is no approved tag, use an explicitly authorized revision for review only.
3. Start with [AGENTS.md](AGENTS.md). Follow [ChatGPT setup](adapters/CHATGPT.md) or [Codex setup](adapters/CODEX.md) and verify the active core and a protocol in a fresh session. Record the revision used on each host.

## Find guidance

| Need | Reference |
| --- | --- |
| Understand a decision | [Principles](knowledge/PRINCIPLES.md) and [patterns](knowledge/PATTERNS.md) |
| Choose or combine skills | [Routing](protocols/ROUTING.md) |
| Resume a project | [Memory](protocols/MEMORY.md) |
| Check an outcome | [Verification](protocols/VERIFICATION.md) |
| Propose a change | [Improvement](protocols/IMPROVEMENT.md) |
| Evaluate a revision | [Manual conformance](evaluation/CONFORMANCE.md) |

## Upgrade and recover

Select upgrades explicitly on each host. Retain the previous known-good version, switch the whole set together and repeat the adapter check and an affected behavior. Resolve mixed revisions before continuing.

If behavior regresses, reselect the last known-good tag and verify its commit. On first adoption restore the recorded original guidance and stop referencing the added files. Preserve unrelated edits and data. Repeat the affected case, record the result and submit any correction for review.

## Release review

Keep sanitized run evidence outside the tested tree. Only after conformance and explicit owner approval of the exact commit may an authorized maintainer publish an unused tag pointing to it. Verify the remote target and record the tag, commit, rationale, approval, evidence references and previous good revision or first-adoption recovery instructions. Never move a published tag.
