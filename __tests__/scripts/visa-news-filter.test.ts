import { describe, it, expect } from 'vitest';
import { isAuVisaNewsRelevant, parseVisaEnrichment } from '../../scripts/lib/visa-news-filter';

describe('isAuVisaNewsRelevant', () => {
  it('accepts genuine Australian visa and migration policy news', () => {
    expect(isAuVisaNewsRelevant(
      'Government imposes new $1,500 fee for visa applicants in Australia',
      'The government has quietly imposed an additional $1,500 fee on onshore applications for a range of visas.',
    )).toBe(true);

    expect(isAuVisaNewsRelevant(
      'Labor shuts down course linked to student visa misuse',
      'The federal government is preventing new enrolments in a graduate diploma linked to subclass 500 misuse in Australia.',
    )).toBe(true);

    expect(isAuVisaNewsRelevant(
      'Former Treasury head to call for cap on temporary visa holders',
      'Martin Parkinson will urge Australia to set a clearer cap on temporary skilled migration.',
    )).toBe(true);

    expect(isAuVisaNewsRelevant(
      'Regional businesses alarmed as Australia limits working holiday visas',
      'Tourism and agriculture sectors in Queensland react to changes to working holiday visas.',
    )).toBe(true);
  });

  it('rejects stories that only matched bare 500 or generic residency/migration words', () => {
    // Previously matched bare \b500\b
    expect(isAuVisaNewsRelevant(
      'Firefighters battle out-of-control blaze at NSW feed mill',
      'The temperature has reached 500 degrees Celsius inside a feed mill near Newcastle.',
    )).toBe(false);

    expect(isAuVisaNewsRelevant(
      "Joint's promising run in Japan ends with QF exit",
      "Australia's Maya Joint lost in the quarterfinals of the WTA 500 event in Tokyo.",
    )).toBe(false);

    expect(isAuVisaNewsRelevant(
      "Australia's housing market takes $500 billion hit as prices tumble",
      'The total value of residential real estate fell from $12.2 trillion to $11.7 trillion.',
    )).toBe(false);

    // Previously matched generic "residency"
    expect(isAuVisaNewsRelevant(
      "The 'death tourism' rule stopping some from dying when they choose",
      'Voluntary assisted dying is legal in all states across Australia, subject to state residency rules.',
    )).toBe(false);

    // Non-AU university puff pieces
    expect(isAuVisaNewsRelevant(
      'Sabrina Carpenter at Coachella: why her weird comment is cringe',
      'International students react to Coachella headline news.',
    )).toBe(false);

    // Domestic interstate migration
    expect(isAuVisaNewsRelevant(
      'Tropics attract city dwellers in regional migration trend',
      'New data shows city dwellers are moving to regional Australia at record levels.',
    )).toBe(false);

    // Lowercase "act" / non-AU stories must not match ACT state code
    expect(isAuVisaNewsRelevant(
      'The act of applying for a US student visa just got harder',
      'International students heading to the United States face new interview rules.',
    )).toBe(false);
  });

  it('recognises uppercase AU state codes', () => {
    expect(isAuVisaNewsRelevant(
      'NSW opens skilled visa nomination round for IT graduates',
      'Skilled migration applicants in NSW can now submit expressions of interest.',
    )).toBe(true);
  });
});

describe('parseVisaEnrichment', () => {
  it('recognises explicit isRelevant: false rejections', () => {
    const res = parseVisaEnrichment('{"isRelevant": false}');
    expect(res).not.toBeNull();
    expect(res?.isRelevant).toBe(false);
  });

  it('parses a valid enrichment payload', () => {
    const res = parseVisaEnrichment(JSON.stringify({
      isRelevant: true,
      whatChanged: 'Onshore visa fee rose by $1,500.',
      whatItMeansForYou: 'If you are on a 485 visa, budget for the higher lodgement fee.',
      actionItems: ['- [ ] Check fee table on Home Affairs'],
      whoIsAffected: 'Onshore skilled visa applicants in Australia.',
      coverEmoji: '🛂',
    }));
    expect(res).toMatchObject({
      isRelevant: true,
      whatChanged: 'Onshore visa fee rose by $1,500.',
      coverEmoji: '🛂',
    });
  });

  it('returns null on malformed JSON or missing required fields', () => {
    expect(parseVisaEnrichment('not json')).toBeNull();
    expect(parseVisaEnrichment('{"isRelevant": true}')).toBeNull();
  });
});
