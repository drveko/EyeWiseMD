# EyeWiseMD

Patient education website for Dr. Bryan Vekovius, board-certified ophthalmologist, fellowship-trained in Oculoplastic Surgery and Neuro-Ophthalmology. Built as static HTML, CSS and JavaScript for Cloudflare Workers Static Assets. No database or visitor account is required.

## Run locally

Use Node 24 (or Node 22.12+).

```sh
node scripts/build.mjs
node --test
node scripts/serve.mjs
```

Open http://127.0.0.1:4173. The build itself needs no dependencies. Install the pinned deployment tool with `pnpm install` before using `pnpm exec wrangler deploy --dry-run` or deploying. Alternatively `npm install` installs the pinned package from package.json.

## Edit and publish

- `content/articles.json`: starter dry-eye articles and their sources.
- `content/videos.json`: reviewed YouTube and TikTok videos. Empty until actual media is supplied.
- `content/site.json`: canonical URL, date, clinical-review and indexing settings.
- `scripts/lib.mjs`: condition library and validation rules.
- `scripts/build.mjs`: page templates.
- `public/assets/style.css`: soft green visual identity, responsive and print layouts.
- `docs/PUBLISHING.md`: video, clinical review, permissions and privacy workflow.
- `docs/DEPLOYMENT.md`: existing Cloudflare/GitHub connection and domain setup.

Each condition has a permanent `/conditions/<slug>/` page. Dry eye has three seed articles and a printable appointment handout. Other condition materials are visibly planned. Surgical videos require an explicit warning acknowledgment and an additional action to load the external player. Third-party players and their thumbnails do not load automatically. Videos require clinical, rights, privacy and caption approval before the build allows publication.

Search stays in the browser; there are no patient submission forms, analytics scripts, marketing pixels, visitor accounts or checkout. Cloudflare still processes connection data, and providers receive information when external links or players are opened. The privacy notice must be revisited whenever collection or integrations change.

## Editorial status

Initial articles are draft education awaiting Dr. Vekovius's review. They do not claim his authorship or approval. Search indexing is disabled in metadata and robots.txt until review; this is not access control and the deployed site remains publicly reachable. Update individual clinicalReviewStatus fields only after review. Set `indexingEnabled` to true only when ready for discovery.

The soft green palette and larger serif headings restore the owner’s preferred first design. The green MD wordmark has the tagline alongside it; section names follow the supplied references. The final tagline is “Clarity for your eye health. Backed by experience.” The reference photographs are not reused because they depict other people. No personal photo, patient image, testimonial, credential, outcome claim, or product listing has been invented. The user's linked clinical images are not bundled or reused without confirmed rights.

The checked-in QR image links to https://eyewisemd.com/conditions/dry-eye/. Regenerate it if that destination changes. Download the one-page PDF from the handout page, or print the web page. Clinical information entered on paper should stay within the practice's approved process.

The code is ready for the existing Cloudflare Worker. Domain settings and live deployment status are recorded in the delivery notes; source files alone do not configure account DNS or prove deployment.
