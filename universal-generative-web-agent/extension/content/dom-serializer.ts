import { INTERACTIVE_SELECTOR } from '../shared/constants';
import { describeTarget, getAccessibleName, getImplicitRole } from '../shared/target-descriptor';
import type { DomSnapshot, InteractiveElement } from '../shared/types';

function isVisible(element: Element): boolean {
  const style = window.getComputedStyle(element);
  const rect = element.getBoundingClientRect();

  return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
}

function textContentFrom(element: Element): string {
  const text = element.textContent?.trim() ?? '';
  if (text) return text.replace(/\s+/g, ' ').slice(0, 180);

  const value = (element as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
  return value ? String(value).slice(0, 180) : '';
}

function normalizeElement(element: Element, index: number): InteractiveElement {
  const descriptor = describeTarget(element);
  const role = getImplicitRole(element);
  const ariaLabel = element.getAttribute('aria-label') ?? undefined;
  const placeholder = (element as HTMLInputElement).placeholder || (element as HTMLTextAreaElement).placeholder || undefined;
  const accessibleName = getAccessibleName(element);
  const tag = element.tagName.toLowerCase();
  const enabled = !(element instanceof HTMLElement && element.hasAttribute('disabled'));
  const visible = isVisible(element);
  const required = element.hasAttribute('required');
  const label = ariaLabel || accessibleName || textContentFrom(element) || placeholder || `element_${index + 1}`;

  return {
    id: `e${index + 1}`,
    tag,
    role,
    label,
    text: textContentFrom(element) || undefined,
    placeholder,
    type: (element as HTMLInputElement).type || undefined,
    enabled,
    visible,
    required,
    accessibleName,
    ariaLabel,
    value: (element as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value || undefined,
    name: element.getAttribute('name') || undefined,
    description: element.getAttribute('aria-description') || undefined,
    stableAttributes: descriptor.stableAttributes,
    ancestorContext: descriptor.ancestorContext
  };
}

export function serializeDom(root: Document | Element = document): DomSnapshot {
  const nodes = Array.from(root.querySelectorAll(INTERACTIVE_SELECTOR));
  const uniqueNodes = nodes.filter((element, idx, arr) => arr.findIndex((pair) => pair === element) === idx);
  const elements = uniqueNodes
    .filter((element) => {
      if (element instanceof HTMLElement && element.closest('[hidden], [aria-hidden="true"]')) {
        return false;
      }
      return true;
    })
    .slice(0, 100)
    .map(normalizeElement);

  return {
    page: {
      url: window.location.href,
      title: document.title
    },
    elements
  };
}
