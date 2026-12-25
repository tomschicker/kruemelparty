// Farben und Figuren, gemeinsam für iPad und Handy
export const COLORS = [{ n: 'Rot', c: '#e5324b' }, { n: 'Blau', c: '#2474e5' }, { n: 'Grün', c: '#1f9d55' }, { n: 'Lila', c: '#8e44c9' }, { n: 'Orange', c: '#f58a07' }];
export const ANIMALS = [['maus', 'Maus'], ['hase', 'Hase'], ['igel', 'Igel'], ['frosch', 'Frosch'], ['ente', 'Ente'], ['schwein', 'Schwein'], ['baer', 'Bär'], ['fuchs', 'Fuchs']];
export const pic = a => new URL(`../img/${ANIMALS.some(x => x[0] === a) ? a : 'maus'}.png`, import.meta.url).href;
