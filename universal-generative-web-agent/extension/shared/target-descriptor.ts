import type { TargetDescriptor } from './types';

const STABLE_ATTRIBUTES = ['data-testid', 'name', 'id', 'type', 'autocomplete'];

export function getAccessibleName(element: Element): string | undefined {
  const ariaLabel = element.getAttribute('aria-label')?.trim();
  if (ariaLabel) return ariaLabel;

  const labelledBy = element.getAttribute('aria-labelledby');
  if (labelledBy) {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => element.ownerDocument.getElementById(id)?.textContent?.trim())
      .filter(Boolean)
      .join(' ');
    if (text) return text.replace(/\s+/g, ' ');
  }

  if (element.id) {
    const label = Array.from(element.ownerDocument.querySelectorAll('label'))
      .find((candidate) => candidate.htmlFor === element.id)?.textContent?.trim();
    if (label) return label.replace(/\s+/g, ' ');
  }

  const wrappingLabel = element.closest('label')?.textContent?.trim();
  if (wrappingLabel) return wrappingLabel.replace(/\s+/g, ' ');

  const title = element.getAttribute('title')?.trim();
  if (title) return title;

  const name = element.getAttribute('name')?.trim();
  return name || undefined;
}

export function getImplicitRole(element: Element): string {
  const explicitRole = element.getAttribute('role');
  if (explicitRole) return explicitRole;

  const tag = element.tagName.toLowerCase();
  if (tag === 'button') return 'button';
  if (tag === 'a' && element.hasAttribute('href')) return 'link';
  if (tag === 'textarea') return 'textbox';
  if (tag === 'select') return element.hasAttribute('multiple') ? 'listbox' : 'combobox';
  if (tag === 'input') {
    const type = (element.getAttribute('type') || 'text').toLowerCase();
    if (['button', 'submit', 'reset', 'image'].includes(type)) return 'button';
    if (type === 'checkbox') return 'checkbox';
    if (type === 'radio') return 'radio';
    if (type === 'range') return 'slider';
    if (type === 'number') return 'spinbutton';
    return 'textbox';
  }
  return tag;
}

export function describeTarget(element: Element): TargetDescriptor {
  const stableAttributes: Record<string, string> = {};
  for (const name of STABLE_ATTRIBUTES) {
    const value = element.getAttribute(name);
    if (value) stableAttributes[name] = value;
  }

  const text = element.textContent?.trim().replace(/\s+/g, ' ').slice(0, 180) || undefined;
  const accessibleName = getAccessibleName(element);
  const placeholder = element.getAttribute('placeholder') || undefined;
  const ancestorContext: string[] = [];
  let ancestor = element.parentElement;
  const elementText = normalize(text ?? accessibleName ?? '');
  while (ancestor && ancestorContext.length < 4) {
    const ancestorText = ancestor.getAttribute('aria-label')
      || ancestor.getAttribute('title')
      || ancestor.textContent?.trim().replace(/\s+/g, ' ');
    const normalizedAncestor = normalize(ancestorText ?? '');
    if (normalizedAncestor.length >= 4 && normalizedAncestor !== elementText
      && !ancestorContext.some((context) => normalize(context) === normalizedAncestor)) {
      ancestorContext.push((ancestorText ?? '').slice(0, 160));
    }
    ancestor = ancestor.parentElement;
  }

  return {
    id: element.id || undefined,
    tag: element.tagName.toLowerCase(),
    role: getImplicitRole(element),
    accessibleName,
    label: accessibleName || text || placeholder || element.tagName.toLowerCase(),
    text,
    placeholder,
    type: element.getAttribute('type') || undefined,
    name: element.getAttribute('name') || undefined,
    stableAttributes: Object.keys(stableAttributes).length > 0 ? stableAttributes : undefined,
    ancestorContext: ancestorContext.length > 0 ? ancestorContext : undefined
  };
}

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
}
