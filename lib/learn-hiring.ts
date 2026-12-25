// Dates for Built In snapshots refer to removal, not the first day of advertising.
type Observation = { source: string; url: string; finding: string };
type Guide = { project: string; evidence: Observation[]; portfolio: string; defence: string };

const canva = {
  source: 'Canva · Oct 2025 interview guide',
  url: 'https://www.canva.dev/blog/engineering/ai-interview-success/',
  finding: 'An interviewer describes watching candidates plan, delegate routine work to AI and check the result. This was already part of the engineering interview in 2025.',
};
const neara = {
  source: 'Neara · Dec 2026 graduate role',
  url: 'https://builtin.com/job/graduate-software-engineer/12628939',
  finding: 'The software role asks for fluency in one language, data structures, algorithms and engineering trade-offs. Cloud or WebGL experience is a bonus.',
};
const sitemate = {
  source: 'Sitemate · Nov 2026 junior full stack role',
  url: 'https://builtin.com/job/junior-full-stack-engineer-hybrid/11866566',
  finding: 'The Sydney and Melbourne listing explicitly requires hands-on experience with AI development tools. University and side projects can demonstrate software experience.',
};

export const guides: Record<string, Guide> = {
  'ai-engineer': {
    project: 'Build an assistant for job 42. Trace a bad answer back to its source, then prove the fix with tests.',
    evidence: [
      { source: 'V2 Digital · Sydney graduate programme, Oct 2026 archive', url: 'https://builtin.com/job/ai-engineering-graduate-program/11678809', finding: 'The programme includes retrieval, prompt design and function calling. Demonstrate how your assistant chooses a source and when it can use a tool.' },
      { source: 'Perform Digital · Melbourne graduate AI role, reviewed Dec 2026', url: 'https://performdigital.com.au/careers/graduate-ai-engineer/', finding: 'The role includes testing, evaluation and production monitoring. Keep a failed example next to the change that fixed it.' },
    ],
    portfolio: 'Show the same question before and after a retrieval fix. Include the source revisions, labelled examples, costs and a failure you still route to a human.',
    defence: 'Which failure would stop your release? Trace one rejected request, explain the threshold and name the regression test you would keep.',
  },
  frontend: {
    project: 'Build an accessible job search that stays correct when results arrive out of order.',
    evidence: [canva,
      { source: 'Tradeweb Australia · Jun 2026 frontend internship deadline',
        url: 'https://au.prosple.com/graduate-employers/tradeweb-australia/jobs-internships/summer-internship-program-frontend-software-engineer',
        finding: 'This student role asked for HTML, CSS, programming and computer science fundamentals. Framework experience was optional. Use this as an earlier career reference.' },
      sitemate, neara],
    portfolio: 'Link a keyboard-only demo and a failing test for a slow search. Name the React state change that fixed it. Include the same test passing after your change.',
    defence: 'Draw two overlapping requests. Explain why a debounce alone cannot protect the results, then show the behaviour on Clear.',
  },
  fullstack: {
    project: 'Follow a status change from the browser to the database and recover a lost reply.',
    evidence: [
      { source: 'Sitemate · Mar 2026 junior full stack role', url: 'https://builtin.com/job/junior-full-stack-engineer-hybrid/8310785',
        finding: 'The earlier ad highlighted curiosity about AI development and learning to work with agents. It already described using AI to write code.' },
      sitemate,
    ],
    portfolio: 'Show one change across UI, API and storage in a single pull request. Include an outdated edit and the response the user sees.',
    defence: 'Trace a save with two tabs open. Identify the check that protects the newer edit and the part of the AI suggestion you rejected.',
  },
  backend: {
    project: 'Build an API that records one application even when the client retries.',
    evidence: [canva, neara,
      { source: 'TikTok Sydney · 2027 graduate intake, reviewed Dec 2026',
        url: 'https://lifeattiktok.com/search/7660367427276261685',
        finding: 'This backend team sets a higher systems bar. It asks for experience with distributed systems, databases and messaging, plus one of Go, Python, Java or C++. State your graduation date and availability on your résumé.' }],
    portfolio: 'Include a runnable pair of duplicate requests, the database constraint and a test that verifies the final row count.',
    defence: 'Explain where a crash could split two writes. Show how a transaction handles that case and what happens if the payload changes.',
  },
  'data-engineer': {
    project: 'Turn noisy event logs into a trustworthy count of confirmed applications.',
    evidence: [
      { source: 'PEXA · Oct 2025 graduate intake deadline', url: 'https://au.prosple.com/graduate-employers/pexa/jobs-internships/graduate-data-engineer',
        finding: 'Basic scripting was an entry skill. Graduates would learn integration, warehousing and data security with tools including dbt and Snowflake.' },
      { source: 'News Corp Australia · Dec 2026 graduate role', url: 'https://notify.careers/postings/377d2627-5c52-4c1d-8800-00b0b3c7b3d3',
        finding: 'The listing accepts coursework as evidence of Python and SQL. It includes exploring AI for coding, documentation and tests, and asks for working rights covering the 12-month contract.' },
    ],
    portfolio: 'Publish a tiny synthetic event file, your SQL and the expected counts. Define what a row represents and show that rerunning the batch leaves totals unchanged.',
    defence: 'Show how a late event changes yesterday’s numbers. Explain why two clicks and a duplicated confirmation do not mean four applications.',
  },
  devops: {
    project: 'Deploy a service, spot an unhealthy release and restore the last working version.',
    evidence: [
      { source: 'PEXA · Oct 2025 graduate intake deadline', url: 'https://au.prosple.com/graduate-employers/pexa/jobs-internships/graduate-platform-engineer',
        finding: 'PEXA looked for basic scripting and interest in Linux, cloud and security. Graduates would work alongside experienced engineers.' },
      { source: 'Forwood Safety · Dec 2026 junior DevOps role', url: 'https://notify.careers/postings/1295ae4b-dedb-46e8-8346-acf488611c29',
        finding: 'Linux, scripting, networking and careful documentation remain central. Changes get senior review. Docker and Terraform exposure are bonuses. The listing gives no AI prerequisite.' },
    ],
    portfolio: 'Link a small infrastructure diff, a health check log and a rollback runbook. Describe what requires review before a release.',
    defence: 'Show the signal that stopped deployment. Explain how you checked that a real user action worked after recovery.',
  },
};
