export const topics = [
  { slug: 'dry-eye', title: 'Everyday eye health & dry eye', short: 'Dry eye', description: 'Start with the basics. Build better questions.', icon: 'drop', available: true },
  { slug: 'thyroid-eye-disease', title: 'Thyroid eye disease', short: 'Thyroid eye disease', description: 'Understanding changes around the eyes.', icon: 'eye' },
  { slug: 'ptosis', title: 'Ptosis', short: 'Ptosis', description: 'A closer look at drooping eyelids.', icon: 'lid' },
  { slug: 'blepharoplasty', title: 'Blepharoplasty', short: 'Blepharoplasty', description: 'Questions to explore about eyelid surgery.', icon: 'eye' },
  { slug: 'eyelid-lesions', title: 'Eyelid lesions & cancers', short: 'Eyelid lesions & cancers', description: 'Learning about changes to the eyelids.', icon: 'spark' },
  { slug: 'botox', title: 'Botox', short: 'Botox', description: 'Education about botulinum toxin treatment.', icon: 'spark' },
  { slug: 'aion', title: 'AION', short: 'AION', description: 'Anterior ischemic optic neuropathy.', icon: 'nerve' },
  { slug: 'neuro-ophthalmology', title: 'Neuro-ophthalmic conditions', short: 'Neuro-ophthalmology', description: 'Exploring the connection between eyes and brain.', icon: 'nerve' },
  { slug: 'eyelid-malposition', title: 'Eyelid malposition & reconstruction', short: 'Eyelid reconstruction', description: 'Eyelid position, closure, and reconstruction.', icon: 'lid' },
  { slug: 'tearing-lacrimal', title: 'Tearing & lacrimal disorders', short: 'Tearing & tear ducts', description: 'Understanding watery eyes and tear drainage.', icon: 'drop' }
];
const collectionTopics = {
  'dry-eye': ['Dry eye basics', 'Everyday habits', 'Preparing for an eye examination'],
  'thyroid-eye-disease': ["Graves’ disease", 'Proptosis', 'Eyelid retraction', 'Double vision', 'Inflammation', 'Medical therapy', 'Orbital decompression', 'Eyelid surgery', 'Timing of surgery'],
  'ptosis': ['True ptosis', 'Dermatochalasis', 'Brow ptosis', 'Vision and eyelid position', 'Medical and cosmetic considerations', 'Levator advancement', 'Eyelid measurements', 'Visual fields', 'Recovery'],
  'eyelid-lesions': ['Chalazia', 'Cysts', 'Papillomas', 'Xanthelasma', 'Basal cell carcinoma', 'Squamous cell carcinoma', 'Sebaceous carcinoma', 'Biopsy', 'Excision', 'Reconstruction'],
  'blepharoplasty': ['Upper and lower blepharoplasty', 'Under-eye bags', 'Excess eyelid skin', 'Fat repositioning', 'Surgical planning', 'Recovery', 'Complications', 'Discussing realistic results'],
  'botox': ["Crow’s feet", 'Forehead and glabellar lines', 'Brow positioning', 'Facial asymmetry', 'Uses around the eyes', 'Limitations and risks', 'Comparisons with surgery'],
  'aion': ['Anterior ischemic optic neuropathy', 'Questions about diagnosis', 'Discussing risk factors and follow-up'],
  'neuro-ophthalmology': ['Double vision', 'Optic nerve disorders', 'Papilledema', 'Unexplained vision loss', 'Pupil abnormalities', 'Eye movement disorders', 'Vision and neurologic disease'],
  'eyelid-malposition': ['Ectropion', 'Entropion', 'Lagophthalmos', 'Floppy eyelid syndrome', 'Facial nerve palsy', 'Eyelid retraction', 'Reconstruction'],
  'tearing-lacrimal': ['Watery eyes', 'Blocked tear ducts', 'Punctal stenosis', 'Dacryocystitis', 'Tear drainage testing', 'Surgical correction']
};
topics.forEach(topic => { topic.subtopics=collectionTopics[topic.slug] || []; });
export const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validateVideos(videos) {
  if (!Array.isArray(videos)) throw new Error('videos.json must contain an array');
  const seen = new Set();
  for (const v of videos) {
    if (!['youtube','tiktok'].includes(v.provider)) throw new Error('Unsupported video provider');
    if (typeof v.id !== 'string' || !(v.provider === 'youtube' ? /^[\w-]{11}$/ : /^\d{15,25}$/).test(v.id)) throw new Error('Invalid video ID: use a string');
    if (seen.has(`${v.provider}:${v.id}`)) throw new Error('Duplicate video');
    seen.add(`${v.provider}:${v.id}`);
    if (!topics.some(t => t.slug === v.category)) throw new Error('Invalid video category');
    for (const k of ['title','description','transcript']) if (typeof v[k] !== 'string' || !v[k].trim()) throw new Error(`Missing ${k}`);
    for (const k of ['published','graphic','surgery']) if (typeof v[k] !== 'boolean') throw new Error(`Missing boolean ${k}`);
    if (v.graphic && !v.surgery) throw new Error('Graphic footage must be in the surgery section');
    if (v.published && (v.clinicalReviewStatus !== 'approved' || v.rightsConfirmed !== true || v.privacyReviewed !== true || v.captionsConfirmed !== true)) throw new Error('Published videos need clinical, rights, privacy and caption approval');
  }
  return videos;
}
export function parseVideoUrl(input) {
  const u = new URL(input);
  if (u.protocol !== 'https:') throw new Error('Use an https video URL');
  let provider, id;
  if (u.hostname === 'youtu.be') { provider='youtube'; id=u.pathname.slice(1); }
  else if (['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)) {
    provider='youtube'; id=u.pathname === '/watch' ? u.searchParams.get('v') : /^\/(?:shorts|embed)\/([\w-]{11})\/?$/.exec(u.pathname)?.[1];
  } else if (['tiktok.com','www.tiktok.com'].includes(u.hostname)) { provider='tiktok'; id=/^\/@[^/]+\/video\/(\d{15,25})\/?$/.exec(u.pathname)?.[1]; }
  if (!provider || !(provider==='youtube' ? /^[\w-]{11}$/ : /^\d{15,25}$/).test(id || '')) throw new Error('Use a full YouTube or TikTok video URL (resolve TikTok short links first)');
  return {provider,id};
}
