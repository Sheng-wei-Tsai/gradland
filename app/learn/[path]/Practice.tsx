'use client';

import { useState } from 'react';
import type { Lab } from '@/lib/learn-labs';

export default function Practice({ lab }: { lab: Lab }) {
  const [answer, setAnswer] = useState<number>();
  const [hint, setHint] = useState(false);
  const [show, setShow] = useState(false);
  return (
    <section className="learn-practice">
      <h3>{lab.title}</h3>
      <ol>{lab.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <p><strong>Check your build</strong> · {lab.check}</p>
      <fieldset>
        <legend>{lab.question}</legend>
        {lab.choices.map((choice, index) => (
          <button key={choice} type="button" aria-pressed={answer === index} onClick={() => setAnswer(index)}>
            {choice}
          </button>
        ))}
      </fieldset>
      <div role="status">
        {answer !== undefined && <p><strong>{answer === lab.correct ? 'Correct.' : 'Try again.'}</strong> {answer !== lab.correct && lab.mistakes?.[answer] ? lab.mistakes[answer] : lab.explanation}</p>}
      </div>
      <div className="lesson-actions">
        {lab.hint && <button type="button" aria-expanded={hint} onClick={() => setHint(!hint)}>{hint ? 'Hide hint' : 'Hint'}</button>}
        <button type="button" aria-expanded={show} onClick={() => setShow(!show)}>{show ? 'Hide answer' : 'See answer'}</button>
      </div>
      {hint && <p className="ai-hint">{lab.hint}</p>}
      {show && <div className="ai-why"><strong>{lab.choices[lab.correct]}</strong><p>{lab.explanation}</p></div>}
      <p><strong>Interview drill</strong> · {lab.interview}</p>
    </section>
  );
}
