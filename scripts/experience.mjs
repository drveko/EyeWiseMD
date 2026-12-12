import { films, filmHref } from './films.mjs';
import { questions } from './questions.mjs';
import { compareEyes } from './compare.mjs';
import { topics, esc } from './lib.mjs';
import { practiceVideos, duration, procedurePath } from './practice-videos.mjs';

const paths = {
  next: 'M4 12h16m-7-7 7 7-7 7',
  down: 'm6 9 6 6 6-6',
  back: 'M20 12H4m7 7-7-7 7-7',
  search: 'M20.5 20.5 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-5.8-4.2-2.6 5.8-5.8 2.6 2.6-5.8Z',
  play: 'M21.8 12a9.8 9.8 0 1 1-19.6 0 9.8 9.8 0 1 1 19.6 0ZM10 8.5v7l5.6-3.5Z',
  close: 'M5 5l14 14M19 5 5 19',
  move: 'M2 12h20m-5-5 5 5-5 5M7 7l-5 5 5 5',
  menu: 'M3 6h18M3 12h18M3 18h18',
  paper: 'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 5h6',
  book: 'M12 6C9 4 5 4 2 4v14c3 0 7 0 10 2 3-2 7-2 10-2V4c-3 0-7 0-10 2v14',
  eye: 'M1 12Q12 -3 23 12Q12 27 1 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
};
export const glyph = (key) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
const brand = `<a class="brand" href="/" aria-label="EyeWiseMD home"><img src="/assets/mark.svg" width="60" height="42" alt=""><span class="brand-name">Eye<span>Wise</span>MD</span></a>`;
const imageDescriptions = {
  'dry-eye': 'Mild redness and tears pooling along the lower eyelid.',
  'thyroid-eye-disease': 'Both eyes project forward, with white visible above and below each iris.',
  ptosis: 'The upper lid edge droops over part of the pupil while the eye is open.',
};
export const art = (t, describe = true) =>
  `<img class="topic-illustration" loading="lazy" width="756" height="500" alt="${describe ? esc(imageDescriptions[t.slug] || '') : ''}" src="/assets/art/${t.slug}.${t.art || 'webp'}">`;
const guideEntries = {
  'dry-eye': ['Dry eye', 'My eyes feel dry or gritty'],
  'thyroid-eye-disease': ['Thyroid eye disease', 'I have questions about Graves’ disease'],
  ptosis: ['Droopy eyelids (ptosis)', 'My upper eyelid droops'],
  blepharoplasty: ['Blepharoplasty', 'I’m considering eyelid surgery'],
  'eyelid-lesions': ['Eyelid lesions & cancers', 'I have a bump on my eyelid'],
  botox: ['Botox', 'I’m considering Botox'],
  aion: ['AION', 'I want to understand AION'],
  'neuro-ophthalmology': ['Neuro-ophthalmology', 'I have questions about double vision'],
  'eyelid-malposition': ['Eyelid reconstruction', 'My eyelid turns in or out'],
  'floppy-eyelid-syndrome': ['Floppy eyelid syndrome', 'I wake up with a sore eye or sticky lashes'],
  'sleep-apnea': ['Sleep apnea', 'Could sleep apnea affect my eyes?'],
  glaucoma: ['Glaucoma', 'I want to understand my glaucoma risk'],
  'tearing-lacrimal': ['Watery eyes', 'My eyes keep watering'],
};
const name = (t) => guideEntries[t.slug]?.[0] || t.short;
const prompt = (t) => guideEntries[t.slug]?.[1] || t.title;
const keywords = (t) => [name(t), t.title, t.description, prompt(t), ...t.subtopics, t.aliases || ''].join(' ');
const row = (href, label, small = '') =>
  `<a class="resource" href="${href}"><span>${esc(label)}${small ? `<small>${esc(small)}</small>` : ''}</span>${glyph('next')}</a>`;
const panel = (
  id,
  label,
  body,
) => `<dialog id="${id}" aria-labelledby="${id}-heading"><div class="dialog-inner">
 <div class="dialog-head"><h2 id="${id}-heading">${label}</h2><button class="tool" data-close aria-label="Close">${glyph('close')}</button></div>${body}</div></dialog>`;
const guideButton = `<button class="button guide-trigger" data-open="guide">${glyph('compass')}Guide me</button>`;
const alertLink =
  '<a class="alert-link" href="/visit-guide/#urgent">Sudden vision changes? When to get urgent care</a>';
function guide() {
  const options = [
    ['book', 'Understand an eye concern', 'topics'],
    ['play', 'Learn about surgery', 'procedures'],
    ['paper', 'Prepare for my appointment', 'print'],
  ];
  return panel(
    'guide',
    'What brings you here?',
    `
    <section data-step="start">
      <p>Choose a starting point. You won’t need to enter any personal details.</p>
      ${options.map(([key, label, id]) => `<button class="resource" data-show="${id}">${glyph(key)}<span>${label}</span>${glyph('next')}</button>`).join('')}
      ${row('/questions/', 'Ask the Eye Surgeon', 'Short answers and animations')}
      ${alertLink}
    </section>
    ${options
      .map(
        ([, , id], i) => `<section data-step="${id}" hidden>
      <button class="text-link" data-show="start">${glyph('back')} Back</button>
      <h3 tabindex="-1">${['Which question sounds familiar?', 'Which procedure interests you?', 'What is your visit about?'][i]}</h3>
      ${
        i === 0
          ? alertLink +
            topics.map((t) => row('/conditions/' + t.slug + '/', prompt(t), t.short)).join('')
          : i === 1
            ? row('/videos/#animations', 'Explore all patient animations', 'Illustrated steps') + '<p>Practice videos below may show graphic surgery.</p>' +
              practiceVideos.map((v) => row(procedurePath(v), v.title, duration(v))).join('')
            : row('/visit-guide/', 'General visit checklist') +
              topics.map((t) => row('/handouts/' + t.slug + '-visit/', name(t))).join('')
      }
      ${row('/conditions/', 'Browse all eye health topics')}
    </section>`,
      )
      .join('')}
    `,
  );
}
function finder(articles) {
  const entries = [
    ...topics.map((t) => ['Topic', name(t), '/conditions/' + t.slug + '/', keywords(t)]),
    ['Questions', 'Ask the Eye Surgeon', '/questions/', 'answers animation visit list'],
    ...questions.map(q => ['Question', q.title, q.href, q.labelTopic + ' ' + q.answer]),
    ...articles.map((a) => [
      'Article',
      a.title,
      '/articles/' + a.slug + '/',
      [a.summary, ...a.sections.map((s) => s.heading), keywords(topics.find(t => t.slug === a.category))].join(' '),
    ]),
    ...films.map(f => ['Animation', f.title, filmHref(f), f.scenes[0][1] + ' ' + f.topics.join(' ')]),
    ...practiceVideos.map((v) => ['Surgery video', v.title, procedurePath(v), v.description]),
    ...topics.map((t) => [
      'Handout',
      name(t) + ' visit checklist',
      '/handouts/' + t.slug + '-visit/',
      keywords(t),
    ]),
    ['About', 'Dr. Bryan Vekovius', '/about/', 'surgeon training credentials'],
    ['Practice', 'Office information', '/practice/', 'phone address contact appointment'],
    ['Guide', 'Prepare for your visit', '/visit-guide/', 'questions appointment'],
    [
      'Urgent care',
      'When not to wait',
      '/visit-guide/#urgent',
      'sudden vision loss flashes floaters emergency',
    ],
  ];
  return panel(
    'finder',
    'Search EyeWiseMD',
    `<input autofocus type="search" id="site-search" aria-label="Search EyeWiseMD" placeholder="Try “dry eye” or “eyelid surgery”" autocomplete="off" maxlength="120">
    <p role="status" id="match-count"></p>
    <div class="search-matches">${entries.map(([type, label, href, extra]) => `<div data-match="${esc([type, label, extra].join(' '))}">${row(href, label, type)}</div>`).join('')}</div>`,
  );
}
export function header(path, articles) {
  const links = [
    ['/videos/', 'Videos'],
    ['/handouts/', 'Handouts'],
    ['/about/', 'About Dr. Vekovius'],
  ];
  return `<a class="skip-link" href="#main-content">Skip to content</a><header class="site-header">
   <div class="container nav"><div class="identity">${brand}<span>Clarity for your eye health.<br>Backed by experience.</span></div>
   <nav aria-label="Main navigation" id="site-nav" data-menu>
     <details class="topics-menu"><summary>Eye health ${glyph('down')}</summary><div>
      <a href="/conditions/">All topics ${glyph('next')}</a><a href="/articles/">All articles ${glyph('next')}</a>
      <a href="/questions/">Ask the Eye Surgeon ${glyph('next')}</a>
      ${topics.map((t) => `<a href="/conditions/${t.slug}/">${esc(name(t))}</a>`).join('')}
     </div></details>
     ${links.map(([href, label]) => `<a href="${href}"${path.startsWith(href) ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
     <div class="mobile-links"><a href="/articles/">Articles</a><a href="/surgery/">Surgery Theater</a>${guideButton}</div>
   </nav>
   <div class="tools">
     <button data-open="finder" class="tool" aria-label="Search EyeWiseMD" title="Search">${glyph('search')}</button>
     <button data-open="reader" class="tool type" aria-label="Reading settings" title="Reading settings">Aa</button>
     ${guideButton}
     <button data-menu-toggle class="tool nav-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="site-nav">${glyph('menu')}${glyph('close')}</button>
   </div></div></header>
   ${panel(
     'reader',
     'Reading settings',
     `<fieldset><legend>Text size</legend><div class="sizes">${['Standard', 'Large', 'Extra large'].map((s, i) => `<button data-size="${i}" aria-pressed="${!i}">${s}</button>`).join('')}</div></fieldset>
   <label class="setting"><input type="checkbox" data-contrast>Increase contrast</label>
   <label class="setting"><input type="checkbox" data-still>Reduce motion</label>
   <p class="muted">These display preferences are saved in this browser.</p><button class="text-link" data-reset>Restore defaults</button>`,
   )}
   ${finder(articles)}${guide()}`;
}
export function footer() {
  const cols = [
    [
      'Learn',
      ['Eye health topics', 'conditions'],
      ['Ask the Eye Surgeon', 'questions'],
      ['Articles', 'articles'],
      ['Video library', 'videos'],
      ['Surgery Theater', 'surgery'],
    ],
    [
      'Plan your visit',
      ['Patient handouts', 'handouts'],
      ['Appointment guide', 'visit-guide'],
      ['Clinical practice', 'practice'],
    ],
    [
      'EyeWiseMD',
      ['About Dr. Vekovius', 'about'],
      ['Editorial standards', 'editorial'],
      ['Doctor’s Picks', 'products'],
      ['Vision Newsletter', 'newsletter'],
    ],
  ];
  return `<footer class="footer"><div class="container footer-grid">
  <div><a class="brand-full" href="/" aria-label="EyeWiseMD home"><img src="/assets/eyewisemd-600.webp" width="600" height="450" alt="EyeWiseMD — See Better. Live Better." loading="lazy"></a></div>
  ${cols.map(([h, ...links]) => `<div><h2>${h}</h2>${links.map(([l, p]) => `<a href="/${p}/">${l}</a>`).join('')}</div>`).join('')}
  </div><div class="container footer-bottom"><span>© 2026 EyeWiseMD</span><a href="/privacy/">Privacy</a><a href="/terms/">Terms &amp; medical information</a>
  <p>General education only. This site cannot diagnose a condition, provide individual care or respond to emergencies.</p></div></footer>`;
}
export function topicCard(t) {
  return `<a href="/conditions/${t.slug}/" class="topic-card" data-topic-card data-search-text="${esc(keywords(t))}"><div class="painting">${art(t, false)}</div><h3>${esc(name(t))}${glyph('next')}</h3></a>`;
}
export function articleCard(a) {
  const topic = topics.find((t) => t.slug === a.category);
  return `<a class="article-card" href="/articles/${a.slug}/" data-library-card data-category="${a.category}" data-search-text="${esc([a.title, a.summary, keywords(topic), ...a.sections.map((s) => s.heading)].join(' '))}">
  <span class="eyebrow">${esc(topic.short)}</span><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p><span class="text-link">Read article ${glyph('next')}</span></a>`;
}
export function homepage(urgent) {
  const featured = ['dry-eye', 'thyroid-eye-disease', 'ptosis', 'neuro-ophthalmology'].map((slug) =>
    topics.find((t) => t.slug === slug),
  );
  return `<section class="horizon">
  <div class="landscape">
    <img class="scenery" src="/assets/art/lake.webp" width="2060" height="763" alt="" fetchpriority="high">
    <div class="focused" aria-hidden="true"></div>
    <div class="optics" aria-hidden="true"><div class="ticks"></div><span class="grip">${glyph('move')}</span></div>
    <input type="range" min="0" max="100" value="50" aria-label="Move the focus lens across the lake" class="lens-control">
  </div>
  <div class="container intro">
    <h1>See better.<br><em>Live better.</em></h1>
    <p>Eye conditions, treatments, and surgery explained in plain language.</p>
    <div class="hero-actions"><a class="button" href="/conditions/">Explore topics ${glyph('next')}</a><a class="button secondary" href="/videos/">${glyph('play')}Watch videos</a></div>
    <a class="byline" href="/about/"><img src="/assets/dr-bryan-vekovius.jpg" alt="" width="54" height="54"><span><strong>Dr. Bryan Vekovius</strong><small>Board-certified ophthalmologist</small><small>Fellowship-trained oculoplastic surgeon and neuro-ophthalmologist</small></span></a>
  </div></section>
  <section class="container section favorites" id="topics"><div class="section-heading"><h2>Explore by topic</h2><a class="text-link" href="/conditions/">View all topics ${glyph('next')}</a></div>
    <div class="grid topic-grid">${featured.map(topicCard).join('')}</div>
    <div class="quick-answers">
      <div><p class="eyebrow">Short answers</p><h2>Ask the Eye Surgeon</h2>
      <a class="text-link" href="/questions/">See all ${questions.length} questions ${glyph('next')}</a></div>
      <div>${questions.slice(0,3).map(q => `<a class="resource" href="${q.href}">${glyph('play')}<span>${esc(q.title)}</span><small>${q.clip.seconds} sec</small></a>`).join('')}</div>
    </div>
  </section>
  <section class="band"><div class="container feature section">
    <div><p class="eyebrow">Patient animations</p><h2>See what a procedure involves.</h2><p>Follow each operation step by step, from the first exam through recovery. Choose a topic to prepare for your visit with Dr. V.</p>
    <a class="button" href="/videos/#animations">Explore all ${films.length} animations ${glyph('next')}</a></div>
    <div>${['upper','levator','rebuild','dcr','orbit'].map(id=>films.find(f=>f.id===id)).map(f=>`<a class="resource" href="${filmHref(f)}">${glyph('play')}<span>${esc(f.title)}</span><small>${f.duration}</small></a>`).join('')}<a class="text-link" href="/surgery/">Surgery Theater · May show graphic footage ${glyph('next')}</a></div>
  </div></section>
  ${compareEyes('upper', true)}
  <section class="container feature section doctor"><img src="/assets/dr-bryan-vekovius.jpg" width="461" height="424" loading="lazy" alt="Dr. Bryan Vekovius">
    <div><p class="eyebrow">The physician behind EyeWiseMD</p><h2>Dr. Bryan Vekovius</h2><p>Dr. Vekovius is a board-certified ophthalmologist, fellowship-trained in Oculoplastic Surgery and Neuro-Ophthalmology.</p>
    <p>Each guide links to its sources and shows its clinical review status. You can print a one-page checklist to take to your own eye doctor.</p>
    ${row('/about/', 'Training and clinical background')}${row('/editorial/', 'How we review the library')}${row('/handouts/', 'Find a printable checklist')}</div>
  </section>
  <section class="band"><div class="container feature section">
    <div><p class="eyebrow">Sleep and eye health</p><h2>Why does one eye hurt when I wake up?</h2><p>Tell your eye doctor if you wake with a sore eye or find tears or mucus on your pillow. The side you sleep on can be a useful clue.</p></div>
    <div>${row('/conditions/floppy-eyelid-syndrome/', 'Floppy eyelids and morning irritation')}${row('/conditions/sleep-apnea/', 'How sleep apnea relates to eye health')}${row('/conditions/glaucoma/', 'Why early glaucoma can go unnoticed')}</div>
  </div></section><div class="container">${urgent}</div>`;
}
