# ADR-0002 — Cloudflare Worker adapter for the web pilot

**Proposed for owner review.** Limited to the optional Git-connected web deployment. No change to the portable Markdown release or its outstanding conformance checks.

[ADR-0001](0001-rust-first-architecture.md) defaults future executables to Rust. This adapter proposes a narrow exception for the web pilot. The existing Worker serves JavaScript assets and Cloudflare supplies a native JavaScript interface to HTTPS cookies, static assets, Web Crypto, streams, outbound requests and rate limiting. A Rust/Wasm implementation would need a compiler, packaging and host bindings on this deployment path. No speed claim is made. Use standard Worker modules here without Cargo, npm runtime dependencies or a second service. Rust remains the default elsewhere.

The single-owner pilot uses a machine-generated 256-bit password, a server-side digest and independently signed eight-hour session cookies. No Zero Trust account or database is required. Sign-out clears the browser cookie. Immediate revocation of a copied cookie requires rotating the session secret for all devices. Login throttling is approximate. Revisit managed identity or server-side sessions before adding users, password recovery or individual session revocation.

Sending reviewed prompts is optional and can disclose prior messages and guidance to a selected provider. Authentication and model selection are enforced by the Worker. Model output has no permission to perform actions. The manual Markdown workflow is independently usable. See [configuration and rollback](../cloudflare-worker.md).
