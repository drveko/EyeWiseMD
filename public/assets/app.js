const menuButton = document.querySelector('[data-menu-toggle]');
const menu = document.querySelector('[data-menu]');
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menu?.classList.toggle('is-open', open);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    menuButton.setAttribute('aria-expanded', 'false');menu?.classList.remove('is-open');menuButton.focus();
  }
});
const search = document.querySelector('[data-search]');
const cards = [...document.querySelectorAll('[data-topic-card]')];
search?.addEventListener('input', () => {
  const query=search.value.trim().toLowerCase();
  let matches=0;
  for(const card of cards) { card.hidden=!(card.dataset.searchText || card.textContent).toLowerCase().includes(query); if(!card.hidden) matches++; }
  const output=document.querySelector('[data-results]');
  if(output) output.textContent=matches ? `${matches} ${matches===1?'topic':'topics'} found` : 'No matching topics. Try “dry eye”, “eyelid”, or “tearing”.';
});
const filter = document.querySelector('[data-video-filter]');
filter?.addEventListener('change', () => {
  let count=0;
  for (const card of document.querySelectorAll('[data-video-card]')) {
    card.hidden=filter.value!=='all' && card.dataset.category!==filter.value;
    if(!card.hidden) count++; else card.querySelector('[data-unload-video]')?.click();
  }
  const result=document.querySelector('[data-video-results]');
  if(result) result.textContent=count ? `${count} ${count===1?'video':'videos'} found` : 'No published videos in this topic yet.';
});
document.querySelectorAll('[data-print]').forEach(button=>button.addEventListener('click',()=>window.print()));
document.querySelectorAll('[data-surgery-accept]').forEach(button=>button.addEventListener('click',()=>{
  const content=document.querySelector('[data-surgery-content]');
  if(content) {content.hidden=false;content.setAttribute('tabindex','-1');content.focus();}
  button.hidden=true;
}));
document.querySelectorAll('[data-load-video]').forEach(button=>button.addEventListener('click',()=>{
  const card=button.closest('[data-video-card]');
  if(!card || card.closest('[hidden]')) return;
  const provider=card.dataset.videoProvider || button.dataset.videoProvider;
  const id=card.dataset.videoId || button.dataset.videoId;
  if(!(provider==='youtube' ? /^[\w-]{11}$/ : provider==='tiktok' ? /^\d{15,25}$/ : /a^/).test(id||'')) return;
  const frame=document.createElement('iframe');
  frame.src=provider==='youtube' ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=0&rel=0` : `https://www.tiktok.com/player/v1/${id}?autoplay=0`;
  frame.title=card.querySelector('h2,h3')?.textContent || 'Educational video';
  frame.allow='fullscreen; encrypted-media; picture-in-picture';
  frame.allowFullscreen=true;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  const target=card.querySelector('[data-frame]');
  if(!target) return;
  const originalNodes=[...target.childNodes];
  const originalClass=target.className;
  target.className='video-frame';
  target.replaceChildren(frame);
  button.hidden=true;
  const unload=document.createElement('button');
  unload.className='button secondary';unload.textContent='Unload external player';
  unload.dataset.unloadVideo='';
  unload.addEventListener('click',()=>{target.replaceChildren(...originalNodes);target.className=originalClass;unload.remove();button.hidden=false;if(!card.hidden)button.focus();});
  target.after(unload);frame.focus();
}));

const librarySearch = document.querySelector('[data-library-search]');
const libraryFilter = document.querySelector('[data-library-filter]');
function filterLibrary() {
 const query = librarySearch?.value.trim().toLowerCase() || '';
 const category = libraryFilter?.value || 'all';
 let visible = 0;
 for (const card of document.querySelectorAll('[data-library-card]')) {
  card.hidden = !((category === 'all' || card.dataset.category === category) && (card.dataset.searchText || '').toLowerCase().includes(query));
  if (!card.hidden) visible++;
 }
 const result = document.querySelector('[data-library-results]');
 if (result) result.textContent = visible ? `${visible} ${visible===1?'article':'articles'} found` : 'No articles match. Try another topic or a shorter search.';
}
librarySearch?.addEventListener('input', filterLibrary);
libraryFilter?.addEventListener('change', filterLibrary);
