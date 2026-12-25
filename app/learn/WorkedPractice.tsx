'use client';

import { useState } from 'react';
import { Flow, type Icon } from './Flow';

type Branch = [action: string, process: string, outcome: string, reason: string];
type Scenario = [icon: Icon, source: string, challenge: string, good: Branch, bad: Branch];

const scenarios: Record<string,Scenario> = {
  'html-basics': ['screen','Empty email','Press Enter with the email field empty. What should handle submission?',
    ['Use a required input and submit button','Validate','Focus email','Native validation stops the POST and tells the visitor what to fix.'],
    ['Use a clickable div','Click only','No feedback','A div has no native submit behaviour. Keyboard users can miss the action.']],
  'rest-apis': ['search','2 searches','West End takes 800 ms. Milton starts later and finishes first. Which result should stay?',
    ['Keep the latest request ID','Check ID','Milton','Milton was the last choice. Its ID still matches when the West End response arrives.'],
    ['Render each response on arrival','Last reply','West End','The older response finished last and overwrote the newer choice.']],
  'web-performance': ['screen','Late photo','The Book button jumps when an 800 × 450 photo arrives. What can you change before it loads?',
    ['Reserve its 16:9 ratio','Reserve','Stable','The browser can calculate the height before it receives the photo.'],
    ['Only set width to 100%','Wait','Jump','Without a height or aspect ratio, the browser still needs the image data to reserve space.']],
  'nodejs-express': ['message','GET /8','A database timeout interrupts a shift lookup. Which response helps the client react?',
    ['Return a generic 500','Catch error','500','The server failed. Log the details privately and let the client offer a retry.'],
    ['Treat the timeout as a missing shift','No match','404','The database never answered. A 404 would wrongly suggest the shift does not exist.']],
  postgresql: ['data','2 claims','Two people book the final place at once. How can the database enforce one winner?',
    ['Use a unique key and handle conflicts','Unique key','1 booking','One insert wins. The other returns no row, so the API can report a conflict.'],
    ['Read availability before inserting','2 reads','Race','Both reads can see a free place before either insert commits.']],
  nextjs: ['letter','Save W2','The first request to save a workshop fails. What should the button show?',
    ['Wait for success and offer retry','Check reply','Retry','The first failure leaves the previous state intact. A successful retry can safely show Saved.'],
    ['Show Saved immediately and ignore errors','Skip check','False save','After a reload, the workshop disappears because the server never saved it.']],
  'python-basics': ['filter','8, True, 1','A roster takes integer IDs. Which rule prevents a boolean becoming shift 1?',
    ['Check type(value) is int','Exact type','8, 1','An exact integer check excludes True. Also require positive values for the full roster.'],
    ['Use isinstance(value, int)','Subclass','8, True, 1','Python treats bool as a subclass of int. True passes this check.']],
  fastapi: ['message','ID “8”','A booking client sends the string “8”. The JSON contract requires an integer.',
    ['Require a strict positive integer','Validate','422','Validation rejects the string before the booking handler runs.'],
    ['Convert any numeric string','Coerce','Accepted','Conversion hides a client bug. Other callers may start relying on the wrong type.']],
  'system-design-basics': ['data','10, 20','You have seen 10 and 20. Shift 15 arrives before you request the next two IDs. What avoids a repeat?',
    ['Start after ID 20','Cursor','30, 40','The stable cursor skips everything up to 20. Refresh from the beginning to see the new 15.'],
    ['Skip the first two rows','Offset 2','20, 30','The list now starts 10, 15, 20. Offset pagination shows 20 twice.']],
  'sql-advanced': ['data','R2 × 2','Two rows for refund R2 show −200 and −250 cents. What should happen before publishing?',
    ['Flag the conflicting amounts','Compare','Stop load','The amounts disagree. Resolve the source discrepancy before retaining one row.'],
    ['Keep the first row for every ID','Drop copy','−200','An arbitrary first row hides the conflict. You cannot tell which amount is right.']],
  airflow: ['data','1,500¢','A load published 1,500 cents and crashed. How should the retry write the same day?',
    ['Replace that day in one transaction','Replace','1,500¢','The same input gives the same total on retry. Rebuilding later can include a late refund.'],
    ['Append the day again','Append','3,000¢','The first write succeeded. Appending counts every sale twice.']],
  dbt: ['chart','2 days','The actual table is missing 3 July. Which check can still find the missing date?',
    ['Compare both sides by date','Full join','3 July','The expected date survives the join even though it has no actual row.'],
    ['Compare only matching dates','Inner join','Missed','An inner join drops unmatched dates before the test can see them.']],
  'linux-cli': ['screen','HTTP 503','The server replies to the health check with 503. How should the script decide?',
    ['Require HTTP 200','Check code','Fail check','The process is listening but the service is unavailable. Stop the smoke test here.'],
    ['Trust the default curl exit code','Exit 0','False pass','A completed transfer can still contain an HTTP error.']],
  kubernetes: ['model','v2 · 503','Version 2 is running but cannot serve traffic yet. Keep serving from v1.',
    ['Gate traffic with readiness','Readiness','v1 only','The unready endpoint is excluded from normal Service traffic while it starts.'],
    ['Route to every running pod','Running','Some 503s','A running process may still be starting. Requests routed to v2 can fail.']],
  'aws-fundamentals': ['filter','Read label','A service should read parcel labels but never private objects. Which resource scope works?',
    ['Allow GetObject under labels/*','Prefix','Labels only','Both the action and the resource must match. Other prefixes have no grant in this policy.'],
    ['Allow GetObject across the bucket','Bucket','All objects','A read-only policy still exposes private objects if its resource scope is too wide.']],
};

const hints: Record<string,string> = {
  'html-basics': 'Put the mouse away. Which form element understands Enter and knows when an email is missing?',
  'rest-apis': 'Draw two timelines. Mark when each search started and when it finished. Which event tells you what the person wanted?',
  'web-performance': 'Cover the photo with a blank box. If its width is 400 pixels, can you work out its height before any bytes arrive?',
  'nodejs-express': 'What evidence would you need to say the shift does not exist? Did the database give you that evidence?',
  postgresql: 'Let both people check availability before either person books. Where could you still stop the second booking?',
  nextjs: 'Imagine refreshing the page immediately after the message appears. What will the server remember?',
  'python-basics': 'Try printing True == 1 and type(True) in Python. Which check preserves the difference?',
  fastapi: 'Compare the JSON values 8 and “8”. Would the caller discover a mistake if you silently changed the type?',
  'system-design-basics': 'Write the updated list on paper. Cross out the first two positions. Which ID would you see again?',
  'sql-advanced': 'Swap the order of the two rows. Should that change the amount in a published report?',
  airflow: 'The first write already reached the table. Predict the total after running the same job twice.',
  dbt: 'Sketch two calendars side by side. What happens to a date that appears only on the expected calendar?',
  'linux-cli': 'A response reached your script. Which part tells you whether the service could do the work?',
  kubernetes: 'Think of a shop with the lights on and the door still locked. Which signal tells customers they can enter?',
  'aws-fundamentals': 'Test the same read against labels/42 and private/42. Which part of the permission distinguishes the two?',
};

const headings = ['Task','Sample input','Worked solution','Expected output','Subtle failure','Check the fix','Portfolio artefact','Trade-off'];

export default function WorkedPractice({ id, example, onSolve, next }: {id:string; example:string; onSolve: () => void; next?: () => void}) {
  const [choice, setChoice] = useState<Branch | null>(null);
  const [hint, setHint] = useState(false);
  const [answer, setAnswer] = useState(false);
  const [peeked, setPeeked] = useState(false);
  if (!scenarios[id]) return <pre>{example}</pre>;
  const [icon, input, question, good, bad] = scenarios[id];
  const correct = choice === good;
  const options = id.charCodeAt(1) % 2 ? [good,bad] : [bad,good];
  const note = example.split('Sample input')[1]?.split('Worked solution')[0].trim();
  const pieces = example.split(new RegExp('^('+headings.join('|')+')$', 'm'));
  return <div className="worked-lab" id={'practice-'+id} tabIndex={-1}>
    <h4>{question}</h4>
    <Flow selected={1} label="Trace the decision" steps={[
      [icon,'Input',input,note || question],
      ['filter','Rule',choice?.[1] ?? 'Choose',choice?.[0] ?? 'Choose one of the two rules below to test it.'],
      [choice ? correct ? 'check':'warning' : 'chart','Result',choice?.[2] ?? '?',choice?.[3] ?? 'Follow the arrows to see the effect of your choice.'],
    ]} />
    <div className="lesson-actions">{options.map(option =>
      <button key={option[0]} type="button" aria-pressed={choice===option} onClick={()=>{setChoice(option); if(option===good && !peeked)onSolve();}}>{option[0]}</button>)}</div>
    <div role="status">{choice && <p><strong>{correct ? 'That works. ' : 'Try again. '}</strong>{choice[3]}</p>}</div>
    <div className="lesson-actions">
      <button type="button" aria-expanded={hint} onClick={() => setHint(!hint)}>{hint ? 'Hide hint' : 'Hint'}</button>
      <button type="button" aria-expanded={answer} onClick={() => {
        if (!answer && !correct) setPeeked(true);
        setAnswer(!answer);
      }}>{answer ? 'Hide answer' : 'See answer'}</button>
      {peeked && <button type="button" onClick={() => {
        setChoice(null); setHint(false); setAnswer(false); setPeeked(false);
      }}>Try again</button>}
    </div>
    {hint && <p className="ai-hint">{hints[id]}</p>}
    {answer && <div className="ai-why">
      <strong>{good[0]}</strong><p>{good[3]}</p>
      <strong>What goes wrong with the other option?</strong><p>{bad[3]}</p>
      {peeked && <p>Choose “Try again” to solve it yourself and record progress.</p>}
    </div>}
    {correct && !peeked && next && <button className="practice-next" type="button" onClick={next}>Next decision →</button>}
    <details><summary>Walk through the solution</summary>
      {pieces.map((text,i)=> i%2 ? <section key={text}>
        <h5>{text}</h5>
        {i===3 || i===5 || i===7 ? <pre><code>{pieces[i+1].trim()}</code></pre> : <p>{pieces[i+1].trim()}</p>}
      </section> : null)}
    </details>
  </div>;
}
