import { useState } from 'react';
import { roleExperiments, type RoleExperiment } from '@/lib/learn/role-experiments';

type Experiment = {
  label: string; min: number; max: number; start: number; unit: string;
  run: (n:number) => [string,string,string];
};

const experiments: Record<string,Experiment> = {
  frontend: {
    label: 'When does Perth page 2 arrive? Melbourne starts at 200 ms and paints at 340 ms.',
    min: 150, max: 600, start: 510, unit: 'ms',
    run: t => [t===200 ? 'At switch' : Math.abs(t-200)+(t<200?' ms before switch':' ms after switch'),t<200?'Perth active':'City changed',t<200
      ? 'Append the Perth card. Melbourne will replace the list at 340 ms.'
      : t<340 ? 'Discard the Perth card. The city change invalidated it before Melbourne painted.'
      : 'Melbourne has painted four cards. Discard the old reply to keep that list intact.'],
  },
  fullstack: {
    label: 'The server holds version 5. Which version does the phone send in If-Match?',
    min: 3, max: 6, start: 4, unit: '',
    run: v => [v===5?'Match':'Mismatch',v===5?'200 OK':'412 failed',v===5
      ? 'One row matches. Save the edit and advance to version 6.'
      : 'Zero rows match. Keep version 5 intact. A future version is just as invalid as an old one.'],
  },
  backend: {
    label: 'Six seats are booked out of eight. Priya goes first. How many seats does she request before Sam asks for one?',
    min: 1, max: 4, start: 2, unit: 'seats',
    run: n => {
      const booked = n<=2 ? 6+n : 6;
      return ['Final '+Math.min(booked+1,8)+'/8',booked===8?'Sam rejected':'Sam gets 1',n>2
        ? 'Priya asked for more than two, so her whole request failed. Sam takes the seventh seat.'
        : booked===8 ? 'Priya takes both remaining seats. Sam receives a conflict. No ninth seat is created.'
        : 'Both requests fit. Each transaction adds one and the final count is eight.'];
    },
  },
  'data-engineer': {
    label: 'Move Sydney’s UTC offset. What happens to the 18 December cohort when A204 clicks at 13:15 UTC?',
    min:10,max:11,start:11,unit:'hours',
    run: h => [h===11?'00:15':'23:15',h===11?'2 of 3':'2 of 4',h===11
      ? 'A204 belongs to tomorrow. The other three applications include two confirmations.'
      : 'In this hypothetical standard-time example, A204 moves into today. The denominator rises, while the two confirmations stay put.'],
  },
  devops: {
    label: 'Two existing pods use 241 and 244 MiB. Change the new pod’s peak memory on a 768 MiB node.',
    min:200,max:384,start:312,unit:'MiB',
    run: n => {
      const free = 768-241-244-n;
      return [(485+n)+' MiB', Math.abs(free)+(free<0?' over':' free'),free<0
        ? 'The three pods exceed the fixture budget. Reduce peak usage or change the rollout plan.'
        : 'The arithmetic fits. Leave headroom for spikes and check readiness before handing over traffic.'];
    },
  },
};

function MiddlePhase({role}:{role:string}) {
  const spec = experiments[role];
  const [value, change] = useState(spec.start);
  const [first,second,reason] = spec.run(value);
  const valueText = role==='data-engineer' ? 'UTC+'+value :
    (value+' '+(role==='backend' && value===1 ? 'seat' : spec.unit)).trim();
  return <section className="case-experiment">
    <h5>Predict the outcome, then move the slider</h5>
    <label>{spec.label}
      <input type="range" min={spec.min} max={spec.max} value={value}
        aria-valuetext={valueText} onChange={e=>change(e.target.valueAsNumber)} />
    </label>
    <output>
      <strong>{valueText} → {first} → {second}</strong>
      <span>{reason}</span>
    </output>
  </section>;
}

function Comparison({ spec, probes }: { spec: RoleExperiment; probes: boolean }) {
  const [value, change] = useState(spec.start);
  const [passing, setPassing] = useState(false);
  const {before,after,why} = spec.run(value,passing);
  const format = (n:number) => {
    const singular: Record<string,string> = {retries:'retry',sends:'send',skills:'skill',copies:'copy'};
    const unit = n===1 ? singular[spec.unit] ?? spec.unit : spec.unit;
    return spec.format?.(n) ?? (n+' '+unit).trim();
  };
  return <section className="case-experiment compare-run">
    <small>Interactive experiment</small>
    <h5>{spec.title}</h5>
    <p>{spec.prompt}</p>
    <label>
      <span className="compare-control">{spec.label}<b>{format(value)}</b></span>
      <input type="range" min={spec.min} max={spec.max} step={spec.step} value={value}
        aria-label={spec.label} aria-valuetext={format(value)}
        onChange={event => change(event.target.valueAsNumber)} />
    </label>
    <div className="lesson-actions compare-presets">
      {spec.presets.map(n=><button type="button" key={n} aria-pressed={n===value}
        onClick={()=>change(n)}>{format(n)}</button>)}
    </div>
    {probes && <div className="lesson-actions">
      <button type="button" aria-pressed={passing} onClick={()=>setPassing(!passing)}>
        {passing ? 'Simulate 20 failed checks' : 'Simulate 20 passing checks'}
      </button>
    </div>}
    <output>
      <span className="compare-grid">
        <b>Before</b><b>After repair</b>
        {['Input','Process','Result'].map((label,i)=>
          <span key={label} className="compare-pair">
            {[before,after].map((trace,j)=>
              <span className="compare-node" key={j}>
                {i>0 && <span aria-hidden="true" className="compare-arrow">↓</span>}
                <small>{label}</small>{trace[i]}
              </span>)}
          </span>)}
      </span>
      <span className="compare-why">{why}</span>
    </output>
    <div className="lesson-actions">
      <button type="button" onClick={()=>{change(spec.start); setPassing(false);}}>Reset experiment</button>
    </div>
  </section>;
}

export default function Experiment({role,phase}:{role:string;phase:number}) {
  if (phase===1) return <MiddlePhase role={role}/>;
  return <Comparison probes={role==='devops' && phase===2} spec={roleExperiments[role+'-'+phase]}/>;
}
