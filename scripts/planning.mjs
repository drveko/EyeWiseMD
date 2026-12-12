import { films } from './films.mjs';
import { esc } from './lib.mjs';

const upper = films.find((f) => f.id === 'upper');
const examples = [
  [
    'fold',
    'A heavy fold of extra skin drapes over the upper lashes, especially at the outer corner.',
    'Extra skin can hang over the outer lashes. Its weight can also pull the eyelid edge down. Watch the lashes come back into view as the fold lifts.',
  ],
  [
    'low',
    'The upper lash line crosses the middle of the pupil.',
    'Here the eyelid edge stays low when the skin lifts. The surgeon checks how well the lifting muscle and its attachment work.',
  ],
  [
    'lowbrow',
    'The eyebrow sits close to the lashes with little space above the upper eyelid.',
    'A low brow can press extra skin onto the eyelid. Here the edge rises a little when the brow lifts. In other eyes, the edge may stay low.',
  ],
];

export const blephPlanning = `<section class="container planning" id="planning" aria-labelledby="planning-title">
 <p class="eyebrow">Planning upper eyelid surgery</p>
 <h2 id="planning-title">What makes an eyelid feel heavy?</h2>
 <p class="lead">All three can make the eye look less open. Sometimes a fold covers the lashes. Sometimes the eyelid edge itself sits lower. Both can happen in the same eye.</p>
 <div class="anatomy-options">${examples
   .map(([key, alt, body]) => {
     const chapter = upper.actions.indexOf(key);
     if (chapter < 0) throw Error('No matching anatomy chapter');
     const [title, meaning] = upper.scenes[chapter];
     return `<article><a class="anatomy-link" href="#film-upper" data-planning-chapter="${chapter}">
    <img loading="lazy" width="810" height="594" src="/assets/films/upper-${key}.jpg" alt="${esc(alt)}">
    <h3>${esc(title)}</h3><strong>${esc(meaning)}</strong>
    <span>▶ Play this chapter</span></a>
    <p>${esc(body)}</p></article>`;
   })
   .join('')}</div>
 <p class="muted">These illustrations show possible findings. An exam can help identify the causes in each eye.</p>
 <a class="text-link" href="/articles/understanding-ptosis/">What else can cause a drooping lid? Explore aging, eye surgery, medicines and other causes →</a>
 <div class="planning-copy">
   <section><h3>What does an eyelid specialist look for?</h3>
    <p>Dr. Bryan Vekovius is a board-certified ophthalmologist with fellowship training in Oculoplastic Surgery and Neuro-Ophthalmology. Oculoplastic training includes both cosmetic eyelid surgery and reconstruction.</p>
    <p>Dr. V can check the eyelid edge with your forehead relaxed, then support the skin and brow separately to see how much the edge moves. The findings may differ between eyes. Ask how much skin you need to close each eye comfortably.</p>
    <p>A hand-marked plan can follow each crease separately. Ask what your surgeon would preserve, whether deeper tissue needs attention and how they would manage difficulty closing an eye.</p>
    <a class="text-link" href="#questions">Choose questions for your visit →</a>
   </section>
   <section><h3>Where does Ziplyft fit?</h3>
    <p>Ziplyft is a surgical tool for removing excess upper eyelid skin. It may suit a patient whose main concern is extra skin. The surgeon still evaluates the eye and plans the treatment.</p>
    <p>The device alone cannot lift a low brow or repair a weak eyelid attachment. Some patients may need another procedure alongside it. A conventional approach can give the surgeon wider access for more extensive work or an external ptosis repair.</p>
    <details><summary>What has research found?</summary>
      <p>A manufacturer-funded pilot compared the two approaches on opposite eyelids in seven people. One oculoplastic surgeon performed both procedures. Some early bruising and swelling measures favored the device.</p>
      <p>The study excluded people with eyelid ptosis. The surgeon could also exclude people whose anatomy made the device unsuitable, including some with a heavy brow. The study cannot tell us how the device would perform in those patients.</p>
      <p>The report is a preprint. Its small size and short follow-up limit what it can tell us about long-term results and uncommon complications. It did not compare surgeon specialties.</p>
      <p>Osheru, the manufacturer, also participated in the study design, data analysis and reporting.</p>
    </details>
    <a class="text-link" href="#film-upper" data-planning-chapter="${upper.actions.indexOf('skinplan')}">▶ Watch the technique discussion</a>
   </section>
 </div>
 <details class="planning-sources"><summary>Sources on treatment and training</summary>
   <ul>
    <li><a href="https://eyewiki.org/Dermatochalasis">EyeWiki on excess eyelid skin</a></li>
    <li><a href="https://eyewiki.org/Brow_Ptosis_and_Repair">EyeWiki on brow position and repair</a></li>
    <li><a href="https://pubmed.ncbi.nlm.nih.gov/36112219/">How added weight affects eyelid position</a></li>
    <li><a href="https://pubmed.ncbi.nlm.nih.gov/30124610/">How brow elevation affects the upper eyelid</a></li>
    <li><a href="https://www.asoprs.org/assets/docs/1%20-%20FINAL%20ASOPRS%20White%20Paper%20January%202015.pdf">ASOPRS guide to excess skin, eyelid ptosis and brow ptosis (PDF)</a></li>
    <li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5330792/">Clinical review of upper eyelid surgery and planning</a></li>
    <li><a href="https://www.asoprs.org/why-choose-an-asoprs-surgeon">ASOPRS overview of specialty training</a></li>
    <li><a href="https://providers.ziplyft.com/physician-faqs/">Ziplyft physician FAQ from the manufacturer</a></li>
    <li><a href="https://www.medrxiv.org/content/10.64898/2026.10.02.26364300v1.full">Seven-patient pilot study on medRxiv (preprint)</a></li>
    <li><a href="https://clinicaltrials.gov/study/NCT07250139">Comparative study registration on ClinicalTrials.gov</a></li>
   </ul>
 </details>
</section>`;
