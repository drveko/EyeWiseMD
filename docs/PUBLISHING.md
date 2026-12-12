# Publishing education and videos

Keep public content separate from private clinical records. All files committed to this public repository can be read by others, including old versions. Do not place patient identifiers, release forms, consultation details, or credentials in the repository, even in draft records.

## Existing practice collection

The five Vimeo references in `scripts/practice-videos.mjs` mirror the [practice surgery library](https://www.drveko.com/surgeries-videos/). The titles and durations are displayed on EyeWiseMD. Each topic link selects an entry in Surgery Theater. One acknowledgment enables Vimeo playback for the current tab. Each procedure selection replaces the previous player with a paused video. Closing the player clears that choice. When session storage is unavailable, acknowledgment lasts only for the current page.

If a practice video changes, check the original iframe ID and retain any [unlisted video hash](https://help.vimeo.com/hc/en-us/articles/12426470858001-Embedded-player-displays-This-video-does-not-exist-message). Verify the running time, topic and credits. Use the ordinary embed URL without temporary browser verification parameters. The player requests [Vimeo’s Do Not Track setting](https://help.vimeo.com/hc/en-us/articles/12426260232977-About-Player-Parameters) and disables autoplay. Do not place account credentials, patient details or copies of the media here. A guide is a reading companion, not a verbatim transcript.

## Add a new YouTube or TikTok video

Edit `content/videos.json`. Each entry uses these fields:

You can also create an unpublished draft from a full YouTube or TikTok post URL and a local plain-text transcript:

```sh
node scripts/add-video.mjs HTTPS_URL "Video title" dry-eye path/to/transcript.txt
```

Replace the URL and transcript path with your actual video and file. The helper extracts the supported video ID and leaves every publication approval unset. Review the draft in `content/videos.json`, including the surgery and graphic-content flags, before publication.

| Field | Meaning |
| --- | --- |
| `provider` | `youtube` or `tiktok` |
| `id` | YouTube video ID or TikTok numeric post ID; not pasted embed HTML |
| `title` | Clear, accurate public title |
| `category` | An existing topic identifier used by this site's content |
| `description` | Short description without patient identifiers or promised results |
| `transcript` | Accurate plain-text transcript or equivalent detailed text alternative |
| `published` | Boolean; keep `false` until the content and media are approved |
| `graphic` | Boolean; use `true` for surgical footage or potentially distressing images |
| `surgery` | Boolean; surgical footage belongs in the separately gated surgery section |
| `clinicalReviewStatus` | `pending` until review; `approved` only after real clinical approval |
| `rightsConfirmed` | Boolean confirming actual publication rights/authorization |
| `privacyReviewed` | Boolean confirming review for patient information and other private details |
| `captionsConfirmed` | Boolean confirming accurate captions on the source platform |

Use the category values already present in the source rather than inventing new spellings. A YouTube ID is the value after `v=` in a watch URL or the final segment of a `youtu.be` URL. A TikTok post ID is the number after `/video/` in the post's URL. Keep IDs as JSON strings so large TikTok numbers are not rounded.

An illustrative unpublished entry. Replace `REPLACE_ID` with a real video ID before adding this record or running the build: identifiers are validated even for unpublished drafts.

```json
{
  "provider": "youtube",
  "id": "REPLACE_ID",
  "title": "Understanding dry eye",
  "category": "dry-eye",
  "description": "A plain-language introduction to dry eye and discussing symptoms with an eye clinician.",
  "transcript": "Replace this with the reviewed transcript.",
  "published": false,
  "graphic": false,
  "surgery": false,
  "clinicalReviewStatus": "pending",
  "rightsConfirmed": false,
  "privacyReviewed": false,
  "captionsConfirmed": false
}
```

Do not publish this example unchanged. Use an actual video owned by the practice or used with permission. A published video must allow embedding on the source platform. Captions should be corrected on that platform as well as providing the transcript here.

Build and test before committing:

```sh
node scripts/build.mjs
node --test
```

Preview on desktop and phone-sized screens. Confirm that the title, provider, transcript, and graphic-content notice are accurate; then publish through the repository's normal reviewed workflow.

## Visitor privacy and playback

The page should show its own local placeholder until the visitor explicitly chooses to load an external player. Do not load third-party thumbnails, scripts, preconnect hints, or iframes before that action. Explain that loading a player connects to the named provider, whose own privacy practices apply. In Surgery Theater, the viewing notice covers the Vimeo playlist for the current tab. Keep other providers opt-in for each video and avoid autoplay.

Use YouTube's privacy-enhanced iframe host, `https://www.youtube-nocookie.com/embed/VIDEO_ID`. It is not a promise of anonymous viewing or zero data collection. Use TikTok's current iframe player, `https://www.tiktok.com/player/v1/POST_ID`, instead of copying the older script-based embed. Do not inject arbitrary HTML from a content record. Keep source-platform links available if playback is unavailable.

Official references: [YouTube embed guidance](https://support.google.com/youtube/answer/171780?hl=en), [YouTube player parameters](https://developers.google.com/youtube/player_parameters), and [TikTok Embed Player](https://developers.tiktok.com/docs/en/embed-player).

## Surgery footage and patient media

- Obtain and document appropriate, voluntary authorization for public filming and distribution, separate from treatment consent. Store that documentation privately through the practice's approved process.
- Review every frame, subtitle, thumbnail, audio track, and description for unintended identifying information, other patients, charts, monitor displays, and private conversations.
- Never infer permission from participation in treatment. Check the permitted platforms and uses before publication, and respect staff participation choices.
- Mark surgical or distressing footage with `graphic: true` and require an explicit warning acknowledgment before playback. Keep surgery education distinct from treatment instructions and personalized recommendations.
- Explain educational context without promising a result. Do not fabricate before-and-after images, testimonials, credentials, outcomes, or physician review.

## Articles and handouts

Edit the three dry-eye articles in `content/articles.json`. Edit the other nine topic collections in `content/collections.json`; their records generate both the collection and the full article. Each collection needs a unique existing topic slug, title, summary, sections with heading/text, four visit questions, urgent guidance, HTTPS source links, and clinical review status. The article route is `/articles/understanding-<topic-slug>/`. Keep the topic slug stable so printed QR codes continue to work.

The handout HTML uses the topic record, but the PDFs and QR images are checked-in assets. After editing the questions, summary, or urgent guidance, run `python scripts/build-handouts.py` using Windows Calibri fonts with ReportLab and pypdf available. Inspect all regenerated pages for clipping, confirm the destination links, and commit the PDF/SVG files along with the content. This optional authoring step is separate from the dependency-free Cloudflare build. Update the generator's date and review label when review status changes.

Do not remove the pending-review label or enable indexing merely because the site is deployed. Review the clinical content, record actual approval, and then update the site-wide settings. The site is publicly accessible while noindex is enabled.

Use plain language, meaningful headings, source links, and a visible content date. Record clinical review only after the named reviewer has actually approved the material. Keep urgent symptoms easy to find and avoid implying that common symptoms establish a diagnosis.

Print the handout in preview and check the QR code with a phone. QR destinations must use the working public domain and should point to the matching education page. A code is not ready for distribution while its destination domain or route is unavailable.

For future products, publish only real offerings with approved claims, prices, fulfillment terms, and applicable disclosures. The initial products section is an announcement, not a checkout or medical recommendation.

These are operational safeguards, not a legal compliance certification. The owner should align publication practices and notices with the practice's actual policies before adding patient media or data collection.
