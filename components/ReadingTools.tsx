'use client';

import { useState } from 'react';

export default function ReadingTools() {
  const [large, setLarge] = useState(false);
  return (
    <div className="reading-tools">
      <button type="button" aria-pressed={large} onClick={() => setLarge(!large)}>
        <span aria-hidden="true">Aa</span> Larger text
      </button>
    </div>
  );
}
