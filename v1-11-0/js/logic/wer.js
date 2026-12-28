// votes: {wer: gewählt}. Mehrheit = alle mit den meisten Stimmen (mindestens 2)
export function tally(ids, votes) {
  const n = Object.fromEntries(ids.map(i => [i, 0])); for (const v of Object.values(votes)) if (v in n) n[v]++;
  const top = Math.max(0, ...Object.values(n)), win = top >= 2 ? ids.filter(i => n[i] === top) : [];
  return { n, win, hit: ids.filter(i => win.includes(votes[i])) };
}
