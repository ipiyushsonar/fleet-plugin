// Injected by check.mjs into one 1440px frame. Operates every control, then reports which visuals responded and which controls did nothing.
// A visual is a [data-visual], figure, article or section that draws at least three marks (two in a [data-visual]): SVG shapes, a canvas, or elements sized by inline styles.
// It counts as interactive when operating a control or a mark changes its DOM. CSS-only :hover effects and <title> tooltips don't count.
// Every slide of a deck is shown at once: drawings on later slides have to be reachable.
document.head.append(Object.assign(document.createElement('style'), { textContent: '.slide.slide.slide { display:block !important; visibility:visible !important; }' }));
addEventListener('load', async () => {
  const de = document.documentElement, BLOCK = '[data-visual], figure, article, section';
  // Operated for their effect on a visual, but never reported as dead: ticking a box or typing is already a visible change.
  const FIELD = 'input[type="checkbox"], input[type="radio"]:not(.nav-radio), input[type="text"], input[type="search"], input[type="number"], input:not([type])';
  const CONTROL = `button, select, input[type="range"], input[type="button"], [role="button"], [role="tab"], [role="slider"], a[onclick], ${FIELD}`;
  const visible = e => e.isConnected && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const text = e => (e.getAttribute('aria-label') || e.textContent || (e.type === 'button' && e.value) || e.id || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 40);
  const tick = (ms = 60) => new Promise(r => setTimeout(r, ms));

  // Effects that leave no DOM change, and calls that would block or leave the page.
  let side = false;
  const mark = () => { side = true; };
  const stub = (o, k, v) => { try { Object.defineProperty(o, k, { value: v, configurable: true, writable: true }); } catch {} };
  stub(navigator, 'clipboard', { writeText: async () => mark(), write: async () => mark() });
  stub(document, 'execCommand', () => { mark(); return true; });
  for (const k of ['alert', 'confirm', 'prompt', 'print', 'open']) stub(window, k, mark);
  for (const k of ['scrollTo', 'scrollBy']) stub(window, k, mark);
  for (const k of ['scrollIntoView', 'scrollTo', 'scrollBy']) stub(Element.prototype, k, mark);
  stub(HTMLAnchorElement.prototype, 'click', mark);
  addEventListener('hashchange', mark);
  addEventListener('submit', e => e.preventDefault(), true);
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (a && !a.getAttribute('href').startsWith('#')) { e.preventDefault(); mark(); } });

  const SHAPES = 'rect, circle, ellipse, path, line, polyline, polygon';
  const GEOMETRY = /(?:^|;)\s*(?:width|height|left|right|top|bottom|flex|flex-grow|flex-basis|grid-column|grid-row|grid-area|transform|--[\w-]+)\s*:[^;]*\d/i;
  const blocks = new Map();   // element -> { marks, live }
  const collect = () => {
    const found = new Map(), add = (e, n) => { const b = e.closest(BLOCK) || e.parentElement; found.set(b, (found.get(b) || 0) + n); };
    for (const s of document.querySelectorAll('svg')) if (visible(s) && s.getBoundingClientRect().width >= 120) add(s, [...s.querySelectorAll(SHAPES)].filter(x => !x.closest('defs, marker')).length);
    for (const c of document.querySelectorAll('canvas')) if (visible(c) && c.clientWidth >= 120) add(c, 3);
    for (const e of document.querySelectorAll('[style]')) if (!e.closest('svg') && !e.matches('table, colgroup, col, tr, th, td') && GEOMETRY.test(e.getAttribute('style')) && visible(e)) add(e, 1);
    for (const e of document.querySelectorAll('[data-mark]')) if (visible(e)) add(e, 1);
    for (const [b, n] of found) if (n >= (b.dataset?.visual ? 2 : 3) && !blocks.has(b)) blocks.set(b, { live: false });
  };

  const STATE = /^(aria-(pressed|selected|current|checked|expanded)|class|tabindex|disabled|value|data-state)$/;
  // While the driver waits, records go to the callback instead of takeRecords(), so keep both.
  let late = [];
  const obs = new MutationObserver(r => late.push(...r)), take = () => { const all = [...late, ...obs.takeRecords()]; late = []; return all; };
  obs.observe(de, { subtree: true, childList: true, attributes: true, characterData: true });
  let pending = [];
  // Nodes that change on their own, such as a clock. They only count for a control in the same block, which may steer them.
  const ambient = new Set(), blockOf = e => (e.nodeType === 1 ? e : e.parentElement)?.closest(BLOCK);
  // A control changing only its own state, or its siblings' pressed state, has no effect on the content.
  const effects = (records, el) => records.filter(m => {
    if (ambient.has(m.target) && (blocks.has(el) || !blockOf(el) || blockOf(el) !== blockOf(m.target))) return false;
    if (blocks.has(el)) return true;   // operating the marks of a whole drawing
    if (m.type !== 'attributes') return !el.contains(m.target);
    return m.target !== el && !(m.target.matches(CONTROL) && STATE.test(m.attributeName));
  });
  const canvases = () => [...document.querySelectorAll('canvas')].map(c => { try { return c.toDataURL(); } catch { return ''; } });

  const operate = async (el, act) => {
    side = false; take();
    const shown = document.body.innerText, drawn = canvases();
    try { act(el); } catch {}
    pending = effects(take(), el);
    if (!pending.length && !side) { await tick(); pending = effects(take(), el); }
    const redrawn = [...document.querySelectorAll('canvas')].filter((c, i) => { try { return c.toDataURL() !== drawn[i]; } catch { return false; } });
    for (const [b, state] of blocks) if (pending.some(m => m.target.tagName !== 'DETAILS' && b.contains(m.target)) || redrawn.some(c => b.contains(c))) state.live = true;
    return pending.length > 0 || side || redrawn.length > 0 || (!ambient.size && document.body.innerText !== shown);
  };
  const use = el => {
    if (el.tagName === 'SELECT') { const i = [...el.options].findIndex((o, n) => n !== el.selectedIndex && !o.disabled); if (i >= 0) el.selectedIndex = i; }
    else if (el.type === 'range') el.value = el.value === el.max ? el.min : (el.max || 100);
    else if (el.matches(FIELD) && !/checkbox|radio/.test(el.type)) el.value = el.type === 'number' ? +el.value + 1 : el.value + 'e';
    else return el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const inspect = el => {
    for (const t of ['pointerover', 'mouseover', 'mousemove', 'click']) el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true }));
    for (const t of ['pointerenter', 'mouseenter']) el.dispatchEvent(new MouseEvent(t));
    el.dispatchEvent(new FocusEvent('focus')); el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  };

  // Two passes, forwards then backwards: an already selected chip or a Prev button on step 1 does nothing the first time.
  const keyed = () => { const n = {}; return [...document.querySelectorAll(CONTROL)].map(el => { const t = text(el); n[t] = (n[t] || 0) + 1; return { el, key: `${t}|${n[t]}` }; }); };
  const outcome = new Map(), skipped = new Set();
  const drive = async () => {
    // Up to 60 controls per block, so a very large grid can't use up the browser's time. check.mjs reports the ones left out.
    const seen = new Map(), few = c => { const b = c.el.closest(BLOCK) || document.body, n = (seen.get(b) || 0) + 1; seen.set(b, n); if (n > 60) skipped.add(c.key); return n <= 60; };
    const list = keyed().filter(c => visible(c.el) && few(c));
    for (const order of [list, [...list].reverse()]) for (const c of order) {
      const el = c.el.isConnected ? c.el : keyed().find(k => k.key === c.key)?.el;
      if (!el || !visible(el) || el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
      outcome.set(c.key, (await operate(el, use)) || outcome.get(c.key) || false);
      collect();
    }
    for (const [b, state] of blocks) {
      if (state.live || !visible(b)) continue;
      // All marks in one go: what matters is whether the drawing responds, not which mark did it.
      const marks = [...b.querySelectorAll('[tabindex], [data-mark], [onclick], [style], canvas, svg, svg *')].filter(visible).slice(0, 400);
      await operate(b, () => marks.forEach(m => { try { inspect(m); } catch {} }));
    }
  };

  document.querySelectorAll('details').forEach(d => { d.open = true; });
  await tick(100); take(); await tick(1200);
  for (const m of take()) ambient.add(m.target);
  const radios = [...document.querySelectorAll('.nav-radio')];
  for (const r of radios.length ? radios : [null]) { if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } collect(); await drive(); }
  // "Expand all" has nothing to do while every <details> is open: give controls that did nothing a try with them closed.
  const isDead = c => outcome.get(c.key) === false && !c.el.matches(FIELD), all = [...document.querySelectorAll('details')];
  if (all.length) for (const c of keyed().filter(isDead)) { all.forEach(d => { d.open = false; }); outcome.set(c.key, await operate(c.el, use)); }
  const dead = keyed().filter(isDead);

  const label = b => (b.dataset.visual || b.querySelector('figcaption, h2, h3')?.textContent || b.id || b.className || b.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 50);
  const names = live => [...blocks].filter(([, s]) => s.live === live).map(([b]) => label(b));
  parent.postMessage(JSON.stringify({ drive: true, live: names(true), still: names(false), controls: outcome.size, skipped: [...skipped].filter(k => !outcome.has(k)).length, dead: dead.map(c => text(c.el)), broken: [...document.querySelectorAll('[data-error]')].map(f => `${label(f)}: ${f.dataset.error}`) }), '*');
});
