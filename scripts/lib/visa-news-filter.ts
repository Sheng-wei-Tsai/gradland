/**
 * Pure relevance & parsing rules for Australian visa/migration news ingestion.
 *
 * Extracted from scripts/fetch-visa-news.ts so both the pipeline and unit tests
 * share one verified source of truth.
 */

export const AU_NAME_SIGNAL =
  /\b(australia|australian|aussie|home affairs|skillselect|sydney|melbourne|brisbane|perth|adelaide|canberra|hobart|darwin|austrade|teqsa|university of sydney|university of melbourne|monash|unsw|anu|australian government)\b/i;

/** Case-sensitive AU state/territory abbreviations to avoid matching ordinary English ("act", "wa", "sa", "nt"). */
export const AU_STATE_CODE = /\b(NSW|VIC|QLD|SA|WA|TAS|ACT|NT)\b/;

/**
 * Specific Australian visa & migration policy signals.
 *
 * IMPORTANT: Never match bare numbers like `\b500\b` or generic words like
 * `residency` / `sponsor` / `nominated` alone — those caused ABC stories about
 * "500 degrees Celsius" fires, "WTA 500" tennis, "$500 billion" housing, and
 * voluntary assisted dying residency rules to be published as visa news.
 */
export const VISA_SIGNAL =
  /\b(visa|visas|immigration|skilled migration|skilled worker|skilled workers|migration program|migration cap|migration policy|migration policies|migration cuts|migration numbers|migration plan|migration rate|migration rates|net overseas migration|negative migration|home affairs|skillselect|mara|permanent residen(?:t|ts|ce|cy)|temporary residen(?:t|ts|ce|cy)|temporary skill shortage|skills in demand|working holiday|international student|international students|student visa|graduate visa|bridging visa|partner visa|employer[- ]sponsor(?:ed|ship)|visa sponsor(?:ed|ship)|skills? shortage|mltssl|stsol|csol|csit|ssit|(?:subclass|visa)\s*(?:482|485|189|190|491|500|186|187|417|462|820|801|309|100)|\b(?:482|485|189|190|491|500|186|187)\s+visa)\b/i;

/**
 * High-precision off-topic patterns that should never appear in /visa-news
 * even if the article mentions Australia and an incidental word like "visa" or "migration".
 */
export const OFF_TOPIC_SIGNAL =
  /\b(voluntary assisted dying|euthanasia|death tourism|coachella|sabrina carpenter|zendaya|timothee chalamet|wta 500|atp 500|world cup|quarterfinals?|cane toads?|feed mill|firefighters|road toll|diphtheria|quarantine camp|minimum-security jail|housing market takes|real estate fell|property prices|auction clearance|highest-paid ceo|vietnamese heritage museum|school upgrade funding|paramedics become patients|bali death|dreaming you failed|regional migration trend|city dwellers are moving to regional)\b/i;

export function isAuVisaNewsRelevant(title: string, excerpt: string): boolean {
  const text = `${title} ${excerpt}`.trim();
  if (!text) return false;
  if (OFF_TOPIC_SIGNAL.test(text)) return false;
  // Require AU context (full AU term or uppercase AU state/territory code) + specific visa/migration signal.
  if (!AU_NAME_SIGNAL.test(text) && !AU_STATE_CODE.test(text)) return false;
  if (!VISA_SIGNAL.test(text)) return false;
  // Extra guard: if the title itself has NO visa/migration/student/worker/border signal,
  // reject generic news articles that only mention a migrant or visa in passing in the excerpt.
  const titleSignal =
    /\b(visa|visas|migra\w+|immigra\w+|student|skilled|sponsor\w*|home affairs|permanent residen\w+|temporary|working holiday|border|citizenship|482|485|189|190|491|500|186)\b/i;
  if (!titleSignal.test(title)) return false;
  return true;
}

export interface VisaNewsEnrichment {
  isRelevant:        boolean;
  whatChanged:       string;
  whatItMeansForYou: string;
  actionItems:       string[];
  whoIsAffected:     string;
  coverEmoji:        string;
}

export function parseVisaEnrichment(raw: string): VisaNewsEnrichment | null {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return null;
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(match[0]) as Record<string, unknown>;
  } catch {
    return null;
  }

  if (parsed.isRelevant === false) {
    return {
      isRelevant: false,
      whatChanged: '',
      whatItMeansForYou: '',
      actionItems: [],
      whoIsAffected: '',
      coverEmoji: '🛂',
    };
  }

  if (typeof parsed.whatChanged !== 'string' || !parsed.whatChanged.trim()) return null;
  if (typeof parsed.whatItMeansForYou !== 'string' || !parsed.whatItMeansForYou.trim()) return null;

  return {
    isRelevant: true,
    whatChanged: parsed.whatChanged.trim(),
    whatItMeansForYou: parsed.whatItMeansForYou.trim(),
    actionItems: Array.isArray(parsed.actionItems)
      ? parsed.actionItems.filter((a): a is string => typeof a === 'string' && a.trim().length > 0)
      : [],
    whoIsAffected: typeof parsed.whoIsAffected === 'string' ? parsed.whoIsAffected.trim() : '',
    coverEmoji: typeof parsed.coverEmoji === 'string' && parsed.coverEmoji.trim() ? parsed.coverEmoji.trim() : '🛂',
  };
}
