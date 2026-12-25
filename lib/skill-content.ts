import { aiPathContent } from './learn/ai-path';
import { webLessons } from './learn/web';
import { backendLessons } from './learn/backend';
import { cloudLessons } from './learn/cloud';
import { dataLessons } from './learn/data';
import { aiLessons } from './learn/ai';

// Rich educational content for each skill.
// Topics have real explanations + concrete examples, not just names.
// This sits separately from skill-paths.ts so the data file stays manageable.

export type RichTopic = {
  format?: 'interview'; // Wrap worked answers while keeping code and tables aligned.
  id:      string;
  text:    string;    // short label shown in the checklist
  detail:  string;    // 1–2 sentence explanation
  example: string;    // concrete code snippet or real-world analogy
};

export type SkillContent = {
  realWorld:  string;      // "At a Brisbane company, this looks like..."
  takeaways:  string[];    // 3 things to remember after mastering this
  topics:     RichTopic[];
};

export const SKILL_CONTENT: Record<string, SkillContent> = {
  ...aiPathContent,
  ...webLessons,
  ...backendLessons,
  ...dataLessons,
  ...cloudLessons,
  ...aiLessons,
};
