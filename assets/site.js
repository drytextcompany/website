(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INK = '#16161A', GREY = '#6B6A6F';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // Runs a Web Animation and resolves when it ends (or gets cancelled)
  const A = (el, keyframes, opts) => el.animate(keyframes, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.2,.7,.2,1)' }, opts)).finished.catch(() => {});
  const onScreen = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
  const visible = el => !el.closest('[hidden]') && onScreen(el);

  // Cursors: a pencil by default, its eraser end on old lines, a pen for hiring
  function cursor(transform, shapes, hotspot) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g transform="' + transform +
      '" stroke="#16161A" stroke-width="1" stroke-linejoin="round">' + shapes + '</g></svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '") ' + hotspot;
  }
  const pencil = '<polygon points="5,-2 10,-4.5 10,4.5 5,2" fill="#EACDA3"/><polygon points="0,0 5,-2 5,2" fill="#2B2B2B"/>' +
    '<rect x="10" y="-4.5" width="20" height="9" fill="#F2C230"/><rect x="30" y="-4.5" width="3" height="9" fill="#BDBBB4"/>' +
    '<rect x="33" y="-4.5" width="5" height="9" rx="1.5" fill="#F0A3A3"/>';
  const pen = '<polygon points="0,0 8,-3.5 8,3.5" fill="#D8D6CF"/><line x1="1" y1="0" x2="6" y2="0"/>' +
    '<rect x="8" y="-3.5" width="4" height="7" fill="#16161A"/><rect x="12" y="-4.5" width="19" height="9" rx="2" fill="#D2232A"/>' +
    '<rect x="17" y="-6.5" width="12" height="2" fill="#BDBBB4"/><rect x="31" y="-4.5" width="5" height="9" rx="2.5" fill="#16161A"/>';
  root.style.setProperty('--c-pencil', cursor('translate(1.5 1.5) rotate(45)', pencil, '1 1'));
  root.style.setProperty('--c-eraser', cursor('translate(1.5 1.5) rotate(45) translate(38 0) scale(-1 1)', pencil, '2 2'));
  root.style.setProperty('--c-pen', cursor('translate(1.5 1.5) rotate(45)', pen, '1 1'));

  // Small message at the bottom of the screen
  const toastEl = document.getElementById('toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  // Dry mode: switching on makes the jokes evaporate; switching off inks them back in
  let dryRun = 0, dryAnims = [];
  const track = a => { dryAnims.push(a); return a; };
  // When Dry mode adds or removes things, everything that moves glides to its new place instead of jumping,
  // and the part of the page being read stays put
  function flipLayout(change) {
    const page = document.querySelector('.page:not([hidden])');
    const outer = [...page.querySelectorAll(':scope > .book > *'), document.querySelector('.foot')];
    const inner = [...page.querySelectorAll(':scope > .book > * > .row')];
    const shown = el => el.getClientRects().length > 0;
    const top = el => el.getBoundingClientRect().top;
    const anchor = outer.find(el => shown(el) && el.getBoundingClientRect().bottom > 90);
    const anchorTop = anchor ? top(anchor) : 0;
    const before = new Map();
    [...outer, ...inner].forEach(el => { if (shown(el)) before.set(el, top(el)); });
    change();
    if (anchor && shown(anchor)) {
      const drift = top(anchor) - anchorTop;
      if (Math.abs(drift) > 1) jumpTo(window.scrollY + drift);
    }
    if (reduce) return;
    const moved = new Map();
    const glide = (el, dy) => el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' });
    const appear = (el, delay) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay, easing: 'ease', fill: 'backwards' });
    outer.forEach(el => {
      if (!shown(el)) return;
      if (!before.has(el)) { appear(el, 0); return; }
      const dy = before.get(el) - top(el);
      moved.set(el, dy);
      if (Math.abs(dy) > 1) glide(el, dy);
    });
    inner.forEach(el => {
      if (!shown(el)) return;
      if (!before.has(el)) { appear(el, 120); return; }
      const dy = before.get(el) - top(el) - (moved.get(el.parentElement) || 0);
      if (Math.abs(dy) > 1) glide(el, dy);
    });
  }
  async function setDry(on, animate, quiet) {
    const run = ++dryRun;
    dryAnims.forEach(a => a.cancel());
    dryAnims = [];
    if (!animate || reduce) { root.classList.toggle('is-dry', on); return; }
    if (on) {
      const jokes = [...document.querySelectorAll('.note, .edit:not([data-keep="new"]) .ins, .co svg, .only-wet')].filter(visible);
      jokes.forEach((el, i) => track(el.animate(
        [{ opacity: 1, filter: 'blur(0px)', translate: '0 0' }, { opacity: 0, filter: 'blur(6px)', translate: '0 -18px' }],
        { duration: 760, delay: Math.min(i, 10) * 60, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' })));
      document.querySelectorAll('.strike').forEach(s => {
        if (!visible(s)) return;
        track(s.animate([{ transform: 'rotate(-4deg) scaleX(1)', transformOrigin: 'right center' }, { transform: 'rotate(-4deg) scaleX(0)', transformOrigin: 'right center' }],
          { duration: 380, delay: 300, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards', pseudoElement: '::after' }));
        track(s.animate([{ color: GREY }, { color: INK }], { duration: 400, delay: 450, fill: 'forwards' }));
      });
      await wait(960);
      if (run !== dryRun) return;
      flipLayout(() => {
        root.classList.add('is-dry');
        dryAnims.forEach(a => a.cancel());
        dryAnims = [];
      });
      toast('Dry mode on. The jokes have left the building.');
    } else {
      if (!root.classList.contains('is-dry')) return;
      flipLayout(() => root.classList.remove('is-dry'));
      // The hero's strike, "Cheesy" and circle redraw themselves through their own CSS animations
      const jokes = [...document.querySelectorAll('.note, .only-wet, .edit[data-keep="new"] .strike')].filter(visible);
      jokes.forEach((el, i) => track(el.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }],
        { duration: 520, delay: 250 + Math.min(i, 10) * 90, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' })));
      if (!quiet) toast('Jokes are back. They missed you.');
    }
  }

  // God mode lives in its own files and is only fetched when someone asks for it
  let godLoading = null;
  function loadGod() {
    if (window.TDTC_GOD) return Promise.resolve(window.TDTC_GOD);
    if (godLoading) return godLoading;
    godLoading = new Promise((resolve, reject) => {
      const ver = 'fa2305da1a';
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = '/assets/god.css?v=' + ver;
      const cssReady = new Promise(res => { css.onload = res; css.onerror = res; });
      document.head.append(css);
      const tag = document.createElement('script');
      tag.src = '/assets/god.js?v=' + ver;
      tag.onload = () => cssReady.then(() => window.TDTC_GOD ? resolve(window.TDTC_GOD) : reject(new Error('God mode did not start')));
      tag.onerror = () => reject(new Error('God mode did not load'));
      document.head.append(tag);
    });
    godLoading.catch(() => { godLoading = null; });
    return godLoading;
  }
  const godOpts = extra => Object.assign({
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
    toast, store, wait, A,
    origin: (() => { const b = document.querySelector('#modeSwitch [data-mode="god"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()
  }, extra);
  async function godEnter(arriving, hold) {
    root.classList.add('is-god');
    let god;
    try { god = await loadGod(); }
    catch (e) {
      root.classList.remove('is-god');
      mode = wanted = 'page';
      reflectMode('page');
      if (root.classList.contains('hero-wait')) playHero();
      if (!arriving) toast('God mode did not load. The page stays as written.');
      return;
    }
    if (wanted !== 'god') return;
    await god.enter(godOpts({ animate: !arriving && !reduce, arriving: !!arriving, hold }));
  }
  async function godExit() {
    const god = window.TDTC_GOD;
    if (god) { try { await god.exit(godOpts({ animate: !reduce })); } catch (e) {} }
    root.classList.remove('is-god');
    if (root.classList.contains('hero-wait') && !root.classList.contains('intro')) playHero();
  }

  // Changing mode turns the notebook page. The page you were on lifts from its corner and turns over,
  // and the new mode is already on the page underneath: forward (Dry, Page, God) turns from the right,
  // back turns from the left, and the top bar stays put like the cover. The turning page is the
  // browser's own snapshot of the old one, so nothing on the real page moves while it turns.
  // Going to God, the hero's red edits are the pen's to make: they fade off the turning page
  // before the fold gets to them, and the page underneath arrives without them.
  const GOD_TAKES = '.hero .strike, .hero .ins, .hero .co svg';
  const MODE_TOAST = { page: 'Jokes are back. They missed you.', dry: 'Dry mode on. The jokes are on the last page.' };
  const MODE_ORDER = { dry: 0, page: 1, god: 2 };
  let fxJob = null;
  addEventListener('pointerdown', e => { if (fxJob && !(dryBtn && dryBtn.contains(e.target))) fxJob.skip(); }, { passive: true });
  addEventListener('keydown', e => { if (fxJob && e.key === 'Escape') fxJob.skip(); });
  async function modeFx(from, next, swap) {
    if (reduce || !document.startViewTransition) { await swap(false); return; }
    const forward = MODE_ORDER[next] > MODE_ORDER[from];
    const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
    const bar = document.querySelector('.top');
    const top = bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
    const DPR = Math.min(window.devicePixelRatio || 1, 1.5), DUR = 1150;
    const takes = [];
    if (next === 'god') document.querySelectorAll(GOD_TAKES).forEach(el => {
      const rs = el.getClientRects(), r = rs[0];
      if (rs.length !== 1 || !r.width || r.bottom <= top || r.top >= H || r.right <= 0 || r.left >= W) return;
      el.style.viewTransitionName = 'mode-ink-' + takes.length;
      takes.push({ el, r });
    });
    // the back of the turning sheet and the shadow it throws are drawn here, live, above the snapshot
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;left:0;top:0;width:' + W + 'px;height:' + H + 'px;pointer-events:none;z-index:95;view-transition-name:mode-turn';
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    const g = cv.getContext('2d');
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    root.classList.add('turning');
    let vt;
    const untake = () => takes.forEach(t => t.el.style.removeProperty('view-transition-name'));
    try { vt = document.startViewTransition(async () => { await swap(true); document.body.append(cv); }); }
    catch (e) { root.classList.remove('turning'); cv.remove(); untake(); await swap(false); return; }
    const job = fxJob = { skip: () => { try { vt.skipTransition(); } catch (e) {} } };
    const { PI, sin, min, max, hypot } = Math;
    const dot = (a, b) => a.x * b.x + a.y * b.y;
    const clipHalf = (poly, M, n, sign) => {
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const da = sign * dot({ x: a.x - M.x, y: a.y - M.y }, n), db = sign * dot({ x: b.x - M.x, y: b.y - M.y }, n);
        if (da >= 0) out.push(a);
        if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); }
      }
      return out;
    };
    const reflect = (q, M, n) => { const k = 2 * dot({ x: q.x - M.x, y: q.y - M.y }, n); return { x: q.x - k * n.x, y: q.y - k * n.y }; };
    const trace = poly => { g.beginPath(); poly.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.closePath(); };
    const easeInOut = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    const sheet = [{ x: 0, y: top }, { x: W, y: top }, { x: W, y: H }, { x: 0, y: H }];
    const C = forward ? { x: W, y: H } : { x: 0, y: H };   // the corner being lifted
    const reach = W * 2.05 + 60, h = H - top;
    const fold = u => {
      const t = easeInOut(u);
      // the corner is carried in a low arc over to the far side; the fold is halfway between
      const Q = { x: forward ? W - reach * t : reach * t, y: H - h * .62 * sin(PI * t) - 24 * sin(PI * t) * sin(PI * t) };
      const len = hypot(Q.x - C.x, Q.y - C.y);
      return len < .5 ? null : { len, n: { x: (Q.x - C.x) / len, y: (Q.y - C.y) / len }, M: { x: (C.x + Q.x) / 2, y: (C.y + Q.y) / 2 } };
    };
    // how far into the turn the fold first lifts any corner of a box
    const reaches = r => {
      for (let i = 1; i <= 48; i++) {
        const f = fold(i / 48);
        if (f && [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]].some(([x, y]) => (x - f.M.x) * f.n.x + (y - f.M.y) * f.n.y < 0)) return i / 48;
      }
      return 1;
    };
    const draw = u => {
      const f = fold(u);
      g.clearRect(0, 0, W, H);
      if (!f) { root.style.setProperty('--turn-clip', 'none'); return; }
      const { len, n, M } = f;
      // the old page shows only where it is still lying flat (the top bar is its own layer, above it)
      const flat = clipHalf(sheet, M, n, 1);
      root.style.setProperty('--turn-clip', flat.length > 2 ? 'polygon(' + flat.map(q => q.x.toFixed(1) + 'px ' + q.y.toFixed(1) + 'px').join(',') + ')' : 'polygon(0 0,0 0,0 0)');
      const lifted = clipHalf(sheet, M, n, -1);
      if (lifted.length < 3) return;
      // the shadow on the new page, strongest right at the fold
      g.save(); trace(lifted); g.clip();
      const sh = g.createLinearGradient(M.x, M.y, M.x - n.x * 90, M.y - n.y * 90), sa = .26 * sin(PI * min(1, u * 1.05));
      sh.addColorStop(0, 'rgba(30,24,20,' + sa + ')'); sh.addColorStop(1, 'rgba(30,24,20,0)');
      g.fillStyle = sh; g.fillRect(0, top, W, h);
      g.restore();
      // the back of the sheet: the lifted part, folded over
      const flap = lifted.map(q => reflect(q, M, n));
      g.save();
      g.beginPath(); g.rect(0, top, W, h); g.clip();
      g.shadowColor = 'rgba(30,24,20,.22)'; g.shadowBlur = 22; g.shadowOffsetX = n.x * 10; g.shadowOffsetY = n.y * 10 + 4;
      const span = max(220, len * .6), back = g.createLinearGradient(M.x, M.y, M.x + n.x * span, M.y + n.y * span);
      back.addColorStop(0, '#D9D3C8'); back.addColorStop(.12, '#F6F3EC'); back.addColorStop(.55, '#FBFAF6'); back.addColorStop(1, '#ECE7DE');
      g.fillStyle = back; trace(flap); g.fill();
      g.restore();
    };
    try {
      await vt.ready;
      takes.forEach((t, i) => root.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: max(140, min(420, reaches(t.r) * DUR * .8)), easing: 'ease-out', fill: 'both', pseudoElement: '::view-transition-old(mode-ink-' + i + ')'
      }));
      // keeps the transition open for the length of the turn; the frames below follow its clock exactly
      const clock = root.animate([{ opacity: 1 }, { opacity: 1 }], { duration: DUR, pseudoElement: '::view-transition-old(root)' });
      const frame = () => {
        if (clock.playState === 'finished' || clock.playState === 'idle') return;
        draw(min(1, (clock.currentTime || 0) / DUR));
        requestAnimationFrame(frame);
      };
      draw(0);
      requestAnimationFrame(frame);
      await vt.finished;
    } catch (e) {}
    finally {
      root.classList.remove('turning');
      root.style.removeProperty('--turn-clip');
      cv.remove();
      untake();
      if (fxJob === job) fxJob = null;
    }
  }

  // The Dry toggle. The last press wins, even mid-transition. God mode is parked: its files still
  // build and its paths below still work, but nothing on the page offers it.
  const dryBtn = document.getElementById('dryToggle');
  let mode = root.classList.contains('is-dry') ? 'dry' : 'page';
  let wanted = mode, moving = false;
  function reflectMode(m) {
    if (!dryBtn) return;
    dryBtn.dataset.ready = '1';
    dryBtn.setAttribute('aria-pressed', m === 'dry' ? 'true' : 'false');
  }
  async function goMode(m) {
    wanted = m;
    reflectMode(m);
    store.set('siteMode', m);
    if (moving) { if (fxJob) fxJob.skipped = true; return; }
    moving = true;
    try {
      while (mode !== wanted) {
        const next = wanted, prev = mode;
        if (next === 'god') loadGod().catch(() => {});
        let failed = false, entered = null, land;
        const landed = new Promise(r => { land = r; });
        // everything inside happens under full cover, all at once
        try { await modeFx(prev, next, async turning => {
          if (prev === 'god') {
            const god = window.TDTC_GOD;
            if (god) { try { await god.exit(godOpts({ animate: false, toast: () => {} })); } catch (e) {} }
            root.classList.remove('is-god');
          }
          if (prev === 'dry') await setDry(false, false);
          mode = next;
          if (next === 'dry') await setDry(true, false);
          if (next === 'god') {
            root.classList.add('is-god');
            try { await Promise.race([loadGod(), wait(3000).then(() => { throw new Error('slow'); })]); }
            catch (e) { root.classList.remove('is-god'); mode = wanted = 'page'; reflectMode('page'); store.set('siteMode', 'page'); failed = true; }
            // God sets the page up under the turn; the pen waits for the page to land
            if (!failed && turning && wanted === 'god') entered = godEnter(false, landed);
          }
          if (mode !== 'god' && root.classList.contains('hero-wait') && !root.classList.contains('intro')) playHero();
        }); }
        finally { land(wanted === 'god'); }
        if (failed) toast('God mode did not load. The page stays as written.');
        else if (mode === 'god' && wanted === 'god') await (entered || godEnter(false)); // the pen comes up out of the inkwell
        else if (mode === next && MODE_TOAST[next]) toast(MODE_TOAST[next]);
      }
    } finally { moving = false; }
  }
  reflectMode(mode);
  if (dryBtn) dryBtn.addEventListener('click', () => goMode(wanted === 'dry' ? 'page' : 'dry'));
  // Arriving in God mode: wait for the opening and the first paint, then let the ink in
  if (mode === 'god') {
    loadGod().catch(() => {});
    const start = () => godEnter(true);
    const afterIntro = () => {
      if (!root.classList.contains('intro')) return requestAnimationFrame(() => setTimeout(start, 60));
      const mo = new MutationObserver(() => { if (!root.classList.contains('intro')) { mo.disconnect(); setTimeout(start, 200); } });
      mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    };
    // Start once the type has settled, not at the load event: analytics can hold that back for seconds
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), wait(1200)]).then(afterIntro);
  }

  // Phone menu
  const bar = document.querySelector('.top'), menuBtn = document.getElementById('menuBtn');
  function closeMenu() { bar.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', () => {
    const open = bar.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  // Escape or a click outside closes the phone menu, and puts focus back where it started
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && bar.classList.contains('open')) { closeMenu(); menuBtn.focus(); }
  });
  document.addEventListener('pointerdown', e => {
    if (bar.classList.contains('open') && !bar.contains(e.target)) closeMenu();
  });

  // Rub out the old lines: move the eraser across them, or tap
  document.querySelectorAll('.rw-before').forEach(line => {
    const row = line.closest('.rw');
    let travelled = 0, last = null;
    function erase() {
      if (row.classList.contains('done')) return;
      row.classList.add('done');
      line.classList.add('gone');
      line.setAttribute('aria-hidden', 'true');
      line.tabIndex = -1;
    }
    line.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || row.classList.contains('done')) return;
      if (last) travelled += Math.hypot(e.clientX - last.x, e.clientY - last.y);
      last = { x: e.clientX, y: e.clientY };
      const p = Math.min(1, travelled / 700);
      line.style.opacity = String(1 - p * 0.8);
      line.style.filter = 'blur(' + (p * 1.5).toFixed(2) + 'px)';
      if (p >= 1) erase();
    });
    line.addEventListener('pointerleave', () => { last = null; });
    line.addEventListener('click', erase);
    line.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); erase(); }
    });
  });

  // The red pen. Every red mark on the page is made by one pen, and the pen is your cursor: the pencil
  // turns into the red pen, the pen leaves the mouse to make the marks, then comes back and turns into the
  // pencil again. On landing, at the services line and at the contact form, scrolling waits while it works
  // (any click or key finishes it at once); everything else it writes as you scroll, only while it is on
  // screen. The landing run signs off by circling "Hire the pen". On phones the pen comes from the top bar.
  // Dry mode hides it; without motion the marks are simply there.
  const PEN = (() => {
    if (reduce || !root.classList.contains('ink') || !('IntersectionObserver' in window)) return null;
    root.classList.add('pen');
    const layer = document.createElement('div');
    layer.id = 'pen';
    layer.setAttribute('aria-hidden', 'true');
    // the same drawing as the red pen cursor, at writing size
    layer.innerHTML = '<svg class="pen" viewBox="0 -7 37 14"><g stroke="#16161A" stroke-width=".6" stroke-linejoin="round">' + pen + '</g></svg>';
    document.body.append(layer);
    const penEl = layer.querySelector('.pen');
    const CUR = .45; // the cursor's size, as a share of the writing pen
    const P = { x: 0, y: 0, a: 45, s: CUR, lift: 0 };
    const place = () => {
      penEl.style.transform = 'translate(' + P.x.toFixed(2) + 'px,' + P.y.toFixed(2) + 'px) rotate(' + P.a.toFixed(2) + 'deg) scale(' + (P.s * (1 + P.lift * .05)).toFixed(4) + ')';
      penEl.style.setProperty('--lift', (1 + P.lift * 6).toFixed(1) + 'px');
    };
    const show = on => layer.classList.toggle('on', on);

    // where the pen comes from and goes back to: the mouse, or on touch screens the top bar
    let mouse = null, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse = { x: e.clientX, y: e.clientY }; fine = true; } }, { passive: true });
    const origin = () => {
      if (fine && mouse) return { x: mouse.x, y: mouse.y, cursor: true };
      const el = [document.querySelector('.hire-link'), document.getElementById('menuBtn')].find(e => e && e.offsetWidth);
      const r = el ? el.getBoundingClientRect() : { left: innerWidth - 60, top: 20, width: 40, height: 30 };
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, cursor: false };
    };

    const ABORT = {};
    let cur = null, skipping = false;
    const gone = el => { const r = el.getBoundingClientRect(); return !r.width || r.bottom < 0 || r.top > innerHeight; };
    const frame = () => new Promise(r => requestAnimationFrame(r));
    const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    async function tween(ms, fn, e) {
      const t0 = performance.now();
      for (;;) {
        await frame();
        if (skipping || root.classList.contains('is-dry') || (cur && gone(cur))) throw ABORT;
        const u = Math.min(1, (performance.now() - t0) / ms);
        fn(e ? e(u) : u);
        if (u >= 1) return;
      }
    }
    const tipAt = q => { P.x = q.x; P.y = q.y; place(); };
    // flies on a gentle curve to wherever the target is now, turning and resizing on the way
    async function fly(to, a, sc) {
      const x0 = P.x, y0 = P.y, a0 = P.a, s0 = P.s, s1 = sc == null ? 1 : sc, t = to(), d = Math.hypot(t.x - x0, t.y - y0);
      if (d < 2 && Math.abs(a - a0) < 1 && Math.abs(s1 - s0) < .01) { tipAt(t); return; }
      const arc = Math.min(48, d * .1);
      await tween(Math.max(150, Math.min(460, 130 + d * .3)), u => {
        const q = to(), v = 1 - u;
        // a quadratic curve whose middle sits a little above the straight line
        const mx = (x0 + q.x) / 2, my = (y0 + q.y) / 2 - arc;
        P.x = v * v * x0 + 2 * v * u * mx + u * u * q.x;
        P.y = v * v * y0 + 2 * v * u * my + u * u * q.y;
        P.a = a0 + (a - a0) * u;
        P.s = s0 + (s1 - s0) * u;
        P.lift = Math.sin(Math.PI * u);
        place();
      }, ease);
      P.lift = 0;
      place();
    }

    // Letters. Each glyph is drawn once on a small canvas in its own font; the nib's route runs through
    // it left to right, staying on the ink and sweeping up and down through the strokes like a hand.
    // Routes are smoothed and walked at an even speed, so the pen glides rather than steps.
    const routes = new Map(), cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    function route(text, font) {
      const key = font + '|' + text;
      if (routes.has(key)) return routes.get(key);
      cx.font = font;
      const m = cx.measureText(text), asc = Math.ceil(m.fontBoundingBoxAscent || m.actualBoundingBoxAscent || 20), dsc = Math.ceil(m.fontBoundingBoxDescent || 6);
      const W = Math.ceil(m.width) + 8, H = asc + dsc + 8;
      cv.width = W; cv.height = H;
      cx.font = font;
      cx.fillText(text, 4, 4 + asc);
      const px = cx.getImageData(0, 0, W, H).data, pts = [];
      let lastY = null, phase = 0;
      for (let x = 0; x < W; x += 1) {
        const runs = [];
        let start = -1;
        for (let y = 0; y < H; y++) {
          const on = px[(y * W + x) * 4 + 3] > 90;
          if (on && start < 0) start = y;
          if (!on && start >= 0) { runs.push([start, y - 1]); start = -1; }
        }
        if (start >= 0) runs.push([start, H - 1]);
        if (!runs.length) continue;
        phase += .26;
        const lo = runs[0][0], hi = runs[runs.length - 1][1], want = lo + (hi - lo) * (.5 + .5 * Math.sin(phase));
        let best = runs[0], bd = 1e9;
        runs.forEach(r => { const c = Math.min(Math.max(want, r[0]), r[1]), dd = Math.abs(c - want) + (lastY === null ? 0 : Math.abs(c - lastY) * .5); if (dd < bd) { bd = dd; best = r; } });
        const y = Math.min(Math.max(want, best[0]), best[1]);
        lastY = y;
        pts.push({ x: x - 4, y: y - 4 - asc });
      }
      // smooth the wobble out of it
      for (let pass = 0; pass < 3; pass++) for (let i = 1; i < pts.length - 1; i++) pts[i].y = (pts[i - 1].y + 2 * pts[i].y + pts[i + 1].y) / 4;
      const r = { pts, asc, dsc, w: m.width };
      routes.set(key, r);
      return r;
    }
    // a list of points, resampled so equal steps cover equal distance
    function even(pts) {
      if (pts.length < 2) return pts;
      const out = [pts[0]], step = 1.2;
      let carry = 0;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y);
        let t = step - carry;
        while (t <= d) { out.push({ x: a.x + (b.x - a.x) * t / d, y: a.y + (b.y - a.y) * t / d }); t += step; }
        carry = d - (t - step);
      }
      out.push(pts[pts.length - 1]);
      return out;
    }
    const along = (pts, u) => { const f = u * (pts.length - 1), i = Math.floor(f), k = f - i, a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)]; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; };
    // every character of an element, with where it sits now
    function glyphs(el) {
      const out = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), rg = document.createRange();
      for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        const font = getComputedStyle(n.parentElement).font;
        for (let i = 0; i < n.length; i++) {
          if (!n.data[i].trim()) continue;
          rg.setStart(n, i); rg.setEnd(n, i + 1);
          const r = rg.getClientRects()[0];
          if (r && r.width) out.push({ ch: n.data[i], font, r });
        }
      }
      return out;
    }
    // writes the text of an element line by line, one continuous stroke per line, ink just behind the nib
    async function write(el, reveal) {
      const gs = glyphs(el);
      if (!gs.length) return;
      const box0 = el.getBoundingClientRect(), lines = [];
      gs.forEach(g => {
        let l = lines.find(o => Math.abs(o.t - g.r.top) < g.r.height * .5);
        if (!l) lines.push(l = { t: g.r.top, b: g.r.bottom, gs: [] });
        l.b = Math.max(l.b, g.r.bottom);
        l.gs.push(g);
      });
      lines.sort((a, b) => a.t - b.t);
      for (let li = 0; li < lines.length; li++) {
        const L = lines[li], raw = [];
        L.gs.forEach(g => {
          const rt = route(g.ch, g.font), ox = g.r.left - box0.left, base = g.r.top - box0.top + rt.asc;
          rt.pts.forEach(q => raw.push({ x: ox + q.x, y: base + q.y }));
        });
        if (!raw.length) continue;
        const pts = even(raw), at = u => { const q = along(pts, u), b = el.getBoundingClientRect(); return { x: b.left + q.x, y: b.top + q.y }; };
        await fly(() => at(0), -48);
        await tween(50 + pts.length * .62, u => { tipAt(at(u)); reveal(li, L, along(pts, u).x + 3, box0); });
      }
    }
    async function note(n) {
      const W = n.offsetWidth + 60;
      n.style.clipPath = 'inset(0 100% 0 0)';
      n.classList.add('pen-live');
      await write(n, (i, L, x, box0) => {
        const top = i ? L.t - box0.top - 4 : -40, a = L.t - box0.top - 4, b = L.b - box0.top + 8;
        n.style.clipPath = 'polygon(-40px ' + top + 'px,' + W + 'px ' + top + 'px,' + W + 'px ' + a + 'px,' + x.toFixed(1) + 'px ' + a + 'px,' + x.toFixed(1) + 'px ' + b + 'px,-40px ' + b + 'px)';
      });
    }
    // follows an SVG path (a ring, a tick) and draws it as it goes
    async function trace(path, ms, set) {
      const len = path.getTotalLength();
      const at = u => { const pt = path.getPointAtLength(len * u).matrixTransform(path.getScreenCTM()); return { x: pt.x, y: pt.y }; };
      path.style.transition = 'none';
      await fly(() => at(0), -52);
      await tween(ms, u => { (set || (v => { path.style.strokeDashoffset = String(1 - v); }))(u); tipAt(at(u)); }, u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
    }
    // the strike, then the word written in above it
    async function edit(el) {
      const st = el.querySelector('.strike'), ins = el.querySelector('.ins'), inline = el.classList.contains('inline');
      if (st) {
        const tilt = Math.tan((inline ? -2 : -4) * Math.PI / 180);
        const at = u => { const r = st.getBoundingClientRect(), pad = r.width * (inline ? .02 : .05), x0 = r.left - pad, x = x0 + (r.width + 2 * pad) * u; return { x, y: r.top + r.height * .55 + (x - x0) * tilt }; };
        await fly(() => at(0), -50);
        await tween(380, u => { st.style.setProperty('--sx', u.toFixed(3)); tipAt(at(u)); }, u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
        if (!inline) st.style.color = 'var(--grey)';
      }
      if (!ins) return;
      ins.style.opacity = '1';
      if (ins.firstChild) { await write(ins, (i, L, x) => ins.style.setProperty('--cr', Math.max(0, 1 - x / ins.offsetWidth).toFixed(3))); return; }
      // "Cheesy" is drawn by CSS, so its letters are routed from the same font, tilted the way it sits
      const cs = getComputedStyle(ins, '::after'), text = (cs.content || '').replace(/^["']|["']$/g, '');
      const rt = route(text, cs.font), pts = even(rt.pts), rot = -5 * Math.PI / 180, cos = Math.cos(rot), sin = Math.sin(rot);
      const at = u => {
        const q = along(pts, u), r = ins.getBoundingClientRect(), w = ins.offsetWidth, h = ins.offsetHeight;
        const lx = q.x - w / 2, ly = q.y + rt.asc - h / 2 - (h - rt.asc - rt.dsc) / 2;
        return { x: r.left + r.width / 2 + lx * cos - ly * sin, y: r.top + r.height / 2 + lx * sin + ly * cos };
      };
      await fly(() => at(0), -48);
      await tween(60 + pts.length * .85, u => { tipAt(at(u)); ins.style.setProperty('--cr', Math.max(0, 1 - (along(pts, u).x + 4) / ins.offsetWidth).toFixed(3)); });
    }

    // the finished look, for marks the pen did not get to
    let hire = document.querySelector('.hire-link');
    const finish = el => {
      if (el.classList.contains('edit')) {
        const st = el.querySelector('.strike'), ins = el.querySelector('.ins');
        if (st) st.style.setProperty('--sx', '1');
        if (ins) { ins.style.setProperty('--cr', '0'); ins.style.opacity = '1'; }
      } else if (el.matches('.co, .tick')) {
        const pa = el.querySelector('path'); pa.style.transition = 'none'; pa.style.strokeDashoffset = '0';
      } else if (el === hire) {
        const pa = el.querySelector('path'); pa.style.strokeDasharray = ''; pa.style.strokeDashoffset = '';
        try { sessionStorage.setItem('hireDrawn', '1'); } catch (e) {}
      } else if (el.matches('.note')) { el.style.clipPath = ''; el.classList.remove('pen-live'); }
      el.classList.add('inked');
      if (el.matches('.co') && el.closest('.hero')) { const st = document.querySelector('.hero .strike'); root.classList.remove('hero-wait'); if (st) st.style.color = ''; }
    };
    const run = async el => {
      if (typeof el === 'function') return el();
      if (el.classList.contains('edit')) await edit(el);
      else if (el.matches('.co, .tick')) await trace(el.querySelector('path'), el.matches('.co') ? 760 : 420);
      else if (el === hire) await trace(el.querySelector('path'), 820);
      else await note(el);
    };
    // The Hire circle is the landing run's sign-off, once a visit
    try { if (sessionStorage.getItem('hireDrawn') === '1') hire = null; } catch (e) {}
    if (hire) {
      const pa = hire.querySelector('path');
      pa.setAttribute('pathLength', '1');
      pa.style.vectorEffect = 'none';
      pa.style.strokeWidth = '2.8';
      pa.style.strokeDasharray = '1 2';
      pa.style.strokeDashoffset = '1';
    }

    // Scroll waits while a locked run plays; a click or a key finishes it at once
    let locked = false;
    const block = e => { if (locked) e.preventDefault(); };
    const skip = () => { if (locked) skipping = true; };
    addEventListener('wheel', block, { passive: false });
    addEventListener('touchmove', block, { passive: false });
    addEventListener('keydown', e => { if (locked) { e.preventDefault(); skip(); } });
    addEventListener('pointerdown', skip);

    // out from the cursor (or the top bar), and back again
    async function emerge(lockedRun) {
      const o = origin();
      if (o.cursor && lockedRun) {
        root.classList.add('pen-cur');           // the pencil becomes the red pen
        await wait(260);
        root.classList.add('pen-nocur');         // and hands over to the pen that writes
      }
      Object.assign(P, { x: o.x, y: o.y, a: 45, s: o.cursor ? CUR : .2, lift: 0 });
      place();
      show(true);
    }
    async function back(lockedRun) {
      const o = origin();
      skipping = false;
      cur = null;
      try { await fly(() => { const q = origin(); return { x: q.x, y: q.y }; }, 45, o.cursor ? CUR : .2); }
      catch (e) { if (e !== ABORT) throw e; }
      show(false);
      if (root.classList.contains('pen-nocur')) {
        root.classList.remove('pen-nocur');      // the red pen cursor again
        await wait(220);
      }
      root.classList.remove('pen-cur');          // and the pencil
    }

    const done = new Set(), tasks = [];
    let running = false, started = false;
    const order = (a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    const untilWet = () => new Promise(r => {
      const mo = new MutationObserver(() => { if (!root.classList.contains('is-dry')) { mo.disconnect(); r(); } });
      mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    });
    function loose(el) {
      if (done.has(el)) return;
      let t = tasks.find(x => !x.locked);
      if (!t) tasks.push(t = { locked: false, els: [] });
      if (!t.els.includes(el)) { t.els.push(el); t.els.sort(order); }
      pump();
    }
    async function pump() {
      if (running || !started) return;
      running = true;
      try {
        while (tasks.length) {
          if (root.classList.contains('is-dry')) await untilWet();
          tasks.sort((a, b) => b.locked - a.locked);
          await sortie(tasks.shift());
          // back to the services ring if its line is still on screen
          const does = document.getElementById('does');
          if (!tasks.length && ring && does && does.dataset.penDone && !gone(does)) {
            const t0 = performance.now();
            while (!tasks.length && performance.now() - t0 < 2200 && !gone(does)) await wait(60);
            if (!tasks.length && !gone(does) && !root.classList.contains('is-dry')) tasks.push({ locked: false, area: does, els: [ring], linger: ring });
          }
        }
      } catch (e) {
        tasks.splice(0).forEach(t => t.els.forEach(el => typeof el !== 'function' && finish(el)));
        document.querySelectorAll('.pen-live').forEach(finish);
        show(false);
        locked = false;
        root.classList.remove('pen-cur', 'pen-nocur');
      }
      running = false;
    }
    async function sortie(t) {
      const els = t.els.filter(el => typeof el === 'function' || !done.has(el));
      if (!els.length && !t.sign && !t.linger) return;
      if (t.locked) locked = true;
      await emerge(t.locked);
      const one = async el => {
        if (typeof el !== 'function') {
          if (done.has(el)) return;
          done.add(el);
          if (skipping || gone(el)) { finish(el); return; }
        }
        cur = typeof el === 'function' ? t.area : el;
        try { await run(el); } catch (e) { if (e !== ABORT) throw e; }
        if (typeof el !== 'function') finish(el);
        cur = null;
      };
      while (els.length) {
        await one(els.shift());
        // a loose run picks up anything else that came into view while the pen was out
        if (!t.locked) { const more = tasks.find(x => !x.locked); if (more) { tasks.splice(tasks.indexOf(more), 1); els.push(...more.els.filter(e => !els.includes(e))); els.sort(order); } }
      }
      if (t.sign && hire && !done.has(hire)) {
        await one(hire);
        // rests in the circle for a moment, then goes home
        if (!skipping) { const y = P.y; try { await tween(420, u => { P.y = y + Math.sin(Math.PI * u) * 3; place(); }); } catch (e) {} }
      }
      if (t.locked) { locked = false; skipping = false; }
      // the services line keeps its ring moving while it stays on screen and nothing else is waiting
      if (t.linger) {
        try {
          for (;;) {
            const t0 = performance.now();
            while (performance.now() - t0 < 2200) { await wait(60); if (tasks.length || gone(t.area) || root.classList.contains('is-dry')) throw ABORT; }
            cur = t.area;
            await t.linger();
            cur = null;
          }
        } catch (e) { if (e !== ABORT) throw e; cur = null; }
      }
      await back(t.locked);
    }

    // Marks in the three locked moments wait for their moment; the rest are written as they come into view
    const areas = [document.querySelector('.hero'), document.getElementById('does'), document.getElementById('hire')].filter(Boolean);
    const inArea = el => areas.find(a => a.contains(el));
    const seen = new IntersectionObserver(entries => {
      entries.forEach(en => {
        const el = en.target;
        if (en.isIntersecting) loose(el);
        else { const t = tasks.find(x => !x.locked && x.els.includes(el)); if (t) { t.els.splice(t.els.indexOf(el), 1); done.add(el); finish(el); seen.unobserve(el); } }
      });
    }, { threshold: .5, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.edit, .co, .note:not(.pencil), .tick').forEach(el => {
      if (el.closest('.clients-run')) el.classList.add('inked');
      else if (!inArea(el)) seen.observe(el);
    });
    let ring = null; // set by the services line: its first ring is part of the locked moment, then it keeps moving
    const moment = area => {
      if (area.dataset.penDone) return;
      area.dataset.penDone = '1';
      const els = [...area.querySelectorAll('.edit, .co, .note:not(.pencil)')].filter(el => !done.has(el) && !el.closest('.clients-run'));
      if (area.id === 'does' && ring) els.unshift(ring);
      tasks.push({ locked: true, area, els, sign: area.classList.contains('hero'), linger: area.id === 'does' ? ring : null });
      pump();
    };
    const big = new IntersectionObserver(entries => entries.forEach(en => {
      if (!started || !en.isIntersecting) return;
      if (en.intersectionRatio >= .55 || en.intersectionRect.height >= innerHeight * .6) { big.unobserve(en.target); moment(en.target); }
    }), { threshold: [0, .25, .4, .55, .7, .85, 1] });

    return {
      start() {
        if (started) return;
        started = true;
        areas.forEach(a => big.observe(a));
        if (!document.querySelector('.hero') && hire) tasks.push({ locked: false, els: [], sign: true });
        pump();
      },
      trace,
      every(el, gap, job) { ring = job; }
    };
  })();

  // Pencil notes (and everything, when there is no pen) ink in as they scroll into view
  const io = (!reduce && 'IntersectionObserver' in window) ? new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('inked'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  document.querySelectorAll(PEN ? '.note.pencil' : '.note:not(.hn), .tick').forEach(el => {
    if (io) io.observe(el); else el.classList.add('inked');
  });
  // pages without the hero edit hand the pen its work straight away
  if (PEN && !document.querySelector('.hero')) PEN.start();

  // Fill-in-the-blanks form: opens WhatsApp (or email) with the sentence ready to send
  const form = document.getElementById('hireForm');
  const blanks = form ? [...form.querySelectorAll('input[data-blank]')] : [];
  if (form) {
  const err = document.getElementById('formErr');
  const fit = input => { input.style.width = (Math.max(input.placeholder.length, input.value.length) + 2) + 'ch'; };
  blanks.forEach(input => {
    fit(input);
    input.addEventListener('input', () => {
      fit(input);
      input.removeAttribute('aria-invalid');
      err.textContent = '';
    });
  });
  function sentence() {
    const v = blanks.map(i => i.value.trim());
    return "Hi, I'm " + v[0] + ' from ' + v[1] + '. We need ' + v[2] + ' by ' + v[3] + '.';
  }
  function ready() {
    const empty = blanks.filter(i => !i.value.trim());
    blanks.forEach(i => { if (empty.includes(i)) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });
    if (!empty.length) { err.textContent = ''; return true; }
    const label = form.querySelector('label[for="' + empty[0].id + '"]');
    err.textContent = 'Fill in "' + (label ? label.textContent : 'every blank') + '" first.';
    empty[0].focus();
    return false;
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (ready()) window.open('https://wa.me/917016227880?text=' + encodeURIComponent(sentence()), '_blank', 'noopener');
  });
  document.getElementById('emailBtn').addEventListener('click', () => {
    if (ready()) location.href = 'mailto:info@thedrytextco.in?subject=' + encodeURIComponent('Hiring the pen') + '&body=' + encodeURIComponent(sentence());
  });

  }

  // Every page has its own address (/work, /services...). A click strikes the heading out
  // first, the way it always did, then the browser loads the next page and slides it up.
  const PATHS = ['/', '/work', '/services', '/about', '/contact'];
  function jumpTo(y, el) {
    const before = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    if (el) el.scrollIntoView(); else window.scrollTo(0, y);
    root.style.scrollBehavior = before;
  }
  const here = document.querySelector('.page');

  // Old links, like thedrytextco.in/#work, still land in the right place
  const oldHash = '/' + decodeURIComponent(location.hash.slice(1));
  if (location.pathname === '/' && PATHS.includes(oldHash) && oldHash !== '/') location.replace(oldHash);

  const badUrl = document.getElementById('badUrl');
  if (badUrl) badUrl.textContent = 'thedrytextco.in' + location.pathname;

  // Arriving: the heading writes itself in
  const arrived = here && here.querySelector('[data-reveal]');
  if (arrived && !reduce && here.dataset.page !== 'home') {
    arrived.animate([{ clipPath: 'inset(-60% 100% -30% 0)' }, { clipPath: 'inset(-60% 0 -30% 0)' }],
      { duration: 560, delay: 120, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  }

  // A heading can run to three lines, so the pen draws one stroke per line, all at once
  function strikeLines(heading) {
    // the strokes are placed against the heading itself, so it has to be their containing block
    if (getComputedStyle(heading).position === 'static') heading.style.position = 'relative';
    const box = heading.getBoundingClientRect(), range = document.createRange(), rows = [];
    range.selectNodeContents(heading);
    [...range.getClientRects()].forEach(r => {
      if (r.width < 6 || r.height < 6) return;
      const row = rows.find(o => Math.abs(o.top - r.top) < r.height * .6);
      if (row) { row.left = Math.min(row.left, r.left); row.right = Math.max(row.right, r.right); }
      else rows.push({ top: r.top, left: r.left, right: r.right, height: r.height });
    });
    return rows.map(row => {
      const line = document.createElement('span');
      line.className = 'pst';
      line.style.left = (row.left - box.left - 5) + 'px';
      line.style.right = 'auto';
      line.style.width = (row.right - row.left + 10) + 'px';
      line.style.top = (row.top - box.top + row.height * .56) + 'px';
      heading.append(line);
      return line;
    });
  }
  // Strike whichever heading you're looking at, not only the one at the top of the page
  function strikeTarget() {
    if (!here) return null;
    const heads = [...here.querySelectorAll('h1, h2')];
    let best = null, bestGap = Infinity;
    heads.forEach(h => {
      const r = h.getBoundingClientRect();
      if (r.width < 1 || r.bottom < 8 || r.top > innerHeight - 40) return;
      const gap = Math.abs(r.top - innerHeight * 0.18);
      if (gap < bestGap) { bestGap = gap; best = h; }
    });
    return best;
  }
  async function strikeThenGo(href) {
    const god = mode === 'god' && window.TDTC_GOD;
    if (god && god.beforeLeave) { try { god.beforeLeave(); } catch (e) {} }
    const heading = strikeTarget();
    if (heading && !reduce) {
      const lines = strikeLines(heading);
      await Promise.race([
        Promise.all(lines.map(l => A(l, [{ scale: '0 1' }, { scale: '1 1' }], { duration: 280, easing: 'cubic-bezier(.65,0,.35,1)' }))),
        wait(400)
      ]);
    }
    location.href = href;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download') || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname) { closeMenu(); return; }
    if (/\.[a-z0-9]{2,4}$/i.test(url.pathname)) return;
    e.preventDefault();
    closeMenu();
    strikeThenGo(url.href);
  });

  // Coming back with the Back button restores the page as it was left: take the strike off and close the menu
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    document.querySelectorAll('.pst').forEach(n => n.remove());
    closeMenu();
  });

  // The hero edit: the strike, then "Cheesy", then the circle around "Co.", then the margin notes one by one
  function playHero() {
    if (root.classList.contains('is-god')) return; // in God mode the pen performs the hero edit
    if (PEN) { PEN.start(); return; } // the red pen makes the edit itself
    root.classList.remove('hero-wait');
    root.classList.add('hero-go');
    const delays = [640, 780, 920, 1060, 1200];
    document.querySelectorAll('.hn').forEach((n, i) => setTimeout(() => n.classList.add('inked'), reduce ? 0 : delays[i] || 3000));
  }

  // Opening (once per visit): two bad drafts of the name get struck out, the right one files itself into the top bar
  async function runIntro() {
    const intro = document.getElementById('intro');
    const nameEl = intro.querySelector('.intro-name'), tx = intro.querySelector('.intro-tx');
    const lbl = intro.querySelector('.intro-lbl'), st = intro.querySelector('.intro-st');
    const brand = document.querySelector('.brand'), fading = [document.getElementById('main'), document.querySelector('.foot')];
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      root.classList.remove('intro');
      [brand, ...fading].forEach(el => el.getAnimations().forEach(a => a.cancel()));
      intro.remove();
      setTimeout(playHero, 150);
    };
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
    intro.addEventListener('click', finish);
    setTimeout(finish, 8000); // never keep the page covered if the animation stalls
    document.addEventListener('keydown', finish, { once: true });
    await Promise.race([document.fonts ? document.fonts.ready : wait(0), wait(1200)]);
    await wait(650);
    for (const [text, label] of [['Dry Text &amp; Co.', 'draft_2'], ['The Dry Text Co.', 'final_final_v3 ✓']]) {
      if (done) return;
      await A(st, [{ scale: '0 1' }, { scale: '1 1' }], { duration: 320, easing: 'cubic-bezier(.65,0,.35,1)' });
      await wait(160);
      await A(nameEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease' });
      tx.innerHTML = text;
      lbl.textContent = label;
      st.getAnimations().forEach(a => a.cancel());
      await A(nameEl, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease' });
      await wait(300);
    }
    if (done) return;
    lbl.style.color = 'var(--red)';
    await wait(420);
    if (done) return;
    nameEl.getAnimations().forEach(a => a.cancel());
    lbl.remove();
    st.remove();
    // The name and the top-bar name share the same font settings, so scaling one onto the other lines up exactly
    const a = nameEl.getBoundingClientRect(), b = brand.getBoundingClientRect();
    intro.style.pointerEvents = 'none';
    A(nameEl, [{ transform: 'none' }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})` }], { duration: 780, easing: 'cubic-bezier(.7,0,.2,1)' });
    A(intro, [{ backgroundColor: 'rgba(251,251,249,1)' }, { backgroundColor: 'rgba(251,251,249,0)' }], { duration: 520, delay: 320, easing: 'ease', fill: 'both' });
    fading.forEach(el => A(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 460, fill: 'both' }));
    await wait(790);
    if (done) return;
    A(brand, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'linear' });
    await A(nameEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'linear' });
    await wait(400);
    finish();
  }
  if (document.getElementById('intro') && root.classList.contains('intro')) runIntro();
  else if (document.querySelector('.hero') && root.classList.contains('hero-wait')) setTimeout(playHero, reduce ? 0 : 300);
  else root.classList.remove('hero-wait');

  // The tagline machine
  const REELS = [
    ['Write bolder.', 'Say less.', 'Sell without shouting.', 'Cut the cliché.', 'Land the first line.', 'Skip the buzzwords.'],
    ['Charge more.', 'Sound like someone.', 'Get read, not skimmed.', 'Win the inbox.', 'Make them screenshot it.', 'Outlive the scroll.'],
    ['Then sleep.', 'Then send it.', 'Then do it again.', 'Then raise your rates.', 'Then thank the pen.', 'Then order chai.']
  ];
  const reels = [...document.querySelectorAll('#reels .reel')], spinBtn = document.getElementById('spinBtn'), tagSend = document.getElementById('tagSend');
  const pick = list => list[Math.floor(Math.random() * list.length)];
  if (spinBtn && tagSend) {
  const settleTag = () => { tagSend.href = 'https://wa.me/917016227880?text=' + encodeURIComponent('Your tagline machine gave me this: ' + reels.map(r => r.textContent).join(' ')); };
  reels.forEach((r, i) => { r.textContent = REELS[i][i]; });
  settleTag();
  spinBtn.addEventListener('click', () => {
    if (reduce) { reels.forEach((r, i) => { r.textContent = pick(REELS[i]); }); settleTag(); return; }
    spinBtn.disabled = true;
    const reelBox = document.getElementById('reels');
    if (reelBox) reelBox.setAttribute('aria-busy', 'true');
    reels.forEach((r, i) => {
      let ticks = 0;
      r.classList.add('spinning');
      const t = setInterval(() => {
        r.textContent = pick(REELS[i]);
        if (++ticks <= 8 + i * 5) return;
        clearInterval(t);
        r.classList.remove('spinning');
        r.animate([{ transform: 'translateY(-6px)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)' });
        if (i === reels.length - 1) { spinBtn.disabled = false; settleTag(); if (reelBox) reelBox.removeAttribute('aria-busy'); }
      }, 70);
    });
  });
  }

  // Who we are: the red pen circles the five things we do, one at a time.
  // Each circle is drawn to its own word's size, so the line stays even; the last one fades as the next is drawn.
  (() => {
    const words = [...document.querySelectorAll('#does .w')];
    if (!words.length) return;
    const NS = 'http://www.w3.org/2000/svg', PX = 6, PY = 4;
    const ringPath = (w, h) => {
      const X = x => (x * w / 100).toFixed(1), Y = y => (y * h / 40).toFixed(1);
      return `M${X(58)} ${Y(3)}C${X(30)} ${Y(0)} ${X(3)} ${Y(6)} ${X(2)} ${Y(20)}C${X(1)} ${Y(33)} ${X(25)} ${Y(38)} ${X(51)} ${Y(37)}` +
             `C${X(77)} ${Y(36)} ${X(98)} ${Y(30)} ${X(98)} ${Y(18)}C${X(98)} ${Y(6)} ${X(76)} ${Y(1)} ${X(46)} ${Y(3)}`;
    };
    // Sized when drawn: Home may have been hidden (and zero-sized) when a ring was last built
    const ring = w => {
      const W = w.offsetWidth + PX * 2, H = w.offsetHeight + PY * 2;
      if (w._ring && w._ring.W === W && w._ring.H === H) return w._ring;
      if (w._ring) w._ring.svg.remove();
      const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
      svg.setAttribute('class', 'pen-ring');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('width', W);
      svg.setAttribute('height', H);
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.style.left = -PX + 'px';
      svg.style.top = -PY + 'px';
      path.setAttribute('d', ringPath(W, H));
      svg.appendChild(path);
      w.appendChild(svg);
      const L = path.getTotalLength();
      path.style.strokeDasharray = L + ' ' + 2 * L;
      path.style.strokeDashoffset = L;
      return (w._ring = { svg, path, L, W, H });
    };
    let cur = -1;
    function circle(i, animate) {
      const next = words[i];
      if (!next.offsetWidth) return;
      const prev = words[cur];
      if (prev && prev !== next && prev._ring) {
        const r = prev._ring;
        if (animate) {
          const fade = r.svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
          fade.finished.then(() => { r.path.style.strokeDashoffset = r.L; fade.cancel(); }).catch(() => {});
        } else r.path.style.strokeDashoffset = r.L;
      }
      const { path, L } = ring(next);
      path.style.strokeDashoffset = 0;
      if (animate) path.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)' });
      cur = i;
    }
    // with the red pen, the pen draws each ring itself while the line is on screen
    const penRing = async i => {
      const next = words[i], prev = words[cur];
      if (!next.offsetWidth) return;
      const { path, L } = ring(next);
      path.style.strokeDashoffset = L;
      if (prev && prev !== next && prev._ring) { const r = prev._ring, fade = r.svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }); fade.finished.then(() => { r.path.style.strokeDashoffset = r.L; fade.cancel(); }).catch(() => {}); }
      cur = i;
      await PEN.trace(path, 720, u => { path.style.strokeDashoffset = L * (1 - u); });
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      if (PEN) { let n = -1; PEN.every(document.getElementById('does'), 2400, () => penRing(n = (n + 1) % words.length)); return; }
      if (!root.classList.contains('is-god')) circle(0, !reduce);
      if (!reduce) setInterval(() => {
        if (document.hidden || root.classList.contains('is-dry') || root.classList.contains('is-god')) return;
        circle((cur + 1) % words.length, true);
      }, 2000);
      let t;
      addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (cur >= 0) circle(cur, false); }, 150); });
    });
  })();

  // Work: the long chapters are an index with the piece open beside it. Switching lifts the open one
  // away, slides the next one in and writes its title in.
  const two = n => String(n).padStart(2, '0');
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  function deck(listId, readId, items, nextLabel) {
    const list = document.getElementById(listId), read = document.getElementById(readId);
    if (!list || !read || !items.length) return;
    let at = -1, swap = null;
    items.forEach((it, i) => {
      const b = make('button', 'ob-item');
      b.type = 'button';
      b.tabIndex = i ? -1 : 0;
      b.append(make('span', 'ob-no', it.label), make('span', 'ob-sub', it.title));
      b.addEventListener('click', () => open(i));
      list.append(b);
    });
    function fill(i) {
      const it = items[i], h = make('h3', '', it.title), nav = make('div', 'ob-nav');
      const prev = make('button', 'ghost', '\u2190 Previous'), next = make('button', 'btn', nextLabel);
      prev.type = next.type = 'button';
      prev.addEventListener('click', () => open(at - 1));
      next.addEventListener('click', () => open(at + 1));
      nav.append(make('span', '', two(i + 1) + ' / ' + items.length), prev, next);
      read.textContent = '';
      read.append(make('p', 'ob-to', it.meta), h, make('p', 'ob-body', it.body));
      if (it.subs && it.subs.length) {
        const alt = make('div', 'ob-alt'), ul = make('ul');
        it.subs.forEach(t => ul.append(make('li', '', t)));
        alt.append(make('p', '', 'Other subject lines written for this one'), ul);
        read.append(alt);
      }
      read.append(nav);
      read.scrollTop = 0;
      return h;
    }
    async function open(i) {
      i = (i + items.length) % items.length;
      if (i === at) return;
      const first = at < 0;
      at = i;
      [...list.children].forEach((b, j) => { b.setAttribute('aria-current', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
      const row = list.children[i];
      list.scrollTo({ top: row.offsetTop - list.clientHeight / 2 + row.offsetHeight / 2, behavior: first || reduce ? 'auto' : 'smooth' });
      if (first || reduce) { fill(i); return; }
      const token = swap = {};
      await Promise.race([A(read, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 150, easing: 'ease-in' }), wait(300)]);
      if (token !== swap) return;
      read.getAnimations().forEach(a => a.cancel());
      const h = fill(i);
      read.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
      h.animate([{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0 -20% 0)' }], { duration: 560, delay: 90, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    }
    list.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      open(at + (e.key === 'ArrowDown' ? 1 : -1));
      list.children[at].focus();
    });
    open(0);
  }
  const readData = id => { const el = document.getElementById(id); return el ? JSON.parse(el.textContent) : null; };
  const WORK = readData('workData') || {}, MAILS = readData('mailData') || [];
  deck('liList', 'liRead', WORK.linkedin || [], 'Next post \u2192');
  deck('orList', 'orRead', WORK.outreach || [], 'Next mail \u2192');
  deck('obList', 'obRead', MAILS.map(m => ({
    label: 'Dry Text #' + two(m.n) + ' \u00b7 ' + m.to,
    meta: 'DRY TEXT #' + two(m.n) + '  \u00b7  TO ' + m.to.toUpperCase(),
    title: m.subject,
    body: m.body
  })), 'Next mail \u2192');

  // Visitors' own comments, in blue, between our red notes. They're kept in this browser only,
  // and can be downloaded as a PDF or sent over WhatsApp.
  const NOTES_KEY = 'dtc-notes';
  let myNotes = (() => { try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); } catch (e) { return {}; } })();
  const saveNotes = () => { try { localStorage.setItem(NOTES_KEY, JSON.stringify(myNotes)); } catch (e) {} };
  const PAGE_NAMES = { home: 'Home', work: 'Work', services: 'Services', about: 'About', contact: 'Contact' };
  const slots = [];
  document.querySelectorAll('.page').forEach(page => {
    const name = page.dataset.page;
    if (name === 'missing') return;
    page.querySelectorAll(':scope > .book > .page-head, :scope > .book > .hero > .row:last-child, :scope > .book > section.sec > .row:first-of-type').forEach((row, k) => {
      let stack = row.querySelector(':scope > .note-stack');
      if (!stack) {
        stack = make('div', 'note-stack');
        const note = row.querySelector(':scope > .note');
        if (note) { note.before(stack); stack.append(note); } else row.append(stack);
      }
      const heading = row.closest('.hero') ? null : (row.querySelector('.eyebrow') || row.querySelector('h1, h2'));
      const slot = make('div', 'slot');
      slot.dataset.key = name + ':' + (row.closest('section[id]') ? row.closest('section[id]').id : k);
      const pageLabel = PAGE_NAMES[name] || (page.querySelector('.page-head .eyebrow') || page.querySelector('h1') || {}).textContent || 'Page';
      slot.dataset.label = pageLabel.trim() + ' · ' + (heading ? heading.textContent.trim() : 'Top of the page');
      stack.append(slot);
      slots.push(slot);
    });
  });
  const dock = document.getElementById('dock'), dockMenu = document.getElementById('dockMenu'), dockBtn = document.getElementById('dockBtn');
  const writtenNotes = () => slots.map(sl => ({ where: sl.dataset.label, text: (myNotes[sl.dataset.key] || '').trim() })).filter(n => n.text);
  function updateDock() {
    const all = writtenNotes();
    dock.hidden = !all.length;
    if (!all.length) { dockMenu.hidden = true; dockBtn.setAttribute('aria-expanded', 'false'); }
    document.getElementById('dockCount').textContent = all.length + (all.length === 1 ? ' comment' : ' comments');
    document.getElementById('notesSend').href = 'https://wa.me/917016227880?text=' + encodeURIComponent('My comments on your site:\n\n' + all.map(n => '• ' + n.where + ': ' + n.text).join('\n'));
  }
  function renderSlot(slot) {
    const key = slot.dataset.key, text = (myNotes[key] || '').trim();
    slot.textContent = '';
    if (!text) {
      const add = make('button', 'add', '✎ add a comment');
      add.type = 'button';
      add.setAttribute('aria-label', 'Add a comment: ' + slot.dataset.label);
      add.addEventListener('click', () => editSlot(slot));
      slot.append(add);
      return;
    }
    const mine = make('p', 'mine', text);
    mine.title = 'Click to edit';
    mine.addEventListener('click', () => editSlot(slot));
    const del = make('button', 'del', '×');
    del.type = 'button';
    del.setAttribute('aria-label', 'Delete this note');
    del.addEventListener('click', e => { e.stopPropagation(); delete myNotes[key]; saveNotes(); renderSlot(slot); updateDock(); });
    mine.append(del);
    slot.append(mine);
  }
  function editSlot(slot) {
    const key = slot.dataset.key, was = myNotes[key] || '';
    slot.textContent = '';
    const ta = make('textarea');
    ta.value = was;
    ta.rows = 1;
    ta.setAttribute('aria-label', 'Your comment: ' + slot.dataset.label);
    const grow = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
    // Saved as they type too, so closing the tab mid-note loses nothing
    ta.addEventListener('input', () => {
      grow();
      const v = ta.value.trim();
      if (v) myNotes[key] = v; else delete myNotes[key];
      saveNotes();
      updateDock();
    });
    ta.addEventListener('keydown', e => { if (e.key === 'Escape') { ta.value = was; ta.dispatchEvent(new Event('input')); ta.blur(); } });
    ta.addEventListener('blur', () => {
      const v = ta.value.trim();
      if (v) myNotes[key] = v; else delete myNotes[key];
      saveNotes();
      renderSlot(slot);
      updateDock();
    });
    slot.append(ta);
    grow();
    ta.focus();
  }
  function loadPdfMaker() {
    if (window.jspdf) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      tag.onload = resolve;
      tag.onerror = reject;
      document.head.append(tag);
    });
  }
  async function downloadNotes() {
    try { await loadPdfMaker(); } catch (e) { toast("Couldn't load the PDF maker. Check your connection and try again."); return; }
    const doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4' });
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 56, textW = W - M - 170;
    const marginLine = () => { doc.setDrawColor(242, 184, 184); doc.setLineWidth(1.2); doc.line(W - 140, 36, W - 140, H - 36); };
    const small = () => { doc.setFont('courier', 'normal'); doc.setFontSize(9); doc.setTextColor(119, 118, 122); };
    marginLine();
    doc.setFont('times', 'normal');
    doc.setFontSize(24);
    doc.setTextColor(22, 22, 26);
    doc.text('Comments on thedrytextco.in', M, 92);
    small();
    doc.text(new Date().toLocaleString(), M, 112);
    let y = 152;
    writtenNotes().forEach(n => {
      if (y > H - 110) { doc.addPage(); marginLine(); y = 80; }
      small();
      doc.text(n.where.toUpperCase(), M, y);
      y += 17;
      doc.setFont('times', 'normal');
      doc.setFontSize(14);
      doc.setTextColor(47, 91, 211);
      doc.splitTextToSize(n.text, textW).forEach(line => {
        if (y > H - 70) { doc.addPage(); marginLine(); y = 80; }
        doc.text(line, M, y);
        y += 19;
      });
      y += 20;
    });
    small();
    doc.text('Written by you. We just held the pen.', M, H - 48);
    doc.save('my-comments-the-dry-text-co.pdf');
  }
  dockBtn.addEventListener('click', () => {
    const open = dockMenu.hidden;
    dockMenu.hidden = !open;
    dockBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  const closeDock = () => { dockMenu.hidden = true; dockBtn.setAttribute('aria-expanded', 'false'); };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !dockMenu.hidden) { closeDock(); dockBtn.focus(); }
  });
  document.addEventListener('pointerdown', e => {
    if (!dockMenu.hidden && !dockMenu.contains(e.target) && !dockBtn.contains(e.target)) closeDock();
  });
  document.getElementById('notesPdf').addEventListener('click', downloadNotes);
  document.getElementById('notesClear').addEventListener('click', () => {
    myNotes = {};
    saveNotes();
    slots.forEach(renderSlot);
    updateDock();
    toast('Comments cleared.');
  });
  slots.forEach(renderSlot);
  updateDock();

  document.getElementById('yr').textContent = new Date().getFullYear();
  window.__inkReady = true;
})();
