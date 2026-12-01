import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../App';
import { ARABIC_LIBRARY_DATABASE, BookModal as ArabicDigitalBookModal } from '../../pages/ArabicLibraryInternalPage';
import { ENGLISH_LIBRARY_DATABASE, BookModal as EnglishDigitalBookModal } from '../../pages/EnglishLibraryInternalPage';
import type { DigitalLibraryBook } from '../../api/digitalBookData';
import { digitalBookKey, physicalReadingCatalog, type ReadingBook, useReadingPassport } from '../utils/readingPassport';
import { bookData, getLocalizedSubject } from '../../api/bookData';
import { classifyBookAudience } from '../../api/bookAudience';
import { NATIONAL_IDENTITY_DIGITAL_BOOKS } from '../../api/nationalIdentityDigitalBooks';
import {useAdminCatalogRevision} from '../utils/liveCatalogAdditions';

type DigitalReaderEntry = { language: 'ar' | 'en'; book: DigitalLibraryBook };

const liveReadingCatalog = (): ReadingBook[] => [
  ...physicalReadingCatalog,
  ...ARABIC_LIBRARY_DATABASE.map(book => ({
    key: digitalBookKey('ar', book), title: book.title, author: book.author,
    subject: book.subject, format: 'ar' as const, href: book.driveLink
  })),
  ...NATIONAL_IDENTITY_DIGITAL_BOOKS.map(book => ({
    key: digitalBookKey('ar', book), title: book.title, author: book.author,
    subject: book.subject, format: 'ar' as const, href: book.driveLink
  })),
  ...ENGLISH_LIBRARY_DATABASE.map(book => ({
    key: digitalBookKey('en', book), title: book.title, author: book.author,
    subject: book.subject, format: 'en' as const, href: book.driveLink
  }))
];

// Respect the language of each book (including physical copies), not the reader's name.
const physicalBookLanguages = new Map<string, 'ar' | 'en'>(
  bookData.map(book => ['physical:' + book.id, book.language === 'AR' ? 'ar' : 'en'])
);
const bookLanguage = (book: ReadingBook): 'ar' | 'en' => {
  if (book.format === 'ar' || book.format === 'en') return book.format;
  // A physical book's catalogue language is more reliable than its title script.
  const catalogLanguage = physicalBookLanguages.get(book.key);
  if (catalogLanguage) return catalogLanguage;
  const arabic = (book.title.match(/[\u0600-\u06ff]/g) || []).length;
  const latin = (book.title.match(/[a-z]/gi) || []).length;
  return arabic > latin ? 'ar' : 'en';
};
const normalizeBookText = (value: string) => value.toLowerCase()
  .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
  .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');

// Faith-focused material is never pushed as a cold-start recommendation.
// This detects book topics, NOT a reader's religious identity.
const isFaithFocused = (book: ReadingBook): boolean => {
  const subject = normalizeBookText(book.subject);
  const title = normalizeBookText(book.title);
  if (/islamic studies|religion|religious studies|theology|الدراسات الاسلاميه|التربيه الاسلاميه|الاديان|العقيده|الفقه|علوم القران|علوم الحديث/.test(subject)) return true;
  return /(?:^|[^\p{L}])(?:islam|islamic|quran|koran|hadith|sunnah|sharia|fiqh|bible|religion|religious|theology|christianity|judaism|buddhism|hinduism|holy scripture|prayers?|اسلام|اسلامي|اسلاميه|الاسلام|الاسلامي|الاسلاميه|القران|الحديث|الاحاديث|الفقه|التفسير|التجويد|العقيده|السيره النبويه|السنه النبويه|العبادات|الاذكار|الدعاء|الادعيه|الصلاه|الزكاه|الانبياء)(?=$|[^\p{L}])/u.test(title);
};
const isAdvancedAdultTopic = (book: ReadingBook): boolean =>
  /accounting|taxation|mortgage|corporate|stock market|clinical medicine|pharmacology|adult psychiatry|المحاسبه|الضرائب|القروض العقاريه|الاستثمار المالي|الطب السريري/.test(
    normalizeBookText(book.subject + ' ' + book.title)
  );
const meaningfulTitleWords = (value: string) => normalizeBookText(value)
  .split(/[^\p{L}\p{N}]+/u)
  .filter(word => word.length > 2 && !/^(the|and|for|with|from|book|story|stories|novel|volume|كتاب|كتب|روايه|قصه|التي|الذي|هذا|هذه|على|الى)$/.test(word));
// Reuse the school's existing audience classification and digital metadata.
 // The audience tags are guidance for homepage discovery, not certified age ratings.
type SuggestedAudience = 'children' | 'teens' | 'adults' | 'unknown';
const digitalAudienceByKey = new Map<string, SuggestedAudience>([
  ...ARABIC_LIBRARY_DATABASE.map(book => [digitalBookKey('ar', book), book.reviewedAgeGroup || book.readingAudience || 'unknown'] as const),
  ...NATIONAL_IDENTITY_DIGITAL_BOOKS.map(book => [digitalBookKey('ar', book), book.reviewedAgeGroup || book.readingAudience || 'unknown'] as const),
  ...ENGLISH_LIBRARY_DATABASE.map(book => [digitalBookKey('en', book), book.reviewedAgeGroup || book.readingAudience || 'unknown'] as const)
]);
const physicalAudienceByKey = new Map<string, ReturnType<typeof classifyBookAudience>>(
  bookData.map(book => ['physical:' + book.id, classifyBookAudience(book)] as const)
);
const nationalIdentityKeys = new Set<string>([
  ...NATIONAL_IDENTITY_DIGITAL_BOOKS.map(book => digitalBookKey('ar', book)),
  ...bookData.filter(book => book.shelf === 41).map(book => 'physical:' + book.id)
]);
const isNationalIdentityBook = (book: ReadingBook) => nationalIdentityKeys.has(book.key);
const isTeachingMaterial = (text: string) =>
  /(?:education|educational|teach(?:ing|er|ers)?|pedagog|curriculum|classroom|lesson plan|learning strateg|instructional|school leadership|early childhood education|teacher training|تربيه|تعليم|تدريس|معلم|مناهج|التعلم|اداره الصف|استراتيجيات التدريس|التعليم المبكر|صعوبات التعلم|ادب الطفل|ادب الاطفال|تاهيل المعلمين)/.test(text);
const isClearlyChildMaterial = (text: string) =>
  /(?:children.s (?:books?|fiction|stories)|kids|for children|childrens|picture books?|early readers?|juvenile|fairy tale|phonics|قصص اطفال|قصص للاطفال|ادب للاطفال|مجلات علميه للاطفال|للصغار|حكايات للاطفال|مصور للاطفال|القراءه المبكره|رياض الاطفال|قصص مصوره|الطفل الصغير)/.test(text);
const isClearlyTeenMaterial = (text: string) =>
  /(?:young adult|young readers|teens?|teenage|adolescent|secondary school|high school|يافعين|لليافعين|الناشئه|المراهقين|المرحله الثانويه|للفتيان)/.test(text);
const isClearlyAdultMaterial = (text: string) =>
  /(?:adult|professional|higher education|university|management|leadership|research|psycholog|philosoph|literature|poetry|history|politic|تخصص|للكبار|اكاديم|جامع|اداره|قياده|بحوث|دراسات|علم النفس|فلسفه|روايات|ادب|شعر|تاريخ|تنميه بشريه)/.test(text);
const suggestedAudience = (book: ReadingBook): SuggestedAudience => {
  const digital = digitalAudienceByKey.get(book.key);
  if (digital && digital !== 'unknown') return digital;
  const physical = physicalAudienceByKey.get(book.key);
  const text = normalizeBookText(book.subject + ' ' + book.title);
  if (physical === 'specialist') return 'adults';
  // A guide on teaching children is for teachers, not necessarily for children.
  if (isTeachingMaterial(text) && /(?:ادب الطفل|ادب الاطفال|child development|early childhood education|teacher training)/.test(text)) return 'adults';
  if (isClearlyChildMaterial(text)) return 'children';
  if (isClearlyTeenMaterial(text)) return 'teens';
  if (physical === 'children') return 'children';
  if (physical === 'youth' || physical === 'youthTeens') return 'teens';
  if (physical === 'nationalIdentity') return 'adults';
  if (isTeachingMaterial(text) || isClearlyAdultMaterial(text)) return 'adults';
  return 'unknown';
};
const fitsReaderAudience = (book: ReadingBook, role: string, grade: number): boolean => {
  const audience = suggestedAudience(book);
  const text = normalizeBookText(book.subject + ' ' + book.title);
  if (role === 'teacher' || role === 'admin') {
    // Staff: education, specialist and adult reading; not children's picture-book lists.
    return audience === 'adults' || (audience === 'unknown' && isTeachingMaterial(text));
  }
  // A student never gets specialist/adult or unclassified titles as cold-start suggestions.
  if (isAdvancedAdultTopic(book) || (isTeachingMaterial(text) && audience !== 'children' && audience !== 'teens')) return false;
  if (grade > 0 && grade <= 6) return audience === 'children';
  return audience === 'children' || audience === 'teens';
};
const BOOK_GRADIENTS = [
  'from-blue-500 to-sky-500 border-blue-200',
  'from-emerald-500 to-teal-400 border-emerald-200',
  'from-rose-500 to-pink-500 border-rose-200',
  'from-amber-500 to-orange-400 border-amber-200',
  'from-purple-500 to-indigo-500 border-purple-200'
];
const bookGradient = (book: ReadingBook) => BOOK_GRADIENTS[book.title.length % BOOK_GRADIENTS.length];
const categoryLabel = (book:ReadingBook, ar:boolean) =>
  book.format === 'physical' ? (ar?'كتاب ورقي':'Physical book') :
  book.format === 'ar' ? (ar?'كتاب رقمي عربي':'Arabic digital book') :
  (ar?'كتاب رقمي إنجليزي':'English digital book');
const getSchoolProfile = () => {
  try {
    const person = JSON.parse(localStorage.getItem('current_user') || '{}');
    const role = localStorage.getItem('user_type') || 'student';
    const grade = String(person.grade || person.user_grade || '');
    const number = Number((grade.match(/\d{1,2}/) || [])[0]);
    return { role, grade: Number.isFinite(number) ? number : 0 };
  } catch { return { role: 'student', grade: 0 }; }
};
const relevanceScore = (
  book: ReadingBook, role: string, grade: number, subjects: string[], history: ReadingBook[],
  languageWeights: Record<'ar' | 'en', number>
) => {
  const text = normalizeBookText(book.subject + ' ' + book.title);
  const teacherTopics = /education|teaching|teacher|leadership|curriculum|lesson|تربيه|تعليم|تدريس|معلم|مناهج|قياده|تطوير/;
  const youngerTopics = /child|kids|children|fairy|picture|story|قصص الاطفال|اطفال|حكايات|ناشئه|صغار/;
  const olderTopics = /science|physics|math|history|technology|novel|literature|biolog|chemistry|علوم|فيزياء|رياضيات|تاريخ|تكنولوجيا|روايات|ادب/;
  let score = subjects.includes(book.subject) ? 45 : 0;
  if (role === 'teacher' || role === 'admin') {
    if (isTeachingMaterial(text)) score += 120;
    if (teacherTopics.test(text)) score += 30;
    if (olderTopics.test(text)) score += 8;
  } else if (grade > 0 && grade <= 6) {
    if (suggestedAudience(book) === 'children') score += 65;
    if (youngerTopics.test(text)) score += 30;
    if (olderTopics.test(text)) score -= 12;
  } else if (grade >= 7) {
    if (suggestedAudience(book) === 'teens') score += 65;
    if (olderTopics.test(text)) score += 25;
    if (youngerTopics.test(text)) score -= 16;
  } else if (youngerTopics.test(text)) score += 8;
  if (isNationalIdentityBook(book)) score += 18;
  const lang = bookLanguage(book);
  score += languageWeights[lang] * 5;
  // Reader-selected books provide stronger evidence of interests than a personal name.
  const words = new Set(meaningfulTitleWords(book.title));
  let maxSharedWords = 0;
  for (const previous of history) {
    maxSharedWords = Math.max(maxSharedWords,
      meaningfulTitleWords(previous.title).filter(word => words.has(word)).length);
    const author = normalizeBookText(book.author);
    const previousAuthor = normalizeBookText(previous.author);
    if (author.length > 3 && author === previousAuthor &&
      !/unknown|غير معروف|مؤلفين/.test(author)) score += 4;
  }
  score += Math.min(3, maxSharedWords) * 9;
  // Prefer usable digital records for discovery; never assert verified age suitability.
  if (book.format !== 'physical' && book.href) score += 8;
  return score;
};
const HomeReadingHub: React.FC<{ variant?: 'challenge' | 'books' }> = ({ variant = 'books' }) => {
  const { locale, dir } = useLanguage();
  const ar = locale === 'ar';
  const { data, toggleSaved, toggleCompleted, setGoal } = useReadingPassport();
  const catalogRevision=useAdminCatalogRevision();
  const catalog=useMemo(liveReadingCatalog,[catalogRevision]);
  const catalogByKey=useMemo(()=>new Map(catalog.map(book=>[book.key,book])),[catalog]);
  const digitalBookRecords=useMemo(()=>{
    const records=new Map<string,DigitalReaderEntry>();
    ARABIC_LIBRARY_DATABASE.forEach(book=>records.set(digitalBookKey('ar',book),{language:'ar',book}));
    NATIONAL_IDENTITY_DIGITAL_BOOKS.forEach(book=>records.set(digitalBookKey('ar',book),{language:'ar',book}));
    ENGLISH_LIBRARY_DATABASE.forEach(book=>records.set(digitalBookKey('en',book),{language:'en',book}));
    return records;
  },[catalogRevision]);
  const [category, setCategory] = useState<'all'|'physical'|'digital'>('all');
  const [tab, setTab] = useState<'saved'|'suggested'>('suggested');
  const [pickerOpen,setPickerOpen] = useState(false);
  const [pickerQuery,setPickerQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [activeDigitalReader,setActiveDigitalReader]=useState<DigitalReaderEntry|null>(null);
  const [completedModalOpen, setCompletedModalOpen] = useState(false);
  const completedTriggerRef = useRef<HTMLButtonElement>(null);
  const completedCloseRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setModalOpen(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);
  useEffect(() => {
    if (!completedModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    completedCloseRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCompletedModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      completedTriggerRef.current?.focus();
    };
  }, [completedModalOpen]);
  const profile = useMemo(getSchoolProfile, []);
  const savedBooks = useMemo(()=>data.saved.map(key=>catalogByKey.get(key)).filter((b):b is ReadingBook=>!!b),[data.saved,catalogByKey]);
  const completedBooks = useMemo(()=>data.completed.map(key=>catalogByKey.get(key)).filter((b):b is ReadingBook=>!!b),[data.completed,catalogByKey]);
  const preferredSubjects = useMemo(()=>{
    const count = new Map<string,number>();
    [...savedBooks,...completedBooks].forEach(book=>count.set(book.subject,(count.get(book.subject)||0)+1));
    return [...count.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([subject])=>subject);
  },[savedBooks,completedBooks]);
  const suggestions = useMemo(()=>{
    // UI language is the mandatory language filter; reading history only ranks
    // already-eligible books and can never override Arabic/English selection.
    const history = [...completedBooks, ...savedBooks].slice(-24);
    const languageWeights: Record<'ar' | 'en', number> = { ar: 0, en: 0 };
    completedBooks.forEach(book => { languageWeights[bookLanguage(book)] += 3; });
    savedBooks.forEach(book => { languageWeights[bookLanguage(book)] += 2; });
    const interestedInFaithBooks = history.some(isFaithFocused);
    const candidates = catalog.filter(book => {
      // A single Digital choice follows the UI language, never the book's saved
      // history or the reader's name. Keep paper and All filters unchanged.
      if (category === 'physical' && book.format !== 'physical') return false;
      if (category === 'digital' && book.format === 'physical') return false;
      if (data.completed.includes(book.key) || data.saved.includes(book.key)) return false;
      if (bookLanguage(book) !== locale) return false;
      if (!fitsReaderAudience(book, profile.role, profile.grade)) return false;
      // Do not assign religious identity from names or automatically promote faith books.
      // Only a person's own saved/completed reading choices can indicate topic interest.
      if (!interestedInFaithBooks && isFaithFocused(book)) return false;
      return true;
    });
    const ranked = candidates.map(book => ({
      book, score: relevanceScore(book,profile.role,profile.grade,preferredSubjects,history,languageWeights)
    })).sort((a,b)=>b.score-a.score || a.book.title.localeCompare(b.book.title,locale));
    const selected: ReadingBook[] = [];
    const seenTitles = new Set<string>();
    const formatCounts: Record<ReadingBook['format'], number> = { physical: 0, ar: 0, en: 0 };
    const subjectCounts = new Map<string,number>();
    // Avoid recommending the same title or flooding the first cards with one subject.
    for (const entry of ranked) {
      if (selected.length >= 36) break;
      const book = entry.book;
      const title = normalizeBookText(book.title).trim();
      if (seenTitles.has(title)) continue;
      if (selected.length < 8 && category === 'all' && formatCounts[book.format] >= 5) continue;
      if (selected.length < 12 && (subjectCounts.get(book.subject) || 0) >= 4) continue;
      selected.push(book);
      seenTitles.add(title);
      formatCounts[book.format] += 1;
      subjectCounts.set(book.subject,(subjectCounts.get(book.subject) || 0) + 1);
    }
    // Fill any gaps without restricting the catalog beyond relevance/language safeguards.
    if (selected.length < 36) {
      for (const entry of ranked) {
        if (selected.length >= 36) break;
        const title = normalizeBookText(entry.book.title).trim();
        if (!seenTitles.has(title)) { selected.push(entry.book); seenTitles.add(title); }
      }
    }
    // Include an age-appropriate National Identity title in the first four cards
    // whenever the chosen format and interface language have one available.
    const identityIndex = selected.findIndex(isNationalIdentityBook);
    if (identityIndex >= 4) {
      const [identity] = selected.splice(identityIndex, 1);
      selected.splice(3, 0, identity);
    } else if (identityIndex < 0) {
      const identity = ranked.find(({ book }) =>
        isNationalIdentityBook(book) && !seenTitles.has(normalizeBookText(book.title).trim()));
      if (identity) {
        selected.splice(Math.min(3, selected.length), 0, identity.book);
        if (selected.length > 36) selected.pop();
      }
    }
    return selected;
  },[category,data.completed,data.saved,preferredSubjects,profile.grade,profile.role,locale,savedBooks,completedBooks,ar,catalog]);
  const today = new Date();
  const monthKey = today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0');
  // Use one source for both the challenge counter and the completed-books popup.
  // The passport contains older completions too; the challenge tracks this month only.
  const monthlyCompleted = useMemo(() => data.completed
    .filter(key => (data.completedOn[key] || '').startsWith(monthKey))
    .map(key => ({ key, book: catalogByKey.get(key), finishedOn: data.completedOn[key] }))
    .sort((a,b) => b.finishedOn.localeCompare(a.finishedOn) ||
      (a.book?.title || a.key).localeCompare(b.book?.title || b.key, locale)),
    [data.completed, data.completedOn, monthKey, locale,catalogByKey]);
  const count = monthlyCompleted.length;
  const progress = Math.min(100,Math.round(count/data.goal*100));
  const monthTitle = new Intl.DateTimeFormat(ar ? 'ar-AE' : 'en-US',
    { month: 'long', year: 'numeric' }).format(today);
  const dateLabel = (date: string) => new Intl.DateTimeFormat(ar ? 'ar-AE' : 'en-US',
    { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(date + 'T12:00:00'));
  const visible = suggestions;
  const readerT = (key:string) => ({
    read:ar?'قراءة المحتوى':'Read Content',
    close:ar?'إغلاق':'Close',
    bioLabel:ar?'نبذة عن المؤلف:':'Author Bio:',
    summaryLabel:ar?'نبذة عن الكتاب':'Book Summary',
    publisherLabel:ar?'الناشر':'Publisher',
    publisherPending:ar?'بيانات هذه الطبعة غير متحققة':'Not verified in this edition',
    subjectLabel:ar?'الموضوع':'Topic',
    ageClassification:ar?'الفئة العمرية':'Age Group'
  } as Record<string,string>)[key] || key;
  const openDigitalReader = (book:ReadingBook) => {
    const entry=digitalBookRecords.get(book.key);
    if(!entry){
      if(book.href)window.open(book.href,'_blank','noopener,noreferrer');
      return;
    }
    setModalOpen(false);
    setActiveDigitalReader(entry);
  };
  const readingList = useMemo(()=>Array.from(new Set([...data.saved,...monthlyCompleted.map(item=>item.key)])).map(key=>catalogByKey.get(key)).filter((b):b is ReadingBook=>!!b),[data.saved,monthlyCompleted,catalogByKey]);
  const pickerBooks = useMemo(()=>catalog.filter(b=>(b.title+' '+b.author).toLocaleLowerCase().includes(pickerQuery.toLocaleLowerCase())).slice(0,50),[pickerQuery,catalog]);
  const card=(book:ReadingBook,inModal:boolean)=>{
    const saved=data.saved.includes(book.key), finished=data.completed.includes(book.key);
    return <article key={book.key} className={'group relative min-w-0 rounded-[1.75rem] border-4 bg-gradient-to-br '+bookGradient(book)+' p-4 sm:p-5 text-white shadow-lg transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl active:scale-[.99] flex flex-col gap-3 min-h-[220px]'}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-black/10 rounded-[1.5rem]"/>
      <span className="relative self-start text-[11px] font-black rounded-full bg-white/20 border border-white/30 backdrop-blur-md px-3 py-1">{categoryLabel(book,ar)}</span>
      <div className="relative flex gap-2 items-start justify-between min-w-0">
        <h3 dir="auto" className="text-base sm:text-lg leading-snug font-black text-start break-words flex-1 min-w-0 line-clamp-3">{book.title}</h3>
        {variant==='challenge' && <button type="button" aria-pressed={saved} title={saved?(ar?'إزالة من القراءة لاحقًا':'Remove saved'):(ar?'القراءة لاحقًا':'Save for later')}
          aria-label={saved?(ar?'إزالة من القراءة لاحقًا':'Remove saved'):(ar?'القراءة لاحقًا':'Save for later')}
          onClick={()=>toggleSaved(book.key)}
          className={'shrink-0 w-10 h-10 rounded-xl border-2 border-white/70 bg-transparent backdrop-blur-md transition-transform hover:scale-110 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white flex items-center justify-center '+(saved?'bg-white/25':'')}>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill={saved?'currentColor':'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true"><path strokeLinejoin="round" d="M6 4h12v17l-6-4-6 4V4z"/></svg>
        </button>}
      </div>
      <p dir="auto" className="relative text-sm font-semibold text-white/90 break-words">{book.author}</p>
      <p dir="auto" className="relative text-xs font-semibold text-white/90 mt-auto break-words">{book.format==='physical'?getLocalizedSubject(book.subject,locale):book.subject}
        {book.shelf!==undefined?' · '+(ar?'رف':'Shelf')+' '+book.shelf:''}</p>
      <div className="relative mt-1 flex items-center flex-wrap gap-2">
        {book.format==='physical'
          ? <Link to="/search" className="rounded-xl bg-white/90 hover:bg-white text-slate-900 px-3 py-2 text-xs font-black transition-colors">{ar?'عرض في الدليل':'Open catalog'}</Link>
          : <button type="button" onClick={()=>openDigitalReader(book)} className="rounded-xl bg-white/90 hover:bg-white text-slate-900 px-3 py-2 text-xs font-black transition-colors">{ar?'قراءة الكتاب':'Read book'}</button>}
        {variant==='books' && <button type="button" disabled={saved} onClick={()=>{if(!saved)toggleSaved(book.key)}} className="rounded-xl border border-white/60 bg-white/15 px-3 py-2 text-xs font-black hover:bg-white/25 disabled:opacity-70">{saved?(ar?'في قائمة التحدي':'In challenge list'):(ar?'أضف لتحدي القراءة':'Add to reading challenge')}</button>}
        {variant==='challenge' && inModal && tab==='saved' && <button type="button" onClick={()=>toggleCompleted(book.key)} className="rounded-xl border border-white/60 bg-white/10 px-3 py-2 text-xs font-bold transition-colors hover:bg-white/25">
          {finished?(ar?'إلغاء الإنجاز':'Undo finished'):(ar?'أنهيت قراءته':'Finished reading')}
        </button>}
      </div>
    </article>;
  };

  return <section id={variant==='challenge'?'monthly-reading-challenge':'reading-passport'} dir={dir}
    className={variant==='challenge'
      ? 'homepage-alerts relative w-full bg-transparent border-0 shadow-none p-0'
      : 'homepage-alerts relative w-full rounded-[2rem] md:rounded-[2.5rem] bg-transparent border border-slate-200/60 dark:border-slate-800/60 p-4 sm:p-6 md:p-8'}>
    {variant==='challenge' ? <div className="relative rounded-[1.75rem] border-2 border-amber-300/80 dark:border-amber-500/50 bg-gradient-to-br from-blue-600/90 via-emerald-600/90 to-teal-600/95 dark:from-blue-800/80 dark:via-emerald-800/80 dark:to-teal-900/90 text-white p-4 sm:p-5 shadow-xl shadow-emerald-900/15 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 group">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="rounded-xl bg-white/20 p-2 backdrop-blur-md transition-transform group-hover:rotate-12" aria-hidden="true">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 21V5h8v16l-4-3-4 3ZM5 5V2h14v3"/></svg>
          </span>
          <h3 className="text-base sm:text-lg font-black">{ar?'تحدي القراءة الشهري':'Monthly Reading Challenge'}</h3>
        </div>
        <strong className="text-xl sm:text-2xl font-black tabular-nums shrink-0">{count}<span className="opacity-80">/{data.goal}</span></strong>
      </div>
      <div className="flex items-center gap-3 mt-3">
        <label htmlFor="reading-goal" className="text-xs font-bold shrink-0">{ar?'الهدف':'Goal'}</label>
        <select id="reading-goal" value={data.goal} onChange={e=>setGoal(Number(e.target.value))} className="rounded-lg border border-white/40 bg-white/20 px-3 py-1.5 text-white text-xs font-black backdrop-blur-md focus-visible:outline focus-visible:outline-amber-300">
          {[1,2,3,4,5,6,8,10,12,15,20].map(n=><option key={n} className="text-slate-900" value={n}>{n}</option>)}
        </select>
        <span className="text-[11px] font-bold opacity-90">{progress===100?(ar?'اكتمل الهدف!':'Goal complete!'):(ar?'تابع الإنجاز':'Keep reading')}</span>
      </div>
      <div role="progressbar" aria-label={ar?'تقدم القراءة':'Reading progress'} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-2.5 rounded-full bg-white/25 overflow-hidden">
        <div className="h-full rounded-full bg-gradient-to-r from-amber-200 via-white to-amber-300 transition-all duration-700" style={{width:progress+'%'}} />
      </div>
      <button type="button" ref={completedTriggerRef} onClick={() => setCompletedModalOpen(true)}
        aria-haspopup="dialog" aria-expanded={completedModalOpen} aria-controls="monthly-completed-dialog"
        className="inline-flex items-center gap-2 mt-3 text-xs font-black underline underline-offset-4 hover:text-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4 transition-colors">
        {ar?'قائمة القراءة':'Reading list'}
        <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>
    </div> : <>
      <header className="text-center mx-auto mb-6 max-w-3xl">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white">{ar?'مكتبتي واقتراحات القراءة':'My Books & Reading Suggestions'}</h2>
      </header>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={()=>setTab('suggested')} className={'rounded-xl px-4 py-2.5 text-xs sm:text-sm font-black transition-all '+(tab==='suggested'?'bg-emerald-600 text-white shadow-md':'bg-white dark:bg-slate-900 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700')}>{ar?'اقتراحات القراءة':'Suggestions'}</button>

        </div>
        <label className="text-xs font-bold text-slate-700 dark:text-slate-200">{ar?'نوع الكتاب':'Book type'}
          <select value={category} onChange={e=>setCategory(e.target.value as typeof category)}
            className="rounded-xl ms-2 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
            <option value="all">{ar?'الكل':'All'}</option>
            <option value="physical">{ar?'ورقي':'Physical'}</option>
            <option value="digital">{ar?'رقمي':'Digital'}</option>
          </select>
        </label>
      </div>
      {visible.length ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visible.slice(0,4).map(book=>card(book,false))}
      </div> : <p className="py-8 rounded-2xl text-center font-semibold text-slate-500 dark:text-slate-300">{(ar?'لا توجد اقتراحات لهذا الاختيار':'No suggestions in this category')}</p>}
      {(visible.length>4) && <button type="button" onClick={()=>setModalOpen(true)}
        className="block mx-auto mt-6 px-6 py-3 rounded-xl border-2 border-emerald-400 text-emerald-700 dark:text-emerald-300 bg-transparent hover:bg-emerald-50 dark:hover:bg-slate-900 font-black text-sm shadow-sm transition-all hover:-translate-y-0.5 active:scale-95">
        {ar?'عرض المزيد':'View more'}
      </button>}
      {modalOpen && <div role="presentation" className="fixed inset-0 z-[5000] bg-slate-950/75 backdrop-blur-md p-2 sm:p-5 flex justify-center items-center" onClick={()=>setModalOpen(false)}>
        <div role="dialog" aria-modal="true" aria-label={(ar?'اقتراحات القراءة':'Reading suggestions')}
          className="w-full max-w-6xl max-h-[94dvh] overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] bg-white dark:bg-black border-2 border-emerald-200 dark:border-slate-700 shadow-2xl flex flex-col"
          onClick={event=>event.stopPropagation()}>
          <div className="shrink-0 flex justify-between items-center px-4 py-4 sm:px-6 border-b border-slate-200 dark:border-slate-700 gap-3">
            <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">{(ar?'اقتراحات قراءة إضافية':'More reading suggestions')}</h3>
            <button type="button" onClick={()=>setModalOpen(false)} aria-label={ar?'إغلاق':'Close'} className="shrink-0 rounded-xl bg-rose-500 hover:bg-rose-600 text-white p-2.5 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400">
              <svg viewBox="0 0 24 24" className="w-5 h-5" stroke="currentColor" fill="none" strokeWidth="2" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19"/></svg>
            </button>
          </div>
          <div className="p-3 sm:p-6 overflow-y-auto overscroll-contain">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visible.map(book=>card(book,true))}
            </div>
          </div>
        </div>
      </div>}
    </>}
    {variant === 'challenge' && completedModalOpen && createPortal(
      <div role="presentation" onMouseDown={(event) => {
        if (event.target === event.currentTarget) setCompletedModalOpen(false);
      }} className="fixed inset-0 z-[6000] flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-3 sm:p-6">
        <div id="monthly-completed-dialog" role="dialog" aria-modal="true" aria-labelledby="monthly-completed-title" dir={dir}
          className="flex w-full max-w-3xl max-h-[90dvh] min-h-0 flex-col overflow-hidden rounded-[1.75rem] sm:rounded-[2rem] border-2 border-emerald-200 dark:border-emerald-900 bg-white dark:bg-slate-950 shadow-2xl">
          <header className="shrink-0 flex items-start justify-between gap-4 bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 sm:p-7">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-emerald-50/90 mb-1">{ar?'تحدي القراءة الشهري':'Monthly Reading Challenge'} · {monthTitle}</p>
              <h2 id="monthly-completed-title" className="text-xl sm:text-2xl font-black">
                {ar?'قائمة القراءة والتحدي الشهري':'Reading list & monthly challenge'}
              </h2>
              <p className="text-sm font-bold mt-2 text-white/90">
                {ar?'الكتب المقروءة هذا الشهر':'Books completed this month'}: <span className="font-black tabular-nums">{count}</span>
                <span className="mx-2 opacity-60">/</span>
                {ar?'الهدف':'Goal'}: <span className="font-black tabular-nums">{data.goal}</span>
              </p>
            </div>
            <button ref={completedCloseRef} type="button" onClick={() => setCompletedModalOpen(false)}
              aria-label={ar?'إغلاق القائمة':'Close reading list'}
              className="shrink-0 flex h-10 w-10 items-center justify-center rounded-xl border border-white/40 bg-white/15 text-white transition-all hover:bg-white/30 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" strokeLinecap="round"/></svg>
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 bg-slate-50 dark:bg-slate-950">
            <div className="mb-4 flex flex-wrap justify-between items-center gap-3">
              <strong className="text-sm text-slate-800 dark:text-white">{ar?'كتب قائمة القراءة':'Reading list books'} ({readingList.length})</strong>
              <button type="button" onClick={()=>setPickerOpen(v=>!v)} className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 py-2 text-xs font-black">{pickerOpen?(ar?'إخفاء الاختيارات':'Hide choices'):(ar?'إضافة كتاب للتحدي':'Add book to challenge')}</button>
            </div>
            {pickerOpen&&<div className="mb-5 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-3">
              <input type="search" value={pickerQuery} onChange={e=>setPickerQuery(e.target.value)} placeholder={ar?'ابحث عن كتاب أو مؤلف':'Search for a book or author'} className="w-full mb-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm"/>
              <div className="max-h-60 overflow-y-auto space-y-2">{pickerBooks.map(book=><div key={book.key} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-slate-800 p-2">
                <div className="min-w-0"><strong dir="auto" className="block text-start text-xs text-slate-900 dark:text-white break-words">{book.title}</strong><small className="text-slate-600 dark:text-slate-300">{categoryLabel(book,ar)}</small></div>
                <button type="button" disabled={data.saved.includes(book.key)} onClick={()=>toggleSaved(book.key)} className="shrink-0 bg-emerald-600 disabled:bg-slate-400 text-white rounded-lg px-3 py-2 text-xs font-black">{data.saved.includes(book.key)?(ar?'مضاف':'Added'):(ar?'إضافة':'Add')}</button>
              </div>)}</div>
            </div>}
            {readingList.length?<ol className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">{readingList.map((book,index)=>{
              const finished=data.completed.includes(book.key);
              return <li key={book.key} className="rounded-2xl border border-emerald-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                <div className="flex gap-3"><span className="shrink-0 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-3 py-2 font-black">{index+1}</span><div className="min-w-0"><h3 dir="auto" className="font-black text-sm sm:text-base text-slate-900 dark:text-white break-words">{book.title}</h3><p dir="auto" className="text-xs text-slate-600 dark:text-slate-300">{book.author}</p><p className="mt-1 text-[11px] text-teal-700 dark:text-teal-300">{categoryLabel(book,ar)}</p></div></div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" aria-pressed={finished} onClick={()=>{if(!finished)toggleCompleted(book.key)}} className={'rounded-xl px-3 py-2 text-xs font-black border '+(finished?'bg-emerald-600 border-emerald-600 text-white':'bg-white dark:bg-slate-800 border-emerald-300 text-emerald-700 dark:text-emerald-300')}>{ar?'تمت القراءة':'Read'}</button>
                  <button type="button" aria-pressed={!finished} onClick={()=>{if(finished)toggleCompleted(book.key)}} className={'rounded-xl px-3 py-2 text-xs font-black border '+(!finished?'bg-amber-400 border-amber-400 text-slate-950':'bg-white dark:bg-slate-800 border-amber-300 text-amber-700 dark:text-amber-300')}>{ar?'لم تتم القراءة':'Not read'}</button>
                  {data.saved.includes(book.key)&&<button type="button" onClick={()=>toggleSaved(book.key)} className="ms-auto rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-2 text-xs text-slate-700 dark:text-slate-200">{ar?'إزالة':'Remove'}</button>}
                </div>
                {finished&&data.completedOn[book.key]&&<p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{ar?'تاريخ الإنجاز':'Completed'}: {dateLabel(data.completedOn[book.key])}</p>}
              </li>;
            })}</ol>:<p className="py-12 text-center font-bold text-sm text-slate-500 dark:text-slate-300">{ar?'القائمة فارغة. اختر كتابًا لإضافته.':'Your list is empty. Add a book to get started.'}</p>}
          </div>
          <footer className="shrink-0 flex items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-300">
            <span>{ar?'الكتب المكتملة هذا الشهر تُحتسب في الهدف':'Books completed this month count toward the goal'}</span>
            <span className="shrink-0 tabular-nums text-emerald-700 dark:text-emerald-300">{count} {ar?'كتاب':'books'}</span>
          </footer>
        </div>
      </div>,
      document.body
    )}
    {activeDigitalReader && (activeDigitalReader.language==='ar'
      ? <ArabicDigitalBookModal key={String(activeDigitalReader.book.id)} book={activeDigitalReader.book}
          onClose={()=>setActiveDigitalReader(null)} t={readerT} autoOpen />
      : <EnglishDigitalBookModal key={String(activeDigitalReader.book.id)} book={activeDigitalReader.book}
          onClose={()=>setActiveDigitalReader(null)} t={readerT} autoOpen />)}
  </section>;
};
export default HomeReadingHub;
