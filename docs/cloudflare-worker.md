# Private Agent OS Worker

Use **Workers & Pages → agent-os** for this Git-connected Worker. This replaces the previous static-only deploy command. The [Pages pilot](cloudflare-pages.md) remains an offline/manual alternative and cannot enforce this Worker’s authentication.

## Before merging

1. Keep the Cloudflare dashboard open for recovery and record the working deployment ID and build settings. Disable preview URLs and unrelated build branches. Use a single production hostname over HTTPS. No Zero Trust organization or database is required. Review the [runtime decision](adr/0002-worker-adapter.md).
2. Generate a unique password and independent signing secret locally in a private Mac Terminal window. Save the password in a password manager. Anyone who sees this output can sign in. Do not share it in chat, screenshots, Git, build settings or logs. Close and clear the terminal afterward.

```bash
(
  set -euo pipefail
  password=$(openssl rand -hex 32)
  hash=$(printf '%s' "$password" | openssl dgst -sha256 | awk '{print $NF}')
  printf 'Login password (save privately)  %s\n' "$password"
  printf 'AUTH_PASSWORD_HASH  %s\n' "$hash"
  printf 'SESSION_SECRET  '
  openssl rand -hex 32
)
```

3. In **Workers & Pages → agent-os → Settings → Variables and Secrets**, add the three **Secret** bindings below for production. Save the changes. Keep provider keys unset until you verify login and logout.

| Worker secret | Value |
| --- | --- |
| AUTH_USERNAME | A case-sensitive username of 1–128 ASCII letters, digits or characters from `_.@+-` |
| AUTH_PASSWORD_HASH | The generated SHA-256 digest in lowercase hex. Keep the actual password in your password manager only. |
| SESSION_SECRET | The independently generated 64-character lowercase hex signing key |

The generated password is a random 256-bit credential represented by 64 lowercase hex characters. The Worker hashes this exact string without a trailing newline. Use only this generator or an equivalent secure random generator. A fast digest is unsuitable for human-chosen passwords. Missing or invalid configuration returns 503.

## Activate the backend

In the connected Git build use branch **main**, repository root, build command **npm test** and deploy command **npx wrangler deploy**. Remove previous CLI asset flags. Confirm limiter namespaces 94301 and 94302 are unused by other limiters. After review and merge, confirm the build used the intended commit and root wrangler.jsonc. Keep Worker-first routing enabled for all assets.

1. In a private window visit the production URL. Expect the sign-in form. Direct requests to /app.js and /api/session should return 401. Check an incorrect password gives a generic error. Login allows approximately five attempts per minute per IP per Cloudflare location.
2. Sign in with your username and generated password. Open /api/session and verify your username and an empty providers array. Choose Account → Sign out. Reload /api/session and confirm 401.
3. Signed cookies are HTTPS-only, HttpOnly, SameSite Strict and scoped to the host. They expire after eight hours. Sign-out clears the current cookie. Other tabs can still display loaded data. Close them on shared machines. A copied cookie remains usable until expiry or secret rotation. Rotate SESSION_SECRET to invalidate all sessions. To reset a password, regenerate both secrets and replace both bindings. Keep the old values private until the new login works.

## Enable one provider at a time

First set spending and usage controls in the provider account. Add **both** corresponding secrets to the Worker and refresh after saving. Start with DeepSeek. Use exact model IDs available to your account with the listed streaming endpoint. Leave unused pairs unset. A model selector in manual mode does not call an API.

| Provider | Secret key | Model ID secret | Endpoint |
| --- | --- | --- | --- |
| DeepSeek | DEEPSEEK_API_KEY | DEEPSEEK_MODEL | api.deepseek.com/chat/completions |
| Anthropic Claude | ANTHROPIC_API_KEY | ANTHROPIC_MODEL | api.anthropic.com/v1/messages |
| xAI | XAI_API_KEY | XAI_MODEL | api.x.ai/v1/chat/completions |

Choose a model supporting streaming text, max_tokens and the endpoint above. The adapters do not negotiate alternate APIs or unsupported model parameters. The Worker sends the exact reviewed prompt as one user message. It may include previous conversation text and the private guidance you selected. This differs from independent enforcement of the Markdown by the server. Use only content cleared for that provider. No automatic provider switching, external tools or persistent conversation storage.

**Live check with authorized spend.** Use a fresh chat without private guidance and type “Reply with just the word ready”. Click Review and inspect the model, preview and destination. Only the explicit Send button should dispatch. Confirm streamed text, Stop, isolation when switching providers and the selected model on the answer. Check the provider usage record. Never load private guidance on an unverified deployment.

## API and limits

- GET /api/session returns the authenticated username and enabled provider/model pairs. No secret values are returned.
- POST /api/chat accepts JSON with exactly provider, model and prompt fields. The browser supplies its own Origin and an X-Agent-OS header with value reviewed. The header is a cross-origin guard. An authorized client can call the API directly. The Worker enforces identity, configured model, bounded inputs and rate limits.
- Results are newline-separated JSON records with text fragments followed by a done and truncated record. A stream error or missing terminal record means incomplete output. Partial replies remain visible but failed turns are excluded from future prompts.
- Limits are 64 KiB total request body, 2,048 provider output tokens, 60-second upstream timeout and 10 requests per minute per Cloudflare location. The limiter is approximate. These controls cannot guarantee a monthly cost ceiling. Stop may not prevent provider charges already incurred.
- No application logging of prompts or keys. Cloudflare and the provider have their own processing and retention policies. Treat exported transcripts as private.

## Test and recover

Workers Builds should install dependencies automatically from the root lockfile with development dependencies included. Use Node 24 as specified in `.node-version`. If the build image overrides it, set the build variable `NODE_VERSION` to `24`. Keep production credentials in Worker runtime secrets only.

Run `npm ci` then `npm test` from the repository root to reproduce the build check. The first step of `npm test` runs `npm audit --include=dev --audit-level=high` against the lockfile, including build and test dependencies. The install-time audit alone only reports findings. Low and moderate findings remain visible. A high or critical finding or an audit error stops the build before the deploy command. After the audit passes, the build checks browser script syntax, runs Node and Miniflare/workerd tests with synthetic credentials and intercepted provider calls, then validates packaging with Wrangler's dry run. No deployment or paid requests are needed. Verify the build log shows passing tests and a successful dry run before the separate deploy step. A failure stops this build before deployment. Fix the failing change on GitHub and rerun the build. This check runs after merge and does not cover manual deployments, browser interactions, live credentials or provider availability.

### When the audit blocks a build

- For a high or critical advisory, inspect the package path with `npm explain <package>`. Review the affected versions and choose a targeted patch. Commit any manifest and lockfile changes together after a clean install and a passing build. Avoid forced upgrades.
- For a registry outage, timeout or authentication error, leave the current deployment running. Check registry service and access, then retry the same commit when service returns. A failed audit leaves dependency status unknown.
- For urgent fixes, prioritize a reviewed patch through the same checks. If the active version is unsafe, restrict access or roll back to a known-safe protected version while resolving the blocker. Keep the audit enabled.
- The audit runs after installation. It cannot prevent install scripts from running. The locked esbuild and workerd postinstall scripts locate and check platform binaries and can download missing ones. Review script changes on upgrades and keep build credentials separate from application secrets.

To stop inference, remove provider secrets and confirm /api/session lists no providers. On suspected exposure revoke keys at the provider. For a bad deployment, restrict access first, restore the previous known-good Worker deployment, then revert the Git change through review. The old static pilot is public. Disable its routes before rollback if it must remain private.
