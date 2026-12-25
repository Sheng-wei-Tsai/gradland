import { incidents as frontend } from './depth-frontend';
import { incidents as fullstack } from './depth-fullstack';
import { incidents as backend } from './depth-backend';
import { incidents as data } from './depth-data-engineer';
import { incidents as devops } from './depth-devops';

type Three = readonly [string,string,string];
type Decision = {
  question: string;
  choices: Three;
  correct: number;
  hints: readonly [string,string];
  reasons: Three;
  explanation: string;
};
export type Incident = {
  title: string;
  brief: string;
  evidence: string;
  outcome?: string;
  flow: Three;
  trace: Three;
  diagnose: Decision;
  repair: Decision;
  patch: string;
  verify: string;
  stretch: string;
  rubric: string;
};
export const incidentsByRole: Partial<Record<string,readonly Incident[]>> = {
  frontend, fullstack, backend, 'data-engineer': data, devops,
};
