import { blephPlanning } from './planning.mjs';
import { compareEyes } from './compare.mjs';
import { questions, questionPage } from './questions.mjs';
import { films, filmHref, filmLibrary, filmLink, forTopic } from './films.mjs';
import { header, footer, homepage, topicCard, articleCard, art as topicImage, glyph } from './experience.mjs';
import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { topics, esc, validateVideos } from './lib.mjs';
import { practiceVideos, duration, procedurePath, vimeoPlayer } from './practice-videos.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
const readJSON = async name => JSON.parse(await readFile(join(root, 'content', name), 'utf8'));
const [site, seedArticles, videoData, collections] = await Promise.all(['site.json', 'articles.json', 'videos.json', 'collections.json'].map(readJSON));
const articles = [...seedArticles.map(a => ({...a, category: a.category || 'dry-eye', contentDate: a.contentDate || '2026-12-11'})), ...collections.map(c => ({...c, slug: `understanding-${c.slug}`, category: c.slug, label: 'Condition guide', contentDate: c.contentDate || '2026-12-11'}))];
const collectionFor = slug => collections.find(c => c.slug === slug);
const techniqueQuestions = [
  "Which tissues would you change or preserve on each side, and why?",
  "Would a device such as Ziplyft address my concern on its own?",
  "What experience do you have with similar eyelids and with managing complications?"
];
const questionList = slug => collectionFor(slug)?.questions.concat(slug==='blepharoplasty'?techniqueQuestions:[]) || ['What may be causing my symptoms?', 'Are my eyelids or tear glands contributing?', 'Which options fit my situation?', 'When should I return, and which changes need urgent attention?'];
const handoutPath = slug => `/handouts/${slug}-visit/`;
function relatedReading(slug) {
  const links = collectionFor(slug)?.related || ({
    'dry-eye': ['floppy-eyelid-syndrome'],
    aion: ['sleep-apnea', 'glaucoma'],
  })[slug];
  if (!links?.length) return '';
  return `<nav aria-label="Related guides" class="related-guides"><h2>Related guides</h2>${links.map(key => {
    const topic = topics.find(t => t.slug === key);
    if (!topic) throw Error('Missing related topic ' + key);
    return `<a class="resource" href="/articles/understanding-${key}/"><span>${esc(topic.title)}</span>${glyph('next')}</a>`;
  }).join('')}</nav>`;
}
const visitHistory = c => (c.history || [
  'When did the change start? Sudden or gradual?', 'One eye or both? Constant or intermittent?',
  'What affects your vision, comfort, or daily activities?', 'Bring prior records and a current medication list.'
]).map(item => `<li>${esc(item)}</li>`).join('');


const videos = validateVideos(videoData).filter(video => video.published);
if (!/^https:\/\/[a-z0-9.-]+$/i.test(site.url)) throw new Error('site.url must be a canonical HTTPS origin without a trailing slash');
for (const article of articles) {
  if (!/^[a-z0-9-]+$/.test(article.slug)) throw new Error('Invalid article slug');
  if (!article.title || !article.summary || !Array.isArray(article.sections)) throw new Error('Incomplete article');
}
if (relative(root, out) !== 'dist') throw new Error('Build directory must stay inside the repository');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, 'public'), out, { recursive: true });
const paths = [];
const displayDate = value => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`));
const date = displayDate(site.contentDate);
const sourceHref = value => {
  const url = new URL(value);
  if (url.protocol !== 'https:') throw new Error('Source links must use HTTPS');
  return esc(url.href);
};

const icon = (name = 'eye') => {
  const shape = {
    drop: '<path d="M12 3c-2.4 3.4-6 7-6 10.5a6 6 0 0 0 12 0C18 10 14.4 6.4 12 3Z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    lid: '<path d="M2 13s4-6 10-6 10 6 10 6M3 16c3 2 6 3 9 3s6-1 9-3M7 6 5 3m7 2V2m5 4 2-3"/>',
    spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
    nerve: '<circle cx="7" cy="12" r="4"/><path d="m11 12 7-7m-7 7 7 7m-5-7h8M18 5V2m0 3h3m-3 14v3m0-3h3"/>',
    book: '<path d="M12 6c-3-2-6-2-9-1v15c3-1 6-1 9 1m0-15c3-2 6-2 9-1v15c-3-1-6-1-9 1V6Z"/>',
    play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/>',
    print: '<path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7v-7Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>'
  }[name] || '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>';
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`;
};



const urgent = `<aside class="urgent-note"><strong>Sudden change in your vision?</strong> Seek urgent medical care for sudden vision loss, severe eye pain, or an eye injury. New flashes, a sudden increase in floaters, or a curtain or shadow over your vision also need urgent eye care. Do not wait for an online answer. Read guidance from the <a href="https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/floaters" target="_blank" rel="noopener noreferrer">National Eye Institute</a> and <a href="https://www.aao.org/eye-health/symptoms-list" target="_blank" rel="noopener noreferrer">American Academy of Ophthalmology</a>.</aside>`;
const review = `<p class="review-label">Clinical review pending</p>`;



function page(title, path, content, description = 'Eye health education with Dr. Bryan Vekovius. Explore conditions, articles, videos, and printable resources.', bodyClass = '') {
  const canonical = `${site.url}${path}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} | EyeWiseMD</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${site.indexingEnabled && path !== '/404.html' ? 'index, follow' : 'noindex, nofollow'}"><link rel="canonical" href="${esc(canonical)}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)} | EyeWiseMD"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(site.url)}/assets/eyewisemd-brand.png"><meta property="og:image:alt" content="EyeWiseMD. See Better. Live Better."><meta name="theme-color" content="#103b4c"><link rel="icon" href="/assets/mark.svg" type="image/svg+xml"><link rel="preload" href="/assets/fonts/dm.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/style.css"><script src="/assets/app.js" defer></script></head><body class="${esc(bodyClass)}">${header(path,articles)}<main id="main-content">${content}</main>${footer()}</body></html>`;
}

async function save(path, title, content, description, bodyClass = '') {
  const file = path === '/404.html' ? '404.html' : join(path.slice(1), 'index.html');
  const target = join(out, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, page(title, path, content, description, bodyClass));
  if (path !== '/404.html') paths.push(path);
}

const crumb = (label, parent = ['/','Home']) => `<div class="breadcrumbs"><a href="${parent[0]}">${esc(parent[1])}</a><span aria-hidden="true">/</span><span>${esc(label)}</span></div>`;
const head = (label, title, text, parent) => `<div class="container page-head">${crumb(label, parent)}<h1>${esc(title)}</h1>${text ? `<p class="lead">${esc(text)}</p>` : ''}</div>`;


const search = `<div class="search-field"><label for="topic-search">Find an eye health topic</label><input class="search-input" type="search" id="topic-search" data-search placeholder="Search conditions, symptoms, or treatments" autocomplete="off"><p class="muted" data-results role="status" aria-live="polite">${topics.length} topics</p></div>`;

function videoCard(video) {
  const provider = video.provider === 'youtube' ? 'YouTube' : 'TikTok';
  const external = video.provider === 'youtube' ? `https://www.youtube.com/watch?v=${video.id}` : `https://www.tiktok.com/player/v1/${video.id}`;
  return `<article class="video-card card" data-video-card data-category="${esc(video.category)}" data-surgery="${video.surgery}" data-video-provider="${esc(video.provider)}" data-video-id="${esc(video.id)}"><div class="video-placeholder" data-frame><span class="topic-icon">${icon('play')}</span><p>${video.graphic ? 'Contains graphic surgical footage. ' : ''}This video is hosted by ${provider}. Loading it connects you to ${provider}, which may collect information about your visit.</p><button class="button" data-load-video data-video-provider="${esc(video.provider)}" data-video-id="${esc(video.id)}" data-video-title="${esc(video.title)}">Load ${provider} video</button></div><div class="video-copy"><p class="eyebrow">${esc(topics.find(t => t.slug === video.category)?.short || video.category)}</p><h3>${esc(video.title)}</h3><p>${esc(video.description)}</p><a class="text-link" href="${external}" target="_blank" rel="noopener noreferrer">Watch on ${provider}</a><details class="video-transcript"><summary>Read the transcript</summary><p>${esc(video.transcript).replace(/\n/g, '<br>')}</p></details></div></article>`;
}

const procedureFor = topic => practiceVideos.find(video => video.category === topic.slug);
function procedureLink(topic) {
  const video = procedureFor(topic);
  return video ? `<a class="text-link procedure-link" href="${procedurePath(video)}">${icon('play')}<span>${esc(video.title)} · ${duration(video)}</span></a>` : '';
}

function procedureList(inTheater = false) {
  return `<nav class="procedure-list" id="procedure-list" aria-label="Choose a surgery video">
    <h2>Procedure videos <span>${practiceVideos.length}</span></h2>
    ${practiceVideos.map((v, i) => `<a href="${procedurePath(v)}"${inTheater ? ` data-procedure-choice${i === 0 ? ' aria-current="true"' : ''}` : ''}>
      <img src="/assets/art/${v.category}.webp" alt="" width="78" height="52">
      <span>${esc(v.title)}</span><span class="runtime">${duration(v)}</span>
    </a>`).join('')}
  </nav>`;
}

// Keep the illustrated guides outside the Vimeo consent boundary.
const companionFilms = practiceVideos.map((v,index) => {
  const [first, second] = forTopic(v.category);
  const pair = ['eyelid-malposition', 'blepharoplasty'].includes(v.category);
  const links = (pair ? [first, second] : [first]).map(f =>
    `<a href="${filmHref(f)}">${icon('play')}${esc(f.title)} · ${f.duration}</a>`
  ).join('');
  return `<div class="companion-choice" data-animation-for="${v.category}"${index ? ' hidden' : ''}>
    <a class="companion-cover" href="${filmHref(first)}" aria-label="Watch the ${esc(first.title)} animation">
      <img width="1280" height="720" src="/assets/films/${first.id}.jpg" alt="">
    </a>
    <div><p class="eyebrow">Illustrated ${pair?'animations':'animation'}</p>${links}</div>
  </div>`;
}).join('');

const theater = `<section class="container theater" aria-label="Surgery video library" data-theater>
  <div class="theater-main">
    <div class="theater-screen" data-surgery-warning>
      <span class="theater-symbol">${icon('eye')}</span>
      <h2>Before you watch</h2>
      <p>These videos may include graphic images of surgery. Continuing connects this tab to Vimeo, which may collect information about your visit. Each video you select will load paused.</p>
      <button class="button" data-surgery-accept aria-controls="procedure-players">I understand — show videos</button>
      <noscript><p>JavaScript is needed for playback here. The <a href="https://www.drveko.com/surgeries-videos/">practice video library</a> opens on drveko.com and loads Vimeo players.</p></noscript>
    </div>
    <div id="procedure-players" data-surgery-content hidden>
      <div class="video-frame" data-procedure-frame></div>
      <div class="player-actions">
        <button class="button secondary" data-close-procedure>Close player</button>
        ${practiceVideos.map((v, i) => `<a class="text-link" data-procedure-source="${v.category}" href="${esc(vimeoPlayer(v))}" target="_blank" rel="noopener noreferrer"${i ? ' hidden' : ''}>Watch on Vimeo</a>`).join('')}
      </div>
    </div>
    <div aria-live="polite" aria-atomic="true">
      ${practiceVideos.map((v, i) => `<article class="procedure-detail" data-procedure-detail="${v.category}"${i ? ' hidden' : ''}>
        <p class="eyebrow">Selected video · ${duration(v)}</p>
        <h2>${esc(v.title)}</h2><p>${esc(v.description)}</p>
        <div class="procedure-resources"><a class="text-link" href="/conditions/${v.category}/">Read the condition guide</a><a class="text-link" href="${handoutPath(v.category)}">Get the visit handout</a></div>
      </article>`).join('')}
    </div>
  </div>
  ${procedureList(true)}
</section>`;

await save('/', 'Clarity for your eye health. Backed by experience.', homepage(urgent), 'Eye health education with Dr. Bryan Vekovius. Explore conditions, procedure videos and printable questions for your next visit.', 'home');

await save('/conditions/', 'Eye health topics', `${head('Eye health topics', 'Eye health topics', 'Everyday eye health, eyelid concerns, and the connection between your eyes and brain. Read a guide, collect your questions, and bring a printable companion to your appointment.')}<section class="container section">${search}<div class="grid topic-grid">${topics.map(topicCard).join('')}</div></section><div class="container section">${urgent}</div>`);

await save('/questions/', 'Ask the Eye Surgeon', questionPage(crumb, review, urgent),
  'Explore short answers and captioned eye health animations. Create a printable question list for your eye appointment.');

for (const topic of topics) {
  const collection = collectionFor(topic.slug);
  const related = articles.filter(a => a.category === topic.slug);
  const topicVideos = videos.filter(v => v.category === topic.slug && !v.surgery);
  const overview = related[0];
  const comparison = ['ptosis','blepharoplasty'].includes(topic.slug);
  await save(`/conditions/${topic.slug}/`, topic.title, `
    <section class="container topic-head">
      ${crumb(topic.short, ['/conditions/', 'Eye health topics'])}
      <div class="collection-intro">
        <div>
          <h1>${esc(topic.title)}</h1>
          <p class="lead">${esc(collection?.summary || overview.summary)}</p>
          ${review}
          <div class="hero-actions">
            <a class="button" href="/articles/${overview.slug}/">Read the guide ${glyph('next')}</a>
            <a class="button secondary" href="${handoutPath(topic.slug)}">${glyph('paper')} Get the handout</a>
          </div>
          ${filmLink(topic)||procedureLink(topic)}
          ${comparison ? '<a class="text-link planning-link" href="#compare">Slide between before and after illustrations →</a>' : ''}
          ${topic.slug==='blepharoplasty'?'<a class="text-link planning-link" href="#planning">Compare eyelid concerns and explore Ziplyft →</a>':''}
        </div>
        <figure>${topicImage(topic)}<figcaption>Conceptual illustration for patient education</figcaption></figure>
      </div>
    </section>
    <div class="container">${collection?.urgent ? `<aside class="urgent-note"><h2>When not to wait</h2><p>${esc(collection.urgent)}</p></aside>` : urgent}</div>
    <div class="container">${relatedReading(topic.slug)}</div>
    <section class="container quick-answers no-print"><div><p class="eyebrow">Short answers</p>
      <h2>Ask the Eye Surgeon</h2><a class="text-link" href="/questions/">All questions ${glyph('next')}</a></div>
      <div>${questions.filter(q=>q.topic===topic.slug).map(q=>`<a class="resource" href="${q.href}">${glyph(q.clip?'play':'book')}<span>${esc(q.title)}</span>${glyph('next')}</a>`).join('')}</div>
    </section>
    ${comparison ? compareEyes(topic.slug==='ptosis'?'levator':'upper') : ''}
    ${filmLibrary(topic.slug)}
    ${topic.slug==='blepharoplasty'?blephPlanning:''}
    <section class="container section collection-details">
      <div id="questions" data-planner>
        <h2>Questions for your clinician</h2>
        <p>Choose the questions you want to take to your visit. Your choices stay on this page.</p>
        <ul class="question-list">${questionList(topic.slug).map(q=>`<li><label><input type="checkbox" autocomplete="off"><span>${esc(q)}</span></label></li>`).join('')}</ul>
        <div class="hero-actions">
          <button class="button" data-print-questions disabled>Print selected questions</button>
          <a class="text-link" href="${handoutPath(topic.slug)}">Full checklist ${glyph('next')}</a>
        </div>
        <div class="print-only"><h3>Notes and next steps</h3><hr><hr><hr><hr>
          <p>EyeWiseMD.com · General education only. Discuss individual care with your clinician.</p></div>
      </div>
      <aside class="card"><h2>Related terms</h2><ul class="topic-tags">${topic.subtopics.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></aside>
    </section>
    <section class="band"><div class="container section"><h2>Inside the guide</h2>
    ${related.length>1?`<div class="grid article-grid">${related.map(articleCard).join('')}</div>`:
       overview.sections.map((s,i)=>`<a class="resource" href="/articles/${overview.slug}/#section-${i}"><span>${esc(s.heading)}</span>${glyph('next')}</a>`).join('')}
    </div></section>
    ${!procedureFor(topic)&&!topicVideos.length?'':`<section class="container section" id="topic-videos">
      <h2>${procedureFor(topic)?'Related procedure':'Video library'}</h2>
      ${procedureFor(topic)?`<p>This video may contain graphic surgical footage.</p>${procedureLink(topic)}`:''}
      ${topicVideos.length?`<div class="grid video-grid">${topicVideos.map(videoCard).join('')}</div>`:!procedureFor(topic)?'<p>There are no videos for this topic yet. <a href="/videos/">Browse available videos</a>.</p>':''}
      <p class="muted">General education only. A diagnosis and treatment plan require an examination.</p>
    </section>`}`, collection?.summary);
}


await save('/articles/', 'Patient education articles', `${head('Patient education', 'Patient education articles', 'Clear starting points for questions about your eyes. Browse practical explanations of eye health, eyelid conditions, and neuro-ophthalmology.') }<section class="container section">${review}<div class="library-controls"><div><label for="article-search">Search articles</label><input type="search" id="article-search" data-library-search placeholder="Try eyelid, double vision, or dry eye"></div><div><label for="article-topic">Choose a topic</label><select id="article-topic" data-library-filter><option value="all">All topics</option>${topics.map(t=>`<option value="${t.slug}">${esc(t.short)}</option>`).join('')}</select></div></div><p data-library-results role="status" aria-live="polite">${articles.length} articles</p><div class="grid article-grid">${articles.map(articleCard).join('')}</div></section><div class="container section">${urgent}</div>`);

for (const article of articles) {
  const approved = article.clinicalReviewStatus === 'approved' && site.reviewedBy;
  const topic = topics.find(t=>t.slug === article.category);
  const articleDate = new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(`${article.contentDate}T12:00:00Z`));
  await save(`/articles/${article.slug}/`, article.title, `${head('Article', article.title, article.summary, [`/conditions/${topic.slug}/`, topic.short]).replace('page-head','page-head article-heading')}<div class="read-progress" aria-hidden="true"></div><article class="container section article-layout"><div class="prose"><p class="article-meta">Prepared ${articleDate} · ${Math.max(2,Math.ceil(JSON.stringify(article.sections).split(/\s+/).length/180))} minute read · <a href="#sources">${article.sources.length} ${article.sources.length===1?'source':'sources'}</a></p>${approved ? `<p class="review-label">Clinical review: ${esc(site.reviewedBy)}</p>` : review}<p class="notice">General education only. ${topic.slug === 'sleep-apnea' ? 'A sleep evaluation can determine whether you have sleep apnea.' : 'An eye examination is needed for diagnosis.'}</p><details class="article-toc"><summary>In this article ${glyph('down')}</summary><ul>${article.sections.map((section,i)=>`<li><a href="#section-${i}">${esc(section.heading)}</a></li>`).join('')}</ul></details>${article.sections.map((section,i) => `<section id="section-${i}"><h2>${esc(section.heading)}</h2>${section.text ? `<p>${esc(section.text)}</p>` : ''}${section.items ? `<ul>${section.items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}</section>`).join('')}${article.urgent ? `<aside class="urgent-note"><h2>When not to wait</h2><p>${esc(article.urgent)}</p></aside>` : ''}${article.questions ? `<section><h2>Questions for your appointment</h2><ul>${article.questions.map(q=>`<li>${esc(q)}</li>`).join('')}</ul></section>` : ''}${relatedReading(topic.slug)}<section class="sources" id="sources"><h2>Sources &amp; further reading</h2><ul>${(article.sources || []).map(source => `<li><a href="${sourceHref(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a></li>`).join('')}</ul><p><a href="/editorial/">How we prepare and review educational material</a></p></section>${urgent}</div><aside class="article-sidebar card">${topicImage(topic)}<h2>Take this to your visit</h2><p>Print the ${esc(topic.short.toLowerCase())} visit companion, with a QR link back to this collection.</p><a class="button secondary" href="${handoutPath(topic.slug)}">Open visit checklist</a><a class="text-link" href="/conditions/${topic.slug}/#questions">Choose questions to print</a><a class="text-link" href="/conditions/${topic.slug}/">All ${esc(topic.short)} resources</a>${filmLink(topic)}${procedureLink(topic)}</aside></article>`, article.summary);
}

const normalVideos = videos.filter(video => !video.surgery);
await save('/videos/', 'Video library', `<div class="container theater-heading">${crumb('Videos')}<h1>Video library</h1></div>
  ${filmLibrary()}
  <section class="container theater library-feature">
    <div class="library-intro">
      <span class="theater-symbol">${icon('play')}</span>
      <h2>Surgery Theater</h2>
      <p>Explore eyelid and tear duct surgery with videos from Dr. Vekovius’s practice library. Each procedure has a reading guide and printable handout.</p>
      <p>Videos may include graphic images. After you accept the viewing notice, each procedure you select opens in the Vimeo player.</p>
      <a class="button" href="/surgery/">Open Surgery Theater</a>
    </div>
    ${procedureList()}
  </section>
  <section class="container section">
    <div class="section-heading"><div><p class="eyebrow">Short answers</p><h2>Ask the Eye Surgeon</h2></div></div>
    <p><a class="text-link" href="/questions/">Browse ${questions.length} questions and ${questions.filter(q=>q.clip).length} short animations ${glyph('next')}</a></p>
    ${normalVideos.length ? `<div class="video-filters"><label for="video-category">Filter by topic</label><select id="video-category" data-video-filter><option value="all">All topics</option>${topics.map(topic => `<option value="${esc(topic.slug)}">${esc(topic.short || topic.title)}</option>`).join('')}</select></div><div class="grid video-grid">${normalVideos.map(videoCard).join('')}</div><p data-video-results role="status" aria-live="polite"></p>` : ''}
    <div class="notice"><h2>Your choice to press play</h2><p>In Surgery Theater, you accept the viewing notice once per tab. Videos load paused as you select them. Vimeo, YouTube, or TikTok may then receive information about your visit. See our <a href="/privacy/">privacy notice</a> for details.</p></div>
  </section>`, 'Watch surgery education videos about eyelid lesions, tear duct surgery, eyelid position, blepharoplasty, and ptosis.');

const surgicalVideos = videos.filter(video => video.surgery);
const surgicalTopics = topics.filter(t=>['ptosis','blepharoplasty','eyelid-lesions','eyelid-malposition','tearing-lacrimal','thyroid-eye-disease'].includes(t.slug));
const surgeryIntro = `<section class="container section"><p class="lead">Explore the related condition guides and prepare questions for your surgeon.</p><div class="grid surgery-topics">${surgicalTopics.map(t=>`<article class="card">${topicImage(t)}<h2>${esc(t.short)}</h2><p>${esc(t.description)}</p><a class="text-link" href="/conditions/${t.slug}/">Read the condition guide</a></article>`).join('')}</div><div class="notice"><h2>Preparing for an operation?</h2><p>Follow the instructions from your own surgical team. <a href="/visit-guide/">Use our visit guide</a> to prepare questions, or <a href="https://www.drveko.com/surgery-instructions-forms/" target="_blank" rel="noopener noreferrer">find Dr. Vekovius’s office forms and instructions</a>.</p></div></section>`;

await save('/surgery/', 'Surgery Theater', `<div class="container theater-heading">
    ${practiceVideos.map(v => `<span class="procedure-anchor" id="video-${v.category}" aria-hidden="true"></span>`).join('')}
    ${crumb('Surgery Theater', ['/videos/', 'Video library'])}
    <h1>Surgery Theater</h1>
    <p>Explore eyelid and tear duct procedures from Dr. Vekovius’s patient education library.</p>
    <a class="text-link planning-link" href="#photos">See before and after photos and illustrations →</a>
    <aside class="companion-films" aria-label="Patient animations">
      ${companionFilms}
      <a class="button" href="/videos/#animations">See all ${films.length} animations →</a>
    </aside>
    <a class="text-link theater-jump" href="#procedure-list">Choose from ${practiceVideos.length} videos ↓</a>
  </div>
  ${theater}
  ${compareEyes('upper', true)}
  ${surgicalVideos.length ? `<section class="container section" data-surgery-content hidden><h2>More surgery videos</h2><div class="grid video-grid">${surgicalVideos.map(videoCard).join('')}</div></section>` : ''}
  <div class="container theater-credit"><p>Videos from Dr. Vekovius’s practice library are hosted on Vimeo. <a href="/privacy/">Video privacy</a><span data-surgery-content hidden> · <a href="https://www.drveko.com/surgeries-videos/" target="_blank" rel="noopener noreferrer">Original practice collection</a> (loads Vimeo players)</span></p></div>
  ${surgeryIntro}`, 'Patient education videos on eyelid lesion surgery, external DCR, entropion and ectropion repair, blepharoplasty, and ptosis repair.');

await save('/handouts/', 'Printable patient handouts', `${head('Print & take with you', 'Printable handouts', 'One-page visit companions for every topic. Print a PDF, make your notes, and bring it to your clinician.')}<section class="container section">${review}<p class="lead">Each handout includes discussion questions, space for your notes, and a QR link back to its education collection. These are appointment companions, not personalized treatment or postoperative instructions.</p><div class="grid handout-library">${topics.map(t=>`<article class="card">${topicImage(t)}<h2>${esc(t.short)}</h2><p>Prepare your symptom history and the questions that matter to you.</p><a class="button secondary" href="${handoutPath(t.slug)}">Open handout</a><a class="text-link" href="/assets/handouts/${t.slug}-visit.pdf" download>Download PDF</a></article>`).join('')}</div></section>`);
for (const t of topics.filter(t=>t.slug!=='dry-eye')) {
 const c=collectionFor(t.slug);
 await save(handoutPath(t.slug), `${t.short} visit companion`, `${head('Printable visit companion', `${t.short}: your next appointment`, 'Print this page or download the one-page PDF. Write your notes on your own copy.', ['/handouts/','Handouts'])}<div class="container hero-actions no-print"><a class="button" href="/assets/handouts/${t.slug}-visit.pdf" download>Download one-page PDF</a><button class="button secondary" data-print>Print this page</button>${filmLink(t)}${procedureLink(t)}</div><article class="container section handout"><div class="print-only"><p class="brand-name">EyeWiseMD</p><h1>${esc(t.short)}: visit companion</h1></div>${review}<p class="article-meta">Content date: ${displayDate(c.contentDate || site.contentDate)}</p><p>${esc(c.summary)}</p><div class="handout-grid"><section><h2>Tell your story</h2><ul class="print-checklist">${visitHistory(c)}</ul></section><section><h2>Ask your clinician</h2><ul class="print-checklist">${c.questions.map(q=>`<li>${esc(q)}</li>`).join('')}</ul></section></div><div class="handout-notes"><span>My symptoms, questions, and next steps</span><hr><hr><hr></div><div class="urgent-note"><strong>When not to wait</strong><p>${esc(c.urgent)}</p></div><div class="qr-block"><img src="/assets/handouts/${t.slug}-qr.svg" width="112" height="112" alt="QR code linking to the ${esc(t.short)} collection"><div><h2>Keep learning</h2><a href="/conditions/${t.slug}/">${esc(site.url)}/conditions/${t.slug}/</a><p>General education; not a diagnosis or treatment plan. Your handwritten notes stay on your copy.</p></div></div><p class="muted">Further reading: ${c.sources.slice(0,2).map(source=>`<a href="${sourceHref(source.url)}">${esc(source.title)}</a>`).join('; ')}.</p></article>`,c.summary,'print-page');
}

await save('/handouts/dry-eye-visit/', 'Dry-eye visit checklist', `<div class="container page-head no-print">${crumb('Dry-eye visit checklist', ['/handouts/','Handouts'])}<p class="eyebrow">Print &amp; bring to your appointment</p><h1>Your dry-eye visit checklist</h1><p class="lead">Make a few notes now. Bring the page to your next eye appointment.</p><div class="hero-actions"><a class="button" href="/assets/dry-eye-visit-checklist.pdf" download>Download the one-page PDF</a><button class="button secondary" data-print>Print this page</button></div></div><article class="container section handout"><div class="print-only"><p class="brand-name">EyeWiseMD</p><h1>Your dry-eye visit checklist</h1></div><p class="article-meta">Content date: ${date} · General education</p>${review}<div class="handout-grid"><section><h2>Notice your symptoms</h2><ul class="print-checklist"><li>When did symptoms start?</li><li>One eye or both?</li><li>What makes symptoms better or worse?</li><li>How do symptoms affect reading, driving, work, or sleep?</li></ul><div class="handout-notes" aria-label="Space for handwritten symptom notes"><span>My notes</span><hr><hr><hr></div></section><section><h2>Bring the details</h2><ul class="print-checklist"><li>A list of medicines and supplements</li><li>Your eye drops and how often you use them</li><li>Contact-lens and lens-care products</li><li>Questions and previous treatment experiences</li></ul><div class="handout-notes" aria-label="Space for handwritten medication notes"><span>My notes</span><hr><hr><hr></div></section></div><section><h2>Questions for your clinician</h2><ul class="print-checklist"><li>What may be causing my symptoms?</li><li>Are my eyelids or tear glands contributing?</li><li>Which options fit my situation, and how should I use recommended drops?</li><li>When should I return, and which changes need urgent attention?</li></ul></section><div class="notice"><strong>Do not wait for a routine appointment if your vision changes suddenly.</strong><p>New flashes, a sudden increase in floaters, or a curtain or shadow over your vision need urgent eye care.</p></div><div class="qr-block"><img src="/assets/dry-eye-qr.svg" width="112" height="112" alt="QR code linking to the EyeWiseMD dry-eye education collection"><div><h2>Keep learning</h2><a href="${esc(site.url)}/conditions/dry-eye/">${esc(site.url)}/conditions/dry-eye/</a><p>Scan for the reading guide and related resources.</p></div></div><p class="muted">This page supports a conversation with your clinician; it is not a diagnosis or treatment plan. Your handwritten notes stay on your copy and are not sent to EyeWiseMD.</p><p class="muted">Further reading: <a href="https://www.aao.org/eye-health/diseases/what-is-dry-eye">American Academy of Ophthalmology: What Is Dry Eye?</a>; <a href="https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/floaters">National Eye Institute: Floaters</a>.</p></article>`, 'Print a dry-eye appointment checklist with space for symptom notes, medications and questions, plus a QR link to EyeWiseMD resources.', 'print-page');

await save('/about/', 'About Dr. Bryan Vekovius', `${head('About EyeWiseMD', 'Dr. Bryan Vekovius', 'Board-certified ophthalmologist, fellowship-trained in Oculoplastic Surgery and Neuro-Ophthalmology.')}<section class="container section feature"><div class="feature-copy"><p class="eyebrow">The physician behind EyeWiseMD</p><h2>Clarity for your eye health.<br><em>Backed by experience.</em></h2><p>EyeWiseMD is a home for clear, practical education—from everyday dry-eye questions to eyelid conditions and neuro-ophthalmic topics.</p><p>Start with a question, look up the terms you heard in the exam room or print a checklist for your next visit.</p><a class="button" href="/conditions/">Explore the education library</a></div><figure class="doctor-portrait"><img src="/assets/dr-bryan-vekovius.jpg" width="461" height="424" alt="Dr. Bryan Vekovius" loading="lazy"><figcaption>Dr. Bryan Vekovius · Photograph from drveko.com</figcaption></figure></section><section class="container section prose"><h2>Training and clinical focus</h2><p>Dr. Vekovius completed ophthalmology training at LSU in Shreveport in 2001, followed by oculoplastic fellowship training with Thomas C. Spoor and further training in neuro-ophthalmology. His clinical interests include eyelid and orbital conditions, the tearing system, and disorders involving the optic nerve.</p><p>Biography adapted from <a href="https://www.drveko.com/about/" target="_blank" rel="noopener noreferrer">his clinical practice biography</a>. Visit <a href="/practice/">the practice information page</a> for office contact details.</p><img class="about-lockup" src="/assets/eyewisemd-brand.png" width="1448" height="1086" alt="EyeWiseMD — See Better. Live Better." loading="lazy"><h2>Inside the education library</h2><p>The library includes guides and printable visit companions for everyday eye health, eyelid conditions, thyroid eye disease, tearing, and neuro-ophthalmology. Videos will be added as they are recorded and reviewed. Draft medical material is visibly labeled while clinical review is pending.</p><h2>Education, with clear boundaries</h2><p>EyeWiseMD is an educational website. Reading its content does not establish a patient–physician relationship. It does not provide personalized advice, appointment booking, or a channel for private medical information.</p><p><a href="/terms/">Read our medical information and terms</a>.</p></section>`);

await save('/products/', 'Future products', `${head('Doctor’s Picks', 'Thoughtful recommendations. Still to come.', 'Future products and educational resources are being considered for EyeWiseMD.')}<section class="container section"><div class="empty-state"><span class="topic-icon">${icon('book')}</span><h2>Nothing for sale just yet.</h2><p>There are no products, purchases, or product recommendations on this first edition of the site. Any future offerings will include clear information about their purpose, pricing, and applicable disclosures.</p><a class="button" href="/handouts/">Explore the free handouts</a></div><div class="section resource-standards"><section><h2>Start with the purpose</h2><p>Future reviews will explain the problem a product is designed to address and the limits of what it can do.</p></section><section><h2>Look at the evidence</h2><p>We will distinguish research findings from personal preference, and discuss relevant risks and alternatives.</p></section><section><h2>Disclose relationships</h2><p>Any sponsored placement, affiliate link, or financial relationship will be identified alongside the recommendation.</p></section></div></section>`);

await save('/newsletter/', 'Vision Newsletter', `${head('Vision Newsletter', 'A little clarity, delivered.', 'A future email collection of new educational resources and videos from EyeWiseMD.')}<section class="container section"><div class="empty-state"><h2>The newsletter is in development.</h2><p>Email sign-ups are not open yet. When the newsletter launches, this page will explain what to expect, how your email address is used, and how to unsubscribe.</p><p>For now, all available resources are here in the library.</p><a class="button" href="/articles/">Explore patient education</a></div></section>`);

await save('/privacy/', 'Privacy notice', `${head('Privacy', 'Your privacy matters.', 'How EyeWiseMD handles information.')}<section class="container section prose"><p class="article-meta">Updated ${date}</p><h2>A simple educational site</h2><p>EyeWiseMD does not currently provide accounts, forms, appointment scheduling, payments, comments, or a patient portal. There is no way to submit health information through this site. Do not send medical records or private health details through social-media links.</p><h2>Search and display preferences</h2><p>Visit checklist selections stay on the page and are not submitted to EyeWiseMD. Search and the question guide run in your browser. EyeWiseMD does not send your search terms or guide selections to a search service. Reading settings are saved on this device. Choose “Restore defaults” to clear them.</p><h2>Hosting and technical information</h2><p>The site is designed to be hosted on Cloudflare. The hosting provider may process technical information such as your IP address, browser information, requested pages, and security logs to deliver and protect the website. This version does not add advertising trackers or audience analytics.</p><h2>Videos are your choice</h2><p>Our illustrated patient films, narration, and captions play directly from this site. You can also read a transcript without playing the film.</p><p>Surgery Theater connects to Vimeo after you accept the viewing notice. Each procedure you choose then loads paused. This tab remembers your choice using session storage. Select “Close player” to disconnect the player and clear that choice. When you load or follow a video link, Vimeo, YouTube, or TikTok may receive technical information about your visit and use cookies or similar technologies under its own policies. We request Vimeo’s Do Not Track setting and use YouTube’s privacy-enhanced embed mode. These settings do not make viewing anonymous. Playback choices are not saved as a permanent preference by this site.</p><p>Read <a href="https://vimeo.com/privacy" target="_blank" rel="noopener noreferrer">Vimeo’s privacy policy</a>, <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google's privacy policy</a>, <a href="https://www.tiktok.com/legal/page/us/privacy-policy/en" target="_blank" rel="noopener noreferrer">TikTok's privacy policy</a>, and <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare's privacy policy</a>.</p><h2>Printed notes and QR codes</h2><p>The printable checklist is a blank resource for your own use. Your handwritten notes are not sent to this website. Its QR code points to an EyeWiseMD education page; scanning and visiting that page makes an ordinary website request.</p><h2>External links and future features</h2><p>Other websites have their own privacy practices. If accounts, analytics, subscriptions, products, or contact forms are added later, this notice and the relevant consent choices must be updated before those features are enabled.</p><h2>Medical concerns</h2><p>Contact your treating clinician through their established office or patient-portal channel. This website is not monitored for care requests or emergencies.</p></section>`);

await save('/terms/', 'Terms and medical information', `${head('Medical information & terms', 'Education to support your care.', 'Clear limits on what this website can provide.')}<section class="container section prose"><p class="article-meta">Updated ${date}</p><h2>General education only</h2><p>EyeWiseMD provides general educational information. It cannot diagnose a condition, assess your individual circumstances, or recommend a personal treatment plan. Reading, printing, or watching this content does not establish a patient–physician relationship.</p><h2>Your clinician knows your situation</h2><p>Discuss questions and treatment decisions with a qualified clinician who can examine you and review your history. Do not disregard professional advice, delay needed care, or change a prescribed treatment because of something on this website.</p><h2>Drafts and review</h2><p>Initial articles are labeled while clinical review is pending. Educational material can change as knowledge and practice change. Sources are provided to support further reading; links do not imply endorsement by those organizations.</p><h2>Surgery and results</h2><p>Surgical education may include graphic material and requires an acknowledgment before viewing. It is not training to perform procedures, and it does not predict an individual result. Risks, suitability, alternatives, and recovery require a discussion with your surgeon.</p><h2>Use of resources</h2><p>You may print the provided patient handouts for personal educational use and discussions with your clinician. Preserve the notices and source links. Third-party videos and linked materials remain subject to their owners' rights and terms.</p><h2>No emergency or clinical messaging</h2><p>This site does not offer medical messaging or emergency monitoring. Use your clinician's established contact channels for care questions.</p>${urgent}</section>`);

await save('/visit-guide/', 'Prepare for your eye appointment', `${head('Your next appointment', 'Prepare for your eye appointment', 'A little preparation can help you explain what is changing and what matters most to you.')}<section class="container section prose"><h2>Describe the change</h2><p>Write down when it started, whether it came on suddenly or gradually, and whether one or both eyes are affected. Describe how it affects reading, driving, work, sleep, or comfort.</p><h2>Bring the context</h2><ul><li>Your current medicines, supplements, and eye drops</li><li>Relevant eye records, prior operations, and test results</li><li>Glasses and a list of contact-lens products you use</li><li>Your most important questions and treatment goals</li></ul><h2>Leave with a plan you understand</h2><p>Ask what the findings mean, what options are available, and why one approach may fit your situation. Clarify follow-up timing, how to use any prescribed treatment, and who to contact if symptoms change.</p><h2>Choose a visit companion</h2><p>Each topic has a printable checklist with space for your notes and a QR code back to its guide. Your notes stay on your copy; EyeWiseMD does not receive them.</p><a class="button" href="/handouts/">Browse printable handouts</a><h2>Already scheduled for surgery?</h2><p>Use your surgeon’s specific instructions about medicines, fasting, transportation, eye drops, and recovery. General educational pages cannot replace those instructions. Do not stop prescribed medicines on your own.</p><a class="text-link" href="https://www.drveko.com/surgery-instructions-forms/" target="_blank" rel="noopener noreferrer">View Dr. Vekovius’s office instructions</a><div id="urgent">${urgent}</div></section>`);

await save('/editorial/', 'Editorial standards', `${head('How this library is built', 'Clear information. Visible sources.', 'Our approach to educational writing, clinical review, images, and video.')}<section class="container section prose"><h2>Separate education from individual care</h2><p>Articles explain terms, common evaluation steps, and questions to discuss with a clinician. They do not diagnose a reader, select a treatment, or replace an examination.</p><h2>Sources you can follow</h2><p>We draw on Dr. Vekovius’s clinical practice material and primary educational sources such as professional ophthalmology societies and public health agencies. Articles link to their sources so readers can explore further. A source link is not an endorsement of EyeWiseMD by that organization.</p><h2>Drafts stay clearly labeled</h2><p>New educational drafts show “Clinical review pending.” They are not described as written or approved by Dr. Vekovius until he has reviewed them. A content date records preparation, not a claim of clinical approval. Search-engine indexing remains disabled while the initial collection is under review; these pages are still publicly accessible.</p><h2>Illustrations explain concepts</h2><p>The landscape and watercolor studies are AI-generated illustrations. The topic artwork is conceptual. It is not a diagnostic image, an anatomical measurement guide, or an injection or surgery map. The physician portrait comes from Dr. Vekovius’s practice website. The interactive surgery illustrations use a computer model to show possible changes. Separately labeled before and after photographs appear with permission. The photos are cropped to the eye area. Individual results vary.</p><h2>Video publication</h2><p>Our animated patient guides are drafts for clinical review. They illustrate common surgical steps, including incisions and tissue changes. The illustrations are original diagrams, and the voice is a synthetic narrator. Dr. Vekovius does not narrate these films. They describe common approaches, and do not confirm which procedures a clinician offers or predict results.</p><p>Surgery Theater includes patient education videos from Dr. Vekovius’s practice library. They play through the original Vimeo players, with credits and available captions supplied at the source. Each has a related written guide. New EyeWiseMD recordings are checked for clinical content, media rights, patient privacy, captions, and transcripts before publication. Surgical videos carry a viewing notice. After you accept the Surgery Theater notice, Vimeo loads the selected video and waits for you to press play.</p><h2>Products and commercial relationships</h2><p>No product sales or affiliate recommendations are active. Future reviews should distinguish evidence from personal preference and disclose relevant financial relationships.</p><h2>Care questions and corrections</h2><p>For care questions, use your clinician’s established office channels. For a possible factual error in this library, contact the <a href="/practice/">clinical practice</a> with the page title and correction, without sending private patient information through this site.</p></section>`);

await save('/practice/', 'Clinical practice information', `${head('Dr. Vekovius’s clinical practice', 'Looking for an appointment?', 'EyeWiseMD is the education library. Appointments, clinical records, and individual care belong with the practice.')}<section class="container section collection-details"><div class="card"><p class="eyebrow">Shreveport, Louisiana</p><h2>Bryan Vekovius, M.D.</h2><p>450 Ashley Ridge Blvd.<br>Shreveport, LA 71106</p><a class="button" href="tel:+13186753733">Call 318-675-3733</a><p class="practice-link"><a href="https://www.drveko.com/contact-us/" target="_blank" rel="noopener noreferrer">Visit the practice contact page</a></p><p class="muted">Contact details sourced from drveko.com. Confirm office availability directly with the practice.</p></div><div><h2>Keep education and care connected.</h2><p>You can bring an EyeWiseMD handout to an appointment with your own clinician. Reading this website does not establish a patient–physician relationship.</p><h3>Existing patients</h3><p>Follow your practice’s instructions for medical concerns, postoperative questions, records, and scheduling. This website has no patient portal or medical message form.</p><h3>Office resources</h3><ul><li><a href="https://www.drveko.com/about/" target="_blank" rel="noopener noreferrer">Clinical biography</a></li><li><a href="https://www.drveko.com/surgery-instructions-forms/" target="_blank" rel="noopener noreferrer">Surgery instructions and forms</a></li><li><a href="https://www.drveko.com/eye-surgery/" target="_blank" rel="noopener noreferrer">Procedure information at drveko.com</a></li></ul></div></section><div class="container section">${urgent}</div>`);

await save('/404.html', 'Page not found', `${head('Page not found', 'Let’s bring things back into focus.', 'The page you requested is not here.')}<section class="container section"><a class="button" href="/conditions/">Explore eye health topics</a> <a class="button secondary" href="/">Return home</a></section>`);
await writeFile(join(out, 'robots.txt'), site.indexingEnabled ? `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>${esc(site.url + path)}</loc><lastmod>${esc(site.contentDate || '2026-12-11')}</lastmod></url>`).join('')}</urlset>`);
console.log(`Built ${paths.length + 1} pages in dist. Search indexing is ${site.indexingEnabled ? 'enabled' : 'disabled pending launch review'}.`);
