import { expect,it } from 'vitest';
import { roleExperiments as labs } from '@/lib/learn/role-experiments';

it('defines ten bounded comparisons with reachable presets', () => {
  expect(Object.keys(labs)).toHaveLength(10);
  for (const spec of Object.values(labs)) {
    expect(new Set(spec.presets).size).toBe(3);
    for (const n of [spec.start,...spec.presets]) {
      expect(n).toBeGreaterThanOrEqual(spec.min);
      expect(n).toBeLessThanOrEqual(spec.max);
      expect((n-spec.min)%spec.step).toBe(0);
    }
    for (let n=spec.min;n<=spec.max;n+=spec.step) {
      const {before,after,why} = spec.run(n);
      expect(before.concat(after).every(node=>node.trim().length>0)).toBe(true);
      expect(why).not.toMatch(/NaN|undefined|Infinity/);
    }
  }
});

it('keeps focus on the first remaining error and models the 24 px shift', () => {
  const focus = labs['frontend-0'].run;
  expect([0,1,2].map(n=>focus(n).after[2])).toEqual(['Focus: Keywords','Focus: Salary','One request']);
  const hit = labs['frontend-2'].run;
  expect(hit(23).before[2]).toBe('Miss Save');
  expect(hit(24).before[2]).toBe('Hit Save');
  for (let y=0;y<40;y++) expect(hit(y).after[2]).toBe('Hit Save');
});

it('distinguishes expiry from invalidation and a replay from a new write', () => {
  const read = labs['fullstack-0'].run;
  expect(read(59).before[2]).toContain('Saved v3');
  expect(read(60).before[2]).toContain('Applied v4');
  expect(read(0).after[2]).toContain('Applied v4');
  const retry = labs['fullstack-2'].run;
  expect(retry(0).after[2]).toContain('Timeout');
  for(let i=1;i<=4;i++) expect(retry(i).after[2]).toBe('200 Offer v6');
});

it('accepts only integer seats in range and deduplicates event 7', () => {
  const seats = labs['backend-0'];
  expect([0,1,2,3,4,5].filter(n=>seats.run(n).after[2].startsWith('201')).map(n=>seats.format?.(n))).toEqual(['1','4']);
  expect(seats.run(2).before[2]).toContain('201');
  const inbox = labs['backend-2'].run;
  expect(inbox(0).after[2]).toContain('0 confirmations');
  expect(inbox(5).after[2]).toBe('1 confirmation');
});

it('counts applications once and distinguishes SQL NULL from a genuine zero', () => {
  for (let tags=1;tags<=6;tags++) {
    const result=labs['data-engineer-0'].run(tags);
    expect(result.before[2]).toContain((3*tags+2)+'/'+(3*tags+3));
    expect(result.after[2]).toBe('3/4 confirmed');
  }
  const rebuild=labs['data-engineer-2'].run;
  expect(rebuild(0).before[2]).toContain('NULL');
  expect(rebuild(2).after[2]).toBe('3 clicks · 2 confirmed');
});

it('checks inclusive readiness and independent synthetic and failure-rate gates', () => {
  const ready=labs['devops-0'].run;
  expect(ready(120).after[2]).toContain('200');
  expect(ready(121).after[2]).toContain('503');
  const gate=labs['devops-2'].run;
  expect(gate(0,false).after[2]).toBe('Restore v14');
  expect(gate(1,true).after[2]).toBe('Keep v15');
  expect(gate(2,true).after[2]).toBe('Restore v14');
  expect(gate(120).why).toContain('-30');
});
