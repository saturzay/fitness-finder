const tz = 'America/Los_Angeles';
const state = { tab: 'all', day: null, level: 'all', type: 'all', data: null };
const dayKey = (iso) => new Date(iso).toLocaleDateString('en-CA', { timeZone: tz });
const fmtTime = (iso) => new Date(iso).toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' });
const mins = (c) => (c.end ? Math.round((new Date(c.end) - new Date(c.start)) / 60000) + ' min' : '');
const $ = (id) => document.getElementById(id);

function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  for (const k of kids) if (k != null && k !== '') n.append(k);
  return n;
}
function toggle(label, on, onclick, extra = {}) {
  const b = el('button', { type: 'button', onclick, ...extra }, ...(Array.isArray(label) ? label : [label]));
  b.setAttribute('aria-pressed', String(on));
  return b;
}
function nextDays(n) {
  const today = new Date();
  return Array.from({ length: n }, (_, i) => dayKey(new Date(today.getTime() + i * 86400000).toISOString()));
}

function render() {
  const { data } = state;
  const venues = new Map(data.venues.map((v) => [v.id, v]));
  const days = nextDays(7);
  if (!days.includes(state.day)) state.day = days[0];
  $('subtitle').textContent = `Within ${data.maxDriveMinutes.studio} min of ${data.origin} · Yoga hidden`;
  $('sample').hidden = !data.classes.some((c) => c.sample);

  $('tabs').replaceChildren(
    toggle('All', state.tab === 'all', () => { state.tab = 'all'; render(); }),
    ...data.venues.map((v) => toggle(v.short, state.tab === v.id, () => { state.tab = v.id; render(); })));

  const studio = venues.get(state.tab);
  $('studio').hidden = !studio;
  if (studio) {
    $('studio').className = 'card';
    $('studio').replaceChildren(
      el('div', { className: 'row' }, el('h2', { textContent: studio.name }),
        el('span', { className: 'muted', textContent: studio.driveMinutes != null ? `~${studio.driveMinutes} min drive` : 'Drive time unknown' })),
      el('div', { className: 'addr', textContent: studio.address }),
      studio.rating != null ? el('div', { className: 'rate' }, el('b', { textContent: `★ ${studio.rating.toFixed(1)}` }),
        el('span', { className: 'muted', textContent: ` on ClassPass · ${studio.ratingCount} ratings` })) : '',
      el('div', { className: 'links' },
        studio.scheduleUrl ? el('a', { href: studio.scheduleUrl, target: '_blank', rel: 'noopener', textContent: 'Studio schedule' }) : '',
        studio.reviewsUrl ? el('a', { href: studio.reviewsUrl, target: '_blank', rel: 'noopener', textContent: 'See reviews on ClassPass' }) : ''));
  }

  $('days').replaceChildren(...days.map((d) => {
    const date = new Date(d + 'T12:00:00');
    return toggle([el('span', { className: 'dow', textContent: date.toLocaleDateString('en-US', { weekday: 'short' }) }),
      el('span', { className: 'num', textContent: String(date.getDate()) })], d === state.day, () => { state.day = d; render(); });
  }));

  $('levels').replaceChildren(...[['all', 'All'], ['exercise', 'Exercise'], ['chill', 'Chill / restore']]
    .map(([k, label]) => toggle(label, state.level === k, () => { state.level = k; render(); })));

  $('types').replaceChildren(...[['all', 'All types'], ['cycle', 'Cycle'], ['dance', 'Dance']]
    .map(([k, label]) => toggle(label, state.type === k, () => { state.type = k; render(); })));

  const shown = data.classes.filter((c) => (state.type === 'all' || (c.types || []).includes(state.type)) && dayKey(c.start) === state.day &&
    (state.tab === 'all' || c.venueId === state.tab) && (state.level === 'all' || c.intensity === state.level));
  if (!shown.length) { $('list').replaceChildren(el('p', { className: 'empty', textContent: 'No classes match. Try another day or intensity.' })); return; }
  $('list').replaceChildren(...shown.map((c) => {
    const v = venues.get(c.venueId);
    return el('article', { className: 'card' },
      el('div', { className: 'when' }, el('b', { textContent: fmtTime(c.start) }), el('small', { textContent: mins(c) })),
      el('div', { className: 'what' },
        el('h3', { textContent: c.title }),
        el('div', { className: 'sub', textContent: [c.instructor && `with ${c.instructor}`, state.tab === 'all' && v ? v.short : ''].filter(Boolean).join(' · ') }),
        el('div', { className: 'meta' },
          el('span', { className: `badge ${c.intensity}`, textContent: c.intensity === 'chill' ? 'Chill' : 'Exercise' }),
          c.spotsLeft != null ? el('span', { className: c.spotsLeft > 0 ? 'spots' : 'spots full', textContent: c.spotsLeft > 0 ? `${c.spotsLeft} spots left` : 'Full' }) : '',
          c.classRating != null ? el('span', { textContent: `★ ${c.classRating.toFixed(1)} class on ClassPass` }) : ''),
        c.description ? el('details', {}, el('summary', { textContent: 'Description' }), el('p', { textContent: c.description })) : ''),
      c.bookUrl ? el('a', { className: 'book', href: c.bookUrl, target: '_blank', rel: 'noopener', textContent: 'Book' }) : '');
  }));
}

fetch('classes.json').then((r) => r.json()).then((d) => { state.data = d; render(); })
  .catch(() => { $('subtitle').textContent = 'Run "npm run build" first.'; });
