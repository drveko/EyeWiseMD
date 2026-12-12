import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { comparisons } from '../scripts/compare.mjs';

const dist = path => new URL('../dist/' + path, import.meta.url);
test('Each comparison uses distinct local illustrations and links to the matching patient animation', async () => {
  assert.deepEqual(comparisons.map(c => c.id), ['upper','levator','brow','lower']);
  for (const {id} of comparisons) {
    const file = side => readFile(dist('assets/compare/' + id + '-' + side + '.webp'));
    const before = await file('before');
    const after = await file('after');
    assert.notDeepEqual(before, after);
    for (const data of [before,after]) {
      assert.equal(data.toString('ascii',8,12),'WEBP');
      assert.ok(data.length > 1000);
    }
  }
  for (const route of ['', 'surgery/', 'conditions/ptosis/', 'conditions/blepharoplasty/']) {
    const page = await readFile(dist(route+'index.html'), 'utf8');
    const gallery = page.split('id="compare"')[1].split('</section>')[0];
    assert.match(gallery,/Illustration only · No patient photos · Results vary/);
    assert.match(gallery,/Clinical review pending/);
    assert.equal(gallery.match(/data-eye="([^"]+)"/)[1],route==='conditions/ptosis/'?'levator':'upper');
    for (const {id} of comparisons) {
      const pair = gallery.split('data-eye="'+id+'"')[1].split('data-eye="')[0];
      assert.ok(pair.includes('/assets/compare/'+id+'-before.webp'));
      assert.ok(pair.includes('/assets/compare/'+id+'-after.webp'));
      assert.ok(pair.includes('href="/videos/#film-'+id+'"'));
      assert.ok(pair.includes('aria-describedby="note-'+id+'"'));
      assert.equal((pair.match(/data-position=/g)||[]).length,3);
    }
  }
});
