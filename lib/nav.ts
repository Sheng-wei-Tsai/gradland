/**
 * Single source of truth for the primary navigation.
 *
 * Owned by Header.tsx (desktop + mobile). Anything else that needs to render
 * a nav-shaped link list (sitemap section, footer, breadcrumbs) imports from
 * here. Don't duplicate these arrays elsewhere — that's what the previous
 * AU_INSIGHTS_DEF / AU_MEGA_DEF split caused.
 *
 * Labels and descriptions are i18n keys, NOT literal strings. They resolve
 * via `useTranslations('nav')` inside components.
 *
 * Order in each array = order on screen.
 */

import type { EIconName } from '@/components/icons/EIcon';

export interface NavItem {
  href:  string;
  tKey:  string;       // translation key for label
  tDesc?: string;      // translation key for description (mega-menu only)
  icon:  EIconName;
  /** Show "New" badge in nav (e.g. for career-edge launch) */
  isNew?: boolean;
  /** Show "Daily" badge */
  isDaily?: boolean;
}

export interface NavSection {
  /** Translation key for the column header */
  tKey:   string;
  items:  NavItem[];
}

/* ── Tools mega-menu ─────────────────────────────────────────────────── */
/* Job-to-be-done labels (verbs), not taxonomy nouns (Resume Analyser).
   /jobs is a direct tab in Header, so it is not repeated here. Keep each list
   short: a link earns its place by helping someone find a suitable role or
   understand the Australian market. Everything else is reached from the
   landing page of its section. */

export const TOOLS_LAND: NavItem[] = [
  { href: '/dashboard/resume-analyser', tKey: 'tools_resume',      tDesc: 'tools_resume_desc',      icon: 'resume'        },
  { href: '/cover-letter',              tKey: 'tools_coverLetter', tDesc: 'tools_coverLetter_desc', icon: 'pencil-letter' },
  { href: '/interview-prep',            tKey: 'tools_interview',   tDesc: 'tools_interview_desc',   icon: 'target'        },
  { href: '/learn',                     tKey: 'tools_learn',       tDesc: 'tools_learn_desc',       icon: 'books'         },
  { href: '/network',                   tKey: 'tools_network',     tDesc: 'tools_network_desc',     icon: 'wave'          },
];

export const TOOLS_TRACK: NavItem[] = [
  { href: '/dashboard',              tKey: 'tools_dashboard', tDesc: 'tools_dashboard_desc', icon: 'chart'    },
  { href: '/dashboard/visa-tracker', tKey: 'tools_visa',      tDesc: 'tools_visa_desc',      icon: 'passport' },
];

export const TOOLS_MENU: { land: NavSection; track: NavSection } = {
  land:  { tKey: 'tools_landRole',     items: TOOLS_LAND  },
  track: { tKey: 'tools_stayOnTrack',  items: TOOLS_TRACK },
};

/* ── AU market mega-menu ─────────────────────────────────────────────── */
/* Tab ids must exist in lib/au-insights-tabs.ts (nav.test.ts checks). */

export const INSIGHTS_MARKET: NavItem[] = [
  { href: '/au-insights',                  tKey: 'insights_market_reality', tDesc: 'insights_market_reality_desc', icon: 'chart'    },
  { href: '/au-insights?tab=visa',         tKey: 'insights_workRights',     tDesc: 'insights_workRights_desc',     icon: 'passport' },
  { href: '/au-insights?tab=salary',       tKey: 'insights_salary',         tDesc: 'insights_salary_desc',         icon: 'coin'     },
  { href: '/au-insights?tab=gradprograms', tKey: 'insights_grads',          tDesc: 'insights_grads_desc',          icon: 'cap'      },
];

export const INSIGHTS_CONTENT: NavItem[] = [
  { href: '/posts/career-edge', tKey: 'insights_careerEdge', tDesc: 'insights_careerEdge_desc', icon: 'target' },
  { href: '/posts/visa-news',   tKey: 'insights_visaNews',   tDesc: 'insights_visaNews_desc',   icon: 'plane'  },
  { href: '/posts',             tKey: 'insights_allPosts',   tDesc: 'insights_allPosts_desc',   icon: 'books'  },
];

export const INSIGHTS_MENU: { market: NavSection; content: NavSection } = {
  market:  { tKey: 'insights_market',  items: INSIGHTS_MARKET  },
  content: { tKey: 'insights_content', items: INSIGHTS_CONTENT },
};

/* ── Account / signed-in popover ─────────────────────────────────────── */

export const ACCOUNT_LINKS: NavItem[] = [
  { href: '/dashboard',              tKey: 'user_dashboard',   icon: 'chart'    },
  { href: '/dashboard/visa-tracker', tKey: 'user_visaTracker', icon: 'passport' },
  { href: '/pricing',                tKey: 'user_upgradePro',  icon: 'sparkles' },
  { href: '/about',                  tKey: 'user_about',       icon: 'wave'     },
];

/* ── Helpers ─────────────────────────────────────────────────────────── */

export const ALL_TOOLS_HREFS    = [...TOOLS_LAND, ...TOOLS_TRACK].map(i => i.href);
export const ALL_INSIGHTS_HREFS = [...INSIGHTS_MARKET, ...INSIGHTS_CONTENT].map(i => i.href);
