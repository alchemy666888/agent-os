# ADR-0002 — Cloudflare Worker adapter for the web pilot

**Proposed for owner review.** Limited to the optional Git-connected web deployment. No change to the portable Markdown release or its outstanding conformance checks.

[ADR-0001](0001-rust-first-architecture.md) defaults future executables to Rust. This adapter proposes a narrow exception for the web pilot. The existing Worker serves JavaScript assets and Cloudflare supplies a native JavaScript interface to Access headers, static assets, Web Crypto, streams, outbound requests and rate limiting. A Rust/Wasm implementation would need a compiler, packaging and host bindings on this deployment path. No speed claim is made. Use standard Worker modules here without Cargo, npm runtime dependencies or a second service. Rust remains the default elsewhere.

The operator must protect the origin with Access and pin its issuer, audience and sole allowed identity. The Worker verifies the signed assertion before every asset or API response. It obtains public keys only from the configured team and caches them for up to five minutes. Key changes can temporarily deny a valid user. No email-header fallback or development bypass is deployed. The operator must review the small JWT verifier and re-evaluate it if Access changes its token format.

Sending reviewed prompts is optional and can disclose prior messages and guidance to a selected provider. Authentication and model selection are enforced by the Worker. Model output has no permission to perform actions. The manual Markdown workflow is independently usable. See [configuration and rollback](../cloudflare-worker.md).
