'use client';

import { useEffect, useRef, useState } from 'react';
import type { Incident } from '@/lib/learn/incidents';
import AIExperiment from './AIExperiment';
import Experiment from './Experiment';
import { Flow } from '../Flow';

const initial = {choice: undefined as number | undefined, hints: 0, answer: false};

function Decision({step, advance, label, state, update}: {
  step: Incident['diagnose']; advance: () => void; label: string;
  state: typeof initial; update: (next: typeof initial) => void;
}) {
  const {choice, hints, answer} = state;
  const right = choice === step.correct;
  return <>
    <fieldset>
      <legend>{step.question}</legend>
      {step.choices.map((text,i) => <button key={text} type="button" className="ai-choice"
        aria-pressed={choice===i} onClick={() => update({...state,choice:i})}>
        <b aria-hidden="true">{'ABC'[i]}</b>{text}
      </button>)}
    </fieldset>
    <div role="status">{choice !== undefined && <p>
      <b>{right ? 'That works. ' : 'Trace it again. '}</b>{step.reasons[choice]}
    </p>}</div>
    <div className="lesson-actions">
      <button type="button" aria-disabled={hints===2}
        onClick={() => { if (hints < 2) update({...state,hints:hints+1}); }}>
        {['Hint','Another hint','Both hints open'][hints]}
      </button>
      <button type="button" aria-expanded={answer} onClick={() => update({...state,answer:!answer})}>{answer ? 'Hide answer' : 'See answer'}</button>
      <button type="button" onClick={() => update(initial)}>Try again</button>
    </div>
    <div aria-live="polite">
      {step.hints.slice(0,hints).map(h => <p key={h} className="ai-hint">{h}</p>)}
    </div>
    {(right || answer) && <div className="ai-why" aria-live="polite">
      <strong>{step.choices[step.correct]}</strong>
      <p>{step.explanation}</p>
      {answer && step.reasons.map((reason,i) => i!==step.correct && i!==choice &&
        <p key={reason}><b>Why {'ABC'[i]} fails</b> · {reason}</p>)}
      <button className="practice-next" type="button" onClick={advance}>{label} →</button>
    </div>}
  </>;
}

export default function IncidentLab({ item, id, role, phase }: { item: Incident; id: string; role: string; phase: number }) {
  const panel = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const openLinkedCase = () => {
      if (!panel.current || window.location.hash !== '#'+id) return;
      panel.current.open = true;
      panel.current.querySelector('summary')?.focus({preventScroll:true});
      panel.current.scrollIntoView?.({block:'start'});
    };
    openLinkedCase();
    window.addEventListener('hashchange',openLinkedCase);
    return () => window.removeEventListener('hashchange',openLinkedCase);
  }, [id]);
  const [diagnosis, setDiagnosis] = useState(initial);
  const [repair, setRepair] = useState(initial);
  const [stage, setStage] = useState(0);
  const [prediction, write] = useState('');
  const [rubric, reveal] = useState(false);
  const labels = ['Diagnose','Repair','Verify'];
  function move(next: number) {
    setStage(next);
    requestAnimationFrame(() => {
      const heading = document.getElementById(id+'-step');
      heading?.focus({preventScroll:true});
      heading?.scrollIntoView?.({block:'start'});
    });
  }
  return <details ref={panel} className="incident" id={id}>
    <summary><small>Advanced case study</small>{item.title}</summary>
    <div className="worked-lab ai-coach">
      <p>{item.brief}</p>
      <h4>Read the evidence</h4>
      <pre><code>{item.evidence}</code></pre>
      <h4 id={id+'-step'} tabIndex={-1}>{stage+1} / 3 · {labels[stage]}</h4>
      {stage < 2 ? <Decision key={stage} state={stage===0 ? diagnosis : repair}
        update={stage===0 ? setDiagnosis : setRepair} step={stage===0 ? item.diagnose : item.repair}
        advance={() => move(stage+1)} label={stage===0 ? 'Choose a repair' : 'Test the fix'}/> : <>
        {item.outcome && <><h5>Observed result</h5><pre>{item.outcome}</pre></>}
        <small>Choose a step to trace the failure</small>
        <Flow label="Trace the incident" selected={0} steps={[
          ['data','Start',item.flow[0],item.trace[0]],
          ['filter','Process',item.flow[1],item.trace[1]],
          ['warning','Symptom',item.flow[2],item.trace[2]],
        ]}/>
        {item.aiLab ? <>
          <AIExperiment lab={item.aiLab}/>
          <details>
            <summary>Run the Python 3 example · {item.patch.trim().split('\n').length} lines</summary>
            <p>Copy this into a local Python file. It uses only the standard library and sample data. Change one input and try to predict which assertion will fail.</p>
            <pre><code>{item.patch}</code></pre>
          </details>
        </> : <>
          <h5>Inspect the change</h5>
          <pre><code>{item.patch}</code></pre>
        </>}
        <h5>Prove it holds</h5>
        <p>{item.verify}</p>
        {!item.aiLab && <Experiment role={role} phase={phase} />}
        <label htmlFor={id+'-prediction'}><strong>Change the constraints</strong><br/>{item.stretch}</label>
        <textarea id={id+'-prediction'} value={prediction} rows={4} maxLength={1800}
          onChange={e => write(e.target.value)} placeholder="What would you change, and how would you test it?" />
        <small>Scratchpad only. Your notes stay here until you leave or reload.</small>
        <div className="lesson-actions">
          <button type="button" aria-expanded={rubric} onClick={() => reveal(!rubric)}>{rubric ? 'Hide checklist' : 'Compare my reasoning'}</button>
        </div>
        {rubric && <p className="ai-why">{item.rubric}</p>}
      </>}
      {stage > 0 && <div className="lesson-actions"><button type="button" onClick={() => move(stage-1)}>← Review {labels[stage-1].toLowerCase()}</button></div>}
    </div>
  </details>;
}
