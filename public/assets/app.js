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
const theater = document.querySelector('[data-theater]');
if (theater) {
  const warning = theater.querySelector('[data-surgery-warning]');
  const choices = [...theater.querySelectorAll('[data-procedure-choice]')];
  const sources = [...theater.querySelectorAll('[data-procedure-source]')];
  const details = [...theater.querySelectorAll('[data-procedure-detail]')];
  const target = theater.querySelector('[data-procedure-frame]');
  const accept = warning.querySelector('[data-surgery-accept]');
  const close = theater.querySelector('[data-close-procedure]');
  const consentKey = 'eyewisemd.surgery.vimeo';
  function consentInTab() {
    try { return sessionStorage.getItem(consentKey) === 'yes'; }
    catch { return false; }
  }
  function loadSelection() {
    if (!warning.hidden) return;
    const source = sources.find(link => !link.hidden);
    const src = source?.href;
    if (!/^https:\/\/player\.vimeo\.com\/video\/\d{1,12}\?(?:h=[a-f0-9]{10}&)?dnt=1&autoplay=0$/.test(src || '')) {
      target.replaceChildren();
      return;
    }
    if (target.firstElementChild?.src === src) return;
    const frame = document.createElement('iframe');
    frame.src = src;
    frame.title = details.find(detail => !detail.hidden).querySelector('h2').textContent + ' — Vimeo';
    frame.allow = 'fullscreen; picture-in-picture; encrypted-media';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    target.replaceChildren(frame);
  }
  function selectProcedure(hash) {
    const choice = choices.find(link => link.hash === hash) || choices[0];
    const category = choice.hash.slice('#video-'.length);
    for (const link of choices) {
      if (link === choice) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const source of sources) source.hidden = source.dataset.procedureSource !== category;
    for (const detail of details) detail.hidden = detail.dataset.procedureDetail !== category;
    loadSelection();
  }
  function showPlaylist(enabled) {
    warning.hidden = enabled;
    document.querySelectorAll('[data-surgery-content]').forEach(section => section.hidden = !enabled);
    if (enabled) loadSelection();
    else target.replaceChildren();
  }
  function focusScreen() {
    const screen = warning.hidden ? target.firstElementChild || close : accept;
    screen.focus({ preventScroll: true });
    if (theater.getBoundingClientRect().top < 0 || screen.getBoundingClientRect().bottom > innerHeight) {
      theater.scrollIntoView({ block: 'start' });
    }
  }
  selectProcedure(location.hash);
  if (consentInTab()) showPlaylist(true);
  window.addEventListener('pageshow', event => {
    if (event.persisted) showPlaylist(consentInTab());
  });
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#video-')) selectProcedure(location.hash);
  });
  for (const choice of choices) choice.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (choice.hash !== location.hash) history.replaceState(null, '', choice.hash);
    selectProcedure(choice.hash);
    focusScreen();
  });
  accept.addEventListener('click', () => {
    try { sessionStorage.setItem(consentKey, 'yes'); } catch { /* Page-only consent when storage is blocked. */ }
    showPlaylist(true);
    focusScreen();
  });
  close.addEventListener('click', () => {
    try { sessionStorage.removeItem(consentKey); } catch { /* No stored choice. */ }
    showPlaylist(false);
    focusScreen();
  });
}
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
