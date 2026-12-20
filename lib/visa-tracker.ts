export type StepStatus = 'not_started' | 'in_progress' | 'completed';

export interface StepState {
  status: StepStatus;
  completedAt?: string;
  docs: string[];
  notes: string;
}

export type StepsMap = Record<string, StepState>;

// Midpoint duration in weeks for each of the 6 visa steps (1-indexed).
export const STEP_WEEKS_MID = [10, 4, 8, 0, 3, 12] as const;

/** Sum estimated midpoint weeks for all steps not yet marked completed. */
export function estimateWeeksRemaining(steps: StepsMap): number {
  return STEP_WEEKS_MID.reduce<number>((total, weeks, idx) => {
    const status = steps[String(idx + 1)]?.status ?? 'not_started';
    return status === 'completed' ? total : total + weeks;
  }, 0);
}

/**
 * Estimate visa grant month/year from today (or a future start date) plus
 * remaining uncompleted step durations. Returns null when no valid start date
 * is set, and 'Done!' when all steps are completed.
 */
export function estimateGrantDate(
  startedAt: string,
  weeksLeft: number,
  now = new Date(),
): string | null {
  if (!startedAt) return null;
  const startMs = Date.parse(startedAt);
  if (Number.isNaN(startMs)) return null;
  if (weeksLeft <= 0) return 'Done!';
  const anchor = new Date(Math.max(now.getTime(), startMs));
  anchor.setDate(anchor.getDate() + weeksLeft * 7);
  return anchor.toLocaleDateString('en-AU', { month: 'short', year: 'numeric' });
}
