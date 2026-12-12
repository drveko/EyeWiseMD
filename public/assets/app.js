const root = document.documentElement;
const defaults = { size: 0, contrast: false, still: false };
let preferences;
function restorePreferences() {
  preferences = { ...defaults };
  try {
    const stored = JSON.parse(localStorage.getItem('eyewise-reading'));
    if ([0, 1, 2].includes(stored?.size))
      preferences = { size: stored.size, contrast: !!stored.contrast, still: !!stored.still };
  } catch {
    /* Preferences are optional in private browsing. */
  }
}
restorePreferences();
function applySettings(save = false) {
  root.dataset.size = preferences.size;
  for (const key of ['contrast', 'still']) {
    root.classList.toggle(key, preferences[key]);
    document.querySelector('[data-' + key + ']').checked = preferences[key];
  }
  document
    .querySelectorAll('button[data-size]')
    .forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.size) === preferences.size)));
  if (save)
    try {
      localStorage.setItem('eyewise-reading', JSON.stringify(preferences));
    } catch {}
}
applySettings();
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    restorePreferences();
    applySettings();
  }
});
document.querySelectorAll('button[data-size]').forEach((b) =>
  b.addEventListener('click', () => {
    preferences.size = Number(b.dataset.size);
    applySettings(true);
  }),
);
for (const key of ['contrast', 'still'])
  document.querySelector('[data-' + key + ']').addEventListener('change', (e) => {
    preferences[key] = e.target.checked;
    applySettings(true);
  });
document.querySelector('[data-reset]').addEventListener('click', () => {
  preferences = { ...defaults };
  try {
    localStorage.removeItem('eyewise-reading');
  } catch {}
  applySettings();
});

const menuButton = document.querySelector('[data-menu-toggle]');
const menu = document.querySelector('[data-menu]');
const topicsMenu = document.querySelector('.topics-menu');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  menu.classList.toggle('is-open', open);
  if (open) topicsMenu.querySelector('summary').focus();
  if (!open) topicsMenu.open = false;
}
menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
document.addEventListener('click', (e) => {
  if (!topicsMenu.contains(e.target)) topicsMenu.open = false;
  if (!menu.contains(e.target) && !menuButton.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
  if (topicsMenu.open) {
    topicsMenu.open = false;
    topicsMenu.querySelector('summary').focus();
  } else if (menu.classList.contains('is-open')) {
    setMenu(false);
    menuButton.focus();
  }
});
const guide = document.getElementById('guide');
function step(id) {
  for (const panel of guide.querySelectorAll('[data-step]')) panel.hidden = panel.dataset.step !== id;
  guide.scrollTop = 0;
  if (guide.open)
    guide
      .querySelector(id === 'start' ? '[data-show="topics"]' : '[data-step]:not([hidden]) h3')
      .focus({ preventScroll: true });
}
guide
  .querySelectorAll('[data-show]')
  .forEach((b) => b.addEventListener('click', () => step(b.dataset.show)));
const finder = document.getElementById('finder');
const query = finder.querySelector('input');
const matches = [...finder.querySelectorAll('[data-match]')];
const terms = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/ +/);
function find() {
  const words = terms(query.value);
  let count = 0;
  for (const item of matches) {
    const text = terms(item.dataset.match).join(' ');
    item.hidden = !words.every((word) => text.includes(word));
    if (!item.hidden) count++;
  }
  document.getElementById('match-count').textContent = count
    ? count + (count === 1 ? ' result' : ' results')
    : 'No matches. Try a shorter phrase or a word like “eyelid”.';
}
query.addEventListener('input', find);
query.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') finder.querySelector('[data-match]:not([hidden]) a')?.click();
});
for (const trigger of document.querySelectorAll('[data-open]'))
  trigger.addEventListener('click', () => {
    if (menu.contains(trigger)) menuButton.focus();
    setMenu(false);
    const dlg = document.getElementById(trigger.dataset.open);
    if (dlg === finder) {
      query.value = '';
      find();
    }
    if (dlg === guide) step('start');
    dlg.showModal();
    dlg.scrollTop = 0;
  });
for (const dlg of document.querySelectorAll('dialog')) {
  dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('a')) dlg.close();
  });
}
const lens = document.querySelector('.lens-control');
if (lens) {
  const scene = lens.parentElement;
  function moveLens() {
    scene.style.setProperty(
      '--x',
      lens.offsetLeft + (lens.offsetWidth * lens.valueAsNumber) / 100 + 'px',
    );
  }
  lens.addEventListener('input', moveLens);
  new ResizeObserver(moveLens).observe(scene);
}
const progress = document.querySelector('.read-progress');
if (progress) {
  const article = document.querySelector('.article-layout');
  function mark() {
    const rect = article.getBoundingClientRect();
    progress.style.transform =
      'scaleX(' + Math.max(0, Math.min(1, (innerHeight - rect.top) / rect.height)) + ')';
  }
  window.addEventListener('scroll', mark, { passive: true });
  window.addEventListener('resize', mark);
  mark();
}

menu.addEventListener('focusout', (e) => {
  if (e.relatedTarget && !menu.contains(e.relatedTarget) && !menuButton.contains(e.relatedTarget))
    setMenu(false);
});
const search = document.querySelector('[data-search]');
const cards = [...document.querySelectorAll('[data-topic-card]')];
search?.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();
  let matches = 0;
  for (const card of cards) {
    card.hidden = !(card.dataset.searchText || card.textContent).toLowerCase().includes(query);
    if (!card.hidden) matches++;
  }
  const output = document.querySelector('[data-results]');
  if (output)
    output.textContent = matches
      ? `${matches} ${matches === 1 ? 'topic' : 'topics'} found`
      : 'No matching topics. Try “dry eye”, “eyelid”, or “tearing”.';
});
const filter = document.querySelector('[data-video-filter]');
filter?.addEventListener('change', () => {
  let count = 0;
  for (const card of document.querySelectorAll('[data-video-card]')) {
    card.hidden = filter.value !== 'all' && card.dataset.category !== filter.value;
    if (!card.hidden) count++;
    else card.querySelector('[data-unload-video]')?.click();
  }
  const result = document.querySelector('[data-video-results]');
  if (result)
    result.textContent = count
      ? `${count} ${count === 1 ? 'video' : 'videos'} found`
      : 'No published videos in this topic yet.';
});
document
  .querySelectorAll('[data-print]')
  .forEach((button) => button.addEventListener('click', () => window.print()));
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
    try {
      return sessionStorage.getItem(consentKey) === 'yes';
    } catch {
      return false;
    }
  }
  function loadSelection() {
    if (!warning.hidden) return;
    const source = sources.find((link) => !link.hidden);
    const src = source?.href;
    if (
      !/^https:\/\/player\.vimeo\.com\/video\/\d{1,12}\?(?:h=[a-f0-9]{10}&)?dnt=1&autoplay=0$/.test(
        src || '',
      )
    ) {
      target.replaceChildren();
      return;
    }
    if (target.firstElementChild?.src === src) return;
    const frame = document.createElement('iframe');
    frame.src = src;
    frame.title = details.find((detail) => !detail.hidden).querySelector('h2').textContent + ' — Vimeo';
    frame.allow = 'fullscreen; picture-in-picture; encrypted-media';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    target.replaceChildren(frame);
  }
  function selectProcedure(hash) {
    const choice = choices.find((link) => link.hash === hash) || choices[0];
    const category = choice.hash.slice('#video-'.length);
    for (const link of choices) {
      if (link === choice) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const guide of document.querySelectorAll('[data-animation-for]')) {
      guide.hidden = guide.dataset.animationFor !== category;
    }
    for (const source of sources) source.hidden = source.dataset.procedureSource !== category;
    for (const detail of details) detail.hidden = detail.dataset.procedureDetail !== category;
    loadSelection();
  }
  function showPlaylist(enabled) {
    warning.hidden = enabled;
    document
      .querySelectorAll('[data-surgery-content]')
      .forEach((section) => (section.hidden = !enabled));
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
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) showPlaylist(consentInTab());
  });
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#video-')) selectProcedure(location.hash);
  });
  for (const choice of choices)
    choice.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      // The offline comparison uses srcdoc, which cannot change the parent URL.
      if (location.protocol !== 'about:' && choice.hash !== location.hash)
        history.replaceState(null, '', choice.hash);
      selectProcedure(choice.hash);
      focusScreen();
    });
  accept.addEventListener('click', () => {
    try {
      sessionStorage.setItem(consentKey, 'yes');
    } catch {
      /* Page-only consent when storage is blocked. */
    }
    showPlaylist(true);
    focusScreen();
  });
  close.addEventListener('click', () => {
    try {
      sessionStorage.removeItem(consentKey);
    } catch {
      /* No stored choice. */
    }
    showPlaylist(false);
    focusScreen();
  });
}
document.querySelectorAll('[data-load-video]').forEach((button) =>
  button.addEventListener('click', () => {
    const card = button.closest('[data-video-card]');
    if (!card || card.closest('[hidden]')) return;
    const provider = card.dataset.videoProvider || button.dataset.videoProvider;
    const id = card.dataset.videoId || button.dataset.videoId;
    if (
      !(provider === 'youtube' ? /^[\w-]{11}$/ : provider === 'tiktok' ? /^\d{15,25}$/ : /a^/).test(
        id || '',
      )
    )
      return;
    const frame = document.createElement('iframe');
    frame.src =
      provider === 'youtube'
        ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=0&rel=0`
        : `https://www.tiktok.com/player/v1/${id}?autoplay=0`;
    frame.title = card.querySelector('h2,h3')?.textContent || 'Educational video';
    frame.allow = 'fullscreen; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const target = card.querySelector('[data-frame]');
    if (!target) return;
    const originalNodes = [...target.childNodes];
    const originalClass = target.className;
    target.className = 'video-frame';
    target.replaceChildren(frame);
    button.hidden = true;
    const unload = document.createElement('button');
    unload.className = 'button secondary';
    unload.textContent = 'Unload external player';
    unload.dataset.unloadVideo = '';
    unload.addEventListener('click', () => {
      target.replaceChildren(...originalNodes);
      target.className = originalClass;
      unload.remove();
      button.hidden = false;
      if (!card.hidden) button.focus();
    });
    target.after(unload);
    frame.focus();
  }),
);

const librarySearch = document.querySelector('[data-library-search]');
const libraryFilter = document.querySelector('[data-library-filter]');
function filterLibrary() {
  const query = librarySearch?.value.trim().toLowerCase() || '';
  const category = libraryFilter?.value || 'all';
  let visible = 0;
  for (const card of document.querySelectorAll('[data-library-card]')) {
    card.hidden = !(
      (category === 'all' || card.dataset.category === category) &&
      (card.dataset.searchText || '').toLowerCase().includes(query)
    );
    if (!card.hidden) visible++;
  }
  const result = document.querySelector('[data-library-results]');
  if (result)
    result.textContent = visible
      ? `${visible} ${visible === 1 ? 'article' : 'articles'} found`
      : 'No articles match. Try another topic or a shorter search.';
}
librarySearch?.addEventListener('input', filterLibrary);
libraryFilter?.addEventListener('change', filterLibrary);

const planner = document.querySelector('[data-planner]');
if (planner) {
  const printSelection = planner.querySelector('[data-print-questions]');
  function updateSelection() {
    const count = planner.querySelectorAll('input:checked').length;
    printSelection.disabled = !count;
    printSelection.textContent = count
      ? 'Print ' + count + (count === 1 ? ' question' : ' questions')
      : 'Print selected questions';
  }
  planner.addEventListener('change', updateSelection);
  window.addEventListener('pageshow', updateSelection);
  printSelection.addEventListener('click', () => {
    root.classList.add('print-selection');
    window.print();
  });
  window.addEventListener('afterprint', () => root.classList.remove('print-selection'));
  updateSelection();
}

// A direct link selects the film but never starts playback. Leave each native
// player and transcript available in document order if JavaScript is off.
for (const library of document.querySelectorAll('[data-films]')) {
  const panels = Array.from(library.querySelectorAll('[data-film]'));
  const links = Array.from(library.querySelectorAll('[data-choose-film]'));
  const select = library.querySelector('select');
  function showFilm(id, reveal = false) {
    const current = panels.find((panel) => panel.id === id);
    if (!current) return false;
    for (const panel of panels) {
      panel.hidden = panel !== current;
      if (panel.hidden) panel.querySelector('video').pause();
    }
    for (const link of links) {
      if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    if (select) select.value = id;
    const active = library.querySelector('[aria-current]');
    if (active) {
      const queue = active.parentElement;
      const top = active.offsetTop;
      if (top < queue.scrollTop || top + active.offsetHeight > queue.scrollTop + queue.clientHeight)
        queue.scrollTop = Math.max(0, top - queue.clientHeight / 3);
    }
    if (reveal) {
      const target = select?.offsetWidth ? select.parentElement : current;
      if (
        target.getBoundingClientRect().top < 0 ||
        current.getBoundingClientRect().top > innerHeight * 0.36
      )
        target.scrollIntoView({ block: 'start' });
    }
    return true;
  }
  function choose(id) {
    if (!showFilm(id, true)) return;
    if (location.protocol !== 'about:' && location.hash !== '#' + id)
      history.replaceState(null, '', '#' + id);
  }
  for (const link of links)
    link.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      choose(link.getAttribute('href').slice(1));
    });
  if (select) {
    select.parentElement.hidden = false;
    select.addEventListener('change', () => choose(select.value));
  }
  for(const link of document.querySelectorAll('[data-planning-chapter]')){
    link.addEventListener('click', event=>{
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const panel=panels.find(item=>item.id==='film-upper');
      const chapter=panel?.querySelector('[data-step="'+link.dataset.planningChapter+'"]');
      if(!chapter)return;
      event.preventDefault();
      choose(panel.id);
      chapter.click();
    });
  }
  const smallScreen = matchMedia('(max-width: 640px)');
  for (const panel of panels) {
    const player = panel.querySelector('video');
    // Use the same captions for a resizable text area outside the picture.
    const readout = panel.querySelector('.film-readout');
    const toggle = panel.querySelector('.film-large');
    const captions = Array.from(panel.querySelectorAll('[data-line-start]'));
    toggle.hidden = false;
    toggle.setAttribute('aria-pressed', String(smallScreen.matches));
    const updateCaption = () => {
      const active = captions.findLast(
        (line) => Number(line.dataset.lineStart) <= player.currentTime + 0.12,
      );
      readout.hidden =
        toggle.getAttribute('aria-pressed') !== 'true' ||
        player.ended ||
        (!active && player.paused);
      if (readout.hidden) return;
      const words = (active || captions[0]).textContent;
      if (readout.textContent !== words) readout.textContent = words;
    };
    function followScreen() {
      toggle.setAttribute('aria-pressed', String(smallScreen.matches));
      updateCaption();
    }
    smallScreen.addEventListener?.('change', followScreen);
    toggle.addEventListener('click', () => {
      smallScreen.removeEventListener?.('change', followScreen);
      toggle.setAttribute('aria-pressed', String(toggle.getAttribute('aria-pressed') !== 'true'));
      updateCaption();
      if (toggle.getAttribute('aria-pressed') === 'true' && readout.hidden) {
        readout.hidden = false;
        readout.textContent = player.ended
          ? 'Replay to follow the narration.'
          : 'Press play to follow the narration here.';
      }
    });
    for (const event of ['timeupdate', 'seeked', 'play', 'ended'])
      player.addEventListener(event, updateCaption);
    for (const button of panel.querySelectorAll('[data-seek]')) {
      button.hidden = false;
      button.setAttribute('aria-label', 'Play from ' + button.textContent);
      button.addEventListener('click', () => {
        player.currentTime = Number(button.dataset.seek);
        player.scrollIntoView({ block: 'center' });
        player.focus({ preventScroll: true });
        player.play().catch(() => player.focus());
      });
    }
  }
  if (!showFilm(location.hash.slice(1), true)) showFilm(panels[0].id);
  window.addEventListener('hashchange', () => showFilm(location.hash.slice(1), true));
}

const answerLibrary = document.querySelector('[data-answers]');
if (answerLibrary) {
  const get = selector => answerLibrary.querySelector(selector);
  const search = get('#question-search');
  const topic = get('#question-topic');
  const clips = get('#only-clips');
  const results = get('[data-count]');
  const jump = get('.ask-skip');
  const list = get('.question-list');
  const clearList = get('[data-empty]');
  const answers = [...answerLibrary.querySelectorAll('.answer')];
  const saved = new Map();
  get('.answer-filter').hidden = planner.hidden = false;
  const searchable = answers.map(item => {
    const video = item.querySelector('video');
    item.addEventListener('toggle', () => {
      if (!item.open) video?.pause();
    });
    video?.addEventListener('play', () => {
      for (const other of answerLibrary.querySelectorAll('video')) if (other !== video) other.pause();
    });
    const text = [item.dataset.subject, item.querySelector('summary').textContent,
      item.querySelector('.answer-body > p').textContent, item.querySelector('.visit-prompt p').textContent];
    return {item, video, words:terms(text.join(' ')).join(' ')};
  });
  function filterAnswers() {
    const searchWords = terms(search.value);
    let count = 0;
    for (const {item, video, words} of searchable) {
      item.hidden = !!((topic.value && item.dataset.subject !== topic.value) ||
        (clips.checked && !video) || !searchWords.every(word => words.includes(word)));
      if (item.hidden) video?.pause();
      else count++;
    }
    results.textContent = count ? count + (count === 1 ? ' question' : ' questions') :
      'No matches. Try a shorter word or clear the filters.';
  }
  function resetFilters() {
    search.value = topic.value = '';
    clips.checked = false;
    filterAnswers();
  }
  function openLinkedAnswer() {
    const item = document.getElementById(location.hash.slice(1));
    if (!answers.includes(item)) return;
    if (item.hidden) resetFilters();
    item.open = true;
    item.scrollIntoView({block:'start'});
  }
  for (const input of [search,topic,clips]) input.addEventListener('input',filterAnswers);
  get('[data-clear]').addEventListener('click', () => {resetFilters(); search.focus();});
  window.addEventListener('hashchange',openLinkedAnswer);
  window.addEventListener('pageshow',filterAnswers);
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (a && a.pathname === location.pathname && a.hash.startsWith('#answer-') && a.hash === location.hash)
      openLinkedAnswer();
  });
  filterAnswers();
  openLinkedAnswer();

  function updateList() {
    jump.hidden = clearList.hidden = !saved.size;
    jump.textContent = 'My visit list (' + saved.size + ') ↓';
    get('[data-list-note]').textContent = saved.size
      ? 'Uncheck a question to remove it. Reloading clears this list.'
      : 'Open an answer and add a question to print. Your list stays on this page and clears when you reload.';
    planner.dispatchEvent(new Event('change'));
  }
  function removeQuestion(button) {
    saved.get(button).remove();
    saved.delete(button);
    button.textContent = '+ Add to my visit list';
    button.setAttribute('aria-pressed','false');
    updateList();
  }
  for (const button of answerLibrary.querySelectorAll('[data-save-question]')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      if (saved.has(button)) return removeQuestion(button);
      const row = document.createElement('li');
      const label = document.createElement('label');
      const box = document.createElement('input');
      const text = document.createElement('span');
      text.textContent = button.previousElementSibling.textContent;
      box.type = 'checkbox';
      box.autocomplete = 'off';
      box.checked = true;
      box.addEventListener('change', () => {
        const next = (row.nextElementSibling || row.previousElementSibling)?.querySelector('input');
        removeQuestion(button);
        (next || planner).focus();
      });
      label.append(box,text);
      row.append(label);
      list.append(row);
      saved.set(button,row);
      button.textContent = '✓ Added to visit list · Remove';
      button.setAttribute('aria-pressed','true');
      updateList();
    });
  }
  planner.tabIndex = -1;
  clearList.addEventListener('click', () => {
    for (const button of saved.keys()) removeQuestion(button);
    planner.focus();
  });
}

// Split view shows two complete images. Slider mode overlays them in one frame.
for (const section of document.querySelectorAll('.eye-compare')) {
  const choice = section.querySelector('[data-eye-choice]');
  const pairs = [...section.querySelectorAll('[data-eye]')];
  const modes = section.querySelector('.compare-modes');
  let photos = !!modes && location.hash === '#photos';
  const select = () => {
    const selected = photos ? 'photos' : choice.value;
    for (const pair of pairs) pair.hidden = pair.dataset.eye !== selected;
    choice.parentElement.hidden = photos;
    for (const button of section.querySelectorAll('[data-mode]'))
      button.setAttribute('aria-pressed', String((button.dataset.mode === 'photos') === photos));
  };
  if (modes) {
    modes.hidden = false;
    for (const button of modes.querySelectorAll('[data-mode]')) {
      button.addEventListener('click', () => {
        photos = button.dataset.mode === 'photos';
        select();
        if (location.protocol !== 'about:')
          history.replaceState(null, '', photos ? '#photos' : '#compare');
      });
    }
    window.addEventListener('hashchange', () => {
      if (!['#compare','#photos'].includes(location.hash)) return;
      photos = location.hash === '#photos';
      select();
    });
  }
  for (const pair of pairs) {
    const range = pair.querySelector('input[type=range]');
    const stage = pair.querySelector('.compare-stage');
    const buttons = [...pair.querySelectorAll('[data-view]')];
    const divider = pair.querySelector('.eye-divider');
    function draw(view) {
      const split = view === 'split';
      stage.classList.toggle('side-by-side', split);
      range.hidden = divider.hidden = split;
      const p = range.valueAsNumber;
      stage.style.setProperty('--split', p + '%');
      stage.classList.toggle('single-view', p === 0 || p === 100);
      range.setAttribute('aria-valuetext', (100-p) + '% before, ' + p + '% after');
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.view === view));
      }
    }
    range.addEventListener('input', () => draw(range.value === '0' ? 'before' : range.value === '100' ? 'after' : 'slider'));
    for (const button of buttons) button.addEventListener('click', () => {
      const view = button.dataset.view;
      range.value = view === 'before' ? 0 : view === 'after' ? 100 : 50;
      draw(view);
    });
    draw('split');
    pair.querySelector('.compare-views').hidden = false;
  }
  choice.addEventListener('change', select);
  select();
  section.querySelector('.compare-tip').hidden = false;
  section.classList.add('interactive');
}
