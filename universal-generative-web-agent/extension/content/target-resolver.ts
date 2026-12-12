function isElementLike(value: unknown): value is Element {
  return !!value && typeof value === 'object' && 'nodeType' in (value as Record<string, unknown>) && (value as Record<string, unknown>).nodeType === 1 && 'tagName' in (value as Record<string, unknown>);
}

export function resolveTarget(event: Event): Element | null {
  const path = event.composedPath ? event.composedPath() : [];

  for (const candidate of path) {
    if (isElementLike(candidate)) {
      return candidate as Element;
    }
  }

  return isElementLike(event.target) ? (event.target as Element) : null;
}

export function resolveInteractiveTarget(event: Event): Element | null {
  const target = resolveTarget(event);
  if (!target) return null;

  const selector = 'button, a[href], input, textarea, select, [role="button"], [role="textbox"], [role="combobox"], [role="link"], [role="menuitem"], [role="option"], [role="tab"]';
  if ('matches' in target && typeof target.matches === 'function' && target.matches(selector)) {
    return target;
  }

  const interactiveAncestor = 'closest' in target && typeof target.closest === 'function'
    ? target.closest(selector)
    : null;
  if (interactiveAncestor) return interactiveAncestor;
  return findDescriptiveClickTarget(target);
}

function findDescriptiveClickTarget(target: Element): Element | null {
  let candidate: Element | null = target;
  let nearestDescriptive: Element | null = null;
  while (candidate && !candidate.matches('body, html, [role="dialog"], [aria-modal="true"]')) {
    const text = candidate.textContent?.trim().replace(/\s+/g, ' ') ?? '';
    const hasAccessibleName = Boolean(candidate.getAttribute('aria-label')?.trim() || candidate.getAttribute('title')?.trim());
    const isDescriptive = hasAccessibleName || (text.length > 0 && text.length <= 300);
    if (isDescriptive && !nearestDescriptive) nearestDescriptive = candidate;
    if (isDescriptive && hasRepeatedSiblings(candidate)) return candidate;
    candidate = candidate.parentElement;
  }
  return nearestDescriptive;
}

function hasRepeatedSiblings(element: Element): boolean {
  const parent = element.parentElement;
  const className = element.getAttribute('class')?.trim();
  if (!parent || !className) return false;
  return Array.from(parent.children).filter((sibling) =>
    sibling.tagName === element.tagName && sibling.getAttribute('class')?.trim() === className
  ).length > 1;
}
