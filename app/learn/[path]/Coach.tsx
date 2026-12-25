'use client';

import { useState } from 'react';
import type { CourseLesson } from '@/lib/learn/ai-course';
import Compare from './Compare';
import { Flow } from '../Flow';

type Props = {
  lesson: CourseLesson;
  onSolve: () => void;
  next?: () => void;
};

export default function Coach({ lesson, onSolve, next }: Props) {
  const [choice, setChoice] = useState<number>();
  const [hints, setHints] = useState(0);
  const [shown, setShown] = useState(false);
  const [peeked, setPeeked] = useState(false);
  const right = choice === lesson.correct;
  const labels = lesson.flow;
  function retry() {
    setChoice(undefined);
    setShown(false);
    setHints(0);
    setPeeked(false);
  }
  return <div className="worked-lab ai-coach" tabIndex={-1} id={'practice-'+lesson.id}>
    <h4>{lesson.name}</h4>
    <small>Follow the arrows · Select a step</small>
    <Flow label={lesson.name+' diagram'} selected={0} steps={[
      ['data', 'Start', labels[0], lesson.hook],
      ['filter', 'Decide', labels[1], lesson.concept],
      [right ? 'check' : choice === undefined ? 'chart' : 'warning', 'Check', labels[2],
        choice === undefined ? lesson.question : lesson.reasons[choice]],
    ]}/>
    <fieldset>
      <legend>{lesson.question}</legend>
      {lesson.choices.map((option,i) => <button type="button" className="ai-choice" key={option}
        aria-pressed={choice===i} onClick={() => {
          setChoice(i);
          if (i===lesson.correct && !peeked) onSolve();
        }}>
        <b aria-hidden="true">{'ABC'[i]}</b>{option}
      </button>)}
    </fieldset>
    <div role="status">
      {choice !== undefined && <p><strong>{right ? 'Exactly. ' : 'Look again. '}</strong>{lesson.reasons[choice]}</p>}
    </div>
    <div className="lesson-actions">
      <button type="button" disabled={hints===2} onClick={() => setHints(n => Math.min(2,n+1))}>
        {['Hint','Another hint','Both hints open'][hints]}
      </button>
      <button type="button" aria-expanded={shown} onClick={() => {
        if (!shown && !right) setPeeked(true);
        setShown(!shown);
      }}>{shown ? 'Hide answer' : 'See answer'}</button>
      {(choice!==undefined || hints>0 || peeked) && <button type="button" onClick={retry}>Try again</button>}
    </div>
    <div aria-live="polite">
      {lesson.hints.slice(0,hints).map((hint,i) => <p className="ai-hint" key={hint}><b>Hint {i+1}</b> · {hint}</p>)}
    </div>
    {(shown || right) && <Compare id={lesson.id} />}
    {shown && <div className="ai-why">
      <h4>{'ABC'[lesson.correct]} · {lesson.choices[lesson.correct]}</h4>
      <ol>{lesson.answer.split(/(?<=[.!?]) (?=[A-Z])/).map(step => <li key={step}>{step}</li>)}</ol>
      <h5>Why the other choices fall short</h5>
      {lesson.reasons.map((reason,i) => i !== lesson.correct && <p key={reason}><b>{'ABC'[i]}</b> · {reason}</p>)}
      {peeked && <p>Ready to check your understanding? Choose “Try again” and answer without the solution to record a solve.</p>}
    </div>}
    {(shown || right) && <p className="ai-transfer"><b>Make it yours</b> · {lesson.task}</p>}
    {right && !peeked && next && <button className="practice-next" type="button" onClick={next}>Next decision →</button>}
    {right && !peeked && !next && <p><strong>All nine decisions solved.</strong> Now show someone a case where your assistant refuses to guess. Explain what evidence would change its answer.</p>}
  </div>;
}
