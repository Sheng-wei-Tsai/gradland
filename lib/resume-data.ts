// The public CV on /resume. No phone number and no visa end date here: this page is public.
interface Job {
  role: string;
  org: string;
  period: string;
  tech?: string[];
  highlights: string[];
}

interface Project {
  name: string;
  url?: string;
  demo?: string;
  period: string;
  description: string;
  highlights: string[];
  tech: string[];
}

interface Education {
  degree: string;
  institution: string;
  location: string;
  period: string;
  notes?: string;
}

const experience: Job[] = [
  {
    role:   'Freelance Web Developer (Part-Time)',
    org:    'Self-employed, Brisbane',
    period: 'Dec 2024 – Present',
    tech:   ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Three.js', 'PostgreSQL', 'Playwright', 'GitHub Actions', 'Vercel'],
    highlights: [
      'Look after client communication and coordination as well as the build, for clients in Taiwan and Thailand. The sites run in English, Chinese and Thai.',
      "UNIT 2 Hostel, Ayutthaya, Thailand (annhostelinayutthaya.vercel.app): guests check bed availability and book by WhatsApp or phone, in English, Thai or Simplified Chinese. I also built and tested online booking, with a PostgreSQL unique index that prevents double bookings; it stays off until the hostel's email domain is verified.",
      'Haofada Motor Studio, Taipei (motor-studio-ecommerce.vercel.app): a live Chinese and English site for the motorcycle workshop where I used to work. Customers describe a symptom and get a note in Chinese for the mechanic, and they can look around an interactive 3D workshop (Three.js). A new version only goes live once type checks, lint, tests and the build pass.',
      'Tseng You Ren, sports photographer, Taipei (tseng-you-ren.vercel.app): designed and built a live portfolio of 40 photographs, plus a logo and watermark kit.',
      'Wedding invitation site, December 2024: my first freelance job, with schedule, gallery and map pages for a wedding in Bangkok.',
    ],
  },
];

const otherExperience: Job[] = [
  {
    role:   'Barista / All-Rounder',
    org:    'Brisbane',
    period: 'Sep 2025 – Present',
    highlights: ['Serve 200+ customers a day in a busy café, following food safety, hygiene and shift-handover procedures.'],
  },
  {
    role:   'Hospitality and Catering (Part-Time)',
    org:    'Compass Group and Brisbane venues',
    period: 'Jun 2023 – Oct 2025',
    highlights: ['Worked school catering events for 200+ guests with Compass Group (Clayfield College) and barista shifts across Brisbane, mostly while studying full time.'],
  },
  {
    role:   'Motorcycle Mechanic',
    org:    'Hao Fa Da Motor, Taiwan',
    period: 'Nov 2019 – Nov 2022',
    highlights: ['Diagnosed mechanical and electrical faults on 100+ customer vehicles by testing one thing at a time, and explained the cause, the repair options and the quote to customers in plain language.'],
  },
  {
    role:   'Alternative Military Service (Fire Department)',
    org:    'Taiwan',
    period: '2018 – 2019',
    highlights: ["National service supporting a fire department's daily operations and emergency readiness."],
  },
];

const projects: Project[] = [
  {
    name:        'Gradland',
    url:         'https://github.com/Sheng-wei-Tsai/gradland',
    demo:        'https://gradland.au',
    period:      'Mar 2026 – Present',
    description: 'Founder & Sole Developer',
    highlights: [
      'Built and run a live site that helps international IT graduates find work in Australia, with Stripe subscriptions, transactional email and row-level security in PostgreSQL.',
      'Added an AI resume analyser (Claude API), an AI interview mentor (OpenAI API) and Australian IT job listings that a scheduled GitHub Actions job refreshes every day.',
      'Tested the resume analyser on 12 sample resumes. The first run showed a token limit cutting off 34 of 36 answers; raising the limit and switching models lifted the pass rate from 6% to 83% and cut the cost per analysis by 95%. The same evaluation now runs in CI when the prompt or parser changes.',
      'Write most of the code with AI coding agents and check it with 1,600+ Vitest test cases, a type-checked build, npm audit and CodeQL. Sentry reports errors in production.',
    ],
    tech: ['Next.js 16', 'React 19', 'TypeScript', 'Node.js', 'Supabase (PostgreSQL)', 'Stripe', 'Resend', 'GitHub Actions', 'Vitest', 'Sentry'],
  },
  {
    name:        'Bank Rate Radar',
    url:         'https://github.com/Sheng-wei-Tsai/bank-rate-radar',
    period:      'Dec 2026',
    description: 'Australian Open Banking rates',
    highlights: [
      "Checks the published rates of 115 Australian bank brands every day and records what has changed, using the banks' public Open Banking (Consumer Data Right) APIs.",
      "Keeps going when a bank's feed doesn't behave. Each bank is handled separately, with retries, and the service works out which API version the bank supports. It also puts loan-to-value ratio (LVR) and balance tiers into one format.",
      'Runs on AWS Lambda in Sydney, scheduled by EventBridge, with its SQLite data stored in S3. 60+ pytest cases run in GitHub Actions against both SQLite and PostgreSQL.',
    ],
    tech: ['Python', 'FastAPI', 'PostgreSQL', 'SQLite', 'AWS (Lambda, S3, EventBridge, CloudFormation, Budgets)', 'Docker', 'pytest', 'Playwright'],
  },
  {
    name:        'AI Quota Hub',
    url:         'https://github.com/Sheng-wei-Tsai/ai-quota-hub',
    period:      'Jan 2027',
    description: 'Native macOS menu bar app',
    highlights: [
      "Shows Codex and Claude Code usage and reset times in the Mac menu bar, next to live CPU, GPU and memory load. It works from the tools' own logs on the Mac and saves usage numbers, never prompts.",
      'Runs in 20 languages, including right-to-left Arabic, with tests that catch a missing translation. A separate Python dashboard compares what each AI subscription costs with the price of the same usage through an API.',
    ],
    tech: ['Swift', 'SwiftUI', 'IOKit', 'XCTest', 'Python', 'SQLite'],
  },
  {
    name:        'OzExplore',
    url:         'https://github.com/Sheng-wei-Tsai/ozexplore',
    period:      'Dec 2026',
    description: 'Map API for mining and exploration',
    highlights: [
      'Serves a searchable map of Australian mineral deposits and mining tenements. The Go API builds the map tiles straight from PostGIS, so filtering happens in the database and not in the browser.',
      "Search copes with names that aren't spelt quite right (fuzzy search), and tiles are cached so repeat requests do less work. Unit tests and PostGIS integration tests run in CI.",
    ],
    tech: ['Go', 'PostgreSQL', 'PostGIS', 'Docker Compose', 'GitHub Actions'],
  },
  {
    name:        'LearnForge',
    demo:        'https://learnforge-alpha.vercel.app',
    period:      'Dec 2026',
    description: 'AI learning app for macOS',
    highlights: [
      'Helps me remember what I learn: the app filters out low-quality content, keeps the rest in a searchable library and schedules reviews using spaced repetition. Built as 11 Rust crates with a React and TypeScript interface and Rust unit tests.',
      'Chooses between Gemini and a local Ollama model, and holds the local model back when the Mac is short of memory. An MCP server with 4 tools lets AI coding agents look up what I have learned.',
    ],
    tech: ['Rust', 'Tauri v2', 'React', 'TypeScript', 'SQLite (FTS5)', 'Model Context Protocol (MCP)', 'Gemini API', 'Ollama'],
  },
  {
    name:        'OreFox-Explo',
    period:      '2025',
    description: 'QUT industry capstone (IFN711) for OreFox, team of five',
    highlights: [
      'Responsible for the frontend (HTMX) and UX/UI design of a web and mobile app that maps Queensland mining and exploration permits. Designed it for phones first and refined it over the project.',
      'Represented the team in client meetings with OreFox, clarifying requirements and feedback with both a technical co-founder and a non-technical project manager.',
    ],
    tech: ['Django', 'HTMX', 'Leaflet', 'Tailwind CSS'],
  },
];

const education: Education[] = [
  {
    degree:      'Master of Information Technology (Computer Science)',
    institution: 'Queensland University of Technology (QUT)',
    location:    'Brisbane, QLD',
    period:      '2023 – 2025',
  },
  {
    degree:      'Master of Engineering, Civil Engineering',
    institution: 'Tamkang University',
    location:    'Taiwan',
    period:      '2015 – 2018',
  },
  {
    degree:      'Bachelor of Science, Civil and Ecological Engineering',
    institution: 'I-Shou University',
    location:    'Taiwan',
    period:      '2015',
  },
];

export const resume = {
  name:       'Henry Tsai',
  legalName:  'Sheng-Wei Tsai',
  title:      'Software Engineer (Full-Stack and Backend)',
  location:   'Brisbane, QLD, Australia',
  email:      'henrytsaiqut@gmail.com',
  linkedin:   'linkedin.com/in/henry-tsai-dev',
  github:     'github.com/Sheng-wei-Tsai',
  portfolio:  'byhenrytsai.com',
  visa:       'Full Australian work rights (Temporary Graduate visa, subclass 485)',

  summary: 'Full-stack and backend software engineer in Brisbane with a QUT Master of Information Technology (Computer Science), looking for a graduate or junior role. I build and run two live systems, a careers platform and a data service on AWS, and I have worked part time as a freelance web developer since December 2024. I write code with AI coding agents and check their work with automated tests, continuous integration (CI) and evaluations. Before software I spent three years as a motorcycle mechanic, diagnosing mechanical and electrical faults.',

  skills: {
    'Languages':        ['TypeScript', 'JavaScript', 'Python', 'Go', 'SQL', 'Swift', 'Rust', 'Lua'],
    'Frontend':         ['React', 'Next.js (App Router)', 'Tailwind CSS', 'Three.js', 'SwiftUI', 'Tauri v2', 'Progressive web apps (PWA)'],
    'Backend and data': ['Node.js', 'FastAPI', 'REST APIs', 'PostgreSQL', 'PostGIS', 'Supabase (authentication, row-level security)', 'SQLite', 'Stripe'],
    'Cloud and DevOps': ['AWS (Lambda, S3, EventBridge, CloudFormation)', 'Docker', 'Git', 'GitHub Actions (CI/CD)', 'Vercel', 'Sentry', 'CodeQL'],
    'Testing and AI':   ['Vitest', 'pytest', 'Playwright', 'LLM APIs (Claude, OpenAI, Gemini, Ollama)', 'LLM evaluations', 'AI coding agents (Claude Code, GitHub Copilot)', 'Model Context Protocol (MCP)'],
  },

  experience,
  otherExperience,
  projects,
  education,

  languages: ['English (fluent)', 'Mandarin (native)'],
};
