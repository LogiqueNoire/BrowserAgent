import { RELEVANT_MUTATION_ATTRIBUTES } from '../shared/constants';

export interface MutationSummary {
  added: number;
  removed: number;
  changedAttributes: string[];
  relevantNodes: string[];
}

function summarizeMutations(records: MutationRecord[]): MutationSummary {
  const summary: MutationSummary = {
    added: 0,
    removed: 0,
    changedAttributes: [],
    relevantNodes: []
  };

  for (const record of records) {
    if (record.type === 'childList') {
      summary.added += record.addedNodes.length;
      summary.removed += record.removedNodes.length;
      summary.relevantNodes.push(...Array.from(record.addedNodes).map((node) => node.nodeName));
    }

    if (record.type === 'attributes') {
      const attributeName = record.attributeName ?? 'attribute';
      if (RELEVANT_MUTATION_ATTRIBUTES.includes(attributeName)) {
        summary.changedAttributes.push(attributeName);
      }
    }
  }

  return summary;
}

export function createMutationSummary(records: MutationRecord[]): string[] {
  const summary = summarizeMutations(records);
  const items: string[] = [];

  if (summary.added > 0) items.push(`Added ${summary.added} nodes`);
  if (summary.removed > 0) items.push(`Removed ${summary.removed} nodes`);
  if (summary.changedAttributes.length > 0) items.push(`Updated attributes: ${summary.changedAttributes.join(', ')}`);
  if (summary.relevantNodes.length > 0) items.push(`Relevant nodes: ${summary.relevantNodes.slice(0, 5).join(', ')}`);

  return items.length > 0 ? items : ['No relevant DOM changes detected'];
}

export function setupMutationTracker(callback: (records: MutationRecord[]) => void): MutationObserver {
  const observer = new MutationObserver((records) => {
    callback(records);
  });

  observer.observe(document.body || document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: RELEVANT_MUTATION_ATTRIBUTES,
    characterData: false
  });

  return observer;
}
