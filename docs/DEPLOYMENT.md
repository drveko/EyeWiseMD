# Deploy EyeWiseMD on Cloudflare Workers

The repository generates a static website in `dist/`. It uses Cloudflare Workers Static Assets, with no server, database, patient portal, or secrets required to build the site. This is a Workers deployment, not a Cloudflare Pages deployment.

## Existing GitHub connection

In Cloudflare **Workers & Pages**, open `eyewisemd`, connected to `drveko/EyeWiseMD`. Its name matches `wrangler.jsonc`. The initial inspection found an authorized GitHub connection but no Worker project; the `eyewisemd` project was created during setup.

Under **Settings > Build**, use these settings:

| Setting | Value |
| --- | --- |
| Git repository | `drveko/EyeWiseMD` |
| Production branch | `main` |
| Root directory | Repository root; leave empty |
| Build command | `node scripts/build.mjs` |
| Deploy command | `npx wrangler deploy` |
| Preview command, if enabled | `npx wrangler preview` |
| Node version build variable | `NODE_VERSION=24` |

Cloudflare normally provides the build deployment credential. Do not put API tokens in GitHub files or public site settings. Keep any required account credentials in Cloudflare's managed build settings.

The output directory is already declared as `./dist` in `wrangler.jsonc`. There is no separate Pages output-directory setting to configure. The custom `404.html` must remain in the build; unknown URLs return a real 404 rather than the homepage.

The GitHub `Check website` workflow builds and tests changes. Cloudflare's independent Git integration does not automatically wait for GitHub checks: use a reviewed branch and required checks before merging to `main` for future releases.

These settings follow [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) and [static-site routing](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/).

## Local check and manual deployment

With Node.js 24 installed, run from the repository root:

```sh
node scripts/build.mjs
node --test
node scripts/serve.mjs
```

Open the local address printed by the server. For a manual Cloudflare deployment from an authorized account:

```sh
npx wrangler login
npx wrangler deploy --dry-run
npx wrangler deploy
```

The dry run checks deployment packaging without publishing. A successful build or Git push alone does not prove the public website is live. Confirm the Cloudflare deployment result and its URL.

## Connect EyeWiseMD.com

1. Confirm `eyewisemd.com` is an active zone in the Cloudflare account that owns the Worker.
2. In the Worker, open **Settings > Domains & Routes > Add > Custom Domain**.
3. Add `eyewisemd.com`. Cloudflare creates the relevant DNS record and certificate.
4. Add `www.eyewisemd.com` as a second custom domain. Both hostnames currently serve the website, with canonical page URLs pointing to `https://eyewisemd.com`. An optional future redirect from `www` would require a separate redirect rule and a proxied source DNS record.
5. If an existing DNS record conflicts, inspect what it serves before changing it. Preserve mail records and any unrelated services.
6. Verify HTTPS, the homepage, an article, a printable handout, and a nonexistent URL on the actual domain. Verify that video providers are contacted only after the visitor chooses to load a video.

Custom Domains require an active zone and exact hostname matches. See [Cloudflare Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).

## YourEyeHealth.org redirect

Configured at the owner’s request: the Cloudflare Single Redirect named `YourEyeHealth to EyeWiseMD` matches only `youreyehealth.org` and `www.youreyehealth.org`, redirects permanently (301) to `https://eyewisemd.com` plus the original path, and preserves the query string. Both source hostnames have proxied A records pointing to the documentation-only address `192.0.2.1`; Cloudflare handles the redirect before contacting an origin. HTTP and HTTPS responses for both hosts were verified. These account settings are separate from this repository. Do not put patient identifiers or private information in URLs or QR codes.

## Launch and maintenance

- Have Dr. Vekovius approve clinical content before calling it physician reviewed. Confirm biography, branding, and source citations.
- Confirm the public privacy notice matches the actual Cloudflare logging configuration and any future analytics or forms. This site should not receive patient records.
- Confirm rights and specific publication permissions for all media. Publish only reviewed records in the content files.
- Keep headers copied to `dist/_headers`. Cloudflare applies these to static assets; if Worker server code is added later, that code must set its own response headers. See [Static Assets headers](https://developers.cloudflare.com/workers/static-assets/headers/).
- Add payment, email subscription, appointment, analytics, and patient communication services only as separately reviewed features with appropriate privacy controls.
- For rollback, redeploy a previous known-good Cloudflare version or revert the Git change and let the connected build run. Keep the same domain and Worker identity.

Setup performed December 6, 2026 (America/Chicago). The owner approved Cloudflare’s managed build credential after reviewing its broad account permissions. No credential is included in this repository. Refer to Cloudflare’s latest deployment result for the current live version.
