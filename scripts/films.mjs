import { readFileSync } from 'node:fs';
import { topics, esc } from './lib.mjs';
const read = (path) =>
  readFileSync(new URL('../' + path, import.meta.url), 'utf8').replace(/^\uFEFF/, '');
const sources = JSON.parse(read('content/film-sources.json'));
const catalog = JSON.parse(read('content/films.json'));
const label = (slug) => topics.find((t) => t.slug === slug).short;
const stamp = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const seconds = (stamp) => stamp.split(':').reduce((a, n) => a * 60 + Number(n), 0);
export const films = catalog.map((f) => {
  const cues = Array.from(
    read('public/assets/films/' + f.id + '.vtt').matchAll(/^([\d:.]+) --> ([\d:.]+)\r?\n(.*)$/gm),
  );
  const transcript = f.scenes.flatMap((s) => s.slice(2).map((t) => t.replace('Doctor V', 'Dr. V')));
  if (cues.length !== transcript.length || cues.some((c, i) => c[3] !== transcript[i]))
    throw Error('Re-render ' + f.id + ' after editing its narration.');
  return {
    ...f,
    timings: cues.map((c) => seconds(c[1])),
    duration: stamp(Math.floor(seconds(cues.at(-1)[2]) + 0.6)),
    starts: f.scenes.map((_, i) => Math.max(0, seconds(cues[i * 2][1]) - 0.48)),
  };
});
export function forTopic(slug) {
  return films.filter((f) => f.topics.includes(slug));
}
export const filmHref = (f) => '/videos/#film-' + f.id;
export function filmLink(topic) {
  const relevant = forTopic(topic.slug);
  if (!relevant.length) return '';
  return `<a class="text-link procedure-link" href="/conditions/${topic.slug}/#animations">Watch ${relevant.length === 1 ? 'the animation' : relevant.length + ' animations'} →</a>`;
}
function player(f, slug) {
  const base = '/assets/films/' + f.id;
  const guide = '/conditions/' + (slug || f.topics[0]) + '/';
  return `<article class="film" data-film id="film-${f.id}" tabindex="-1">
   <div class="film-title"><h3>${esc(f.title)}</h3><span>${f.duration}</span></div>
   <video controls playsinline preload="none" width="1280" height="720" poster="${base}.jpg" aria-label="${esc(f.title)} animation" src="${base}.mp4">
   <track kind="captions" label="English" srclang="en" src="${base}.vtt" default>
   <a href="${base}.mp4">Open the MP4</a></video>
   ${['upper', 'lower'].includes(f.id) ? '<a class="text-link film-planning" href="/conditions/blepharoplasty/#planning">How does my anatomy affect the plan? →</a>' : ''}
   <div class="film-readout" id="readout-${f.id}" hidden></div>
   <div class="film-links"><button type="button" class="film-large" aria-controls="readout-${f.id}" aria-pressed="false" hidden>Larger captions</button><a href="${guide}#questions">Prepare questions</a><a href="${base}.mp4" download="${f.id}.mp4">Download MP4</a></div>
   <details><summary>Transcript and chapters</summary>
   ${f.scenes
     .map(
       ([title, _, ...sentences], i) => `<section class="film-cue">
    <h4><button type="button" data-step="${i}" data-seek="${f.starts[i]}" hidden>${stamp(Math.round(f.starts[i]))}</button><span>${esc(title)}</span></h4>
    <p>${sentences.map((s, k) => `<span data-line-start="${f.timings[i * 2 + k]}">${esc(s.replace('Doctor V', 'Dr. V'))}</span>`).join(' ')}</p></section>`,
     )
     .join('')}
   </details>
   <details><summary>Sources and care instructions</summary>
    <ul>${f.refs
      .map((key) => {
        const { url, title } = sources[key];
        if (!url.startsWith('https://')) throw Error('Invalid source');
        return `<li><a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${esc(title)}</a></li>`;
      })
      .join('')}</ul>
    <p>These diagrams simplify anatomy. They cannot predict results or replace your team’s instructions. Follow the plan your surgeon gives you.</p>
    <a href="https://www.drveko.com/surgery-instructions-forms/" rel="noopener noreferrer" target="_blank">Practice instructions and forms</a>
   </details>
 </article>`;
}
export function filmLibrary(slug) {
  const list = slug ? forTopic(slug) : films;
  if (!list.length) return '';
  const groups = Array.from(new Set(list.map((f) => f.topics[0]))).map((key) => ({
    name: label(key),
    items: list.filter((f) => f.topics[0] === key),
  }));
  return `<section class="container film-section" id="animations" data-films aria-label="Patient animations">
 <p class="eyebrow">Patient animations · ${list.length} ${list.length === 1 ? 'film' : 'films'}</p>
 <h2>What to expect</h2>
 <p class="film-intro">See what your visit with Dr. V may cover, how a procedure works and what to ask about recovery.</p>
 <p class="film-disclosure">Clinical review pending · Illustrations show surgical steps, including incisions. A synthetic narrator explains each step. Your care may differ.</p>
 <div class="film-layout">
 ${list.length === 1 ? '' : `<label class="film-select" hidden>Choose an animation<select>${groups.map((g) => `<optgroup label="${esc(g.name)}">${g.items.map((f) => `<option value="film-${f.id}">${esc(f.title)}</option>`).join('')}</optgroup>`).join('')}</select></label>`}
 <div class="film-stage">${list.map((f) => player(f, slug)).join('')}</div>
 <nav class="film-queue" aria-label="Choose an animation">
 ${list.length === 1 ? '' : groups.map((g) => `${slug ? '' : `<h3>${esc(g.name)}</h3>`}${g.items.map((f) => `<a href="#film-${f.id}" data-choose-film><span>${esc(f.title)}</span><small>${f.duration}</small></a>`).join('')}`).join('')}
 ${slug ? '<a class="text-link" href="/videos/#animations">All patient animations →</a>' : ''}
 ${!slug ? '<a class="text-link" href="/surgery/">Surgery Theater →</a>' : ''}
 </nav></div></section>`;
}
