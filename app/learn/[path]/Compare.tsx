import { useState } from 'react';
import { Flow } from '../Flow';

type Case = [string, string, string, string, string];
const cases: Record<string, [Case, Case]> = {
  'ai-input': [
    ['Job 42', '“95000”', 'Check digits', '95,000', 'We changed the format. The advert already supplied the number.'],
    ['Job 43', 'No city', 'Check fields', 'Set aside', 'There is no value to convert. Keep the original record for repair.'],
  ],
  'ai-prompt': [
    ['Pay listed', '$95,000', 'Match text', '95000', 'The amount has a source. We can point to the exact words.'],
    ['Pay unlisted', 'Competitive', 'No amount', 'null', 'Zero would mean unpaid. Null leaves the value unknown.'],
  ],
  'ai-baseline': [
    ['First run', '20 adverts', '2 misses', '90%', '18 correct out of 20. Save the two errors so we can inspect them.'],
    ['Fix one miss', '20 adverts', '1 miss', '95%', 'One more correct answer adds five percentage points here. Try fresh adverts before trusting that gain.'],
  ],
  'ai-retrieve': [
    ['Top 3', '10 queries', '6 hits', '60%', 'One relevant passage per query. The two at rank four sit just outside the window.'],
    ['Top 5', '10 queries', '8 hits', '80%', 'Two more passages reach the reader. The other two still rank below ten. A wider window also takes more space.'],
  ],
  'ai-ground': [
    ['All versions', 'Best score', '4 May', '5 days', 'The old text wins by 0.04. A higher similarity score says nothing about the date.'],
    ['Current only', 'Filter first', '18 May', '2 days', 'Only the current source remains. Cite Job 42, version 2, so a reader can verify it.'],
  ],
  'ai-draft-approval': [
    ['Original draft', 'Approve v1', 'Same draft', 'Allow once', 'The recipient, subject and message match the approved copy. Record the action to prevent a repeat.'],
    ['Edit subject', 'Approve v1', 'Draft v2', 'Pause', 'Adding URGENT changes what the recipient sees. Show the edit and ask again.'],
  ],
  'ai-evaluate': [
    ['Cut-off 0.40', '34 hidden', '15 errors', '56% precise', '19 of 34 hidden adverts were correctly flagged. Count the opportunities lost too.'],
    ['Cut-off 0.75', '17 hidden', '1 error', '94% precise', '16 of 17 were correctly flagged. Keep a way for applicants to see and restore hidden results.'],
  ],
  'ai-monitor': [
    ['Mean', '20 calls', '20.4 s total', '1.02 s', 'Divide total time by 20. No individual caller actually waited 1.02 seconds.'],
    ['95th percentile', 'Sort times', '19th call', '4.8 s', 'Line up the waits from shortest to longest. The first 18 took 0.6 seconds. Position 19 falls in the slow pair.'],
  ],
  'ai-capstone': [
    ['Candidate v2.0', '3 fake salaries', '1 old source', 'Hold', 'Speed cannot repair a misleading answer. Keep the previous version available.'],
    ['Retest v2.1', '0 fake salaries', '0 old sources', 'Ship', 'Both failures now have tests. The other release checks still pass. Watch the same signals after release.'],
  ],
};

export default function Compare({ id }: { id: string }) {
  const [index, setIndex] = useState(0);
  const pair = cases[id];
  const [,start,change,result,why] = pair[index];
  return <section>
    <h5>Change one thing. What happens?</h5>
    <div className="lesson-actions">{pair.map(([label],i) =>
      <button type="button" key={label} aria-pressed={index===i} onClick={() => setIndex(i)}>{label}</button>)}</div>
    <Flow key={index} label="Compare outcomes" selected={2} steps={[
      ['data','Input',start,'Start with '+start+'.'],
      ['filter','Check',change,change+'. '+why],
      ['chart','Result',result,why],
    ]}/>
  </section>;
}
