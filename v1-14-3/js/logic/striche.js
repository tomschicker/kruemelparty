// Nimmt gemalte Striche vom Handy entgegen. Liefert 'alle' (neu zeichnen), den ergänzten Strich oder null
export function annehmen(S, d) {
  if (d.k === 'u') { S.pop(); return 'alle'; } if (d.k === 'c') { S.length = 0; return 'alle'; }
  if (d.k !== 'p' || !Array.isArray(d.p) || d.p.length > 1200 || d.p.length % 2 || S.length >= 800) return null;
  let s = S.find(o => o.i === d.i); if (!s) { s = { i: d.i, c: Number.isInteger(d.c) && d.c >= 0 && d.c < 8 ? d.c : 0, w: d.w > 20 ? 42 : 14, p: [], d: 0 }; S.push(s); }
  if (s.p.length < 20000) s.p.push(...d.p.map(n => Math.round(Math.max(-50, Math.min(1050, +n || 0))))); return s;
}
// In Stücke teilen, die durch die Leitung passen
export function* pakete(S) { for (const s of S) for (let i = 0; i < s.p.length; i += 1000) yield { i: s.i, c: s.c, w: s.w, p: s.p.slice(i, i + 1000) }; }
