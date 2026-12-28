// Stille Post: Jedes Heft wandert reihum. Gerade Schritte malen, ungerade beschreiben.
export const wer = (ids, heft, schritt) => ids[(heft + schritt) % ids.length], heftVon = (ids, id, schritt) => (ids.indexOf(id) - schritt + ids.length * 9) % ids.length, malt = schritt => schritt % 2 === 0;
export const MALZEIT = 55, TEXTZEIT = 35;
export const vorlage = heft => heft.seiten.length ? heft.seiten.at(-1) : { text: heft.wort };
