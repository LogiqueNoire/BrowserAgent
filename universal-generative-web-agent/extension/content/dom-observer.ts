import { INTERACTIVE_SELECTOR } from '../shared/constants';
import type { InteractiveElement } from '../shared/types';

export function collectInteractiveElements(root: Document | Element = document): InteractiveElement[] {
  const nodes = Array.from(root.querySelectorAll(INTERACTIVE_SELECTOR));
  const elements = Array.from(new Set(nodes));

  return elements
    .filter((element) => {
      if (element instanceof HTMLElement && element.closest('[hidden], [aria-hidden="true"]')) {
        return false;
      }
      return true;
    })
    .slice(0, 80)
    .map((element, index) => {
      const tag = element.tagName.toLowerCase();
      const role = element.getAttribute('role') || tag;
      const ariaLabel = element.getAttribute('aria-label') || undefined;
      const placeholder = (element as HTMLInputElement).placeholder || undefined;
      const text = element.textContent?.trim().replace(/\s+/g, ' ') || undefined;
      const isVisible = (() => {
        try {
          const style = window.getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
        } catch {
          return true;
        }
      })();

      return {
        id: `e${index + 1}`,
        tag,
        role,
        label: ariaLabel || element.getAttribute('aria-label') || text || placeholder || `input_${index + 1}`,
        text,
        placeholder,
        type: (element as HTMLInputElement).type || undefined,
        enabled: !(element instanceof HTMLElement && element.hasAttribute('disabled')),
        visible: isVisible,
        required: element.hasAttribute('required'),
        accessibleName: element.getAttribute('aria-label') || element.getAttribute('name') || element.getAttribute('title') || undefined,
        ariaLabel,
        value: (element as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value || undefined,
        name: element.getAttribute('name') || undefined,
        description: element.getAttribute('aria-description') || undefined
      };
    });
}
