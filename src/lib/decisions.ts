import type { Decision } from '../types';

export const SKIP_SNOOZE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

export type DecisionRecord = {
  decision: Decision;
  decidedAt: number;
  snoozeUntil: number | null;
};

export function makeDecisionRecord(decision: Decision, now: number): DecisionRecord {
  return {
    decision,
    decidedAt: now,
    snoozeUntil: decision === 'skip' ? now + SKIP_SNOOZE_DAYS * DAY_MS : null,
  };
}

export function isExcludedFromSession(record: DecisionRecord | undefined, now: number): boolean {
  if (!record) return false;
  if (record.decision === 'keep' || record.decision === 'trash') return true;
  return record.snoozeUntil != null && record.snoozeUntil > now;
}
