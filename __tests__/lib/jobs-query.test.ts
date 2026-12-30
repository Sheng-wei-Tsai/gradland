import { describe, it, expect } from 'vitest';
import { parseJobsQuery } from '@/lib/jobs/query';

const parse = (p: Record<string, string>) => parseJobsQuery(new URLSearchParams(p));

describe('parseJobsQuery', () => {
  it('defaults to all of Australia, newest first, page 1', () => {
    expect(parse({})).toEqual({
      q: [], location: 'all', remote: false, level: 'any', type: 'any', rights: 'any',
      postedDays: null, salaryMin: null, since: null, sort: 'newest', page: 1,
    });
  });

  it('splits and sanitises keywords (max 6)', () => {
    expect(parse({ q: 'React  Node.js C# a one two three four five' }).q)
      .toEqual(['react', 'node.js', 'c#', 'one', 'two', 'three']);
    expect(parse({ keywords: 'python' }).q).toEqual(['python']);       // legacy param
  });

  it('keeps alternatives together and cleans each one', () => {
    expect(parse({ q: 'Cloud|DevOps engineer' }).q).toEqual(['cloud|devops', 'engineer']);
    expect(parse({ q: '| a|b (x)|sre,1' }).q).toEqual(['sre1']);
    expect(parse({ q: 'aa|bb|cc|dd|ee' }).q).toEqual(['aa|bb|cc|dd']);
  });

  it('maps locations', () => {
    expect(parse({ location: 'nsw' }).location).toBe('NSW');
    expect(parse({ location: 'Melbourne' }).location).toBe('VIC');
    expect(parse({ location: 'Remote' }).location).toBe('remote');
    expect(parse({ location: 'Australia' }).location).toBe('all');
    expect(parse({ location: 'Atlantis' }).location).toBe('all');
  });

  it('only accepts allow-listed values', () => {
    expect(parse({ posted: '7', salary_min: '90000', sort: 'salary', type: 'contract', rights: 'visa', level: 'entry' }))
      .toMatchObject({ postedDays: 7, salaryMin: 90000, sort: 'salary', type: 'contract', rights: 'visa', level: 'entry' });
    expect(parse({ posted: '5', salary_min: '5', sort: 'x', type: 'x', rights: 'x', level: 'x' }))
      .toMatchObject({ postedDays: null, salaryMin: null, sort: 'newest', type: 'any', rights: 'any', level: 'any' });
    expect(parse({ rights: 'unspecified' }).rights).toBe('unspecified');
  });

  it('clamps the page', () => {
    expect(parse({ page: '0' }).page).toBe(1);
    expect(parse({ page: '999' }).page).toBe(40);
    expect(parse({ page: '2.5' }).page).toBe(1);
  });
});
