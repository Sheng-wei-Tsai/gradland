/**
 * PDF bytes → scored report. Deterministic given the same PDF, role, level and
 * market data. Used by the API route and the offline eval.
 */

import { extractPdf } from './extract-pdf';
import { parseResumeText, type ParsedResume } from './parse';
import { scoreResume, baselineDemand, type Level, type MarketDemand, type ResumeReport } from './rubric';
import { inferRole, roleById, type RoleDef } from './skills';

export const LEVELS: Level[] = ['graduate', 'mid', 'senior'];

export interface AnalyseInput {
  pdf:          Uint8Array;
  roleId?:      string | null;
  level?:       Level;
  /** Market demand for the chosen role; defaults to the role's baseline list. */
  loadDemand?:  (role: RoleDef) => Promise<MarketDemand>;
}

export interface Analysed { report: ResumeReport; doc: ParsedResume; role: RoleDef; inferredRoleId: string }

export async function analyseResumePdf({ pdf, roleId, level = 'graduate', loadDemand }: AnalyseInput): Promise<Analysed> {
  const { pageTexts, photoSignals } = await extractPdf(pdf);
  const doc = parseResumeText(pageTexts, photoSignals);
  const intent = [...(doc.sections.header ?? []), ...(doc.sections.summary ?? []), ...(doc.sections.objective ?? [])].join('\n');
  const inferred = inferRole(doc.text, intent);
  const role = roleById(roleId) ?? inferred;
  let demand: MarketDemand;
  try { demand = loadDemand ? await loadDemand(role) : baselineDemand(role); }
  catch { demand = baselineDemand(role); }
  return { report: scoreResume({ doc, role, level, demand }), doc, role, inferredRoleId: inferred.id };
}
