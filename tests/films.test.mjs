import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { films } from '../scripts/films.mjs';
import { topics } from '../scripts/lib.mjs';
const at = (path) => new URL('../dist/' + path, import.meta.url);
const html = (route) => readFile(at(route + '/index.html'), 'utf8');

test('All animation drafts are linked on their condition pages and in the local library', async () => {
  const full = await html('videos');
  assert.match(full, /Clinical review pending/);
  assert.match(full, /synthetic narrator/);
  assert.doesNotMatch(full, /<video[^>]*autoplay/i);
  assert.equal(new Set(films.map((f) => f.id)).size, films.length);
  assert.ok(films.length >= 21);
  for (const f of films) {
    assert.match(f.id, /^[a-z-]+$/);
    assert.ok(f.refs.length);
    assert.ok(f.scenes.length >= 8);
    assert.equal(f.actions.length, f.scenes.length);
    assert.equal(f.timings.length, f.scenes.length * 2);
    assert.ok(f.timings.every((t, i) => i === 0 || t > f.timings[i - 1]));
    for (const slug of f.topics) {
      assert.ok(topics.some((t) => t.slug === slug));
      const page = await html('conditions/' + slug);
      for (const doc of [page, full]) {
        assert.ok(doc.includes('id="film-' + f.id + '"'));
        assert.ok(doc.includes('src="/assets/films/' + f.id + '.mp4"'));
        assert.ok(doc.includes('src="/assets/films/' + f.id + '.vtt" default'));
        assert.ok(doc.includes('poster="/assets/films/' + f.id + '.jpg"'));
      }
    }
  }
});

test('Patient films include valid caption timelines, poster art and web-ready MP4s', async () => {
  for (const f of films) {
    const prefix = 'assets/films/' + f.id;
    const video = await readFile(at(prefix + '.mp4'));
    assert.equal(video.toString('ascii', 4, 8), 'ftyp');
    assert.ok(video.indexOf('moov') > 0 && video.indexOf('moov') < video.indexOf('mdat'));
    assert.ok(video.includes('avc1') && video.includes('mp4a'));
    assert.ok(video.length < 25 * 1024 * 1024);
    assert.ok((await stat(at(prefix + '.jpg'))).size > 1000);
    const vtt = await readFile(at(prefix + '.vtt'), 'utf8');
    assert.match(vtt, /^WEBVTT/);
    assert.equal(vtt.match(/ --> /g)?.length, f.scenes.length * 2);
    let last = '';
    for (const [, start, end] of vtt.matchAll(/^([\d:.]+) --> ([\d:.]+)/gm)) {
      assert.ok(last <= start && start < end);
      last = end;
    }
  }
});

test('Surgery Theater shows matched patient animations outside the Vimeo notice', async () => {
  const page = await html('surgery');
  const intro = page.split('data-surgery-warning')[0];
  assert.ok(intro.includes('href="/videos/#animations"'));
  const choices = [...intro.matchAll(/data-animation-for="([^"]+)"([\s\S]*?)<\/div>/g)];
  assert.equal(choices.length, 5);
  for (const [, topic, links] of choices) {
    const matches = films.filter((film) => film.topics.includes(topic));
    assert.ok(matches.some((film) => links.includes('href="/videos/#film-' + film.id + '"')));
  }
});

test('Blepharoplasty planning links to the matching scenes and discloses evidence limits', async () => {
  const page = await html('conditions/blepharoplasty');
  const upper = films.find((f) => f.id === 'upper');
  for (const [key, term, meaning] of [
    ['fold', 'Dermatochalasis', 'Extra upper eyelid skin'],
    ['low', 'Ptosis', 'Low upper eyelid or lash line'],
    ['lowbrow', 'Brow ptosis', 'Low eyebrow'],
  ]) {
    const chapter = upper.actions.indexOf(key);
    assert.deepEqual(upper.scenes[chapter].slice(0, 2), [term, meaning]);
    const card = page.split('data-planning-chapter="' + chapter + '"')[1].split('</a>')[0];
    const image = 'assets/films/upper-' + key + '.jpg';
    assert.ok(card.includes('src="/' + image + '"'));
    assert.ok((await stat(at(image))).size > 1000);
    assert.ok(card.includes('<h3>' + term + '</h3><strong>' + meaning + '</strong>'));
  }
  for (const key of ['fold', 'low', 'lowbrow', 'skinplan']) {
    const index = upper.actions.indexOf(key);
    assert.ok(index >= 0 && page.includes('data-planning-chapter="' + index + '"'));
    assert.ok(page.includes('data-step="' + index + '"'));
  }
  assert.match(page, /manufacturer-funded pilot/i);
  assert.match(page, /excluded people with eyelid ptosis/i);
  assert.match(page, /preprint/i);
  assert.match(page, /did not compare surgeon specialties/);
  assert.ok(page.includes('https://providers.ziplyft.com/physician-faqs/'));
});
