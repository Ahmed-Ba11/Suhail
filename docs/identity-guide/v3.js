(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, side = $('#side'), main = $('main'), q = $('#q'), box = $('#results'), none = $('#noresult');
  const sections = $$('main > section'), links = $$('#toc a');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 860px)');
  const KEY = 'suhail-guide-collapsed';
  const recall = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const keep = v => { try { localStorage.setItem(KEY, v); } catch {} };
  history.scrollRestoration = 'manual';

  /* ---- reveal once; anything already on screen or above it never hides ---- */
  if (!calm && 'IntersectionObserver' in window) {
    root.classList.add('anim');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(el => io.observe(el));
  }

  /* ---- second level under the current section ---- */
  const subs = $$('main .sub[id]').map(h => {
    const top = $(`#toc a[href="#${h.closest('main > section').id}"]`);
    if (!top) return null;
    let list = top.nextElementSibling;
    if (!list?.classList.contains('subs')) { list = document.createElement('div'); list.className = 'subs'; top.after(list); }
    const a = document.createElement('a');
    a.href = '#' + h.id;
    a.textContent = h.textContent;
    list.append(a);
    return [h, a];
  }).filter(Boolean);
  $$('[data-play]').forEach(b => b.addEventListener('click', () => b.parentNode.querySelector('.track').classList.toggle('go')));

  /* ---- navigation, hash links, scroll-spy ---- */
  let active = '';
  function spy() {
    const line = innerHeight * .3;
    let now = sections[0];
    for (const s of sections) if (s.getBoundingClientRect().top <= line) now = s;
    if (innerHeight + scrollY >= root.scrollHeight - 4) now = sections[sections.length - 1];
    const under = subs.filter(([h]) => now.contains(h) && h.getBoundingClientRect().top <= line).pop();
    subs.forEach(([h, a]) => a.classList.toggle('on', h === under?.[0]));
    if (now.id === active) return;
    active = now.id;
    links.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + active));
    const a = $('#toc a[aria-current]');
    if (a) {
      const t = $('#toc'), d = a.offsetTop - t.scrollTop;
      if (d < 0 || d > t.clientHeight - 44) t.scrollTop = a.offsetTop - t.clientHeight / 2;
    }
  }
  function go(el, push, instant) {
    const far = Math.abs(el.getBoundingClientRect().top) > innerHeight * 2;
    if (push) history.pushState(null, '', '#' + (el.matches('.sub') ? el.id : el.closest('main > section').id));
    el.scrollIntoView({ behavior: instant || calm || far ? 'instant' : 'smooth' });
    if (far && !instant && !calm) main.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    spy();
  }
  const fromHash = () => go(document.getElementById(location.hash.slice(1)) || sections[0], false, true);
  addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true });
  addEventListener('popstate', fromHash);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const el = document.getElementById(a.dataset.at || a.getAttribute('href').slice(1));
    if (!el) return;
    e.preventDefault();
    drawer(false, false);
    go(el, true);
  });

  /* ---- search: local index; matching ignores tashkeel, kashida and hamza shapes ---- */
  const norm = t => t.toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  const index = [];
  let n = 0;
  sections.forEach(s => {
    const title = s.dataset.title;
    index.push({ s, el: s, title, text: title, key: norm(title + ' ' + (s.dataset.k || '')), rank: 0 });
    $$('h2,h3,p,li,td,figcaption', s).forEach(el => {
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      if (!text) return;
      el.id ||= 'f' + (++n);
      index.push({ s, el, title, text, key: norm(text), rank: /^H/.test(el.tagName) ? 1 : 2 });
    });
  });
  function search() {
    const term = norm(q.value.trim());
    box.textContent = '';
    box.hidden = !term;
    side.classList.toggle('searching', !!term);
    none.hidden = true;
    if (!term) return;
    const per = {};
    const hits = index.filter(i => i.key.includes(term)).sort((a, b) => a.rank - b.rank)
      .filter(i => (per[i.s.id] = (per[i.s.id] || 0) + 1) <= 2).slice(0, 12);
    none.hidden = hits.length > 0;
    for (const h of hits) {
      const a = document.createElement('a'), b = document.createElement('b'), small = document.createElement('span');
      a.href = '#' + h.s.id;
      a.dataset.at = h.el.id;
      b.textContent = h.title;
      small.textContent = h.rank ? h.text.slice(0, 70) : 'القسم كامل';
      a.append(b, small);
      box.append(a);
    }
  }
  q.addEventListener('input', search);
  side.addEventListener('keydown', e => {
    const hits = $$('a', box), i = hits.indexOf(document.activeElement);
    if (e.key === 'Escape' && q.value) { q.value = ''; search(); q.focus(); e.stopPropagation(); }
    else if (e.key === 'ArrowDown' && hits.length) { e.preventDefault(); hits[Math.min(i + 1, hits.length - 1)].focus(); }
    else if (e.key === 'ArrowUp' && i > -1) { e.preventDefault(); (hits[i - 1] || q).focus(); }
  });

  /* ---- collapse (desktop): keep the block being read where it is ---- */
  function collapse(on, save = true) {
    const anchor = $$('main h2, main h3, main figure, main p').find(el => el.getBoundingClientRect().top > 0);
    const y = anchor?.getBoundingClientRect().top;
    root.classList.toggle('collapsed', on);
    $('#collapse').setAttribute('aria-expanded', !on);
    $('#reopen').setAttribute('aria-expanded', !on);
    if (anchor) scrollBy({ top: anchor.getBoundingClientRect().top - y, behavior: 'instant' });
    if (save) keep(on ? '1' : '');
  }
  $('#collapse').addEventListener('click', () => {
    if (phone.matches) return drawer(false);
    collapse(true);
    $('#reopen').focus();
  });
  $('#reopen').addEventListener('click', () => { collapse(false); $('#collapse').focus(); });
  if (recall()) collapse(true, false);

  /* ---- drawer (phone) ---- */
  function drawer(on, refocus = true) {
    if (on === root.classList.contains('drawer')) return;
    root.classList.toggle('drawer', on);
    main.inert = on;
    $('#menu').setAttribute('aria-expanded', on);
    if (on) setTimeout(() => $('#collapse').focus(), 50);
    else if (refocus) $('#menu').focus();
  }
  $('#menu').addEventListener('click', () => drawer(true));
  $('#veil').addEventListener('click', () => drawer(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') drawer(false); });
  phone.addEventListener('change', () => drawer(false, false));

  /* ---- image viewer ---- */
  const lb = $('#lb'), big = lb.appendChild(document.createElement('img'));   // filled when opened
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => {
    const img = $('img', b);
    big.src = img.src;
    big.alt = img.alt;
    lb.showModal();
    lb.addEventListener('close', () => b.focus({ preventScroll: true }), { once: true });
  }));
  lb.addEventListener('click', e => { if (e.target !== big) lb.close(); });

  /* ---- copy ---- */
  $$('[data-c]').forEach(b => b.addEventListener('click', () => {
    navigator.clipboard?.writeText(b.dataset.c).then(() => {
      b.dataset.copied = '1';
      setTimeout(() => b.removeAttribute('data-copied'), 1200);
    }, () => {});
  }));

  const land = () => { if (location.hash) fromHash(); spy(); };
  land();
  document.fonts.ready.then(land);
})();
