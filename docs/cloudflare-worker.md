# Private Agent OS Worker

Use **Workers & Pages → agent-os** for this Git-connected Worker. This replaces the previous static-only deploy command. The [Pages pilot](cloudflare-pages.md) remains an offline/manual alternative and cannot enforce this Worker’s authentication.

## Before merging

1. Keep a separate Cloudflare dashboard session available for recovery. Record the working deployment ID and current build settings. Disable previews and unrelated build branches. Review the [runtime decision](adr/0002-worker-adapter.md).
2. Protect the exact production hostname with Cloudflare Access. For the workers.dev URL use the Worker’s Domains or Domains & Routes settings to enable Cloudflare Access. Configure the resulting self-hosted application in Zero Trust. For a custom domain create a self-hosted application for the full hostname, covering all paths including /api. Use one Access application and one hostname for this pilot. Disable unused routes and alternate URLs.
3. Add an Allow policy restricted to your exact email. Enable the identity provider you use, such as one-time PIN. Remove broader Allow or Bypass policies. Use a short session duration. Test in a private window that anonymous visitors see login, the owner succeeds and another account cannot enter. Email delivery, session cookies and login are handled by Access.
4. In Zero Trust copy the team domain and the application's **Application Audience (AUD) Tag**. The team domain ends in .cloudflareaccess.com. The AUD is different from the account ID, Worker version and Git commit.
5. Under your production Worker’s **Settings → Variables and Secrets**, add the following as **Secret** bindings before merging. Dashboard secrets persist across ordinary code deployments. Do not paste secrets in a Git commit, chat, browser code or build log. Save or deploy secret changes according to the dashboard. Use production bindings only.

| Secret name | Required value |
| --- | --- |
| ACCESS_TEAM_DOMAIN | Team hostname alone, for example myteam.cloudflareaccess.com, with no scheme or slash |
| ACCESS_AUD | Exact Access application audience tag |
| OWNER_EMAIL | Single email address returned by your identity provider |

Missing configuration or inaccessible signing keys returns 503. A missing or expired assertion returns 401. A valid assertion for a different email returns 403. If the dashboard cannot protect the default hostname, use an Access-protected custom domain and disable the default hostname before proceeding.

## Activate the backend

In the connected Git build use branch **main**, repository root, no build command, and deploy command **npx wrangler deploy**. Remove the previous CLI asset flags. The root wrangler.jsonc supplies the entry point, Worker-first asset binding, preview policy and per-location rate limiter. Check namespace 94301 is unique to this limiter in your account. Review and merge only after preparing Access and agreeing to the runtime choice. Confirm that the build uses the intended merge commit.

Initially omit provider credentials. After login open /api/session. Expect the authenticated address and an empty providers list. Check / and /app.js also require authentication. Make sure Sign out clears Access and a fresh anonymous visit prompts for login. Other open tabs may still display their in-memory content. Close them on shared machines.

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

- GET /api/session returns the verified email and enabled provider/model pairs. No secret values are returned.
- POST /api/chat accepts JSON with exactly provider, model and prompt fields. The browser supplies its own Origin and an X-Agent-OS header with value reviewed. The header is a cross-origin guard. An authorized client can call the API directly. The Worker enforces identity, configured model, bounded inputs and rate limits.
- Results are newline-separated JSON records with text fragments followed by a done and truncated record. A stream error or missing terminal record means incomplete output. Partial replies remain visible but failed turns are excluded from future prompts.
- Limits are 64 KiB total request body, 2,048 provider output tokens, 60-second upstream timeout and 10 requests per minute per Cloudflare location. The limiter is approximate. These controls cannot guarantee a monthly cost ceiling. Stop may not prevent provider charges already incurred.
- No application logging of prompts or keys. Cloudflare and the provider have their own processing and retention policies. Treat exported transcripts as private.

## Test and recover

Run `node --test web/tests/*.test.mjs` with Node 22 or newer. Tests generate temporary signing keys and simulate upstream services. No paid calls, installs or production credentials are needed. Validate real Access, routes, deployed bindings and each chosen provider separately.

To stop inference, remove provider secrets and confirm /api/session lists no providers. On suspected exposure revoke keys at the provider. For a bad deployment, restrict access first, restore the previous known-good Worker deployment, then revert the Git change through review. Keep Access enabled on rollback because the static pilot alone does not check identity. Never weaken authentication to debug a failed assertion.
