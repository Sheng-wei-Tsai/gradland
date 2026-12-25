import { useState } from 'react';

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

export default function Experiment({role}:{role:string}) {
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
