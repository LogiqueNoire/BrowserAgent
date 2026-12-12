import { JSDOM } from 'jsdom';
import { serializeDom } from '../content/dom-serializer';

describe('dom serializer', () => {
  it('captures interactive elements for a small DOM', () => {
    const dom = new JSDOM(`
      <html><body>
        <button aria-label="Nuevo cliente">Nuevo cliente</button>
        <input placeholder="Ingrese nombre" aria-label="Nombre del cliente" />
        <select aria-label="País"><option value="mx">México</option></select>
      </body></html>
    `);

    const previousWindow = globalThis.window;
    globalThis.window = dom.window as unknown as Window & typeof globalThis;
    Object.defineProperty(globalThis, 'document', { value: dom.window.document, configurable: true });

    try {
      const snapshot = serializeDom(dom.window.document);
      expect(snapshot.page.url).toContain('about:blank');
      expect(snapshot.elements.length).toBeGreaterThanOrEqual(3);
      expect(snapshot.elements.some((element) => element.label.includes('Nuevo cliente'))).toBe(true);
      expect(snapshot.elements.some((element) => element.tag === 'input')).toBe(true);
    } finally {
      globalThis.window = previousWindow;
    }
  });
});
