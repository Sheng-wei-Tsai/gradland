import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { parseDocument } from 'yaml';

const source = readFileSync('.github/workflows/audit-fix.yml', 'utf8');

describe('weekly audit workflow', () => {
  it('parses all steps as valid YAML and shell scripts', () => {
    const doc = parseDocument(source);
    expect(doc.errors).toEqual([]);
    const workflow = doc.toJS();
    const steps = workflow.jobs['audit-fix'].steps;
    expect(steps.some((step: { name?: string }) => step.name === 'Open PR with fixes')).toBe(true);
    for (const step of steps) {
      if (!step.run) continue;
      const result = spawnSync('bash', ['-n'], { input: step.run, encoding: 'utf8' });
      expect(result.status, `${step.name}: ${result.stderr}`).toBe(0);
    }
  });

  it('uses env rather than the unsupported secrets context in step conditions', () => {
    const workflow = parseDocument(source).toJS();
    expect(workflow.jobs['audit-fix'].env.BOT_APP_ID).toBe('${{ secrets.BOT_APP_ID }}');
    for (const step of workflow.jobs['audit-fix'].steps) {
      expect(step.if ?? '').not.toMatch(/\bsecrets\./);
    }
  });
});
