# Deploy the web pilot from GitHub

For the authenticated Worker use the [Worker deployment guide](cloudflare-worker.md). The instructions below apply only to the manual static pilot.

Only `web/public` is deployable. It contains index.html, app.js, pricing.js and _headers. The repository root includes private documents. Never choose it as the output directory. The pilot has no backend, external inference or API credentials. Conversations stay in the tab until reload. Clipboard copies and exported transcripts may persist.

## Cloudflare Pages

1. Create a Pages project with Git integration under Workers & Pages. If a Direct Upload project already exists, create a separate Git-integrated project. Grant Cloudflare access only to the intended GitHub repository. The integration can read that repository even though only the output folder is published.
2. Select `alchemy666888/agent-os`. For a production project choose `main` after the web changes are reviewed and merged. To run a pilot directly from the unmerged branch choose `feature/cloudflare-pages` instead. Future pushes to the selected branch trigger deployments.
3. Set framework to None. Leave the root directory at the repository root. Use `exit 0` for the build command and `web/public` for the output directory. No environment variables are needed.
4. Limit or disable preview deployments for unrelated branches. Treat published URLs as public unless protected. Configure Cloudflare Access for private use and verify production, preview and custom hostnames individually. A private Git repository and noindex header do not restrict visitors.
5. Confirm the deployment commit, load the homepage and inspect the response security headers. Verify that /AGENTS.md, /Agent-OS-Private.json and /specs/agent-os/requirements.md return no private content. Pages may return the HTML shell for unknown paths.
6. Test with a synthetic prompt. Use Load guidance only on a trusted deployment with the original local JSON pack. Check the preview before manually copying text to any provider. Reload to clear the tab.

For rollback, select a previous known-good Pages production deployment and revert the change through Git review before the next automatic deployment. If no safe deployment exists, disable access while investigating. A standalone Worker is unnecessary for this static pilot.
