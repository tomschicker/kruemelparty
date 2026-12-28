// Fehlende Funktionen alter Browser nachrüsten. Wird nur ins Bündel public/alt aufgenommen.
const da = (o, n, f) => { if (!o[n]) Object.defineProperty(o, n, { value: f, configurable: true, writable: true }); };
if (typeof globalThis === 'undefined') window.globalThis = window;
da(Element.prototype, 'replaceChildren', function (...k) { while (this.firstChild) this.removeChild(this.firstChild); this.append(...k); });
for (const T of [Array, String, Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array]) da(T.prototype, 'at', function (i) { return this[i < 0 ? this.length + i : i]; });
da(Array.prototype, 'flat', function () { return [].concat(...this); }); da(Array.prototype, 'flatMap', function (f) { return [].concat(...this.map(f)); });
da(Object, 'fromEntries', L => { const o = {}; for (const [k, v] of L) o[k] = v; return o; }); da(window, 'queueMicrotask', f => { Promise.resolve().then(f); });
da(Object, 'hasOwn', (o, k) => Object.prototype.hasOwnProperty.call(o, k));
const p = document.createElement('div'); p.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute'; p.append(document.createElement('i'), document.createElement('i')); document.body.append(p); if (p.scrollHeight !== 1) document.documentElement.classList.add('ohnegap'); p.remove();
for (const l of document.querySelectorAll('link[rel=stylesheet]')) l.href = l.href.replace('/css/', '/alt/');
