import { films } from './films.mjs';
import { esc } from './lib.mjs';

const upper = films.find((f) => f.id === 'upper');
const examples = [
  [
    'fold',
    'Extra skin',
    'A fold near the lashes with the lid edge above the pupil',
    'A fold can hang over the lashes even when the lid edge sits at a healthy height. The surgeon checks how much skin is needed for a comfortable blink.',
  ],
  [
    'low',
    'A low lid edge',
    'The upper lid edge covers part of the pupil',
    'If the edge stays low when the fold is lifted, the lifting mechanism may need attention. Removing skin alone does not repair ptosis.',
  ],
  [
    'lowbrow',
    'A low brow',
    'The brow rests closer to the upper eyelid',
    'The brow can push tissue toward the lashes. Checking it with the forehead relaxed can change the plan, especially when one side sits lower.',
  ],
];

export const blephPlanning = `<section class="container planning" id="planning" aria-labelledby="planning-title">
 <p class="eyebrow">Planning upper eyelid surgery</p>
 <h2 id="planning-title">What makes an eyelid feel heavy?</h2>
 <p class="lead">The same concern can come from the skin, the lid edge, the brow or a combination. Even your left and right eyelids may need different plans.</p>
 <div class="anatomy-options">${examples
   .map(([key, title, alt, body]) => {
     const chapter = upper.actions.indexOf(key);
     if (chapter < 0) throw Error('No matching anatomy chapter');
     return `<article><a class="anatomy-link" href="#film-upper" data-planning-chapter="${chapter}">
    <img loading="lazy" width="810" height="594" src="/assets/films/upper-${key}.jpg" alt="${esc(alt)}">
    <h3>${esc(title)}</h3><span>▶ Play this chapter</span></a>
    <p>${esc(body)}</p></article>`;
   })
   .join('')}</div>
 <p class="muted">These illustrations show different examples. Only an examination can determine the cause in your eyes.</p>
 <div class="planning-copy">
   <section><h3>What does an eyelid specialist look for?</h3>
    <p>Dr. Bryan Vekovius is a board-certified ophthalmologist with fellowship training in Oculoplastic Surgery and Neuro-Ophthalmology. Oculoplastic training includes both cosmetic eyelid surgery and reconstruction.</p>
    <p>At your visit, ask Dr. V to show you where your natural creases sit, how each lid lifts, and how much skin you need to close your eyes comfortably. Mention dryness, earlier surgery and the changes you want to make.</p>
    <p>A hand-marked plan can follow each crease separately. Ask what your surgeon would preserve, whether deeper tissue needs attention and how they would manage difficulty closing an eye.</p>
    <a class="text-link" href="#questions">Choose questions for your visit →</a>
   </section>
   <section><h3>Where does Ziplyft fit?</h3>
    <p>Ziplyft is a surgical tool for removing excess upper eyelid skin. It may suit a patient whose main concern is extra skin. The surgeon still evaluates the eye and plans the treatment.</p>
    <p>The device alone cannot lift a low brow or repair a weak eyelid attachment. Some patients may need another procedure alongside it. A conventional approach can give the surgeon wider access for more extensive work or an external ptosis repair.</p>
    <details><summary>What has research found?</summary>
      <p>A manufacturer-funded pilot compared the two approaches on opposite eyelids in seven people. One oculoplastic surgeon performed both procedures. Some early bruising and swelling measures favored the device.</p>
      <p>The report is a preprint. Its small size, short follow-up and focus on skin removal limit what it can tell us about long-term results, uncommon complications and more complex operations. It did not compare surgeon specialties.</p>
      <p>Osheru, the manufacturer, also participated in the study design, data analysis and reporting.</p>
    </details>
    <a class="text-link" href="#film-upper" data-planning-chapter="${upper.actions.indexOf('skinplan')}">▶ Watch the technique discussion</a>
   </section>
 </div>
 <details class="planning-sources"><summary>Sources on treatment and training</summary>
   <ul>
    <li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5330792/">Clinical review of upper eyelid surgery and planning</a></li>
    <li><a href="https://www.asoprs.org/why-choose-an-asoprs-surgeon">ASOPRS overview of specialty training</a></li>
    <li><a href="https://providers.ziplyft.com/physician-faqs/">Ziplyft physician FAQ from the manufacturer</a></li>
    <li><a href="https://www.medrxiv.org/content/10.64898/2026.10.02.26364300v1.full">Seven-patient pilot study on medRxiv (preprint)</a></li>
    <li><a href="https://clinicaltrials.gov/study/NCT07250139">Comparative study registration on ClinicalTrials.gov</a></li>
   </ul>
 </details>
</section>`;
