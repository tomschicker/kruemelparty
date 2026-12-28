// relay: eigener Vermittler unter derselben Adresse. p2p: Direktverbindung, für reine Dateiablagen wie GitHub Pages.
export default window.KP_CONFIG || { mode: 'relay' };
// Muss zu package.json und version.json passen (Test). Bildschirm und Handys vergleichen sie und erneuern sich selbst
export const VERSION = '1.12.0';
