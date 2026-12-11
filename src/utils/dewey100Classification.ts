/**
 * EFIPS physical catalogue — three-digit Dewey classification.
 *
 * A three-digit display is the first three digits of the assigned DDC number:
 * 516.2 -> 516, 823.91 -> 823, and leading zeroes are preserved (030).
 *
 * This helper uses the catalogue's reviewed subject metadata first, then only
 * conservative title cues for incomplete records. It deliberately returns
 * undefined when the available record does not identify a defensible subject.
 * The displayed UI shows the number only; language is used only where DDC
 * itself divides literature by language.
 */
export type Dewey100BookFields = {
  title?: string | null;
  author?: string | null;
  subject?: string | null;
  language?: string | null;
  isbn?: string | null;
};

const normalize = (value: unknown): string =>
  String(value ?? '')
    .normalize('NFKC')
    .replace(/[’‘]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/\s*&\s*/g, ' & ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase();

const verifiedIsbnDewey: Record<string, string> = {
  // OBNB catalogue record: Water: The Wonder of Life, Dewey 574.92.
  '0139458085': '574',
};

const verifiedTitleDewey: Record<string, string> = {
  // Open Library catalogue record: All Grown Up & No Place to Go, DDC 305.2/35.
  'all grown up & no place to go: teenagers in crisis': '305',
};

const languageLiteratureClass = (book: Dewey100BookFields): string => {
  const language = String(book.language || '').toUpperCase();
  if (language === 'AR') return '892';
  if (language === 'EN') return '823';
  return '800';
};

const subjectDivisions: Record<string, string> = {
  // 000 — computer science, information and general works
  'general reference': '000',
  'general reference & computing': '000',
  'general knowledge': '000',
  'dictionaries & encyclopedias': '030',
  'encyclopedias': '030',
  'computer science': '004',
  'computers & programming': '004',

  // 100 — philosophy and psychology
  'philosophy & thought': '100',
  'mental health & psychology': '150',
  'personal development': '158',

  // 200 — religion
  'islamic studies & religion': '297',
  'islamic religion': '297',
  'دين اسلامي - طب': '297',

  // 300 — social sciences
  'sociology & society': '301',
  'anthropology': '301',
  'adolescent psychology / parenting / education': '305',
  'politics & international relations': '320',
  'law & government': '340',
  'environmental problems': '363',
  'uae heritage & culture': '390',
  'customs & folklore': '390',

  // 400 — language
  'language & linguistics': '410',
  'foreign languages': '490',

  // 500 — natural sciences and mathematics
  'science & mathematics': '500',
  'specialist science': '500',
  'mathematics & statistics': '510',
  'astronomy & space': '520',
  'physics': '530',
  'chemistry': '540',
  'biology & life sciences': '570',
  'environment & sustainability': '577',
  'animals & nature': '590',
  'animals & wildlife': '590',
  'plants & botany': '580',
  'paleontology': '560',

  // 600 — technology, medicine and home/family
  'applied sciences & health': '600',
  'medicine & healthcare': '610',
  'medical reference': '610',
  'patient': '610',
  'nutrition & diet': '613',
  'health & fitness': '613',
  'computing': '004',
  'engineering & technology': '620',
  'cooking & home': '641',
  'parenting & family': '649',
  'childs care': '649',
  'child care': '649',
  'business & management': '658',
  'management': '658',
  'economics & finance': '330',
  'education & teaching': '370',
  'early learning': '370',

  // 700 — arts and recreation
  'arts & design': '700',
  'crafts & hobbies': '745',
  'comics & graphic stories': '741',
  'photography': '770',
  'music': '780',
  'music & performing arts': '790',
  'sports & games': '790',
  'puzzles & games': '790',
  'theatre studies': '792',

  // 800 — literature
  'literature & fiction': 'LITERATURE',
  'dramatic fiction': 'LITERATURE',
  'theatre & plays': 'DRAMA',
  'children’s stories': 'LITERATURE',
  "children's stories": 'LITERATURE',
  "children's fiction": 'LITERATURE',
  'adventure stories': 'LITERATURE',
  'mystery & crime fiction': 'LITERATURE',
  'fantasy & science fiction': 'LITERATURE',
  'literary studies & criticism': '809',
  'poetry': 'POETRY',
  'horror & gothic fiction': 'LITERATURE',
  'fantasy fiction': 'LITERATURE',
  'science fiction': 'LITERATURE',
  'romance fiction': 'LITERATURE',
  'mystery & detective fiction': 'LITERATURE',
  'crime & thriller fiction': 'LITERATURE',
  'adventure fiction': 'LITERATURE',
  'historical fiction': 'LITERATURE',
  'humorous fiction': 'LITERATURE',
  'realistic & family fiction': 'LITERATURE',
  'short stories & anthologies': 'LITERATURE',
  'dystopian & satirical fiction': 'LITERATURE',
  'sports fiction': 'LITERATURE',
  'western fiction': 'LITERATURE',
  'literary & psychological fiction': 'LITERATURE',
  'junior reading': 'LITERATURE',
  'disney stories': 'LITERATURE',

  // 900 — history and geography
  'history & civilizations': '900',
  'history & culture': '900',
  'geography & travel': '910',
  'biography & memoirs': '920',
  'biography': '920',
};


const subjectAliases: Array<[RegExp, string]> = [
  [/^murder & walking spirits$/, 'LITERATURE'],
  [/gothic fiction|psychological horror|classic literature/, 'LITERATURE'],
  [/children'?s fiction|children'?s stories|juvenile fiction/, 'LITERATURE'],
  [/historical fiction|myster(y|ies)|detective fiction|crime fiction|thriller fiction/, 'LITERATURE'],
  [/fantasy|science fiction|romance fiction|adventure fiction|western fiction/, 'LITERATURE'],
  [/poetry|poems|verse/, 'POETRY'],
  [/theatre|theater|plays/, 'DRAMA'],
  [/anthropolog/, '301'],
  [/biograph|memoir|autobiograph/, '920'],
  [/photograph/, '770'],
  [/medical reference|patient teaching|nursing|healthcare|health care/, '610'],
  [/nutrition|diet|fitness|wellness/, '613'],
  [/childs care|child care|parenting|baby care/, '649'],
  [/islam|quran|koran|hadith|دين اسلامي/, '297'],
  [/computer|programming|software|information technology/, '004'],
  [/dictionary|encyclop|world records/, '030'],
];

const arabicTitleRules: Array<[RegExp, string]> = [
  [/حشرات|الحشرات|فراشات|نحل/, '595'],
  [/طيور|الطيور|عصافير/, '598'],
  [/قطط|القطط|اسود|أسود|اسد|أسد|ثدييات|خنازير غينيا/, '599'],
  [/احافير|أحافير|مستحاثات|حفريات|علم الحفريات/, '560'],
  [/جينات|الجينات|الوراثة|الحمض النووي/, '576'],
  [/ولادة|الحمل|امراض النساء|أمراض النساء|طب النساء/, '618'],
  [/امراض|أمراض|التهابات|الطب|تمريض|رعاية صحية/, '610'],
  [/تغذية|حمية|صحة|لياقة|اللياقة|الاستقلاب/, '613'],
  [/رعاية الطفل|تربية الأطفال|رعاية الاطفال|الأمومة|الطفولة/, '649'],
  [/أطلس|اطلس|جغرافيا|السفر|الرحلات/, '910'],
  [/تصوير فوتوغرافي|التصوير|الكاميرا/, '770'],
  [/أمثال|امثال|حكم|أقوال|اقوال|تراث شعبي/, '398'],
  [/قاموس|معجم|موسوعة|موسوعه/, '030'],
  [/رياضيات|حساب|الجبر|الهندسة الرياضية/, '510'],
  [/فلك|الفضاء|كواكب|كوكب|نجوم|النجوم/, '520'],
  [/فيزياء|الفيزياء/, '530'],
  [/كيمياء|الكيمياء/, '540'],
  [/أحياء|احياء|علم الحياة|علوم الحياة|جينات|الوراثة/, '570'],
  [/بيئة|البيئة|مناخ|المناخ|استدامة/, '577'],
  [/حيوانات|الحيوانات|الحياة البرية|الحيوان/, '590'],
  [/حاسوب|كمبيوتر|برمجة|البرمجيات|تقنية المعلومات/, '004'],
  [/هندسة|تكنولوجيا|تقنية|البناء والتشييد/, '620'],
  [/اقتصاد|الاقتصاد|التمويل|الاستثمار|الضرائب|المال/, '330'],
  [/قانون|القانون|حقوق|الحكومة|الدستور/, '340'],
  [/سياسة|سياسي|العلاقات الدولية|الحرب الباردة/, '320'],
  [/إسلام|اسلام|قرآن|قران|حديث|فقه|الدين الإسلامي/, '297'],
  [/فلسفة|الفلسفة|الأخلاق|المنطق/, '100'],
  [/علم النفس|نفسي|الصحة النفسية|المراهقة/, '150'],
  [/تعليم|تربية|تدريس|المعلم|المدرسة|التعلم/, '370'],
  [/لغة|اللغة|اللسانيات|النحو|الصرف|الترجمة/, '410'],
  [/تاريخ|التاريخ|الحضارة|الحضارات/, '900'],
  [/سيرة|السيرة الذاتية|مذكرات|حياة/, '920'],
  [/طبخ|وصفات|طعام|لقيمات/, '641'],
  [/حرف|أشغال يدوية|اشغال يدوية|خياطة|تطريز/, '745'],
  [/رياضة|ألعاب|العاب|ألغاز|الغاز|شطرنج/, '790'],
  [/موسيقى|موسيقية|أغاني|اغاني/, '780'],
  [/قصيدة|قصائد|شعر|ديوان/, '892'],
  [/قصة|قصة مصورة|حكاية|حكايات|رواية|مغامرة|مغامرات|ارنوبة|صغير على ذلك/, '892'],
];

const titleRules: Array<[RegExp, string]> = [
  // Literary signals are intentionally broad and run after nonfiction subject cues.
  [/\b(novel|fiction|story|stories|tale|tales|adventure|adventures|fantasy|mystery|mysteries|detective|thriller|romance)\b/, 'LITERATURE'],
  [/\b(poetry|poem|poems|verse)\b/, 'POETRY'],
  // More specific subjects must be considered before broader words.
  [/\b(insect|insects|entomology)\b/, '595'],
  [/\b(bird|birds|ornithology)\b/, '598'],
  [/\b(cat|cats|lion|lions|mammal|mammals|guinea pig|guinea pigs)\b/, '599'],
  [/\b(fossil|fossils|paleontology|palaeontology)\b/, '560'],
  [/\b(genetic|genetics|gene|genes|dna)\b/, '576'],
  [/\b(obstetric|obstetrics|gynecolog|gynaecolog|childbirth|pregnancy)\b/, '618'],
  [/\b(gastrointestinal|disease|disorders|infection|infections)\b/, '616'],
  [/\b(medical|medicine|nursing|patient teaching|maternal and child health)\b/, '610'],
  [/\b(nutrition|diet|metabolism|fitness|health|wellness)\b/, '613'],
  [/\b(baby care|child care|childcare|parenting|raising children|maternal and child)\b/, '649'],
  [/\b(atlas|world map|maps|geography|travel)\b/, '912'],
  [/\b(photography|photographic|camera)\b/, '770'],
  [/\b(dictionary|encyclopedia|encyclopaedia)\b/, '030'],
  [/\b(proverb|proverbs|folklore|sayings|aphorisms)\b/, '398'],
  [/\b(mathematics|math|algebra|geometry|arithmetic)\b/, '510'],
  [/\b(astronomy|space|planet|planets|universe|stars)\b/, '520'],
  [/\b(physics|physicist|quantum)\b/, '530'],
  [/\b(chemistry|chemical)\b/, '540'],
  [/\\b(scientist|biology|genetics|natural science|natural sciences|science)\\b/, '500'],
  [/\b(environment|ecology|sustainability|climate)\b/, '577'],
  [/\b(animal|animals|wildlife|birds|cats|dogs|lions)\b/, '590'],
  [/\b(programming|software|coding)\b/, '005'],
  [/\b(computer|computers|information technology)\b/, '004'],
  [/\b(engineering|technology|construction)\b/, '620'],
  [/\b(business|management|marketing|leadership)\b/, '658'],
  [/\b(economics|economic|finance|investment|tax|money)\b/, '330'],
  [/\b(law|legal|government|constitution)\b/, '340'],
  [/\b(politics|political|international relations|cold war)\b/, '320'],
  [/\b(islam|quran|koran|hadith|islamic)\b/, '297'],
  [/\b(philosophy|philosophical|ethics)\b/, '100'],
  [/\b(psychology|psychological|mental health|adolescent psychology)\b/, '150'],
  [/\b(education|teaching|teacher|school|learning)\b/, '370'],
  [/\b(language|linguistics|grammar|translation)\b/, '410'],
  [/\b(history|historical|civilization|antiquity)\b/, '900'],
  [/\b(biography|autobiography|memoir|life of)\b/, '920'],
  [/\b(cooking|cookbook|recipes|recipe)\b/, '641'],
  [/\b(craft|crafts|handmade|sewing|knitting)\b/, '745'],
  [/\b(sports|sport|games|puzzles|chess)\b/, '790'],
  [/\b(music|musical|song|songs)\b/, '780'],
];

const firstTitleInference = (book: Dewey100BookFields): string | undefined => {
  const title = normalize(book.title);
  const subject = normalize(book.subject);
  const author = normalize(book.author);
  const text = [subject, title].filter(Boolean).join(' ');
  if (!title && !subject) return undefined;

  for (const [pattern, code] of arabicTitleRules) {
    if (pattern.test(title)) return code;
  }

  for (const [pattern, code] of subjectAliases) {
    if (pattern.test(subject)) {
      if (code === 'LITERATURE') return languageLiteratureClass(book);
      if (code === 'DRAMA') return String(book.language || '').toUpperCase() === 'AR' ? '892' : '822';
      if (code === 'POETRY') return String(book.language || '').toUpperCase() === 'AR' ? '892' : '821';
      return code;
    }
  }

  if (/^murder & walking spirits$/.test(subject)) return languageLiteratureClass(book);

  for (const [pattern, code] of titleRules) {
    if (pattern.test(text)) {
      if (code === 'LITERATURE') return languageLiteratureClass(book);
      if (code === 'POETRY') return String(book.language || '').toUpperCase() === 'AR' ? '892' : '821';
      return code;
    }
  }

  // The author's identity is useful only for a very small set of
  // well-established specialist authors; avoid using names as a general proxy.
  if (/^charles darwin$|^jane goodall$|^david attenborough$/i.test(author)) return '590';
  if (/^francine pascal$|^janet shaw$|^laban carrick hill$|^clyde robert bulla$/i.test(author))
    return languageLiteratureClass(book);
  return undefined;
};

/**
 * Returns only a three-digit Dewey number, or undefined where the available
 * bibliographic details are insufficient. Numbers are strings to preserve
 * leading zeroes such as 030.
 */
export function getDewey100Class(book: Dewey100BookFields): string | undefined {
  const isbn = String(book.isbn || '').toUpperCase().replace(/[^0-9X]/g, '');
  const isbnOverride = verifiedIsbnDewey[isbn];
  if (isbnOverride) return isbnOverride;

  const title = normalize(book.title);
  const titleOverride = verifiedTitleDewey[title];
  if (titleOverride) return titleOverride;

  const subject = normalize(book.subject);
  const exact = subjectDivisions[subject];
  if (exact) {
    if (exact === 'LITERATURE') return languageLiteratureClass(book);
    if (exact === 'DRAMA') return String(book.language || '').toUpperCase() === 'AR' ? '892' : '822';
    if (exact === 'POETRY') return String(book.language || '').toUpperCase() === 'AR' ? '892' : '821';
    return exact;
  }

  if (subject === 'catalog review required' || subject === 'unclassified' || subject === 'غير مصنف' ||
      subject === 'general nonfiction' || !subject) {
    return firstTitleInference(book);
  }

  return firstTitleInference(book);
}
