import { readFileSync } from 'node:fs';
import { films, filmHref } from './films.mjs';
import { topics, esc } from './lib.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
export const questions = JSON.parse(read('content/questions.json')).map(q => {
  const topic = topics.find(t => t.slug === q.topic);
  const href = '/questions/#answer-' + q.id;
  let clip;
  if (q.film) {
    const film = films.find(f => f.id === q.film);
    const cues = read('public/assets/answers/' + q.id + '.vtt').trim().split(/\r?\n\r?\n/).slice(1);
    const seconds = Math.round(parseFloat(cues.at(-1).split(' --> ')[1].split(':')[2]) + 0.6);
    const transcript = cues.map(cue=>cue.split(/\r?\n/)[1]).join(' ');
    if (!film.scenes.flatMap(s=>s.slice(2)).join(' ').replaceAll('Doctor V','Dr. V').includes(transcript))
      throw Error('Regenerate the excerpt for '+q.id);
    clip = { seconds, transcript, full: filmHref(film), title: film.title };
  }
  return { ...q, href, clip, labelTopic: topic.short };
});

export function answerPlayer(q) {
  const base = '/assets/answers/' + q.id;
  return `<figure class="answer-player">
    <video controls playsinline preload="none" width="1280" height="720" aria-label="${esc(q.title)}" poster="${base}.jpg" src="${base}.mp4">
      <track kind="captions" srclang="en" label="English" src="${base}.vtt" default>
    </video>
    <figcaption>Animation excerpt · Synthetic narration · ${q.clip.seconds} seconds</figcaption>
    <details><summary>Read the transcript</summary><p>${esc(q.clip.transcript)}</p></details>
    <a href="${q.clip.full}">Full animation · ${esc(q.clip.title)} →</a>
  </figure>`;
}

function entry(q) {
  const guide = '/articles/understanding-' + q.topic + '/';
  return `<details class="answer" id="answer-${q.id}" data-subject="${q.topic}">
    <summary><span><small>${esc(q.labelTopic)}${q.clip ? ' &nbsp; · &nbsp; ▶ ' + q.clip.seconds + ' sec' : ''}</small>${esc(q.title)}</span></summary>
    <div class="answer-body">
      <p>${esc(q.answer)}</p>
      ${q.clip ? answerPlayer(q) : ''}
      <div class="visit-prompt"><strong>At your visit, ask</strong><p>${esc(q.ask)}</p>
        <button type="button" class="text-link" data-save-question="${q.id}" aria-pressed="false" hidden>+ Add to my visit list</button>
      </div>
      <div class="answer-links"><a href="${guide}">Read the guide</a><a href="/handouts/${q.topic}-visit/">Visit handout</a><a href="${guide}#sources">Sources</a>${q.source ? `<a href="${esc(q.source)}" target="_blank" rel="noopener noreferrer">${esc(q.label)}</a>` : ''}<a href="${q.href}">Link to this answer</a></div>
    </div>
  </details>`;
}

export function questionPage(crumb, review, urgent) {
  return `<div class="band no-print"><div class="container ask-intro"><div>${crumb('Patient questions')}
    <h1>Ask the Eye Surgeon</h1>
    <p>Find a short answer, watch an illustration or choose questions to bring to your next eye exam.</p>
    <p class="muted">General education only. This library does not send questions to Dr. Vekovius.</p>${review}</div>
    <img src="/assets/eyewisemd-600.webp" alt="EyeWiseMD — See Better. Live Better." width="600" height="450">
  </div></div>
  <section class="container section collection-details ask-layout" data-answers>
   <div class="answer-index">
    <div class="answer-filter" hidden>
      <label>Find a question<input type="search" id="question-search" autocomplete="off" maxlength="90" placeholder="Try lashes, tears or sleep"></label>
      <label>Topic<select id="question-topic"><option value="">All topics</option>${topics.map(t=>`<option value="${t.slug}">${esc(t.short)}</option>`).join('')}</select></label>
      <label><input type="checkbox" id="only-clips"> With animation</label>
      <button class="text-link" data-clear>Clear filters</button>
      <span role="status" data-count></span>
    </div>
    <a class="ask-skip" href="#my-list" hidden>View my visit list</a>
    ${questions.map(entry).join('')}
   </div>
   <div class="visit-list" id="my-list" data-planner hidden>
    <p class="eyebrow">EyeWiseMD</p>
    <h2>My visit list</h2>
    <p class="no-print" data-list-note>Open an answer and add a question to print. Your list stays on this page and clears when you reload.</p>
    <ul class="question-list"></ul>
    <div class="hero-actions"><button class="button" data-print-questions disabled>Print selected questions</button><button class="text-link" data-empty hidden>Clear list</button></div>
    <div class="print-only"><h3>Notes and next steps</h3><hr><hr><hr><hr><p>EyeWiseMD.com · For discussion with your clinician. Clinical review pending.</p></div>
   </div>
  </section><div class="container">${urgent}</div>`;
}
