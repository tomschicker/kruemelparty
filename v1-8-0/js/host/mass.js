// Nutzbare Größe. Auf Handys mit Drehsperre wird die ganze Seite um 90 Grad gedreht gezeichnet
export const mass = () => window.KP_QUER && innerHeight > innerWidth ? [innerHeight, innerWidth] : [innerWidth, innerHeight];
