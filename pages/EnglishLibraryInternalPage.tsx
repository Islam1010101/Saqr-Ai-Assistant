import React, { useState, useMemo, useEffect, useRef } from 'react';
import { compareCatalogTitles } from '../src/utils/catalogTitleSort';
import { useLanguage } from '../App';
import { matchesCatalogQuery } from '../src/utils/catalogTextSearch';
import LibraryLetterAtmosphere from '../src/components/LibraryLetterAtmosphere';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../src/utils/supabase';
import { useReadingPassport, digitalBookKey } from '../src/utils/readingPassport';
import DigitalBookRating from '../src/components/DigitalBookRating';
import DigitalLibraryDialog from '../src/components/DigitalLibraryDialog';
import NewCatalogDigitalReader from '../src/components/NewCatalogDigitalReader';
import {useAdminCatalogRevision} from '../src/utils/liveCatalogAdditions';
const EnglishPhotoBookReader = React.lazy(() => import('../src/components/EnglishPhotoBookReader'));
const HamletSchoolDrivePhotoAccess = React.lazy(() => import('../src/components/HamletSchoolDrivePhotoAccess'));
import { useDigitalReadingProgress } from '../src/utils/useDigitalReadingProgress';
import { pdfProgressPercent, type PdfReadingState } from '../src/utils/pdfReadingState';

// Current English photo catalog, shared unchanged with Saqr catalog search.
import { ENGLISH_LIBRARY_DATABASE, type DigitalLibraryBook } from '../api/digitalBookData';
export { ENGLISH_LIBRARY_DATABASE } from '../api/digitalBookData';

const translations = {
    en: {
        readLater: "Read later",
        readLaterRemove: "Saved ✓",
        pageTitle: "English Library",
        searchPlaceholder: "Search title, author or topic...",
        allSubjects: "Subjects",
        allAuthors: "Authors",
        sortBy: "Sort By",
        alphabetical: "Alphabetical",
        authorName: "Author",
        none: "Default",
        noResults: "No results found.",
        close: "Close",
        subjectLabel: "Topic",
        audioOnly: "Audio Only",
        audioSort: "Audio First",
        read: "Read Content",
        listen: "Saqr Audio Summary",
        back: "Back",
        ageClassification: "Age Group",
        bioLabel: "Author Bio:",
        publisherLabel: "Publisher",
        publisherPending: "Not verified in this edition",
        summaryLabel: "Book Summary",
        aiSubject: "AI Category"
    },
    ar: {
        readLater: "القراءة لاحقًا",
        readLaterRemove: "محفوظ ✓",
        pageTitle: "المكتبة الإنجليزية",
        searchPlaceholder: "ابحث بالعنوان أو المؤلف أو الموضوع...",
        allSubjects: "المواضيع",
        allAuthors: "المؤلفين",
        sortBy: "فرز حسب",
        alphabetical: "أبجدياً",
        authorName: "المؤلف",
        none: "تلقائي",
        noResults: "لا توجد نتائج.",
        close: "إغلاق",
        subjectLabel: "الموضوع",
        audioOnly: "صوتيات فقط",
        audioSort: "الصوتيات أولاً",
        read: "قراءة المحتوى",
        listen: "تلخيص صقر الصوتي",
        back: "العودة",
        ageClassification: "التصنيف العمري",
        bioLabel: "نبذة عن المؤلف:",
        publisherLabel: "دار النشر",
        publisherPending: "لم يتم التحقق من بيانات هذه الطبعة",
        summaryLabel: "نبذة عن الكتاب",
        aiSubject: "تصنيف ذكي"
    }
};

// ==========================================
// أيقونات SVG جذابة
// ==========================================
const UserIcon = () => (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </svg>
);

const SearchSvg = () => (
    <svg className="h-5 w-5 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
);

const CloseSvg = () => (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

const RobotSvg = () => (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="10" rx="2" />
        <circle cx="12" cy="5" r="2" />
        <path d="M12 7v4" />
        <line x1="8" y1="16" x2="8" y2="16" strokeWidth={4} />
        <line x1="16" y1="16" x2="16" y2="16" strokeWidth={4} />
    </svg>
);

const HeadphonesIcon = () => (
    <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
    </svg>
);

const PlayIcon = () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
);
const PauseIcon = () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
);

// --- مكون التلاشي المخصص (Reveal Component) ---
const RevealOnScroll = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => {
    const [isVisible, setIsVisible] = useState(true);
    const elementRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = elementRef.current;
        if (!element || typeof IntersectionObserver === 'undefined') return;
        // Reveal just once, ahead of the viewport. Repeated hide/show while
        // scrolling caused re-paints and apparent delayed content on Safari.
        let entered = false;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                entered = true;
                setIsVisible(true);
                observer.disconnect();
            } else if (!entered) {
                setIsVisible(false);
            }
        }, { threshold: 0, rootMargin: '160px 0px 160px 0px' });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={elementRef}
            className={`transition-all duration-700 ease-out transform w-full ${
                isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95 pointer-events-none'
            }`}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
};

// --- مشغل الصوت ---
const SaqrAudioPlayer: React.FC<{ audioSrc: string; t: any }> = ({ audioSrc, t }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [speed, setSpeed] = useState(1);

    const togglePlay = () => {
        if (audioRef.current) {
            if (isPlaying) audioRef.current.pause();
            else audioRef.current.play();
            setIsPlaying(!isPlaying);
        }
    };

    const handleSpeed = () => {
        const speeds = [1, 1.5, 2, 0.5];
        const nextSpeed = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
        setSpeed(nextSpeed);
        if (audioRef.current) audioRef.current.playbackRate = nextSpeed;
    };

    return (
        <div className="mt-8 animate-fade-in-up w-full max-w-lg mx-auto">
            <h4 className="text-xs font-black text-sky-500 uppercase tracking-widest mb-3 flex items-center justify-center gap-2">
                <HeadphonesIcon/> {t('listen')}
            </h4>
            <div className="p-4 md:p-5 rounded-[2rem] bg-sky-50 dark:bg-slate-800 border-4 border-sky-200 dark:border-sky-900/50 shadow-sm flex items-center gap-4 efips-digital-audio-controls">
                <audio ref={audioRef} src={audioSrc} onTimeUpdate={() => setProgress((audioRef.current!.currentTime / audioRef.current!.duration) * 100)} onEnded={() => setIsPlaying(false)} />
                <button onClick={togglePlay} className="w-12 h-12 shrink-0 rounded-full bg-sky-500 text-white flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-transform">
                    {isPlaying ? <PauseIcon/> : <PlayIcon/>}
                </button>
                <div className="flex-1">
                    <div className="h-3 w-full bg-sky-200 dark:bg-slate-700 rounded-full overflow-hidden shadow-inner">
                        <div className="h-full bg-sky-500 transition-all duration-300 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                </div>
                <button onClick={handleSpeed} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 text-[10px] font-black hover:bg-sky-100 transition-colors uppercase min-w-[45px] shadow-sm border-2 border-sky-200 dark:border-sky-900">{speed}x</button>
            </div>
        </div>
    );
};

// --- 3. Component: BookModal ---
export const BookModal: React.FC<{ book: DigitalLibraryBook | null; onClose: () => void; t: any; progress?: PdfReadingState; autoOpen?: boolean }> = ({ book, onClose, t, progress, autoOpen=false }) => {
    const { locale } = useLanguage();
    const [readerOpen, setReaderOpen] = useState(false);
    useEffect(() => { setReaderOpen(autoOpen); }, [book?.id, autoOpen]);
    const ageLabels = locale === 'ar'
        ? { children: 'أطفال', teens: 'يافعون', adults: 'كبار' }
        : { children: 'Children', teens: 'Teens', adults: 'Adults' };
    const ageGroup = book?.reviewedAgeGroup || book?.readingAudience ? ageLabels[(book.reviewedAgeGroup || book.readingAudience)!] : '';

    if (!book) return null;
    if (readerOpen && String(book.id).startsWith('EFIPS_ADD_')) return <NewCatalogDigitalReader title={book.title} source={book.driveLink} locale={locale} onBack={()=>setReaderOpen(false)} onClose={onClose}/>;
    if (readerOpen && String(book.id)==='EN_PH_1aO6gfMXRy2t0RT_sbelxzid3x65zLiJo') return <React.Suspense fallback={
        <DigitalLibraryDialog title={book.title} variant="reader" onClose={onClose}>
            <section className="efips-book-reader flex items-center justify-center p-8" role="status">
                {locale==='ar'?'جاري فتح قارئ صقر الزجاجي...':'Opening the EFIPS glass book reader...'}
            </section>
        </DigitalLibraryDialog>
    }>
        <HamletSchoolDrivePhotoAccess book={book} locale={locale}
            onBack={()=>setReaderOpen(false)} onClose={onClose}>
            <EnglishPhotoBookReader book={book} locale={locale}
                onBack={()=>setReaderOpen(false)} onClose={onClose}/>
        </HamletSchoolDrivePhotoAccess>
    </React.Suspense>;
    if (readerOpen) return <React.Suspense fallback={
        <DigitalLibraryDialog title={book.title} variant="reader" onClose={onClose}>
            <section className="efips-book-reader flex items-center justify-center p-8" role="status">
                {locale==='ar'?'جاري فتح قارئ صقر الزجاجي...':'Opening the EFIPS glass book reader...'}
            </section>
        </DigitalLibraryDialog>
    }><EnglishPhotoBookReader book={book} locale={locale}
        onBack={() => setReaderOpen(false)} onClose={onClose}/></React.Suspense>;
    return (
        <DigitalLibraryDialog title={book.title} onClose={onClose}>
                <button onClick={onClose} data-book-close aria-label={t('close')} className="efips-digital-dialog-close bg-rose-500 text-white rounded-full hover:bg-rose-600 shadow-lg">
                    <CloseSvg/>
                </button>

                <div className="efips-digital-dialog-content text-start flex flex-col">
                    <h2 className="text-xl sm:text-2xl md:text-4xl text-slate-900 dark:text-white font-black leading-snug break-words mb-3 md:mb-4">{book.title}</h2>
                    {book.series && <p className="mb-3 text-sm font-black text-sky-700 dark:text-sky-300" dir="auto">{locale==='ar'?'السلسلة: ':'Series: '}{book.series}{book.seriesOrder?' · '+(locale==='ar'?'الجزء ':'Volume ')+book.seriesOrder:''}</p>}
                    
                    <details className="efips-digital-author text-sky-700 dark:text-sky-300">
                        <summary className="bg-sky-50 dark:bg-slate-700 font-bold">
                            <span dir="auto">{book.author}</span>
                            <span className="block text-xs mt-1">{t('bioLabel')}</span>
                        </summary>
                        <p dir="auto">{book.bio}</p>
                    </details>
                    
                    <div className="bg-slate-50 dark:bg-slate-900 p-4 sm:p-5 md:p-8 rounded-[2rem] border-4 border-slate-200 dark:border-slate-700 shadow-inner text-start flex-grow">
                        <div className="flex items-center gap-2 mb-4">
                           <span className="w-3 h-3 rounded-full bg-sky-500"></span>
                           <p className="text-xs text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest">{t('summaryLabel')}</p>
                        </div>
                        <p className="text-slate-700 dark:text-slate-200 text-base md:text-lg font-bold leading-relaxed">
                           {book.summary}
                        </p>
                        {book.isExcerpt && <p role="note" className="mt-4 rounded-xl border border-amber-400 bg-amber-50 p-3 text-sm font-bold text-amber-900 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-200">{locale==='ar' ? `معاينة أو مقتطف فقط: المتاح ${book.pageCount} صفحة مصورة، وليس الكتاب الكامل.` : `Preview or excerpt only: ${book.pageCount} photographed pages are available, not the complete book.`}</p>}
                    </div>

                    {book.audioId && <SaqrAudioPlayer audioSrc={book.audioId} t={t}/>}
                </div>

                <div className="efips-digital-dialog-sidebar bg-slate-100 dark:bg-slate-900/50">
                    <div className="w-full text-center space-y-3 md:space-y-6">
                        <div className="bg-white dark:bg-slate-800 p-3 md:p-5 rounded-xl md:rounded-[2rem] border-4 border-slate-200 dark:border-slate-600 shadow-sm">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{t('subjectLabel')}</p>
                            <p className="text-base md:text-xl font-black text-slate-900 dark:text-white break-words">{book.subject}</p>
                        </div>
                        
                        <div className="bg-white dark:bg-slate-800 p-3 md:p-5 rounded-xl md:rounded-[2rem] border-4 border-slate-200 dark:border-slate-600 shadow-sm">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{t('publisherLabel')}</p>
                            <p className="text-sm md:text-base font-bold text-slate-800 dark:text-slate-100 break-words" dir="auto">{book.publisher || t('publisherPending')}</p>
                        </div>
                        
                        <div className="bg-sky-50 dark:bg-slate-800 p-3 md:p-5 rounded-xl md:rounded-[2rem] border-4 border-sky-200 dark:border-slate-600 shadow-sm">
                            <p className="text-[10px] font-black text-sky-400 uppercase tracking-widest mb-2">{t('ageClassification')}</p>
                            <p className="text-lg md:text-2xl font-black text-sky-600 break-words">{ageGroup || (locale === 'ar' ? 'لم يُحدد بعد' : 'Not yet classified')}</p>
                        </div>

                        <DigitalBookRating bookId={digitalBookKey('en', book)} compact={false} />

                        <div className="pt-2 md:pt-6">
                            <button type="button" onClick={() => setReaderOpen(true)} className="w-full block bg-sky-500 text-white font-black py-4 rounded-[2rem] hover:-translate-y-1 active:translate-y-2 border-b-8 border-sky-700 active:border-b-0 transition-all text-center uppercase tracking-widest text-base shadow-md">{t('read')}</button>                        </div>
                    </div>
                </div>
        </DigitalLibraryDialog>
    );
};

// --- 4. Component: BookCard (2D Flat Design) ---
const BookCard = React.memo(({ book, onClick, t, progress }: { book: DigitalLibraryBook; onClick: () => void; t: any; progress?: PdfReadingState }) => {
  const { data: passport, toggleSaved } = useReadingPassport();
  const readingKey = digitalBookKey('en', book);
  const isSaved = passport.saved.includes(readingKey);
  const isAi = !book.subject || book.subject === "Unknown";
  const hasAudio = !!book.audioId;
  const percent = progress ? pdfProgressPercent(progress) : null;

  // ألوان متدرجة مسطحة وأنيقة (بدون 3D)
  const colors = [
    'from-blue-500 to-sky-500 border-blue-200',
    'from-emerald-500 to-teal-400 border-emerald-200',
    'from-rose-500 to-pink-500 border-rose-200',
    'from-amber-500 to-orange-400 border-amber-200',
    'from-purple-500 to-indigo-500 border-purple-200'
  ];
  const colorClass = colors[book.title.length % colors.length];

  return (
    <div onClick={onClick} className="efips-digital-book-card relative group cursor-pointer w-full max-w-sm mx-auto min-h-[290px] h-auto md:min-h-[300px] flex items-stretch justify-center p-1.5 sm:p-2">
      {/* هالة مضيئة خلف الكتاب في حالة وجود صوت */}
      {hasAudio && (
        <div className="absolute inset-0 bg-sky-400/20 blur-2xl rounded-[2rem] scale-95 group-hover:scale-105 opacity-60 animate-pulse transition-all duration-500 pointer-events-none -z-10"></div>
      )}

      {/* تصميم البطاقة الثنائية الأبعاد */}
      <div className={`w-full h-full relative rounded-[2rem] border-4 shadow-lg bg-gradient-to-br ${colorClass} transition-all duration-500 transform group-hover:-translate-y-3 group-hover:shadow-2xl overflow-hidden flex flex-col`}>
        
        {/* تأثير انعكاس الزجاج الخفيف */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-black/10 pointer-events-none"></div>
        <div className="absolute top-0 left-0 w-full h-1/2 bg-white/10 skew-y-12 pointer-events-none"></div>

        <div className="p-3.5 sm:p-4 md:p-5 flex flex-col min-h-[290px] md:min-h-[300px] h-full relative z-10 gap-2.5">

          <div className="flex items-start justify-between gap-2 flex-row-reverse">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/25 border border-white/20 px-2.5 py-1 text-white backdrop-blur-sm shadow-sm text-[10px] font-black max-w-[75%]">
              {isAi && <RobotSvg/>}
              <span className="truncate">{isAi ? t('aiSubject') : book.subject}</span>
            </span>
            {hasAudio && (
              <div className="shrink-0 bg-sky-500 backdrop-blur-md p-2 rounded-full text-white shadow-md animate-bounce flex items-center justify-center">
                <HeadphonesIcon/>
              </div>
            )}
          </div>
          <div className="efips-digital-card-heading flex flex-row items-start gap-2 mt-auto min-w-0" dir={book.title && /[\u0600-\u06FF]/.test(book.title) ? 'rtl' : 'ltr'}>
            <h3 className="flex-1 min-w-0 font-black text-lg md:text-xl text-white leading-snug drop-shadow-md break-words text-start" dir="auto"><button type="button" onClick={event => { event.stopPropagation(); onClick(); }} className="efips-digital-card-title text-start">{book.title}</button></h3>
            <button type="button" aria-pressed={isSaved} aria-label={isSaved ? t('readLaterRemove') : t('readLater')}
              title={isSaved ? t('readLaterRemove') : t('readLater')}
              onClick={(event) => { event.stopPropagation(); toggleSaved(readingKey); }}
              className={`efips-digital-card-action shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 border-white/70 text-white backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-white/20 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${isSaved ? 'bg-white/25 shadow-md' : 'bg-transparent'}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path strokeLinejoin="round" strokeLinecap="round" d="M6 4h12v17l-6-4-6 4V4z" /></svg>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-white/95 text-xs font-bold min-w-0" dir="auto">
            <span className="inline-flex items-center gap-1 min-w-0 max-w-full">
              <UserIcon/><span className="truncate">{book.author}</span>
            </span>
            {book.publisher && <span className="min-w-0 max-w-full truncate border-s border-white/40 ps-2 text-white/85">{book.publisher}</span>}
          </div>
          {book.isExcerpt && <p role="note" className="rounded-full border border-white/60 bg-black/25 px-2 py-1 text-xs font-black text-white">{t('summaryLabel') === 'Book Summary' ? `Preview / excerpt · ${book.pageCount} pages` : `معاينة فقط · ${book.pageCount} صفحة`}</p>}
          {book.series && <p className="text-white/95 text-xs font-black" dir="auto">{book.series}{book.seriesOrder?' · #'+book.seriesOrder:''}</p>}
          {book.readingAudience && <p className="text-white/95 text-xs font-bold">{({children:'Children',teens:'Teens',adults:'Adults'} as const)[book.readingAudience]}</p>}
          {progress && <div className="text-white font-black text-xs">{'Continue from page '+progress.page}{percent!==null?' · '+percent+'%':''}<div className="h-1.5 w-full mt-1 bg-white/30 rounded-full overflow-hidden"><div className="h-full bg-white" style={{width:(percent??0)+'%'}} /></div></div>}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-1">
            <span className="text-white/95 text-xs font-black max-w-[55%] truncate" dir="auto">{isAi ? t('aiSubject') : book.subject}</span>
            <div className="shrink-0 relative z-30" onClick={(event)=>event.stopPropagation()}>
              <DigitalBookRating bookId={readingKey} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
});

// --- 5. Main Component: EnglishLibraryInternalPage ---
const EnglishLibraryInternalPage: React.FC = () => {
    const catalogRevision = useAdminCatalogRevision();
    // تعيين الإنجليزية كلغة افتراضية عند فتح الصفحة مباشرة
    const { locale, dir } = useLanguage();
    const [currentLocale, setCurrentLocale] = useState(locale || 'en');
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        setCurrentLocale(locale);
    }, [locale]);

    const t = (key: keyof typeof translations.en) => translations[currentLocale as 'ar' | 'en']?.[key] as string;
    
    const [searchTerm, setSearchTerm] = useState('');
    const [subjectFilter, setSubjectFilter] = useState('all');
    const [authorFilter, setAuthorFilter] = useState('all');
    const [seriesFilter, setSeriesFilter] = useState('all');
    const [audienceFilter, setAudienceFilter] = useState('all');
    const [sortBy, setSortBy] = useState('alphabetical'); 
    const [audioOnly, setAudioOnly] = useState(false);
    const hasAudio = ENGLISH_LIBRARY_DATABASE.some(book => !!book.audioId);
    const [selectedBook, setSelectedBook] = useState<DigitalLibraryBook | null>(null);
    const [resumeBookId,setResumeBookId] = useState<string | null>(null);
    useEffect(()=>{
      // Resolve only real, current English catalog IDs. Saqr can deep-link to
      // the existing glass reader; a link never bypasses school access checks.
      // Preserve the Google Drive consent return flow for protected editions.
      const id=new URLSearchParams(location.search).get('open');
      if(!id || !/^[A-Za-z0-9_-]{2,150}$/.test(id))return;
      const matching=ENGLISH_LIBRARY_DATABASE.find(book=>String(book.id)===id && Boolean(book.driveLink));
      if(!matching)return;
      setSelectedBook(matching);
      setResumeBookId(id);
      if(matching.requiresSchoolGoogleAccess)
        window.history.replaceState(null,'',window.location.pathname+'#/digital-library/english');
    },[location.search,catalogRevision]);
    const readingProgress = useDigitalReadingProgress(ENGLISH_LIBRARY_DATABASE,'en');
    const booksInProgress = useMemo(()=>ENGLISH_LIBRARY_DATABASE.filter(b=>readingProgress.has(digitalBookKey('en',b))).sort((a,b)=>(readingProgress.get(digitalBookKey('en',b))?.lastReadAt||0)-(readingProgress.get(digitalBookKey('en',a))?.lastReadAt||0)).slice(0,8),[readingProgress,catalogRevision]);
    const [visibleCount, setVisibleCount] = useState(12); // تغيير ليكون العدد متوافق مع الموبايل

    const filters = useMemo(() => ({
        subjects: [...new Set(ENGLISH_LIBRARY_DATABASE.map(b => b.subject))].filter(s => s !== "Unknown").sort(),
        authors: [...new Set(ENGLISH_LIBRARY_DATABASE.map(b => b.author))].filter(a => a !== 'Unknown Author').sort(),
        series: [...new Set(ENGLISH_LIBRARY_DATABASE.map(b=>b.series).filter((x):x is string=>!!x))].sort(),
    }), [catalogRevision]);

    useEffect(() => {
        setVisibleCount(12);
    }, [searchTerm, subjectFilter, authorFilter, seriesFilter, audienceFilter, audioOnly]);

    const filteredBooks = useMemo(() => {
        const term = searchTerm.trim();
        let result = ENGLISH_LIBRARY_DATABASE.filter(b => {
            const matchesSearch = matchesCatalogQuery(term, b.title, b.author, b.subject, b.summary, b.series || '', ...(b.keywords || []));
            const matchesSubject = subjectFilter === 'all' || b.subject === subjectFilter;
            const matchesAuthor = authorFilter === 'all' || b.author === authorFilter;
            const matchesSeries = seriesFilter === 'all' || b.series === seriesFilter;
            const matchesAudience = audienceFilter === 'all' || (b.reviewedAgeGroup || b.readingAudience) === audienceFilter;
            const matchesAudio = audioOnly ? !!b.audioId : true;
            return matchesSearch && matchesSubject && matchesAuthor && matchesSeries && matchesAudience && matchesAudio;
        });

        if (sortBy === 'author') result = [...result].sort((a, b) => a.author.localeCompare(b.author, currentLocale));
        else if (sortBy === 'subject') result = [...result].sort((a, b) => a.subject.localeCompare(b.subject, currentLocale));
        else if (sortBy === 'audio') result = [...result].sort((a, b) => (b.audioId ? 1 : 0) - (a.audioId ? 1 : 0));
        else result = [...result].sort((a,b)=>compareCatalogTitles(a.title,b.title,'en'));
        return result;
    }, [searchTerm, subjectFilter, authorFilter, seriesFilter, audienceFilter, audioOnly, sortBy, currentLocale,catalogRevision]);

    return (
        <div dir={dir} className="efips-letter-library efips-letter-en w-full min-h-screen bg-[#f8fafc] dark:bg-slate-950 font-sans relative overflow-x-hidden transition-colors duration-300">
            
            <LibraryLetterAtmosphere alphabet="english" />
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none opacity-50 dark:opacity-20">
               <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-sky-400/20 rounded-full blur-[100px] animate-blob"></div>
               <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[60%] bg-amber-400/20 rounded-full blur-[100px] animate-blob animation-delay-2000"></div>
            </div>

            <div className="max-w-[1400px] mx-auto px-4 md:px-6 pb-20 relative z-10 antialiased overflow-x-hidden">
                
                <RevealOnScroll>
                    <div className="efips-library-title-wrap text-center mt-12 mb-12 relative">
                        <div className="efips-library-topbar">
                            <button onClick={() => navigate(-1)} className="efips-library-back start-0 bg-white dark:bg-slate-800 text-slate-800 dark:text-white px-5 py-2.5 rounded-full font-black text-sm hover:bg-slate-200 hover:-translate-x-1 active:translate-y-1 border-b-4 border-slate-300 dark:border-slate-700 active:border-b-0 transition-all flex items-center gap-2 shadow-sm">
                                <span className="text-xl leading-none rtl:rotate-180">←</span> {t('back')}
                            </button>
                        </div>
                        {/* العناوين الإنجليزية تكون بوزن أسود عريض جداً والخطوط موحدة Cairo */}
                        <h1 className="efips-library-page-title text-4xl md:text-6xl font-black text-slate-800 dark:text-white tracking-tight uppercase">{t('pageTitle')}</h1>
                        <div className="mt-5 flex justify-center">
                            <button
                                type="button"
                                aria-label={currentLocale==='ar'?'فتح مركز IELTS':'Open IELTS Center'}
                                onClick={() => navigate('/digital-library/english/ielts')}
                                className="group relative isolate inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-emerald-300/80 bg-gradient-to-r from-emerald-700 via-teal-600 to-cyan-600 px-6 py-3 text-sm font-black text-white shadow-[0_0_24px_rgba(16,185,129,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:shadow-[0_0_36px_rgba(16,185,129,0.78)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-emerald-500 dark:border-emerald-400/70 sm:px-8 sm:text-base"
                            >
                                <span aria-hidden="true" className="pointer-events-none absolute -inset-1.5 -z-10 rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 opacity-65 blur-lg motion-safe:animate-pulse group-hover:opacity-90" />
                                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 drop-shadow-sm" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 6c-3-2-7-2-9-1v14c3-1 7-1 9 1 3-2 7-2 9-1V5c-3-1-7-1-9 1Zm0 0v14"/>
                                    <path d="M17 2v3m-1.5-1.5h3"/>
                                </svg>
                                <span>{currentLocale==='ar'?'مركز IELTS':'IELTS Center'}</span>
                                <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-4 shrink-0 ${currentLocale==='ar'?'rotate-180':''}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14m-6-6 6 6-6 6"/>
                                </svg>
                            </button>
                        </div>
                        <div className="efips-library-title-stripes flex justify-center gap-3 mt-6">
                            <div className="w-16 h-2 bg-sky-500 rounded-full" />
                            <div className="w-8 h-2 bg-amber-400 rounded-full" />
                        </div>
                    </div>
                </RevealOnScroll>

                <RevealOnScroll delay={100}>
                    <div className="mb-6 md:mb-10">
                        <div className="efips-digital-search-panel bg-white dark:bg-slate-800 p-5 md:p-8 rounded-[3rem] border-4 border-sky-300 dark:border-sky-600 shadow-xl max-w-5xl mx-auto">
                            <div className="flex flex-col gap-5">
                                <div className="relative group">
                                    <input 
                                      type="text" 
                                      placeholder={t('searchPlaceholder')}
                                      aria-label={t('searchPlaceholder')} 
                                      className="w-full p-4 md:p-5 ps-14 md:ps-16 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white border-4 border-slate-200 dark:border-slate-700 focus:border-sky-400 rounded-[2rem] outline-none transition-colors text-base md:text-lg font-black shadow-inner" 
                                      value={searchTerm}
                                      onChange={(e) => setSearchTerm(e.target.value)} 
                                    />
                                    <div className="absolute start-5 md:start-6 top-1/2 -translate-y-1/2 text-sky-500">
                                        <SearchSvg/>
                                    </div>
                                </div>
                                
                                <div className="efips-digital-filters grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                                    <select aria-label={t('allAuthors')} value={authorFilter} onChange={(e) => setAuthorFilter(e.target.value)} className="w-full p-3 md:p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 font-black text-xs md:text-sm cursor-pointer appearance-none text-center hover:border-sky-400 transition-colors outline-none focus:border-sky-500 text-slate-700 dark:text-slate-200">
                                        <option value="all">{t('allAuthors')}</option>
                                        {filters.authors.map(a => <option key={a} value={a}>{a}</option>)}
                                    </select>
                                    {filters.series.length>0 && <select aria-label="Series" value={seriesFilter} onChange={e=>setSeriesFilter(e.target.value)} className="w-full p-3 md:p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-2 border-slate-200 dark:border-slate-700 font-black text-xs md:text-sm"><option value="all">{currentLocale==='ar'?'كل السلاسل':'All series'}</option>{filters.series.map(n=><option key={n} value={n}>{n}</option>)}</select>}
                                <select aria-label="Reading group" value={audienceFilter} onChange={e=>setAudienceFilter(e.target.value)} className="w-full p-3 md:p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-2 border-slate-200 dark:border-slate-700 font-black text-xs md:text-sm"><option value="all">{currentLocale==='ar'?'كل الفئات':'All reading groups'}</option><option value="children">{currentLocale==='ar'?'أطفال':'Children'}</option><option value="teens">{currentLocale==='ar'?'يافعون':'Teens'}</option><option value="adults">{currentLocale==='ar'?'كبار':'Adults'}</option></select>
                                <select aria-label={t('allSubjects')} value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="w-full p-3 md:p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 font-black text-xs md:text-sm cursor-pointer appearance-none text-center hover:border-sky-400 transition-colors outline-none focus:border-sky-500 text-slate-700 dark:text-slate-200">
                                        <option value="all">{t('allSubjects')}</option>
                                        {filters.subjects.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                    <select aria-label={t('sortBy')} value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full p-3 md:p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 font-black text-xs md:text-sm cursor-pointer appearance-none text-center hover:border-sky-400 transition-colors outline-none focus:border-sky-500 text-slate-700 dark:text-slate-200">
                                        <option value="alphabetical">{t('alphabetical')}</option>
                                        {hasAudio && <option value="audio">{t('audioSort')}</option>}
                                    </select>
                                    {hasAudio && <button onClick={() => setAudioOnly(!audioOnly)} className={`w-full p-3 md:p-4 rounded-2xl font-black text-xs md:text-sm transition-all border-b-4 active:border-b-0 active:translate-y-1 flex items-center justify-center gap-2 ${audioOnly ? 'bg-sky-500 text-white border-sky-700 animate-pulse' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 border-2'}`}>
                                        <HeadphonesIcon/> {t('audioOnly')}
                                    </button>}
                                </div>
                            </div>
                        </div>
                    </div>
                </RevealOnScroll>

                {(searchTerm || subjectFilter !== 'all' || authorFilter !== 'all' || seriesFilter !== 'all' || audienceFilter !== 'all' || audioOnly) && <div className="efips-digital-results-bar text-slate-700 dark:text-slate-200 text-sm font-bold">
                    <button type="button"
                        onClick={() => { setSearchTerm(''); setSubjectFilter('all'); setAuthorFilter('all'); setSeriesFilter('all'); setAudienceFilter('all'); setAudioOnly(false); }}
                        className="bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200">
                        {currentLocale === 'ar' ? 'مسح الفلاتر' : 'Clear filters'}
                    </button>
                </div>}

                {/* عرض البطاقات مع تلاشي لكل بطاقة بشكل منفصل وحصري عند التمرير */}
                {booksInProgress.length>0 && <section aria-label="Continue reading" className="mb-8 rounded-3xl bg-sky-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-800 p-4 sm:p-6"><h2 className="font-black text-lg text-sky-900 dark:text-sky-200 mb-3">{currentLocale==='ar'?'أكمل قراءتك':'Continue reading'}</h2><div className="flex gap-2 overflow-x-auto pb-2">{booksInProgress.map(book=>{const state=readingProgress.get(digitalBookKey('en',book))!;return <button type="button" key={book.id} onClick={()=>setSelectedBook(book)} className="shrink-0 max-w-64 p-3 text-start rounded-2xl bg-white dark:bg-slate-800 border border-sky-300 dark:border-sky-700 text-slate-900 dark:text-white font-bold text-sm"><span className="block truncate" dir="auto">{book.title}</span><span className="text-xs">{currentLocale==='ar'?'صفحة ':'Page '}{state.page}</span></button>})}</div></section>}
                <div className="efips-library-card-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-10 gap-x-4 md:gap-x-6 px-2 md:px-4">
                    {filteredBooks.slice(0, visibleCount).map((book, index) => (
                        <RevealOnScroll key={book.id} delay={(index % 4) * 100}>
                           <BookCard 
                               book={book} 
                               t={t}
                               progress={readingProgress.get(digitalBookKey('en',book))}
                               onClick={async () => {
                                   setSelectedBook(book); 
                                   try {
                                       await supabase.from('book_views').insert([{ book_title: book.title, language: 'en' }]);
                                   } catch (e) {
                                       console.error("Error logging book view:", e);
                                   }
                               }} 
                           />
                        </RevealOnScroll>
                    ))}
                </div>

                {filteredBooks.length === 0 && (
                    <div className="py-20 text-center text-slate-400 dark:text-slate-600 flex flex-col items-center">
                        <svg className="w-24 h-24 mb-6 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-3xl font-black">{t('noResults')}</p>
                    </div>
                )}

                {filteredBooks.length > visibleCount && (
                    <div className="mt-16 text-center w-full flex justify-center">
                        <button 
                            onClick={() => setVisibleCount(prev => prev + 12)} 
                            className="bg-sky-500 text-white px-10 py-4 rounded-full font-black text-lg md:text-xl border-b-8 border-sky-700 hover:-translate-y-1 active:border-b-0 active:translate-y-2 transition-all shadow-md uppercase tracking-widest w-full max-w-sm"
                        >
                            {currentLocale === 'ar' ? 'عرض المزيد' : 'Explore more'}
                        </button>
                    </div>
                )}

                <BookModal book={selectedBook} onClose={() => {setSelectedBook(null);setResumeBookId(null);}} t={t} autoOpen={Boolean(selectedBook && String(selectedBook.id)===resumeBookId)} progress={selectedBook?readingProgress.get(digitalBookKey('en',selectedBook)):undefined} />

            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
                .efips-letter-library, .efips-letter-library * { font-family: 'Cairo', sans-serif !important; }
                .scrollbar-thin::-webkit-scrollbar { width: 6px; }
                .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
                .scrollbar-thin::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                .dark .scrollbar-thin::-webkit-scrollbar-thumb { background: #475569; }
                
                @keyframes blob {
                  0% { transform: translate(0px, 0px) scale(1); }
                  33% { transform: translate(30px, -50px) scale(1.1); }
                  66% { transform: translate(-20px, 20px) scale(0.9); }
                  100% { transform: translate(0px, 0px) scale(1); }
                }
                .animate-blob { animation: blob 7s infinite alternate ease-in-out; }
                
                @keyframes fade-in-up { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
                .animate-fade-in-up { animation: fade-in-up 0.5s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default EnglishLibraryInternalPage;

