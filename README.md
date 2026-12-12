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
- `content/collections.json`: nine additional condition guides, questions, urgent symptoms, and sources.
- `scripts/practice-videos.mjs` contains the five existing procedure videos from the practice website, their Vimeo references and running times.
- `content/videos.json` is for new YouTube and TikTok recordings.
- `content/site.json`: canonical URL, date, clinical-review and indexing settings.
- `scripts/lib.mjs`: condition library and validation rules.
- `scripts/build.mjs`: page templates.
- `public/assets/style.css`: soft green visual identity, responsive and print layouts.
- `docs/PUBLISHING.md`: video, clinical review, permissions and privacy workflow.
- `docs/DEPLOYMENT.md`: existing Cloudflare/GitHub connection and domain setup.

Each of ten conditions has a permanent `/conditions/<slug>/` page, an illustrated collection, reading material, and a printable PDF visit companion with a QR link. The searchable article library contains three dry-eye articles and nine additional condition guides. The 47 generated pages also include visit preparation, editorial standards, and clinical-practice information.

The video library and related guides link to a selected procedure in Surgery Theater. One acknowledgment enables the Vimeo playlist in that tab. Choosing a procedure loads its paused player. Close player clears the choice. Only one practice video loads at a time. The site uses local illustrations and sends no automatic thumbnail requests. The build checks new recordings in `content/videos.json` for clinical, rights, privacy and caption approvals.

Search stays in the browser; there are no patient submission forms, analytics scripts, marketing pixels, visitor accounts or checkout. Cloudflare still processes connection data, and providers receive information when external links or players are opened. The privacy notice must be revisited whenever collection or integrations change.

## Editorial status

Initial articles are draft education awaiting Dr. Vekovius's review. They do not claim his authorship or approval. Search indexing is disabled in metadata and robots.txt until review; this is not access control and the deployed site remains publicly reachable. Update individual clinicalReviewStatus fields only after review. Set `indexingEnabled` to true only when ready for discovery.

The soft green palette and larger serif headings retain the owner’s preferred design. The wordmark has green “Wise” and the adjacent tagline “Clarity for your eye health. Backed by experience.” The owner’s supplied official logo is used unchanged in the homepage hero. His actual portrait and verified practice information come from drveko.com with his authorization. Ten local SVG illustrations are conceptual artwork, not diagnostic images. No patient image, testimonial, credential, outcome claim, or product listing has been invented. See `docs/ASSETS-AND-SOURCES.md` for provenance.

Each checked-in QR image links to its matching topic at https://eyewisemd.com/conditions/. Download a one-page PDF from the handout library, or print its web page. Regenerate PDFs and QR images after changing their content or destination using `python scripts/build-handouts.py` on Windows with Calibri fonts, ReportLab and pypdf installed. These optional authoring tools are not needed for Cloudflare builds. Clinical information entered on paper should stay within the practice's approved process.

The code is ready for the existing Cloudflare Worker. Domain settings and live deployment status are recorded in the delivery notes; source files alone do not configure account DNS or prove deployment.
