/**
 * Word lists shared by the parser (to tell where a new bullet starts) and the
 * rubric (to score bullets). One list, so both always agree.
 */

export const ACTION_VERBS = new Set(`
accelerated achieved acquired adapted administered advised analysed analyzed architected arranged assessed audited automated
balanced boosted budgeted built calculated championed clarified coached collaborated combined communicated compiled completed
composed conceived conducted configured consolidated constructed consulted contributed converted coordinated created cultivated
cut debugged decreased defined delegated delivered demonstrated deployed designed detected determined developed devised diagnosed
directed discovered documented doubled drafted drove edited educated eliminated enabled engineered enhanced established evaluated
exceeded executed expanded expedited explored facilitated fixed forecast formulated founded generated grew guided halved handled
headed identified implemented improved increased influenced initiated innovated inspected installed instituted integrated
introduced invented investigated launched led lowered maintained managed mapped maximised maximized measured mentored merged
migrated minimised minimized modelled modeled modernised modernized monitored motivated navigated negotiated onboarded operated
optimised optimized orchestrated organised organized outperformed overhauled oversaw packaged partnered performed piloted pioneered
planned prepared presented prevented prioritised prioritized processed produced programmed promoted proposed prototyped provided
published raised ran rebuilt recommended reconciled recruited redesigned reduced refactored refined reorganised replaced reported
represented researched resolved restructured revamped reviewed revised saved scaled scheduled scoped secured served set shaped
shipped simplified sold solved spearheaded standardised standardized started streamlined strengthened structured supervised
supported surpassed synthesised tested trained transformed translated tripled troubleshot tuned unified upgraded used validated
verified won wrote made answered
`.split(/\s+/).filter(Boolean));

export const WEAK_OPENERS: Array<[RegExp, string]> = [
  [/^responsible for\b/i, 'Responsible for'],
  [/^duties (included|include)\b/i, 'Duties included'],
  [/^tasked with\b/i, 'Tasked with'],
  [/^worked on\b/i, 'Worked on'],
  [/^helped( with)?\b/i, 'Helped'],
  [/^assisted( with)?\b/i, 'Assisted'],
  [/^involved in\b/i, 'Involved in'],
  [/^participated in\b/i, 'Participated in'],
  [/^attended\b/i, 'Attended'],
  [/^learn(ed|t)\b/i, 'Learned'],
  [/^did\b/i, 'Did'],
  [/^was\b/i, 'Was'],
  [/^exposure to\b/i, 'Exposure to'],
];


/** True when a line reads like the start of a new bullet rather than a wrapped tail. */
export function startsLikeBullet(line: string): boolean {
  const fw = (line.trim().split(/\s+/)[0] ?? '').toLowerCase().replace(/[^a-z'-]/g, '');
  return ACTION_VERBS.has(fw) || WEAK_OPENERS.some(([re]) => re.test(line.trim()));
}
