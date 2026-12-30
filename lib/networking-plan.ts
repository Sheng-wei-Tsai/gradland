export const NETWORKING_PLAN_KEY = 'networking-30day-checklist';

export const NETWORKING_WEEKS: Array<{
  week: number;
  title: string;
  tasks: Array<{ id: string; text: string }>;
}> = [
  {
    week: 1,
    title: 'Foundation — Polish your presence',
    tasks: [
      { id: 'w1t1', text: 'Update LinkedIn headline with AU city and tech stack. Add visa details only if you choose to.' },
      { id: 'w1t2', text: 'Write or update your LinkedIn About section (250–300 words)' },
      { id: 'w1t3', text: 'Pin 2–3 best GitHub repos and write README for each' },
      { id: 'w1t4', text: 'Add a working demo, test or example to a project relevant to the role' },
      { id: 'w1t5', text: 'Identify 10 AU tech companies you\'d genuinely like to work for' },
      { id: 'w1t6', text: 'Follow their Engineering/Tech teams on LinkedIn' },
    ],
  },
  {
    week: 2,
    title: 'Events — Get in the room',
    tasks: [
      { id: 'w2t1', text: 'Register for at least 2 meetups in your city this month' },
      { id: 'w2t2', text: 'Attend first meetup — arrive early, introduce yourself to organiser' },
      { id: 'w2t3', text: 'Collect 2 LinkedIn connections from the event (same night)' },
      { id: 'w2t4', text: 'Send personalised connection requests referencing the meetup' },
      { id: 'w2t5', text: 'Follow up on any interesting conversations with a short message' },
    ],
  },
  {
    week: 3,
    title: 'Outreach — Start conversations',
    tasks: [
      { id: 'w3t1', text: 'Identify 5 developers at target companies to reach out to' },
      { id: 'w3t2', text: 'Send 5 personalised LinkedIn connection requests (use the template)' },
      { id: 'w3t3', text: 'Attend second meetup of the month' },
      { id: 'w3t4', text: 'Ask one person for a 20-minute virtual coffee chat' },
      { id: 'w3t5', text: 'Engage genuinely with 3 posts from people in your target companies' },
    ],
  },
  {
    week: 4,
    title: 'Momentum — Follow up and reflect',
    tasks: [
      { id: 'w4t1', text: 'Have the coffee chat you requested — prepare 3 genuine questions' },
      { id: 'w4t2', text: 'Follow up with everyone you connected with in weeks 1–3' },
      { id: 'w4t3', text: 'Write a brief summary: who you met, what you learned, what to improve' },
      { id: 'w4t4', text: 'Register for next month\'s meetups' },
      { id: 'w4t5', text: 'Ask one connection if they would be open to answering a question about a live role' },
    ],
  },
];

export const NETWORKING_TASK_IDS: readonly string[] = NETWORKING_WEEKS.flatMap(week =>
  week.tasks.map(task => task.id),
);

export function networkingProgress(checkedIds: Iterable<string>): {
  completed: number;
  total: number;
  pct: number;
} {
  const valid = new Set(NETWORKING_TASK_IDS);
  const unique = new Set<string>();
  for (const id of checkedIds) {
    if (valid.has(id)) unique.add(id);
  }
  const total = NETWORKING_TASK_IDS.length;
  const completed = unique.size;
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, pct };
}

export function parseNetworkingChecklist(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}
