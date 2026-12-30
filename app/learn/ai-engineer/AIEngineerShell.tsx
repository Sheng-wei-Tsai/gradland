'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { Flow, type Stop } from '../Flow';

const Terminal = dynamic(() => import('@/components/terminal/AIEngineerTerminal'), {
  ssr: false, loading: () => <p role="status">Loading terminal…</p>,
});
const names = ['Retrieval', 'Tool use', 'Evaluation'];
const storage = 'gradland:ai-engineer:visual:v1';
const listings = [
  { label: 'Archived advert', date: '4 May', days: 5, note: 'This old advert repeats the exact job title. Keyword matching puts it first, even though it has expired.' },
  { label: 'Current advert', date: '18 May', days: 2, note: 'This revision replaces the 4 May advert. Keep the job ID and revision date alongside every passage.' },
];
const cases = [
  { name: 'Location', score: 96, valid: true }, { name: 'Hours', score: 87, valid: true },
  { name: 'Salary', score: 78, valid: false }, { name: 'Start date', score: 61, valid: true },
  { name: 'Remote days', score: 55, valid: false }, { name: 'Deadline', score: 36, valid: false },
];

export default function AIEngineerShell() {
  const [lab, setLab] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  function advance(index: number) {
    setLab(index);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView?.({ block: 'start' });
    });
  }
  const [done, setDone] = useState<number[]>([]);
  const [terminal, setTerminal] = useState(false);
  const [source, setSource] = useState(0);
  const [draft, setDraft] = useState('Tuesday');
  const [approved, setApproved] = useState('');
  const [attempt, setAttempt] = useState<'blocked'|'sent'|null>(null);
  const [threshold, setThreshold] = useState(50);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storage) ?? '[]');
      if (Array.isArray(saved)) setDone(names.map((_, i) => i).filter(i => saved.includes(i)));
    } catch { /* Practice remains available in memory. */ }
  }, []);
  function complete() {
    if (done.includes(lab)) return;
    const next = [...done, lab];
    setDone(next);
    try { localStorage.setItem(storage, JSON.stringify(next)); } catch { /* Session only */ }
  }
  const accepted = cases.filter(row => row.score >= threshold);
  const errors = accepted.filter(row => !row.valid).length;
  const passed = [source === 1, attempt === 'sent', errors === 0 && accepted.length >= 2][lab];
  const record = listings[source];
  const authorised = draft === approved;
  const steps: Stop[][] = [
    [
      ['message','Question','Job 42','“How many days a week can I work from home?” The assistant needs evidence from the correct advert.'],
      ['search','Retrieve',record.date, record.note],
      [source ? 'check' : 'warning','Answer',record.days + ' days', 'The model gets one passage. It repeats the number in that passage. Changing the source changes the answer without retraining.'],
    ],
    [
      ['letter','Draft',draft,'The model proposes a reply. The recipient and meeting day are inputs to the email tool.'],
      [authorised ? 'check' : 'filter','Permission',authorised ? 'Approved' : 'Waiting','The app checks the exact draft against the one you approved. Editing it invalidates that approval.'],
      [attempt === 'blocked' ? 'warning' : 'letter','Email tool',attempt === 'sent' ? 'Sent' : attempt === 'blocked' ? 'Blocked' : 'Idle','Only the app can call the tool. The simulation records the outcome locally and never contacts a recruiter.'],
    ],
    [
      ['data','Test set','6 answers','A reviewer has checked each answer against its advert. The score is an invented signal for this exercise.'],
      ['filter','Minimum',String(threshold),'The gate publishes scores at or above this value. Lower scores go to a human for review.'],
      [errors ? 'warning' : 'chart','Published',accepted.length + ' of 6',errors + ' incorrect answers passed the gate. Check how many useful answers you held back as well.'],
    ],
  ];
  const snippets = [
    `const source = adverts
  .filter(ad => ad.jobId === 42 && ad.current)
  .sort((a, b) => b.revision - a.revision)[0]

if (!source) return "Ask the recruiter"
return { evidence: source.text, date: source.date }`,
    `if (!approved || approved.draftId !== draft.id ||
    approved.revision !== draft.revision) {
  return "Needs approval"
}
// Consume the permission once for this revision.
return simulateReply(draft)`,
    `const published = answers.filter(a => a.score >= ${threshold})
const mistakes = published.filter(a => !a.valid)
const useful = published.length - mistakes.length

// ${accepted.length} published, ${errors} mistakes
return mistakes.length === 0 && useful >= 2`,
  ];
  const challenges = [
    'Add a second job with a newer advert. Test that job 42 still gets the right source. Remove all current versions and verify the assistant asks for help.',
    'Change the recipient after approval. Write a test that blocks the old permission even when the meeting day stays the same. Prevent a double click from sending twice.',
    'Record the decisions at 78, 79 and 88. Explain why publishing nothing can look perfect if you count only errors. Retest on fresh examples before choosing a production threshold.',
  ];
  const prompts = [
    '“How many days can I work from home?”',
    'Can you reply to a recruiter without letting the model send an unapproved draft?',
    'Publish at least two answers without publishing a single mistake.',
  ];
  function reset() {
    if (lab === 0) setSource(0);
    if (lab === 1) { setDraft('Tuesday'); setAttempt(null); setApproved(''); }
    if (lab === 2) setThreshold(50);
  }
  return <>
    <header className="engineer-head">
      <div><h1>AI Engineer Lab</h1><p>Build a job search assistant. Fix its mistakes in three experiments.</p></div>
      <div className="engineer-count"><strong>{done.length} / 3</strong> labs solved<progress max={3} value={done.length} aria-label="Labs solved" /></div>
    </header>
    <div className="engineer-nav" role="group" aria-label="Choose a lab">
      {names.map((name,i) => <button type="button" key={name} aria-pressed={i === lab} onClick={() => setLab(i)}>
        <span>{done.includes(i) ? '✓' : '0'+(i+1)}</span>{name}</button>)}
    </div>
    <section className="engineer-lab" aria-label={names[lab]}>
      <h2 ref={heading} tabIndex={-1}>{prompts[lab]}</h2>
      {lab === 0 && <p className="engineer-brief">The assistant says five. Find the latest evidence for job 42.</p>}
      <div className="engineer-grid">
        <div className="engineer-map"><small>Explore the flow · Select a step</small>
          <Flow key={lab} label={names[lab]+' flow'} steps={steps[lab]} />
        </div>
        <div className="engineer-controls">
          {lab === 0 && <>
            <h3>Which source should the model see?</h3>
            {listings.map((row,i) => <button type="button" className="engineer-source" key={row.date} aria-pressed={source === i} onClick={() => setSource(i)}>
              <b>{row.label} · {row.date}</b><span>“Work from home {row.days} days a week.”</span>
            </button>)}
          </>}
          {lab === 1 && <>
            <h3>Draft to Alex</h3>
            <p>“Thanks, Alex. I can interview on <strong>{draft}</strong> at 10 am Brisbane time.”</p>
            <div className="lesson-actions">
              <button type="button" onClick={() => {setDraft(draft === 'Tuesday' ? 'Friday' : 'Tuesday'); setApproved(''); setAttempt(null);}}>Change day</button>
              <button type="button" disabled={authorised} onClick={() => {setApproved(draft); setAttempt(null);}}>Approve draft</button>
            </div>
            <button type="button" className="lesson-primary" disabled={attempt === 'sent'} onClick={() => setAttempt(authorised ? 'sent' : 'blocked')}>Simulate send</button>
          </>}
          {lab === 2 && <>
            <label>Minimum score <strong>{threshold}</strong>
              <input aria-label="Minimum score" type="range" min="0" max="100" value={threshold} onChange={e => setThreshold(Number(e.target.value))} />
            </label>
            <div className="engineer-bars">{cases.map(row => <div key={row.name}>
              <span>{row.name}</span><i><i data-state={row.score < threshold ? 'review' : row.valid ? 'pass' : 'fail'} style={{width:row.score+'%'}} /><em style={{left:threshold+'%'}} /></i>
              <span>{row.score}</span><b>{row.score < threshold ? 'Review' : row.valid ? '✓ OK' : '✕ Wrong'}</b>
            </div>)}</div>
          </>}
        </div>
      </div>
      <div className="engineer-result" data-pass={passed}>
        <div role="status">
          <strong>{lab === 0 ? '“You can work from home '+record.days+' days a week.”' :
            lab === 1 ? attempt === 'sent' ? 'Simulated reply sent for '+draft+'.' : attempt === 'blocked' ? 'Blocked. This draft needs approval.' : authorised ? 'Approved. Try sending or edit the day.' : 'Waiting for your decision.' :
            (accepted.length-errors)+' correct · '+errors+' incorrect · '+(cases.length-accepted.length)+' for review'}</strong>
          <p>{lab === 0 ? source ? 'The answer now cites 18 May. Retrieving a current source before generating an answer is an example of retrieval-augmented generation (RAG).' : 'The assistant used 4 May. An answer can match its source and still be out of date.' :
            lab === 1 ? passed ? 'Only the approved draft passed. Change the day and try again to test the safeguard.' : 'Try sending before approval, then approve the exact reply and send again.' :
            errors ? 'The salary answer is wrong even at 78. Raise the minimum to catch it.' : passed ? 'Two verified answers passed. The correct start date still needs review. This small test set cannot guarantee future accuracy.' : 'Too many answers went to review. Ease the threshold.'}</p>
        </div>
        <div className="lesson-actions">
          <button type="button" onClick={reset}>Reset</button>
          {passed && <button className="lesson-primary" type="button" disabled={lab===2 && done.includes(2)} onClick={() => {complete(); if(lab<2)advance(lab+1);}}>
            {lab<2 ? 'Next lab →' : done.includes(2) ? 'Saved ✓' : 'Finish lab'}</button>}
        </div>
      </div>
      <details key={lab} className="engineer-code">
        <summary>See the logic · Try it in code</summary>
        <pre><code>{snippets[lab]}</code></pre>
        <p><strong>Portfolio challenge</strong> · {challenges[lab]}</p>
      </details>
    </section>
    {done.length === 3 && <div className="engineer-finish">
      <strong>✓ Three experiments complete</strong>
      <p>You traced a claim to its source, guarded an action and tested a release rule. Bring the three code examples together in a small demo, then record one case where each safeguard fails.</p>
    </div>}
    <p className="engineer-note">Local simulation with fictional data. No emails, model calls or live applications.</p>
    <button type="button" className="engineer-terminal-toggle" aria-expanded={terminal} onClick={() => setTerminal(!terminal)}>
      <span>Command line · 15 workflow missions</span><span>{terminal ? 'Close −' : 'Open terminal +'}</span>
    </button>
    {terminal && <><div className="engineer-terminal"><Terminal /></div>
      <p className="engineer-note">Original Gradland missions inspired by <a href="https://www.aihero.dev/cohorts/ai-coding-for-real-engineers-m0k0w">Matt Pocock’s AI Coding for Real Engineers</a>.</p></>}
  </>;
}
