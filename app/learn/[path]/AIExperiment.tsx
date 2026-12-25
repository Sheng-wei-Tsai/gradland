import { useState } from 'react';
import type { Incident } from '@/lib/learn/incidents';

function Split() {
  const [seen, setSeen] = useState(6);
  const score = (100 * (3+seen)/(4+seen)).toFixed(1);
  return <>
    <h5>Can the score rise without a better model?</h5>
    <p>Keep the four new jobs fixed. Add back any of the six correct predictions for jobs the model saw during training.</p>
    <label>Previously seen examples included
      <input type="range" min={0} max={6} value={seen} onChange={e=>setSeen(e.target.valueAsNumber)} />
    </label>
    <div className="audit-tiles" aria-hidden="true">
      {Array.from({length:10},(_,i) => <b key={i} className={i<3?'kept':i===3?'missed':i<4+seen?'seen':''}>
        {i<3?'✓':i===3?'×':i<4+seen?'S':'–'}
      </b>)}
    </div>
    <output>
      <strong>{seen} seen · {3+seen}/{4+seen} correct · {score}%</strong>
      <span>New jobs alone: 3 correct, 1 missed (75%). {seen ? 'Every S adds a familiar job. The score changes even though no prediction improved.' : 'The six familiar jobs are out. This is a small diagnostic slice. Test more unseen jobs before drawing conclusions.'}</span>
    </output>
  </>;
}

const chunks = [
  {id:'A',label:'Archived',size:180},
  {id:'B',label:'Other job',size:120},
  {id:'C',label:'Overview',size:140},
  {id:'D',label:'Policy',size:110},
  {id:'E',label:'Contact',size:90},
];

function Packing({budget,filtered}:{budget:number;filtered:boolean}) {
  let left = budget;
  const picked: string[] = [];
  for (const c of chunks) {
    if (filtered && (c.id==='A'||c.id==='B')) continue;
    if (c.size>left) continue;
    picked.push(c.id);
    left -= c.size;
  }
  return <span className="audit-pack">
    <b>{filtered ? 'Current Job 42 only' : 'All search results'}</b>
    <span className="audit-bar" aria-hidden="true">
      {chunks.filter(c=>picked.includes(c.id)).map(c=><span key={c.id} data-id={c.id}
        style={{width:(c.size/budget)*100+'%'}}>{c.id}</span>)}
    </span>
    <span>{picked.join(' + ') || 'Empty'} · {budget-left}/{budget} tokens · {left} free</span>
    <strong>{picked.includes('D') ? 'D supports 2 days' : 'No D → abstain'}</strong>
    {picked.includes('A') && picked.includes('D') &&
      <span>Conflicting policies: archived A says five days. Cite current D for two days.</span>}
  </span>;
}

function Retrieval() {
  const [budget,setBudget] = useState(250);
  return <>
    <h5>Can more room make retrieval worse?</h5>
    <p>Scan from A to E. Skip any passage that will not fit. Both rows now enforce the same citation check. Only D can support the answer.</p>
    <div className="audit-key">{chunks.map(c=><span key={c.id}><b>{c.id}</b> {c.label} · {c.size}</span>)}</div>
    <label>Evidence budget · {budget} tokens
      <input type="range" min={100} max={400} step={1} value={budget} onChange={e=>setBudget(e.target.valueAsNumber)}/>
    </label>
    <div className="lesson-actions">{[110,140,250,340].map(n=>
      <button type="button" key={n} aria-pressed={n===budget} onClick={()=>setBudget(n)}>{n}</button>)}</div>
    <output>
      <Packing budget={budget} filtered={false}/>
      <Packing budget={budget} filtered/>
      <span>{budget<110 ? 'D needs 110 tokens. Even an empty context cannot fit it yet.' :
        budget<140 ? 'C is too large. Skipping it leaves room for D in the filtered search.' :
        budget<250 ? 'C now fits first. D needs 110 more tokens. Try 110, then 250, and watch the policy disappear and return.' :
        'The filtered search keeps C and D. The unfiltered search spends 180 tokens on A first. A higher rank cannot make an archived claim current.'}</span>
    </output>
  </>;
}

function Release() {
  const [fixed,fix] = useState(false);
  const [latency,setLatency] = useState(1450);
  const pass = fixed && latency<=2000;
  return <>
    <h5>Would you release this build?</h5>
    <p>Replay the same 100 questions. Change one unsupported answer to a correct abstention, then increase the 95th percentile response time.</p>
    <div className="lesson-actions">
      <button type="button" aria-pressed={fixed} onClick={()=>fix(!fixed)}>{fixed?'Restore original answer':'Fix one unsupported answer'}</button>
    </div>
    <label>Response time at p95
      <input type="range" min={1000} max={3000} step={50} value={latency} onChange={e=>setLatency(e.target.valueAsNumber)}/>
    </label>
    <output>
      <span className="audit-gate">Accuracy · {fixed?97:96}/100 ≥ 95 · Pass</span>
      <span className="audit-gate">Unsupported answers · {fixed?'0/100 · Pass':'1/100 · Fail'}<br/>Missing-source subset · {fixed?'0/8':'1/8'}</span>
      <span className="audit-gate">p95 · {latency} ms · {latency<=2000?'Pass':'Fail'}</span>
      <strong>{pass?'Eligible for rollout':'Hold the release'}</strong>
      <span>{!fixed?'One unsupported answer fails the safety check, even at 96% accuracy.':latency>2000?
        'The assistant now abstains correctly. The response at the 95th percentile still takes longer than 2,000 ms.':
        'All three checks pass on this sample. Keep monitoring unsupported claims as traffic grows.'}</span>
    </output>
  </>;
}

export default function AIExperiment({lab}:{lab:NonNullable<Incident['aiLab']>}) {
  return <section className="case-experiment audit-lab">
    {lab==='split'?<Split/>:lab==='retrieval'?<Retrieval/>:<Release/>}
  </section>;
}
