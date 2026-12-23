import { describe, it, expect } from 'vitest';
import { analyseSkillGap, gapSummaryText } from '@/lib/gap-analysis';

describe('analyseSkillGap', () => {
  it('uses every listed skill as the denominator and does not treat learning as a full match', () => {
    const result = analyseSkillGap(
      ['React', 'COBOL', 'JCL', 'CICS', 'DB2'],
      [{ skill_id: 'react-fundamentals', status: 'learning' }],
    );
    expect(result.learningSkills).toEqual(['React']);
    expect(result.matchedSkills).toEqual([]);
    expect(result.unassessedSkills).toEqual(['COBOL', 'JCL', 'CICS', 'DB2']);
    expect(result.learningRecordCount).toBe(1);
    expect(result.unassessedCount).toBe(4);
    expect(result.matchPercent).toBe(20);
    expect(result.unknown).toBe(false);
    expect(gapSummaryText(result)).toBe('1 learning record, 4 not yet assessed of 5 listed skills');
  });

  it('returns unknown when no listed skill can be evaluated', () => {
    const result = analyseSkillGap(['COBOL', 'JCL'], []);
    expect(result.unknown).toBe(true);
    expect(result.matchPercent).toBeNull();
    expect(gapSummaryText(result)).toMatch(/unknown/i);
  });
});
