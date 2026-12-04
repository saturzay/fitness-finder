// Convert a Pacific-time wall clock (date "2026-12-24", time "13:30") to an ISO UTC string.
export function zonedToIso(date, time, timeZone = 'America/Los_Angeles') {
  const [y, mo, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const offset = (t) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(new Date(t)).map((x) => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - t;
  };
  let t = guess - offset(guess);
  t = guess - offset(t); // second pass handles DST edges
  return new Date(t).toISOString();
}

export function addMinutes(iso, minutes) {
  return minutes ? new Date(new Date(iso).getTime() + minutes * 60000).toISOString() : null;
}

export function windowDays(days = 7, now = new Date()) {
  return { from: now, to: new Date(now.getTime() + days * 86400000) };
}

export function inWindow(iso, { from, to }) {
  const t = new Date(iso).getTime();
  return t >= from.getTime() - 3600000 && t <= to.getTime();
}

// "YYYY-MM-DD" in Pacific time for a Date.
export function pacificDate(d) {
  return d.toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
}
