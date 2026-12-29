// Injected by check.mjs into one 1440px frame. Operates every control, then reports which visuals responded and which controls did nothing.
// A visual is a [data-visual], figure, article or section that draws at least three marks (two in a [data-visual]): SVG shapes, a canvas, or elements sized by inline styles.
// It counts as interactive when operating a control or a mark changes its DOM. CSS-only :hover effects and <title> tooltips don't count.
// Every slide of a deck is shown at once: drawings on later slides have to be reachable.
document.head.append(Object.assign(document.createElement('style'), { textContent: '.slide.slide.slide { display:block !important; visibility:visible !important; }' }));
addEventListener('load', async () => {
  const de = document.documentElement, BLOCK = '[data-visual], figure, article, section';
  // Operated for their effect on a visual, but never reported as dead: ticking a box or typing is already a visible change.
  const FIELD = 'input[type="checkbox"], input[type="radio"]:not(.nav-radio), input[type="text"], input[type="search"], input[type="number"], input:not([type]), textarea';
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
  const effects = (records, el, home) => records.filter(m => {
    if (ambient.has(m.target) && (blocks.has(el) || !home || home !== blockOf(m.target))) return false;
    if (blocks.has(el)) return true;   // operating the marks of a whole drawing
    if (m.type !== 'attributes') return !el.contains(m.target);
    return m.target !== el && !(m.target.matches(CONTROL) && STATE.test(m.attributeName));
  });
  const canvases = () => [...document.querySelectorAll('canvas')].map(c => { try { return c.toDataURL(); } catch { return ''; } });

  const operate = async (el, act) => {
    side = false; take();
    const shown = document.body.innerText, drawn = canvases(), home = blockOf(el);   // before acting: a click can redraw the control itself
    try { act(el); } catch {}
    pending = effects(take(), el, home);
    if (!pending.length && !side) { await tick(); pending = effects(take(), el, home); }
    const redrawn = [...document.querySelectorAll('canvas')].filter((c, i) => { try { return c.toDataURL() !== drawn[i]; } catch { return false; } });
    for (const [b, state] of blocks) if (pending.some(m => m.target.tagName !== 'DETAILS' && b.contains(m.target)) || redrawn.some(c => b.contains(c))) state.live = true;
    return pending.length > 0 || side || redrawn.length > 0 || (!ambient.size && document.body.innerText !== shown);
  };
  const typed = el => el.matches(FIELD) && !/checkbox|radio/.test(el.type);
  const changed = el => { for (const t of ['input', 'change']) el.dispatchEvent(new Event(t, { bubbles: true })); };
  // A select moves on to its next option each time. A slider goes to one end, then the other, then along in tenths.
  const use = (el, time) => {
    if (el.tagName === 'SELECT') { const o = [...el.options], i = o.findIndex((x, n) => n > el.selectedIndex && !x.disabled); el.selectedIndex = i >= 0 ? i : o.findIndex(x => !x.disabled); }
    else if (el.type === 'range') { const min = +el.min || 0, max = +(el.max || 100); el.value = +el.value >= max ? min : time < 3 ? max : +el.value + Math.max(+el.step || 1, (max - min) / 10); }
    else if (typed(el)) el.value = el.type === 'number' ? +el.value + 1 : el.value + 'e';
    else return el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    changed(el);
  };
  const inspect = el => {
    for (const t of ['pointerover', 'mouseover', 'mousemove', 'click']) el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true }));
    for (const t of ['pointerenter', 'mouseenter']) el.dispatchEvent(new MouseEvent(t));
    el.dispatchEvent(new FocusEvent('focus')); el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  };

  // An element keeps the key it was first seen with, so a button whose label changes is still the same control. A redrawn one is found by label and position.
  const keys = new WeakMap(), holder = new Map();
  const name = (el, key) => { keys.set(el, key); holder.set(key, el); };
  const keyed = () => { const n = {}; return [...document.querySelectorAll(CONTROL)].map(el => {
    const t = text(el); let i = n[t] = (n[t] || 0) + 1;
    if (!keys.has(el)) { while (holder.get(`${t}|${i}`)?.isConnected) i++; name(el, `${t}|${i}`); }
    return { el, key: keys.get(el) };
  }); };
  const current = c => c.el.isConnected ? c.el : keyed().find(k => k.key === c.key)?.el;
  const usable = el => visible(el) && !el.disabled && el.getAttribute('aria-disabled') !== 'true';
  const outcome = new Map(), tries = new Map(), inspected = new Set(), shown = new WeakSet();
  // Up to 60 controls per block, so a very large grid can't use up the browser's time. check.mjs reports the ones left out.
  let admitted = new Map();
  const admit = c => { const b = c.el.closest(BLOCK) || document.body, s = admitted.get(b) || new Set(); admitted.set(b, s); return s.has(c.key) || (s.size < 60 && !!s.add(c.key)); };
  const probeMarks = async b => {
    inspected.add(b);
    // All marks in one go: what matters is whether the drawing responds, not which mark did it.
    const marks = [...b.querySelectorAll('[tabindex], [data-mark], [onclick], [style], canvas, svg, svg *')].filter(visible).slice(0, 400);
    await operate(b, () => marks.forEach(m => { try { inspect(m); } catch {} }));
  };

  // Steps and panels: a control can bring others into view. Looking for them costs a scan of the page per press, so it has a limit; the controls in view from the start don't.
  let extra = 1500;
  const room = () => extra > 0 && performance.now() < 15000 && document.querySelectorAll(CONTROL).length <= 1000;
  const note = () => { for (const b of document.querySelectorAll(BLOCK)) if (visible(b)) shown.add(b); };
  const unreached = () => keyed().some(c => !outcome.has(c.key) && !usable(c.el)) || [...document.querySelectorAll(BLOCK)].some(b => !shown.has(b) && !visible(b));
  // Text left in a search box would filter away the controls still to be tried.
  const original = new Map();
  const restore = list => { for (const c of list) if (original.has(c.key)) { const el = current(c); if (el && el.value !== original.get(c.key)) { el.value = original.get(c.key); changed(el); } original.delete(c.key); } };
  // "All" and "Reset" can undo the same thing, so the second one has nothing left to do: use a working neighbour, then try again.
  const recheck = async list => {
    const isIdle = k => outcome.get(k.key) === false && !k.el.matches(FIELD), row = k => current(k)?.parentElement;
    for (const k of list.filter(isIdle)) for (const m of list.filter(m => outcome.get(m.key) && row(m) && row(m) === row(k)).slice(0, 5)) if (isIdle(k) && room()) { extra -= 2; await press(m); await press(k); }
  };
  // Operates one control, then whatever it brought into view, before another control hides that again.
  const press = async c => {
    const el = current(c);
    if (!el || !usable(el)) return;
    const look = room(), before = look && new Set(keyed().filter(k => usable(k.el)).map(k => k.el)), drawn = look && new Set([...blocks.keys()].filter(visible));
    if (typed(el) && !original.has(c.key)) original.set(c.key, el.value);
    const time = (tries.get(c.key) || 0) + 1, plain = text(el).replace(/\d+/g, '#');
    tries.set(c.key, time);
    outcome.set(c.key, (await operate(el, e => use(e, time))) || outcome.get(c.key) || false);
    collect();
    if (!look) return;
    note();
    // "Count 1" redrawn as "Count 2" is the same control.
    if (!current(c)) { const again = keyed().find(k => !before.has(k.el) && text(k.el).replace(/\d+/g, '#') === plain); if (again) name(again.el, c.key); }
    const revealed = keyed().filter(k => !before.has(k.el) && usable(k.el)), fresh = revealed.filter(k => !outcome.get(k.key) && (tries.get(k.key) || 0) < 4 && admit(k));
    const drawings = [...blocks.keys()].filter(b => !drawn.has(b) && visible(b));
    for (const order of [fresh, [...fresh].reverse()]) {
      for (const k of order) if (room()) { extra--; await press(k); }
      restore(fresh);
    }
    await recheck(fresh);
    for (const b of drawings) if (!blocks.get(b).live && !inspected.has(b) && visible(b)) await probeMarks(b);
    // Press it again to close what it opened, to move on to the next step, or to get back controls that it hid before they were tried.
    if (time < 4 && room() && (revealed.some(k => usable(k.el)) || [...before].some(e => e.isConnected && !usable(e) && !outcome.has(keys.get(e))))) { extra--; await press(c); }
  };
  // Two passes, forwards then backwards: an already selected chip or a Prev button on step 1 does nothing the first time.
  const drive = async () => {
    admitted = new Map();
    const list = keyed().filter(c => visible(c.el) && admit(c));
    for (const order of [list, [...list].reverse()]) { for (const c of order) await press(c); restore(list); }
    await recheck(list);
    for (const [b, state] of blocks) if (!state.live && visible(b)) await probeMarks(b);
  };
  // Two presses of Next reach step 3. While something hasn't been in view, press each control until the page repeats itself.
  const goOn = async () => {
    for (const c of keyed().filter(k => outcome.get(k.key) && !k.el.matches(FIELD))) {
      const states = new Set([document.body.innerText]);
      for (let n = 0; n < 20 && room() && unreached(); n++) {
        extra--; await press(c);
        const state = document.body.innerText;
        if (states.has(state)) break;
        states.add(state);
      }
    }
  };

  document.querySelectorAll('details').forEach(d => { d.open = true; });
  await tick(100); take(); await tick(1200);
  for (const m of take()) ambient.add(m.target);
  const radios = [...document.querySelectorAll('.nav-radio')];
  const views = async run => { for (const r of radios.length ? radios : [null]) { if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } collect(); note(); await run(); } };
  await views(drive);
  // "Expand all" has nothing to do while every <details> is open: give controls that did nothing a try with them closed.
  const isDead = c => outcome.get(c.key) === false && !c.el.matches(FIELD), all = [...document.querySelectorAll('details')];
  if (all.length) for (const c of keyed().filter(isDead)) { all.forEach(d => { d.open = false; }); outcome.set(c.key, await operate(c.el, use)); }
  // Last, because pressing Delete again and again removes other controls: the ones already found dead stay on the list.
  const early = keyed().filter(isDead);
  if (room() && unreached()) { all.forEach(d => { d.open = true; }); await views(goOn); }
  const dead = [...new Map([...early, ...keyed()].filter(isDead).map(c => [c.key, c])).values()], untested = keyed().filter(c => !outcome.has(c.key));

  const label = b => (b.dataset.visual || b.querySelector('figcaption, h2, h3')?.textContent || b.id || b.className || b.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 50);
  const names = live => [...blocks].filter(([, s]) => s.live === live).map(([b]) => label(b));
  parent.postMessage(JSON.stringify({ drive: true, live: names(true), still: names(false), controls: outcome.size, untested: untested.map(c => text(c.el)), dead: dead.map(c => text(c.el)), broken: [...document.querySelectorAll('[data-error]')].map(f => `${label(f)}: ${f.dataset.error}`) }), '*');
});
