import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { questions } from '../scripts/questions.mjs';
import { topics } from '../scripts/lib.mjs';

const asset = path => new URL('../dist/'+path, import.meta.url);
const html = page => readFile(asset(page+'index.html'),'utf8');

test('Every topic links to its short answers and every answer has sources and a visit prompt', async () => {
  const page = await html('questions/');
  assert.match(page, /Clinical review pending/);
  assert.match(page, /data-print-questions/);
  assert.equal(new Set(questions.map(q=>q.id)).size, questions.length);
  for (const t of topics) {
    const guide = (await html('conditions/'+t.slug+'/')).split('<main')[1];
    const group = questions.filter(q=>q.topic===t.slug);
    assert.ok(group.length,t.slug);
    for (const q of group) {
      assert.ok(guide.includes(q.href), q.id);
      assert.ok(page.includes('id="answer-'+q.id+'"'));
      assert.ok(page.includes('/articles/understanding-'+q.topic+'/#sources'));
      assert.ok(page.includes('data-save-question="'+q.id+'"'));
      assert.ok(q.answer.length > 80 && q.ask.endsWith('?'));
      if (q.source) assert.equal(new URL(q.source).protocol,'https:');
    }
  }
});

test('Question excerpts stay local, captioned, paused, and linked to full animations', async () => {
  const page = await html('questions/');
  const clips = questions.filter(q=>q.clip);
  assert.equal((page.match(/<video /g)||[]).length, clips.length);
  assert.doesNotMatch(page, /<video[^>]*autoplay/);
  assert.match(page, /Synthetic narration/);
  for (const q of clips) {
    const path = 'assets/answers/'+q.id;
    assert.ok(page.includes('href="'+q.clip.full+'"'));
    assert.ok(page.includes('src="/'+path+'.vtt" default'));
    assert.ok(q.clip.seconds > 0 && q.clip.seconds < 30);
    const video = await readFile(asset(path+'.mp4'));
    const cues = await readFile(asset(path+'.vtt'),'utf8');
    assert.match(cues, /^WEBVTT\r?\n\r?\n00:00:00\.480/);
    assert.ok(video.includes('avc1') && video.includes('mp4a') && video.includes('tx3g'));
    assert.ok(video.indexOf('moov') < video.indexOf('mdat'));
  }
});

test('Homepage uses the original brand artwork and both fellowship disciplines', async () => {
  const page = await html('');
  assert.match(page, /class="brand-eye"/);
  assert.match(page, /eyewisemd-600.webp/);
  assert.match(page, /Fellowship-trained oculoplastic surgeon and neuro-ophthalmologist/);
});
