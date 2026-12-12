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
    assert.match(gallery,/drag left to see After or right to see Before/);
    assert.match(gallery,/Illustration only · Results vary/);
    const hasPhotos = route === '' || route === 'surgery/';
    assert.equal(gallery.includes('data-mode="photos"'),hasPhotos);
    assert.equal(gallery.includes('data-eye="photos"'),hasPhotos);
    if (hasPhotos) {
      const photo = gallery.split('data-eye="photos"')[1];
      assert.match(photo,/Shared with permission/);
      assert.match(photo,/One of Dr. Vekovius’s patients/);
      assert.doesNotMatch(photo,/film-|\.mp4/);
      for (const side of ['before','after']) {
        const file = 'assets/compare/photos-'+side+'.webp';
        assert.ok(photo.includes('/'+file));
        const bytes = await readFile(dist(file));
        assert.equal(bytes.toString('ascii',8,12),'WEBP');
        assert.ok(!bytes.includes('EXIF') && !bytes.includes('XMP '));
      }
    }
    const views = gallery.split('class="compare-presets compare-views"').slice(1);
    assert.equal(views.length, comparisons.length + Number(hasPhotos));
    for (const view of views) {
      assert.deepEqual([...view.matchAll(/data-view="(\w+)">([^<]+)/g)].map(m=>m.slice(1)),
        [['before','Before'],['split','Split view'],['slider','Slider'],['after','After']]);
      assert.match(view,/compare-stage side-by-side[\s\S]*comparison-layer before[\s\S]*comparison-layer after/);
    }
    assert.match(gallery,/Clinical review pending/);
    assert.equal(gallery.match(/data-eye="([^"]+)"/)[1],route==='conditions/ptosis/'?'levator':'upper');
    for (const {id} of comparisons) {
      const pair = gallery.split('data-eye="'+id+'"')[1].split('data-eye="')[0];
      assert.ok(pair.includes('/assets/compare/'+id+'-before.webp'));
      assert.ok(pair.includes('/assets/compare/'+id+'-after.webp'));
      assert.ok(pair.includes('href="/videos/#film-'+id+'"'));
      assert.ok(pair.includes('aria-describedby="note-'+id+'"'));
      assert.equal((pair.match(/data-view=/g)||[]).length,4);
    }
  }
});
