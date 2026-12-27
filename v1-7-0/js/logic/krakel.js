// Raten: verzeiht Groß/Klein, Umlaute, Artikel, Leerzeichen und kleine Tippfehler
export const norm = t => String(t).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[^a-z0-9 ]/g, '').trim().replace(/^(der|die|das|ein|eine|einen)\s+/, '').replace(/\s+/g, '');
export function dist(a, b) { // Levenshtein, Buchstabendreher zählt als ein Fehler
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
// 'ja' | 'fast' | 'nein'
export function check(guess, entry) {
  const g = norm(guess); if (!g) return 'nein'; let best = 'nein';
  for (const w of entry.split('|').map(norm)) { if (g === w) return 'ja'; const d = dist(g, w); if (w.length >= 5 && d <= (w.length >= 9 ? 2 : 1) && g[0] === w[0]) return 'ja'; if (w.length > 3 && (d <= 2 || (g.length > 3 && w.includes(g)))) best = 'fast'; }
  return best;
}
export const word = e => e.split('|')[0];
export function hint(entry, left, total) { const w = word(entry), n = left > total * .55 ? 0 : left > total * .25 ? 1 : 2; return [...w].map((c, i) => c === ' ' ? ' ' : c === '-' ? '-' : i < n ? c : '_'); }
export const guessPoints = place => Math.max(1, 4 - place); // 1. = 4, 2. = 3, 3. = 2, 4. = 1 (place ab 0)
