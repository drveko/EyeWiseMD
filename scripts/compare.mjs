import { films, filmHref } from './films.mjs';
import { esc } from './lib.mjs';

export const comparisons = [
  {
    id:'upper', label:'Upper eyelid surgery', focus:'The skin fold',
    before:'A fold of skin rests on the outer lashes.',
    after:'More of the lashes and the natural crease are visible.',
    note:'Follow the outer corner. In this example, removing extra skin uncovers the lashes while the brow stays in place.',
  },
  {
    id:'levator', label:'Ptosis repair', focus:'The upper lash line',
    before:'The upper lid edge covers part of the pupil.',
    after:'The upper lid edge sits higher, exposing more of the iris.',
    note:'Watch the upper lid edge move relative to the pupil. Here, the surgeon adjusts the tissue that lifts the eyelid.',
  },
  {
    id:'brow', label:'Brow lift', focus:'The eyebrow',
    before:'A low brow crowds the upper eyelid.',
    after:'The eyebrow sits higher and the tissue above the lashes looks less crowded.',
    note:'Look at the space between the brow and the lashes. Raising the brow can ease the weight on the upper eyelid. The lid edge rises slightly in this example.',
  },
  {
    id:'lower', label:'Lower eyelid surgery', focus:'The lower lid contour',
    before:'A pocket of fullness casts a shadow beneath the lower lid.',
    after:'The contour from the lower lid to the cheek is smoother, with some shadow remaining.',
    note:'Follow the shadow just below the lashes. The change is subtle here. Smoothing an under-eye bulge can leave some lines and shadows visible.',
  },
];

const photos = {
  id:'photos', label:'Photographs', focus:'One of Dr. Vekovius’s patients',
  before:'Before photograph showing both eyes and eyebrows.',
  after:'After photograph showing both eyes and eyebrows.',
  note:'Compare the same eyelid in both photos. Lighting, makeup and head position differ and can affect how the eyes appear.',
};

export function compareEyes(initial='upper', includePhotos=false) {
  const items = [...comparisons].sort((a,b)=>Number(b.id===initial)-Number(a.id===initial));
  const examples = includePhotos ? [...items, photos] : items;
  return `<section class="container section eye-compare no-print" id="compare" aria-labelledby="compare-heading">
    ${includePhotos ? '<span id="photos" aria-hidden="true"></span>' : ''}
    <div class="comparison-intro">
      <p class="eyebrow">Before and after</p>
      <h2 id="compare-heading">What changes with eyelid surgery?</h2>
      <p class="compare-tip" hidden>Choose Slider, then drag left to see After or right to see Before.</p>
      ${includePhotos ? `<div class="compare-presets compare-modes" role="group" aria-label="Comparison type" hidden>
        <button type="button" data-mode="illustrations">Illustrations</button>
        <button type="button" data-mode="photos">Actual photos</button>
      </div>` : ''}
      <label hidden>Choose a procedure
        <select data-eye-choice autocomplete="off">${items.map(q=>`<option value="${q.id}">${esc(q.label)}</option>`).join('')}</select>
      </label>
    </div>
    ${examples.map(q=>{
      const film=films.find(f=>f.id===q.id);
      const isPhoto = q === photos;
      return `<div class="comparison-example" data-eye="${q.id}">
        <figure>
          <div class="compare-presets compare-views" role="group" aria-label="Choose a view" hidden>
            <button type="button" data-view="before">Before</button>
            <button type="button" data-view="split">Split view</button>
            <button type="button" data-view="slider">Slider</button>
            <button type="button" data-view="after">After</button>
          </div>
          <div class="compare-stage side-by-side">
            ${['before','after'].map(side=>`<div class="comparison-layer ${side}">
              <img src="/assets/compare/${q.id}-${side}.webp" width="${isPhoto?640:820}" height="${isPhoto?448:620}" loading="lazy" alt="${esc(q[side])}">
              <span>${side==='before'?'Before':'After'}</span>
            </div>`).join('')}
            <span class="eye-divider" aria-hidden="true" hidden><span>↔</span></span>
            <input hidden type="range" min="0" max="100" value="50" autocomplete="off" aria-label="${esc(q.label)} before and after divider" aria-describedby="note-${q.id}">
          </div>
          <figcaption>${isPhoto ? 'Actual photographs · Shared with permission · Results vary' : 'Illustration only · Results vary'}</figcaption>
        </figure>
        <div class="compare-description">
          <h3>${esc(q.focus)}</h3><p id="note-${q.id}">${esc(q.note)}</p>
          ${isPhoto ? '<small>The procedure and time between photos have not been specified.</small>' :
          `<a class="text-link" href="${filmHref(film)}">Watch the ${esc(q.label.toLowerCase())} animation →</a>
          <small>Clinical review pending</small>`}
        </div>
      </div>`;
    }).join('')}
  </section>`;
}
