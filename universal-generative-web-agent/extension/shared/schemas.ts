import type { DomSnapshot, TrajectorySession } from './types';

export function isDomSnapshot(value: unknown): value is DomSnapshot {
  if (!value || typeof value !== 'object') return false;
  const snapshot = value as DomSnapshot;
  return Boolean(snapshot.page && Array.isArray(snapshot.elements));
}

export function isTrajectorySession(value: unknown): value is TrajectorySession {
  if (!value || typeof value !== 'object') return false;
  const session = value as TrajectorySession;
  return Boolean(session.session_id && Array.isArray(session.steps));
}
