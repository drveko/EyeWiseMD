import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, relative, dirname, sep } from 'node:path';
import { parseVideoUrl, validateVideos, esc } from '../scripts/lib.mjs';
import { practiceVideos, vimeoPlayer } from '../scripts/practice-videos.mjs';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const distRoot = resolve(projectRoot, 'dist');
const youtubeId = 'AbCdEf12_-3';
const tiktokId = '7351234567890123456';
const approvedVideo = (overrides = {}) => ({
  provider: 'youtube', id: youtubeId, title: 'Dry eye education',
  category: 'dry-eye', description: 'General education.',
  transcript: 'A complete text alternative.',
  published: true, graphic: false, surgery: false,
  clinicalReviewStatus: 'approved', rightsConfirmed: true,
  privacyReviewed: true, captionsConfirmed: true,
  ...overrides,
});

test('video URLs accept supported full links and discard unrelated URL parameters', () => {
  for (const url of [
    `https://www.youtube.com/watch?v=${youtubeId}&t=15&utm_source=example`,
    `https://youtube.com/watch?v=${youtubeId}`,
    `https://m.youtube.com/watch?v=${youtubeId}`,
    `https://youtu.be/${youtubeId}?si=example`,
    `https://www.youtube.com/shorts/${youtubeId}`,
    `https://www.youtube.com/embed/${youtubeId}/`,
  ]) {
    assert.deepEqual(parseVideoUrl(url), { provider: 'youtube', id: youtubeId }, url);
  }
  for (const url of [
    `https://www.tiktok.com/@example/video/${tiktokId}`,
    `https://tiktok.com/@example/video/${tiktokId}/?is_from_webapp=1`,
  ]) {
    assert.deepEqual(parseVideoUrl(url), { provider: 'tiktok', id: tiktokId }, url);
  }
});

test('video URLs reject hostile hosts, executable inputs, malformed IDs, and unresolved short links', () => {
  for (const url of [
    `http://youtube.com/watch?v=${youtubeId}`,
    `https://youtube.com.evil.example/watch?v=${youtubeId}`,
    `https://youtube.com@evil.example/watch?v=${youtubeId}`,
    `https://evil.example/youtube.com/watch?v=${youtubeId}`,
    `javascript:alert(1)`,
    `data:text/html,<script>alert(1)</script>`,
    `<iframe src="https://www.youtube.com/embed/${youtubeId}"></iframe>`,
    `https://youtube.com/watch?v=%22%3E%3Cscript%3E`,
    `https://youtu.be/${youtubeId}/extra`,
    `https://youtube.com/watch?v=short`,
    `https://www.tiktok.com/@example/video/not-a-number`,
    `https://vm.tiktok.com/example/`,
    `https://www.tiktok.com/@example`,
  ]) assert.throws(() => parseVideoUrl(url), undefined, url);
});

test('video publication requires independent clinical, rights, privacy, and caption approvals', () => {
  assert.doesNotThrow(() => validateVideos([approvedVideo()]));
  for (const change of [
    { clinicalReviewStatus: 'pending' }, { clinicalReviewStatus: undefined },
    { rightsConfirmed: false }, { rightsConfirmed: 'true' },
    { privacyReviewed: false }, { privacyReviewed: undefined },
    { captionsConfirmed: false }, { captionsConfirmed: undefined },
  ]) assert.throws(() => validateVideos([approvedVideo(change)]), /approval/);
  assert.doesNotThrow(() => validateVideos([approvedVideo({
    published: false, clinicalReviewStatus: 'pending', rightsConfirmed: false,
    privacyReviewed: false, captionsConfirmed: false,
  })]));
});

test('video records reject duplicates and prevent graphic material entering the general library', () => {
  assert.throws(() => validateVideos([approvedVideo(), approvedVideo({ title: 'Different title' })]), /Duplicate/);
  assert.throws(() => validateVideos([approvedVideo({ graphic: true, surgery: false })]), /surgery/);
  assert.doesNotThrow(() => validateVideos([approvedVideo({ graphic: true, surgery: true })]));
});

test('video records reject unsafe identifiers, missing accessible text, and invalid categories or flags', () => {
  for (const change of [
    { provider: 'arbitrary-html' }, { id: `${youtubeId}"><script>` },
    { provider: 'tiktok', id: '1234567890123456<script>' },
    { provider: 'tiktok', id: 7351234567890123456 },
    { title: '' }, { description: '   ' }, { transcript: null },
    { category: '../../private' }, { published: 'true' }, { graphic: 'false' },
    { surgery: undefined },
  ]) assert.throws(() => validateVideos([approvedVideo(change)]), undefined, JSON.stringify(change));
  assert.throws(() => validateVideos({}), /array/);
});

test('HTML escaping prevents content values from becoming tags or attributes', () => {
  const escaped = esc(`<img src=x onerror="alert('x')"> &`);
  assert.ok(!/[<>"']/.test(escaped));
  assert.match(escaped, /&lt;img/);
  assert.match(escaped, /&quot;/);
  assert.match(escaped, /&#39;/);
  assert.match(escaped, /&amp;/);
});

async function htmlFiles(directory = distRoot) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...await htmlFiles(path));
    else if (entry.name.endsWith('.html')) files.push(path);
  }
  return files;
}

function decodeHtml(value) {
  return value.replace(/&(?:amp|quot|apos|lt|gt|#39);/g, entity => ({
    '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>', '&#39;': "'",
  }[entity]));
}

function tags(html) {
  return [...html.matchAll(/<([a-z][\w:-]*)\b([^>]*?)>/gi)].map(([, name, raw]) => ({
    name: name.toLowerCase(),
    attributes: Object.fromEntries([...raw.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)]
      .map(([, key, double, single, bare]) => [key.toLowerCase(), decodeHtml(double ?? single ?? bare ?? '')])),
  }));
}

function pageRoute(file) {
  const path = '/' + relative(distRoot, file).split(sep).join('/');
  return path.endsWith('/index.html') ? path.slice(0, -'index.html'.length) : path;
}

async function targetFile(pathname) {
  const candidate = resolve(distRoot, '.' + decodeURIComponent(pathname));
  assert.ok(candidate === distRoot || candidate.startsWith(distRoot + sep), `Link escaped site root: ${pathname}`);
  const info = await stat(candidate);
  return info.isDirectory() ? resolve(candidate, 'index.html') : candidate;
}

test('Every page uses the Clear Horizon eye and wordmark, keeping video branding separate', async () => {
  const mark = /<a class="brand" href="\/"[^>]*><img src="\/assets\/mark\.svg"[^>]*><span class="brand-name">Eye<span>Wise<\/span>MD<\/span>/;
  for (const file of await htmlFiles()) {
    const page = await readFile(file, 'utf8');
    assert.match(page.split('</header>')[0], mark, file);
    assert.match(page.split('<footer')[1], mark, file);
    assert.doesNotMatch(page, /eyewisemd-(?:brand\.png|600\.webp)/, file);
  }
  const assets = await readdir(resolve(distRoot, 'assets'));
  assert.ok(assets.includes('mark.svg'));
  assert.ok(!assets.includes('eyewisemd-brand.png') && !assets.includes('eyewisemd-600.webp'));
});

test('built site includes all thirteen intended condition routes', async () => {
  for (const slug of [
    'dry-eye', 'thyroid-eye-disease', 'ptosis', 'blepharoplasty', 'eyelid-lesions',
    'botox', 'aion', 'neuro-ophthalmology', 'eyelid-malposition', 'tearing-lacrimal',
    'sleep-apnea', 'floppy-eyelid-syndrome', 'glaucoma',
  ]) {
    const html = await readFile(resolve(distRoot, 'conditions', slug, 'index.html'), 'utf8');
    assert.match(html, /<h1\b/i, `${slug} needs a page heading`);
    assert.match(html, /<main\b/i, `${slug} needs its main content landmark`);
  }
});

test('sleep and eye guides connect symptoms, examination and care without collecting data', async () => {
  const trio = ['floppy-eyelid-syndrome', 'sleep-apnea', 'glaucoma'];
  const read = async (path) => readFile(resolve(distRoot, path, 'index.html'), 'utf8');
  const home = (await read('.')).split('<main')[1].split('</main>')[0];
  for (const topic of trio) {
    const page = (await read('conditions/' + topic)).split('<main')[1].split('</main>')[0];
    assert.ok(home.includes('href="/conditions/' + topic + '/"'));
    for (const other of trio.filter(s => s !== topic)) {
      assert.ok(page.includes('href="/articles/understanding-' + other + '/"'));
    }
    if (topic === 'floppy-eyelid-syndrome') assert.match(page, /id="film-floppy"/);
    const article = await read('articles/understanding-' + topic);
    assert.match(article, /obstructive sleep apnea/i);
    assert.match(article, /emergency/i);
  }
  const lid = await read('articles/understanding-ptosis');
  for (const term of ['congenital ptosis', 'levator aponeurosis', 'fatty infiltration', 'corneal procedure', 'prostaglandin analogs']) {
    assert.ok(lid.toLowerCase().includes(term));
  }
});

test('each condition guide links to its own printable companion and retains draft status', async () => {
  const collections = JSON.parse(await readFile(resolve(projectRoot, 'content/collections.json'), 'utf8'));
  assert.equal(new Set(collections.map(c => c.slug)).size, collections.length);
  for (const item of collections) {
    const article = await readFile(resolve(distRoot, 'articles', `understanding-${item.slug}`, 'index.html'), 'utf8');
    const collection = await readFile(resolve(distRoot, 'conditions', item.slug, 'index.html'), 'utf8');
    const handout = await readFile(resolve(distRoot, 'handouts', `${item.slug}-visit`, 'index.html'), 'utf8');
    for (const html of [article, collection]) {
      assert.ok(html.includes(`href="/handouts/${item.slug}-visit/"`), `${item.slug} must use its own handout`);
      if (item.clinicalReviewStatus === 'pending') assert.match(html, /Clinical review pending/);
    }
    assert.ok(handout.includes(`/assets/handouts/${item.slug}-visit.pdf`));
    assert.ok(handout.includes(`/assets/handouts/${item.slug}-qr.svg`));
    const pdf = await readFile(resolve(distRoot, 'assets/handouts', `${item.slug}-visit.pdf`));
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    for (const source of item.sources) assert.equal(new URL(source.url).protocol, 'https:');
  }
});

test('practice videos are confined to the surgery warning and linked to matching guides', async () => {
  const theater = await readFile(resolve(distRoot, 'surgery/index.html'), 'utf8');
  const library = await readFile(resolve(distRoot, 'videos/index.html'), 'utf8');
  const headers = await readFile(resolve(distRoot, '_headers'), 'utf8');
  assert.match(headers, /frame-src [^;]*https:\/\/player\.vimeo\.com[ ;]/);
  assert.match(theater, /data-surgery-warning[\s\S]*data-surgery-accept[\s\S]*data-surgery-content hidden/);
  const embedded = tags(theater).filter(t => 'data-procedure-source' in t.attributes);
  assert.equal(embedded.length, practiceVideos.length);
  assert.equal(new Set(practiceVideos.map(v => v.id)).size, practiceVideos.length);
  assert.equal(new Set(practiceVideos.map(v => v.category)).size, practiceVideos.length);
  for (const video of practiceVideos) {
    const url = new URL(embedded.find(t => t.attributes['data-procedure-source'] === video.category).attributes.href);
    assert.equal(url.pathname, '/video/' + video.id);
    assert.equal(url.origin, 'https://player.vimeo.com');
    assert.equal(url.searchParams.get('autoplay'), '0');
    assert.equal(url.searchParams.get('dnt'), '1');
    if (video.hash) assert.equal(url.searchParams.get('h'), video.hash);
    const link = 'href="/surgery/#video-' + video.category + '"';
    assert.ok(library.includes(link), video.title);
    for (const page of ['conditions/' + video.category, 'handouts/' + video.category + '-visit', 'articles/understanding-' + video.category]) {
      assert.ok((await readFile(resolve(distRoot, page, 'index.html'), 'utf8')).includes(link), page);
    }
  }
  for (const file of await htmlFiles()) {
    if (pageRoute(file) !== '/surgery/') assert.doesNotMatch(await readFile(file, 'utf8'), /player\.vimeo\.com\/video\//);
  }
});

test('Vimeo references keep the unlisted playback code and reject extra URL parameters', () => {
  const ptosis = practiceVideos.find(v => v.category === 'ptosis');
  assert.match(vimeoPlayer(ptosis), /\/1074328726\?h=544e7a1efd&dnt=1&autoplay=0$/);
  assert.throws(() => vimeoPlayer({id: '123?autoplay=1'}));
  assert.throws(() => vimeoPlayer({id: '123', hash: '544e7a1efd&autoplay=1'}));
});

test('built site has working local navigation and asset references, including fragment targets', async () => {
  const site = JSON.parse(await readFile(resolve(projectRoot, 'content/site.json'), 'utf8'));
  const origin = new URL(site.url).origin;
  for (const file of await htmlFiles()) {
    const html = await readFile(file, 'utf8');
    const base = new URL(pageRoute(file), origin);
    for (const tag of tags(html)) {
      for (const key of ['href', 'src']) {
        const value = tag.attributes[key];
        if (value === undefined || value.startsWith('data:')) continue;
        assert.ok(!/^javascript:/i.test(value), `${pageRoute(file)} contains an executable URL`);
        const url = new URL(value, base);
        if (url.origin !== origin) continue;
        let destination;
        try { destination = await targetFile(url.pathname); await stat(destination); }
        catch (error) { assert.fail(`Broken ${key} in ${pageRoute(file)}: ${value} (${error.code || error.message})`); }
        if (url.hash && destination.endsWith('.html')) {
          const targetHtml = destination === file ? html : await readFile(destination, 'utf8');
          const anchor = decodeURIComponent(url.hash.slice(1));
          assert.ok(tags(targetHtml).some(t => t.attributes.id === anchor || t.attributes.name === anchor),
            `Missing fragment in ${pageRoute(file)}: ${value}`);
        }
      }
    }
  }
});

test('built pages declare their own HTTPS canonical URL and keep unreviewed content out of indexing', async () => {
  const site = JSON.parse(await readFile(resolve(projectRoot, 'content/site.json'), 'utf8'));
  assert.equal(new URL(site.url).protocol, 'https:');
  for (const file of await htmlFiles()) {
    const allTags = tags(await readFile(file, 'utf8'));
    if (!file.endsWith(`${sep}404.html`)) {
      const canonical = allTags.filter(t => t.name === 'link' && t.attributes.rel === 'canonical');
      assert.equal(canonical.length, 1, `Expected one canonical in ${pageRoute(file)}`);
      assert.equal(canonical[0].attributes.href, new URL(pageRoute(file), site.url).href);
    }
    if (!site.indexingEnabled || file.endsWith(`${sep}404.html`)) {
      const robots = allTags.find(t => t.name === 'meta' && t.attributes.name === 'robots');
      assert.match(robots?.attributes.content || '', /noindex/i, `Draft should not be indexed: ${pageRoute(file)}`);
    }
  }
});

test('built HTML loads no third-party assets or media automatically and collects no visitor form data', async () => {
  const site = JSON.parse(await readFile(resolve(projectRoot, 'content/site.json'), 'utf8'));
  const origin = new URL(site.url).origin;
  for (const file of await htmlFiles()) {
    for (const tag of tags(await readFile(file, 'utf8'))) {
      assert.ok(!['iframe', 'embed', 'object', 'form'].includes(tag.name),
        `Unexpected automatic embed or data-collection form in ${pageRoute(file)}: ${tag.name}`);
      if (tag.attributes.src) {
        const src = tag.attributes.src;
        assert.ok(src.startsWith('data:') || new URL(src, origin).origin === origin,
          `External asset loads before consent in ${pageRoute(file)}: ${src}`);
      }
      if (tag.name === 'link' && /^(?:stylesheet|preconnect|dns-prefetch|preload|prefetch|modulepreload)$/i.test(tag.attributes.rel || '')) {
        assert.equal(new URL(tag.attributes.href, origin).origin, origin,
          `External resource hint or style in ${pageRoute(file)}`);
      }
    }
  }
});
