/**
 * Technical skills dictionary + target roles.
 *
 * One dictionary serves both sides of the comparison: the resume (what the
 * candidate shows) and job ads (what employers ask for), so a skill is counted
 * the same way in both. Patterns are deliberately strict — e.g. "Go" must be
 * capitalised, "Java" must not be followed by "Script" — to avoid false hits.
 */

export interface SkillDef { name: string; re: RegExp }

const s = (name: string, re: RegExp): SkillDef => ({ name, re });

export const SKILLS: SkillDef[] = [
  // Languages
  s('JavaScript',  /\bjavascript\b|\bES6\b/i),
  s('TypeScript',  /\btypescript\b/i),
  s('Python',      /\bpython\b/i),
  s('Java',        /\bjava\b(?!\s*script)/i),
  s('C#',          /(^|[^a-z])c#(?![a-z])/i),
  s('C++',         /(^|[^a-z])c\+\+/i),
  s('Go',          /\bgolang\b|\bGo\b(?!\s+(to|on|through|live|back|ahead|beyond)\b)/),
  s('Rust',        /\bRust\b/),
  s('Kotlin',      /\bkotlin\b/i),
  s('Swift',       /\bSwift\b/),
  s('PHP',         /\bphp\b/i),
  s('Ruby',        /\bruby\b(?!\s+on)|\bruby on rails\b|\brails\b/i),
  s('Scala',       /\bscala\b/i),
  s('SQL',         /\bSQL\b|\bT-SQL\b|\bPL\/SQL\b/),
  s('Bash',        /\bbash\b|\bshell scripting\b/i),
  s('PowerShell',  /\bpowershell\b/i),
  // Frontend
  s('React',       /\breact(\.js|js)?\b(?!\s+native)/i),
  s('React Native',/\breact native\b/i),
  s('Next.js',     /\bnext\.?js\b/i),
  s('Angular',     /\bangular(js)?\b/i),
  s('Vue',         /\bvue(\.js|js)?\b/i),
  s('Svelte',      /\bsvelte(kit)?\b/i),
  s('HTML',        /\bhtml5?\b/i),
  s('CSS',         /\bcss3?\b|\bsass\b|\bscss\b|\btailwind\b/i),
  s('Redux',       /\bredux\b/i),
  s('Flutter',     /\bflutter\b/i),
  // Backend
  s('Node.js',     /\bnode(\.js|js)?\b/i),
  s('Express',     /\bexpress(\.js|js)?\b/i),
  s('NestJS',      /\bnest\.?js\b/i),
  s('Django',      /\bdjango\b/i),
  s('Flask',       /\bflask\b/i),
  s('FastAPI',     /\bfastapi\b/i),
  s('Spring',      /\bSpring( Boot)?\b/),
  s('.NET',        /(^|\s)\.net\b|\basp\.net\b|\bdotnet\b/i),
  s('GraphQL',     /\bgraphql\b/i),
  s('REST APIs',   /\brestful\b|\brest\s+(apis?|services|endpoints)\b|\bAPIs?\b/),
  s('Microservices', /\bmicro-?services?\b/i),
  // Data
  s('PostgreSQL',  /\bpostgres(ql)?\b/i),
  s('MySQL',       /\bmysql\b/i),
  s('SQL Server',  /\b(ms\s*)?sql server\b|\bmssql\b/i),
  s('MongoDB',     /\bmongo(db)?\b/i),
  s('Redis',       /\bredis\b/i),
  s('DynamoDB',    /\bdynamodb\b/i),
  s('Elasticsearch', /\belastic\s*search\b/i),
  s('Snowflake',   /\bsnowflake\b/i),
  s('Databricks',  /\bdatabricks\b/i),
  s('Spark',       /\b(apache\s+)?spark\b|\bpyspark\b/i),
  s('Kafka',       /\bkafka\b/i),
  s('Airflow',     /\bairflow\b/i),
  s('dbt',         /\bdbt\b/i),
  s('ETL',         /\betl\b|\belt\b pipelines?/i),
  s('Pandas',      /\bpandas\b/i),
  s('Power BI',    /\bpower\s*bi\b/i),
  s('Tableau',     /\btableau\b/i),
  s('Excel',       /\bexcel\b/i),
  s('Data modelling', /\bdata model(l)?ing\b|\bdimensional model/i),
  // AI / ML
  s('Machine learning', /\bmachine learning\b|\bML\b/),
  s('Deep learning', /\bdeep learning\b/i),
  s('TensorFlow',  /\btensorflow\b/i),
  s('PyTorch',     /\bpytorch\b/i),
  s('scikit-learn',/\bscikit[- ]learn\b|\bsklearn\b/i),
  s('LLMs',        /\bLLMs?\b|\blarge language models?\b|\bGPT\b|\bgenerative ai\b|\bgen ?ai\b/i),
  s('NLP',         /\bNLP\b|\bnatural language processing\b/),
  s('Computer vision', /\bcomputer vision\b|\bopencv\b/i),
  // Cloud & DevOps
  s('AWS',         /\bAWS\b|\bamazon web services\b|\bEC2\b|\bS3\b|\blambda\b|\bECS\b|\bEKS\b|\bRDS\b/),
  s('Azure',       /\bazure\b/i),
  s('GCP',         /\bGCP\b|\bgoogle cloud\b|\bbigquery\b/i),
  s('Docker',      /\bdocker\b|\bcontaineri[sz](ed|ation)\b/i),
  s('Kubernetes',  /\bkubernetes\b|\bk8s\b|\bEKS\b|\bAKS\b|\bGKE\b/i),
  s('Terraform',   /\bterraform\b/i),
  s('Ansible',     /\bansible\b/i),
  s('CI/CD',       /\bci\s*\/\s*cd\b|\bcontinuous (integration|delivery|deployment)\b|\bgithub actions\b|\bjenkins\b|\bgitlab ci\b|\bazure devops\b|\bbuildkite\b|\bargo ?cd\b/i),
  s('GitHub Actions', /\bgithub actions\b/i),
  s('Jenkins',     /\bjenkins\b/i),
  s('Linux',       /\blinux\b|\bubuntu\b|\bunix\b/i),
  s('Git',         /\bgit\b(?!hub|lab)|\bgithub\b|\bgitlab\b|\bbitbucket\b/i),
  s('Observability', /\bprometheus\b|\bgrafana\b|\bdatadog\b|\bnew relic\b|\bsplunk\b|\bobservability\b|\bopentelemetry\b/i),
  // Testing & quality
  s('Automated testing', /\b\d+\+?\s+(unit |integration |e2e |end-to-end |automated |jest |pytest )?tests\b|\bunit tests?\b|\bintegration tests?\b|\bjest\b|\bpytest\b|\bjunit\b|\bcypress\b|\bplaywright\b|\bselenium\b|\btest automation\b|\bautomated test/i),
  s('Selenium',    /\bselenium\b/i),
  s('Cypress',     /\bcypress\b/i),
  // Security
  s('Network security', /\bfirewalls?\b|\bnetwork security\b|\bvpn\b/i),
  s('SIEM',        /\bsiem\b|\bsentinel\b|\bqradar\b|\bsplunk es\b/i),
  s('Incident response', /\bincident response\b|\bsoc\b|\bthreat (hunting|detection)\b/i),
  s('Vulnerability management', /\bvulnerability (management|assessment|scanning)\b|\bpenetration test|\bpentest|\bnessus\b|\bburp\b/i),
  s('Essential Eight', /\bessential (eight|8)\b/i),
  s('ISO 27001',   /\biso\s*27001\b/i),
  s('IAM',         /\bIAM\b|\bidentity and access management\b|\bokta\b|\bentra\b|\bactive directory\b/),
  // IT support & enterprise
  s('Active Directory', /\bactive directory\b|\bentra id\b|\bazure ad\b/i),
  s('Microsoft 365', /\bmicrosoft 365\b|\boffice 365\b|\bm365\b|\bo365\b|\bexchange online\b|\bintune\b/i),
  s('ITIL',        /\bitil\b/i),
  s('ServiceNow',  /\bservicenow\b/i),
  s('Networking',  /\btcp\/ip\b|\bdns\b|\bdhcp\b|\blan\b|\bwan\b|\bnetworking\b|\bcisco\b/i),
  s('Windows Server', /\bwindows server\b/i),
  // Ways of working / BA
  s('Agile',       /\bagile\b|\bscrum\b|\bkanban\b|\bsprints?\b/i),
  s('Jira',        /\bjira\b|\bconfluence\b/i),
  s('Requirements gathering', /\brequirements? (gathering|analysis|elicitation)\b|\buser stories\b|\bacceptance criteria\b/i),
  s('Stakeholder management', /\bstakeholder (management|engagement)\b|\bstakeholders\b/i),
  s('Process mapping', /\bprocess (mapping|modelling|modeling)\b|\bbpmn\b/i),
  s('Figma',       /\bfigma\b/i),
  // Mobile
  s('iOS',         /\bios\b(?! version)/i),
  s('Android',     /\bandroid\b/i),
];

export function findSkills(text: string): Set<string> {
  const found = new Set<string>();
  if (!text) return found;
  for (const k of SKILLS) if (k.re.test(text)) found.add(k.name);
  // A specific tool implies its family where the family is what ads ask for.
  if (found.has('GitHub Actions') || found.has('Jenkins')) found.add('CI/CD');
  if (found.has('Selenium') || found.has('Cypress')) found.add('Automated testing');
  return found;
}

// ── Target roles ─────────────────────────────────────────────────────────────

export interface RoleDef {
  id: string;
  label: string;
  /** Matches job-ad titles for this role (live demand). */
  titleRe: RegExp;
  /** Postgres ILIKE patterns that pre-filter job ads by title. */
  titleLike: string[];
  /**
   * Baseline skills used only when there are too few recent ads to measure
   * demand live. Ordered by how commonly they appear in AU ads for the role.
   */
  baseline: string[];
}

export const ROLES: RoleDef[] = [
  { id: 'software-engineer', label: 'Software Engineer / Developer',
    titleRe: /\b(software|application|applications)\s+(engineer|developer)\b|\bdeveloper\b|\bprogrammer\b/i,
    titleLike: ['%software%', '%developer%', '%programmer%'],
    baseline: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C#', 'SQL', 'REST APIs', 'AWS', 'Git', 'CI/CD', 'Agile', 'Automated testing'] },
  { id: 'frontend', label: 'Frontend Developer',
    titleRe: /\b(front[- ]?end|ui)\s+(engineer|developer)\b|\breact developer\b/i,
    titleLike: ['%front%end%', '%react%', '%ui developer%'],
    baseline: ['JavaScript', 'TypeScript', 'React', 'CSS', 'HTML', 'Next.js', 'REST APIs', 'Git', 'Automated testing', 'Redux', 'Figma', 'Agile'] },
  { id: 'backend', label: 'Backend Developer',
    titleRe: /\b(back[- ]?end|api|platform)\s+(engineer|developer)\b/i,
    titleLike: ['%back%end%', '%api%', '%platform engineer%'],
    baseline: ['Java', 'Python', 'C#', 'Node.js', 'SQL', 'REST APIs', 'AWS', 'Microservices', 'Docker', 'PostgreSQL', 'CI/CD', 'Kubernetes'] },
  { id: 'full-stack', label: 'Full Stack Developer',
    titleRe: /\bfull[- ]?stack\b/i,
    titleLike: ['%full%stack%'],
    baseline: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL', 'REST APIs', 'AWS', 'CSS', 'Git', 'CI/CD', 'PostgreSQL', 'Docker'] },
  { id: 'data-engineer', label: 'Data Engineer',
    titleRe: /\bdata\s+(engineer|platform)\b|\betl developer\b/i,
    titleLike: ['%data engineer%', '%etl%', '%data platform%'],
    baseline: ['SQL', 'Python', 'ETL', 'AWS', 'Spark', 'Azure', 'Airflow', 'Databricks', 'Snowflake', 'dbt', 'Kafka', 'Data modelling'] },
  { id: 'data-analyst', label: 'Data / BI Analyst',
    titleRe: /\b(data|bi|business intelligence|reporting|insights?)\s+analyst\b/i,
    titleLike: ['%data analyst%', '%bi analyst%', '%business intelligence%', '%reporting analyst%', '%insights analyst%'],
    baseline: ['SQL', 'Power BI', 'Excel', 'Python', 'Tableau', 'Data modelling', 'Stakeholder management', 'ETL', 'Azure', 'Snowflake', 'Agile', 'Requirements gathering'] },
  { id: 'data-scientist', label: 'Data Scientist / ML Engineer',
    titleRe: /\bdata scientist\b|\b(machine learning|ml|ai)\s+engineer\b|\bmlops\b/i,
    titleLike: ['%data scien%', '%machine learning%', '%ml engineer%', '%ai engineer%'],
    baseline: ['Python', 'Machine learning', 'SQL', 'LLMs', 'AWS', 'PyTorch', 'TensorFlow', 'Deep learning', 'scikit-learn', 'Docker', 'Spark', 'NLP'] },
  { id: 'devops-cloud', label: 'DevOps / Cloud Engineer',
    titleRe: /\b(devops|devsecops|cloud|site reliability|sre|platform|infrastructure)\s*(engineer|developer|specialist|consultant)?\b/i,
    titleLike: ['%devops%', '%cloud%', '%site reliability%', '%sre%', '%infrastructure engineer%'],
    baseline: ['AWS', 'Kubernetes', 'Terraform', 'CI/CD', 'Docker', 'Azure', 'Linux', 'Python', 'Observability', 'Bash', 'Git', 'Ansible'] },
  { id: 'cyber-security', label: 'Cyber Security Analyst',
    titleRe: /\b(cyber|security|soc|information security|infosec)\b.*\b(analyst|engineer|specialist|consultant)\b|\bpenetration tester\b/i,
    titleLike: ['%cyber%', '%security analyst%', '%security engineer%', '%soc %', '%penetration%'],
    baseline: ['Incident response', 'SIEM', 'Vulnerability management', 'Network security', 'IAM', 'Essential Eight', 'ISO 27001', 'Azure', 'AWS', 'Python', 'Linux', 'Networking'] },
  { id: 'qa-test', label: 'QA / Test Engineer',
    titleRe: /\b(qa|quality assurance|test|testing|automation)\s+(engineer|analyst|lead)\b|\btester\b/i,
    titleLike: ['%qa %', '%test%', '%quality assurance%'],
    baseline: ['Automated testing', 'Selenium', 'Cypress', 'Agile', 'Jira', 'SQL', 'REST APIs', 'Java', 'Python', 'CI/CD', 'JavaScript', 'Git'] },
  { id: 'it-support', label: 'IT Support / Service Desk',
    titleRe: /\b(it|ict|desktop|technical)\s+(support|technician|officer)\b|\bservice desk\b|\bhelp ?desk\b/i,
    titleLike: ['%it support%', '%service desk%', '%helpdesk%', '%help desk%', '%desktop support%', '%ict officer%'],
    baseline: ['Microsoft 365', 'Active Directory', 'Networking', 'ITIL', 'Windows Server', 'ServiceNow', 'Azure', 'IAM', 'PowerShell', 'Linux', 'Jira', 'Network security'] },
  { id: 'business-analyst', label: 'Business Analyst',
    titleRe: /\b(business|ict|it|technical|systems)\s+analyst\b/i,
    titleLike: ['%business analyst%', '%systems analyst%', '%ict business analyst%'],
    baseline: ['Requirements gathering', 'Stakeholder management', 'Agile', 'Process mapping', 'SQL', 'Jira', 'Excel', 'Power BI', 'REST APIs', 'Data modelling', 'Figma', 'Azure'] },
  { id: 'mobile', label: 'Mobile Developer',
    titleRe: /\b(mobile|ios|android|react native|flutter)\s+(engineer|developer)\b/i,
    titleLike: ['%mobile%', '%ios%', '%android%', '%react native%', '%flutter%'],
    baseline: ['React Native', 'Swift', 'Kotlin', 'iOS', 'Android', 'Flutter', 'TypeScript', 'REST APIs', 'Git', 'CI/CD', 'Automated testing', 'Agile'] },
];

export const ROLE_IDS = ROLES.map(r => r.id);

export function roleById(id: string | null | undefined): RoleDef | undefined {
  return ROLES.find(r => r.id === id);
}

/**
 * Best guess at the role the resume targets. The header and summary state
 * intent, so they count three times; job titles elsewhere count once. Ties go
 * to the more specific role.
 */
export function inferRole(text: string, intentText = ''): RoleDef {
  const count = (re: RegExp, t: string) => (t.match(new RegExp(re.source, 'gi')) ?? []).length;
  const scored = ROLES.map((r, i) => ({ r, i, n: count(r.titleRe, intentText) * 3 + count(r.titleRe, text) }));
  scored.sort((a, b) => b.n - a.n || (a.r.id === 'software-engineer' ? 1 : 0) - (b.r.id === 'software-engineer' ? 1 : 0) || a.i - b.i);
  return scored[0].n > 0 ? scored[0].r : ROLES[0];
}
