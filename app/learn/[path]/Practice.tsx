'use client';

import { useState } from 'react';
import type { Lab } from '@/lib/learn-labs';

export default function Practice({ lab }: { lab: Lab }) {
  const [answer, setAnswer] = useState<number>();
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
        {answer !== undefined && <p><strong>{answer === lab.correct ? 'Correct.' : 'Try again.'}</strong> {lab.explanation}</p>}
      </div>
      <p><strong>Interview drill</strong> · {lab.interview}</p>
    </section>
  );
}
