import { getOsl2026, isInShortage, type OslOccupation } from '@/lib/osl-2026';

export const SKILL_CATEGORIES: Record<string, string[]> = {
  'Languages':     ['Python', 'Java', 'TypeScript', 'Go', 'C++', 'SQL'],
  'Frontend':      ['React', 'Vue', 'Angular', 'CSS/Tailwind', 'Next.js'],
  'Backend':       ['Node.js', 'Django/FastAPI', 'Spring Boot', '.NET'],
  'Cloud & Infra': ['AWS', 'Azure', 'GCP', 'Docker/Kubernetes', 'Terraform', 'Linux'],
  'Data & AI':     ['Machine Learning', 'Data Engineering', 'Spark/Kafka', 'SQL Analytics'],
  'Security':      ['Penetration Testing', 'GRC / Compliance', 'SIEM', 'Network Security'],
};

export interface RoleRequirement {
  role: string;
  required: string[];   // skill names (pipe-separated = OR groups e.g. "Python|Java|Go")
  bonus: string[];
  salaryRange: string;
  salaryMid: number;    // AUD thousands, for sorting
  /**
   * ANZSCO 2022 codes this role is commonly nominated under. Our mapping, not JSA's —
   * job titles like "Frontend" or "ML Engineer" are not ANZSCO occupations.
   */
  anzsco: string[];
}

export const ROLE_REQUIREMENTS: RoleRequirement[] = [
  { role: 'Software Engineer',   required: ['Python|Java|TypeScript|Go'],            bonus: ['Docker/Kubernetes', 'AWS'],               salaryRange: '$95k – $160k', salaryMid: 127, anzsco: ['261313'] },
  { role: 'Frontend Engineer',   required: ['React|Vue|Angular', 'TypeScript|CSS/Tailwind'], bonus: ['Next.js', 'SQL'],               salaryRange: '$90k – $145k', salaryMid: 117, anzsco: ['261212', '261312'] },
  { role: 'Backend Engineer',    required: ['Python|Java|Node.js|Go'],               bonus: ['Docker/Kubernetes', 'SQL'],               salaryRange: '$100k – $155k', salaryMid: 127, anzsco: ['261313', '261312'] },
  { role: 'DevOps / Cloud',      required: ['AWS|Azure|GCP', 'Docker/Kubernetes'],   bonus: ['Terraform', 'Linux', 'Python'],           salaryRange: '$115k – $175k', salaryMid: 145, anzsco: ['261316'] },
  { role: 'Data / AI Engineer',  required: ['Python', 'SQL Analytics|Spark/Kafka'],  bonus: ['Machine Learning', 'AWS'],               salaryRange: '$110k – $165k', salaryMid: 137, anzsco: ['224115', '224114'] },
  { role: 'ML Engineer',         required: ['Python', 'Machine Learning'],            bonus: ['Data Engineering', 'AWS', 'Spark/Kafka'], salaryRange: '$120k – $180k', salaryMid: 150, anzsco: ['224115', '261313'] },
  { role: 'Cyber Security',      required: ['Network Security|SIEM|Penetration Testing'], bonus: ['Python', 'GRC / Compliance'],       salaryRange: '$105k – $165k', salaryMid: 135, anzsco: ['262116', '261315', '261317', '262114'] },
  { role: 'Solutions Architect', required: ['AWS|Azure|GCP', 'Python|Java'],         bonus: ['Terraform', 'Docker/Kubernetes'],         salaryRange: '$140k – $200k', salaryMid: 170, anzsco: ['261112', '263111'] },
];

/** The role's ANZSCO codes that the 2026 OSL rates as in shortage (empty = none of them). */
export function shortageOccupations(role: Pick<RoleRequirement, 'anzsco'>): OslOccupation[] {
  return role.anzsco
    .map(getOsl2026)
    .filter((o): o is OslOccupation => o !== undefined && isInShortage(o));
}

// Company slugs that hire each role
export const ROLE_COMPANY_MAP: Record<string, string[]> = {
  'Software Engineer':   ['atlassian', 'canva', 'google-au', 'amazon-aws', 'safetyCulture'],
  'Frontend Engineer':   ['canva', 'atlassian', 'safetyCulture'],
  'Backend Engineer':    ['atlassian', 'canva', 'amazon-aws'],
  'DevOps / Cloud':      ['amazon-aws', 'google-au', 'ibm-au', 'cba'],
  'Data / AI Engineer':  ['canva', 'google-au', 'cba', 'ibm-au'],
  'ML Engineer':         ['google-au', 'canva', 'amazon-aws'],
  'Cyber Security':      ['cba', 'ibm-au', 'accenture', 'deloitte-digital'],
  'Solutions Architect': ['amazon-aws', 'ibm-au', 'accenture'],
};
