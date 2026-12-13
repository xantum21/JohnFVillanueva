/* A decision belongs to the visit that just ended, including the last visit.
   The original departure hints are suggestions. Never rewrite the visit data. */
const itinerary = (() => {
  const same = (a, b) => a.lat === b.lat && a.lon === b.lon;
  const title = p => p.short || p.place;
  const entries = chapters.flatMap((chapter, group) => chapter.stops.map((stop, i) => ({
    ...stop, year: chapter.year, group,
    id: chapter.year + '-' + String(i + 1).padStart(2, '0'),
    start: stop.from || (i === 0 ? chapter.from || HOME : null)
  })));
  const places = [HOME, SFO, MELBOURNE, HOUSTON];
  for (const stop of entries) {
    if (!places.some(p => same(p, stop))) places.push(stop);
  }
  const byName = new Map(places.map(p => [p.place, p]));
  const visits = entries.slice(1).map((stop, i) => {
    const next = entries[i + 2];
    const gap = next?.start && !same(stop, next.start) ? next.start : null;
    return { stop, next, gap };
  });
  const byId = new Map(visits.map(v => [v.stop.id, v]));
  const editable = typeof location !== 'undefined' &&
    (location.protocol === 'file:' || ['localhost','127.0.0.1'].includes(location.hostname));
  const key = 'jfv.travel.review.v2';
  const confirmed = Object.fromEntries(visits
    .filter(({stop}) => stop.returnTo !== undefined)
    .map(({stop}) => [stop.id, {
      action:stop.returnTo ? 'return' : 'continue', via:stop.returnTo?.place || '', note:''
    }]));
  function validate(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Choose a saved flight log.');
    const clean = {};
    for (const [id, item] of Object.entries(input)) {
      const visit = byId.get(id);
      if (!visit || !item || !['continue','return','pending'].includes(item.action) ||
          typeof item.note !== 'string' || item.note.length > 500) {
        throw Error('Unrecognized entry in the flight log.');
      }
      const via = item.action === 'return' ? byName.get(item.via) : null;
      if (item.action === 'return' && (!via || same(via, visit.stop))) {
        throw Error('Choose a different return destination for ' + title(visit.stop) + '.');
      }
      clean[id] = {action: item.action, via: via?.place || '', note: item.note};
    }
    return clean;
  }

  function build(draft) {
    const legs = [];
    const groups = chapters.map(c => ({year:c.year, label:c.label, ids:[]}));
    let previous = entries[0];
    function add(to, stop, type, reviewed) {
      const index = legs.length;
      groups[stop.group].ids.push(index);
      legs.push({index, from:previous, to, stop, type, reviewed, stationary:same(previous,to)});
      previous = to;
    }
    add(previous, previous, 'origin', true);
    let departureReviewed = true;
    for (const {stop, next, gap} of visits) {
      add(stop, stop, 'visit', departureReviewed);
      const decision = draft[stop.id];
      departureReviewed = !!decision && decision.action !== 'pending';
      const via = departureReviewed ? byName.get(decision.via) : gap;
      // A return directly to the next visit is that visit, never a second hop.
      if (via && (!next || !same(via,next))) add(via, stop, 'link', departureReviewed);
    }
    return {legs, groups};
  }
  let draft = validate(confirmed), warning = '';
  try {
    if (editable && localStorage.getItem(key)) draft = validate(JSON.parse(localStorage.getItem(key)));
  } catch {
    warning = 'Could not load a saved review. Export a copy to keep your changes.';
  }
  function save(input) {
    draft = validate(input);
    try {
      localStorage.setItem(key, JSON.stringify(draft));
      warning = '';
    } catch {
      warning = 'Only saved in this tab. Export a copy before closing.';
    }
  }
  return { editable, entries, visits, places, same, title, build, save, validate,
    get draft() { return draft; }, get warning() { return warning; } };
})();
