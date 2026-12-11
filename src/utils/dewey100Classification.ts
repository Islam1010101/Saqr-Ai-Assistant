/**
 * Broad Dewey Decimal Classification (DDC) numbers for the 100-division
 * summary. These are intentionally three-digit division numbers (e.g. 510),
 * not full shelf numbers. Unreviewed / ambiguous subjects stay unlabelled.
 *
 * The literature division is language-specific in DDC. The language is used
 * only to select the Dewey number; no language marker is displayed.
 */
export type Dewey100BookFields = {
  subject?: string | null;
  language?: string | null;
};

const normalizeSubject = (value: string): string =>
  value.normalize('NFKC')
    .replace(/[’‘]/g, "'")
    .replace(/\s*&\s*/g, ' & ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('en');

const subjectDivisions: Record<string, string> = {
  'astronomy & space': '520',
  'mathematics & statistics': '510',
  'physics': '530',
  'chemistry': '540',
  'biology & life sciences': '570',
  'environment & sustainability': '570',
  'medicine & healthcare': '610',
  'nutrition & diet': '610',
  'health & fitness': '610',
  'computers & programming': '000',
  'engineering & technology': '620',
  'business & management': '650',
  'economics & finance': '330',
  'law & government': '340',
  'politics & international relations': '320',
  'history & civilizations': '900',
  'history & culture': '900',
  'geography & travel': '910',
  'uae heritage & culture': '390',
  'islamic studies & religion': '200',
  'philosophy & thought': '100',
  'education & teaching': '370',
  'parenting & family': '640',
  'personal development': '150',
  'sociology & society': '300',
  'language & linguistics': '400',
  'foreign languages': '400',
  'dictionaries & encyclopedias': '030',
  'arts & design': '700',
  'music & performing arts': '780',
  'music': '780',
  'sports & games': '790',
  'animals & nature': '590',
  'animals & wildlife': '590',
  'cooking & home': '640',
  'crafts & hobbies': '700',
  'biography & memoirs': '920',
  'general reference': '000',
  'general reference & computing': '000',
  'general knowledge': '000',
  'science & mathematics': '500',
  'specialist science': '500',
  'applied sciences & health': '600',
  'early learning': '370',
  'puzzles & games': '790',
  'theatre studies': '790',
  'comics & graphic stories': '740',
};

const languageBasedLiterature = new Set([
  'literature & fiction',
  'dramatic fiction',
  'theatre & plays',
  'children\'s stories',
  'adventure stories',
  'mystery & crime fiction',
  'fantasy & science fiction',
  'literary studies & criticism',
  'poetry',
  'horror & gothic fiction',
  'fantasy fiction',
  'science fiction',
  'romance fiction',
  'mystery & detective fiction',
  'crime & thriller fiction',
  'adventure fiction',
  'historical fiction',
  'humorous fiction',
  'realistic & family fiction',
  'short stories & anthologies',
  'dystopian & satirical fiction',
  'sports fiction',
  'western fiction',
  'literary & psychological fiction',
  'junior reading',
  'disney stories',
]);

/**
 * Returns a three-digit DDC 100-division code, or undefined when the
 * catalogue subject is too broad / still awaiting bibliographic review.
 */
export function getDewey100Class(book: Dewey100BookFields): string | undefined {
  const subject = normalizeSubject(String(book.subject || ''));
  if (!subject || subject === 'catalog review required' || subject === 'unclassified') {
    return undefined;
  }

  if (languageBasedLiterature.has(subject)) {
    return String(book.language || '').toUpperCase() === 'AR' ? '890' : '820';
  }

  return subjectDivisions[subject];
}
