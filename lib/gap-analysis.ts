import { SKILL_PATHS } from '@/lib/skill-paths';

export interface CatalogueEntry {
  pathId:    string;
  pathTitle: string;
  skillId:   string;
  name:      string;
  topics:    string[];
  learnUrl:  string;
}

export interface MissingSkill {
  name:     string;
  pathId:   string;
  skillId:  string;
  learnUrl: string;
}

export interface SkillGapBreakdown {
  matchPercent:        number | null;
  matchedSkills:       string[];
  learningSkills:      string[];
  missingSkills:       MissingSkill[];
  unassessedSkills:    string[];
  allJdSkills:         string[];
  recommendedPaths:    string[];
  learningRecordCount: number;
  unassessedCount:     number;
  evaluableCount:      number;
  unknown:             boolean;
}

const SKILL_CATALOGUE: CatalogueEntry[] = SKILL_PATHS.flatMap(path =>
  path.phases.flatMap(phase =>
    phase.skills.map(skill => ({
      pathId:    path.id,
      pathTitle: path.title,
      skillId:   skill.id,
      name:      skill.name,
      topics:    skill.topics,
      learnUrl:  `/learn/${path.id}`,
    })),
  ),
);

const CATALOGUE_SEARCH = SKILL_CATALOGUE.map(e => ({
  ...e,
  searchText: [e.name, ...e.topics].join(' ').toLowerCase(),
}));

export function matchToCatalogue(jdSkill: string): CatalogueEntry | null {
  const needle = jdSkill.toLowerCase();
  let hit = CATALOGUE_SEARCH.find(e => e.name.toLowerCase() === needle);
  if (hit) return hit;
  hit = CATALOGUE_SEARCH.find(e =>
    e.name.toLowerCase().includes(needle) || needle.includes(e.name.toLowerCase()),
  );
  if (hit) return hit;
  const topicHit = CATALOGUE_SEARCH.find(e =>
    e.topics.some(t => t.toLowerCase().includes(needle) || needle.includes(t.toLowerCase())),
  );
  return topicHit ?? null;
}

const LEARNING_STATUSES = new Set(['learning', 'needs_review', 'mastered']);

export function analyseSkillGap(
  jdSkills: string[],
  progressRows: Array<{ skill_id: string; status: string }>,
): SkillGapBreakdown {
  const progressBySkill = new Map<string, string>();
  for (const row of progressRows) {
    if (LEARNING_STATUSES.has(row.status)) progressBySkill.set(row.skill_id, row.status);
  }

  const matchedSkills: string[] = [];
  const learningSkills: string[] = [];
  const missingSkills: MissingSkill[] = [];
  const unassessedSkills: string[] = [];
  const pathHits = new Map<string, number>();

  for (const jdSkill of jdSkills) {
    const catalogueMatch = matchToCatalogue(jdSkill);
    if (!catalogueMatch) {
      unassessedSkills.push(jdSkill);
      continue;
    }

    pathHits.set(catalogueMatch.pathId, (pathHits.get(catalogueMatch.pathId) ?? 0) + 1);
    const status = progressBySkill.get(catalogueMatch.skillId);
    if (status === 'mastered') {
      matchedSkills.push(jdSkill);
    } else if (status === 'learning' || status === 'needs_review') {
      learningSkills.push(jdSkill);
    } else {
      missingSkills.push({
        name:     jdSkill,
        pathId:   catalogueMatch.pathId,
        skillId:  catalogueMatch.skillId,
        learnUrl: catalogueMatch.learnUrl,
      });
    }
  }

  const evaluableCount = matchedSkills.length + learningSkills.length + missingSkills.length;
  const unknown = jdSkills.length === 0 || evaluableCount === 0;
  const learningRecordCount = matchedSkills.length + learningSkills.length;
  const matchPercent = unknown
    ? null
    : Math.round((learningRecordCount / jdSkills.length) * 100);

  const recommendedPaths = [...pathHits.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([pathId]) => pathId);

  return {
    matchPercent,
    matchedSkills,
    learningSkills,
    missingSkills,
    unassessedSkills,
    allJdSkills: jdSkills,
    recommendedPaths,
    learningRecordCount,
    unassessedCount: unassessedSkills.length,
    evaluableCount,
    unknown,
  };
}

export function gapSummaryText(result: Pick<SkillGapBreakdown, 'learningRecordCount' | 'unassessedCount' | 'allJdSkills' | 'unknown' | 'missingSkills'>): string {
  if (result.unknown) return 'Skill coverage is unknown for this listing.';
  const started = result.missingSkills.length;
  const parts = [
    `${result.learningRecordCount} learning record${result.learningRecordCount === 1 ? '' : 's'}`,
    `${result.unassessedCount} not yet assessed`,
  ];
  if (started > 0) parts.splice(1, 0, `${started} not started`);
  return `${parts.join(', ')} of ${result.allJdSkills.length} listed skills`;
}
