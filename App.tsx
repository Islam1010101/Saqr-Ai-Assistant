import React, { useState, useEffect, createContext, useContext, ReactNode, useRef, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';

// ==========================================
// استيراد جميع صفحات المنظومة
// ==========================================
import Login from './pages/Login';
import GoogleSchoolReturn from './src/components/GoogleSchoolReturn';
import HamletDriveReturn from './src/components/HamletDriveReturn';
import GoogleTeacherReturn from './src/components/GoogleTeacherReturn';
import HomePage from './pages/HomePage';
const SaqrLearningPage = lazy(() => import('./pages/SaqrLearningPage'));
import SaqrAccessibilityToolbar from './src/components/saqrLearning/SaqrAccessibilityToolbar';
import { getSaqrLearningAccess } from './src/utils/saqrLearningAccess';
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
import { syncApprovedPhysicalCatalog } from './src/utils/approvedPhysicalCatalog';
import {refreshAdminCatalogAdditions} from './src/utils/liveCatalogAdditions';

const SearchPage = lazy(() => import('./pages/SearchPage'));
const SmartSearchPage = lazy(() => import('./pages/SmartSearchPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const DigitalLibraryPage = lazy(() => import('./pages/DigitalLibraryPage'));
const ArabicLibraryInternalPage = lazy(() => import('./pages/ArabicLibraryInternalPage'));
const EnglishLibraryInternalPage = lazy(() => import('./pages/EnglishLibraryInternalPage'));
const IeltsPreparationCenterPage = lazy(() => import('./pages/IeltsPreparationCenterPage'));
const FeedbackPage = lazy(() => import('./pages/FeedbackPage'));
const CreatorsPortalPage = lazy(() => import('./pages/CreatorsPortalPage'));
const SaqrStudioPage = lazy(() => import('./pages/SaqrStudioPage'));
const SaqrReadingQuestPage = lazy(() => import('./pages/SaqrReadingQuestPage'));
const SaqrChallengesHubPage = lazy(() => import('./pages/SaqrChallengesHubPage'));
const PodcastPage = lazy(() => import('./pages/PodcastPage'));
const DeweyGame = lazy(() => import('./pages/game'));
const SchedulePage = lazy(() => import('./pages/SchedulePage'));
const TutorialPage = lazy(() => import('./pages/TutorialPage'));
// FlagDayChallenge is prepared for future activation and intentionally not routed or bundled.
const NationalIdentityPage = lazy(() => import('./pages/NationalIdentityPage'));
const NationalIdentityBooksPage = lazy(() => import('./pages/NationalIdentityBooksPage'));
const NationalIdentityDigitalBooksPage = lazy(() => import('./pages/NationalIdentityDigitalBooksPage'));
const NationalAnthemChallengePage = lazy(() => import('./pages/NationalAnthemChallengePage'));
import { canAccessNationalIdentity } from './src/utils/nationalIdentityAccess';
import SchoolFeatureRoute, { useSchoolFeatureContext } from './src/components/SchoolFeatureRoute';
import StudentLibraryScheduleView from './src/components/StudentLibraryScheduleView';
import { getSchoolFeatureAccess, getCachedSchoolFeatureAccess } from './src/utils/efipsFeatureAccess';
import type { EfipsFeatureMap } from './src/utils/efipsFeatures';

export type Locale = 'en' | 'ar';

interface NavLink {
  path: string;
  label: string;
  hint: string;
  color: string;
  roles: ('student' | 'teacher' | 'admin')[];
}

const CloseIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// -------- حماية المسارات (Route Guard) الآمنة لجميع المتصفحات --------
const ProtectedRoute: React.FC<{ children: ReactNode }> = ({ children }) => {
  let userType = null;
  let currentUser = null;

  try {
    userType = localStorage.getItem('user_type');
    currentUser = localStorage.getItem('current_user');
  } catch (err) {
    console.error("Storage access restricted:", err);
  }

  if (!userType || !currentUser) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

// National identity activities remain for students/admins, plus teacher HR040.
const NationalIdentityRoute: React.FC<{ children: ReactNode }> = ({ children }) => {
  const verified = useSchoolFeatureContext();
  if (verified) return verified.features.national_identity ? <>{children}</> : <Navigate to="/home" replace />;
  try {
    const account = JSON.parse(localStorage.getItem('current_user') || 'null');
    const role = localStorage.getItem('user_type');
    if (canAccessNationalIdentity(role, account)) {
      return <>{children}</>;
    }
  } catch {
    // Treat missing or unavailable local session data as unauthorized.
  }
  return <Navigate to="/home" replace />;
};

// -------- 1. مساعد صقر العائم --------
const FloatingSaqr: React.FC<{ onOpenModal: () => void }> = ({ onOpenModal }) => {
  const location = useLocation();
  const { dir } = useLanguage();
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  if (location.pathname === '/' || location.pathname === '/admin-dashboard' || location.pathname === '/about' || location.pathname === '/tutorial') return null;

  const handleInteraction = (e: React.MouseEvent | React.TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const rippleId = Date.now();

    setRipples(prev => [...prev, { id: rippleId, x: clientX - rect.left, y: clientY - rect.top }]);

    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== rippleId));
      onOpenModal();
    }, 400);
  };

  return (
    <div className={`fixed bottom-6 ${dir === 'rtl' ? 'left-6' : 'right-6'} z-50 animate-fade-in-up`}>
      <button
        onMouseDown={handleInteraction}
        onTouchStart={handleInteraction}
        className="group relative w-16 h-16 md:w-20 md:h-20 rounded-[2rem] border-4 border-slate-200 dark:border-slate-700 shadow-xl flex items-center justify-center overflow-hidden hover:scale-110 active:scale-95 transition-transform duration-300 bg-white dark:bg-slate-800"
      >
        {ripples.map(r => (
          <span
            key={r.id}
            className="absolute rounded-full bg-emerald-400/40 animate-ripple pointer-events-none"
            style={{ left: r.x, top: r.y, width: 20, height: 20, transform: 'translate(-50%, -50%)' }}
          />
        ))}
        <img
          src="/saqr-avatar.png"
          alt="Saqr"
          className="w-[85%] h-[85%] object-contain animate-float"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
        <span className="absolute top-1.5 right-1.5 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white dark:border-slate-800"></span>
        </span>
      </button>
    </div>
  );
};

// -------- 1.5. نافذة صقر المنبثقة --------
const DraggableSaqrModal: React.FC<{ isOpen: boolean; onClose: () => void; children: ReactNode }> = ({
  isOpen,
  onClose,
  children,
}) => {
  const { dir } = useLanguage();
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (isOpen) setPosition({ x: 0, y: 0 });
  }, [isOpen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[999999] pointer-events-none flex items-end md:items-center justify-center p-2 md:p-4 pb-0 md:pb-4">
      <div
        className="absolute inset-0 bg-slate-900/70 backdrop-blur-md pointer-events-auto animate-fade-in"
        onClick={onClose}
      ></div>

      <div className="animate-zoom-in flex items-end md:items-center justify-center pointer-events-none w-full h-full absolute inset-0 md:p-4 pb-0">
        <div
          dir={dir}
          className="relative w-full max-w-[600px] h-[92dvh] md:h-[92vh] bg-white dark:bg-slate-900 md:rounded-[3rem] rounded-t-[3rem] shadow-2xl border-x-4 border-t-4 md:border-b-4 border-slate-200 dark:border-slate-700 flex flex-col pointer-events-auto transition-all duration-300 m-0 p-0 overflow-hidden"
          style={{ transform: `translate(${position.x}px, ${position.y}px)`, touchAction: 'none' }}
        >
          {/* Compact floating window controls; content now uses the former header space. */}
          <div
            className="absolute top-2 start-2 z-[60] flex items-center gap-2 pointer-events-auto"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); onClose(); }}
              aria-label={dir === 'rtl' ? 'إغلاق مساعد صقر' : 'Close Saqr assistant'}
              className="w-10 h-10 inline-flex items-center justify-center rounded-full bg-white/95 dark:bg-slate-800/95 text-slate-700 dark:text-white border border-slate-200 dark:border-slate-600 shadow-md hover:bg-rose-500 hover:text-white dark:hover:bg-rose-600 transition-colors"
            >
              <CloseIcon />
            </button>
            <div
              role="button"
              tabIndex={-1}
              aria-label={dir === 'rtl' ? 'اسحب لتحريك نافذة صقر' : 'Drag to move Saqr window'}
              className="hidden md:flex h-10 w-12 items-center justify-center rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-600 shadow-md cursor-grab active:cursor-grabbing touch-none"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-slate-500 dark:text-slate-300" fill="currentColor" aria-hidden="true"><circle cx="8" cy="6" r="1.5"/><circle cx="16" cy="6" r="1.5"/><circle cx="8" cy="12" r="1.5"/><circle cx="16" cy="12" r="1.5"/><circle cx="8" cy="18" r="1.5"/><circle cx="16" cy="18" r="1.5"/></svg>
            </div>
          </div>

          {/* مساحة المحتوى والشات - تم إلغاء التمرير الزائد من هنا والاعتماد على تمرير الشات نفسه */}
          <div className="w-full flex-1 min-h-0 relative pointer-events-auto cursor-auto flex flex-col m-0 pt-11 md:pt-12 saqr-modal-override bg-slate-50/50 dark:bg-slate-900/50 overflow-hidden">
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

// -------- 2. هيدر EFIPS --------
const Header: React.FC = () => {
  const { locale, setLocale } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const scrollFrameRef = useRef<number | null>(null);
  // Reuse the recently verified in-memory view on client-side navigation.
  // Unverified permissions are NEVER used to render restricted links.
  const [userRole, setUserRole] = useState<'student' | 'teacher' | 'admin' | null>(
    () => getCachedSchoolFeatureAccess()?.role || null
  );
  const [headerFeatures, setHeaderFeatures] = useState<EfipsFeatureMap | null>(
    () => getCachedSchoolFeatureAccess()?.features || null
  );

  useEffect(() => {
    let live = true;
    const refresh = (force=false) => {
      if (['/','/about','/tutorial'].includes(location.pathname)) return;
      getSchoolFeatureAccess(force).then(access => {
        if (!live) return;
        setUserRole(access.role);
        setHeaderFeatures(access.features);
      }).catch(() => {
        if (!live) return;
        setUserRole(null);
        setHeaderFeatures(null);
      });
    };
    refresh();
    // One refresh when the tab regains focus; concurrent route/orbit requests
    // share the same verified JWT request rather than flashing hidden links.
    const onFocus = () => refresh(true);
    window.addEventListener('focus',onFocus);
    return () => {live=false;window.removeEventListener('focus',onFocus);};
  }, [location.pathname]);

  useEffect(() => {
    // Avoid triggering a React render (and reattaching the listener) for
    // every Safari scroll event. Only the *visibility change* needs a render.
    const isPublicOrFullScreen = ['/', '/admin-dashboard', '/about', '/tutorial']
      .includes(location.pathname);
    if (isPublicOrFullScreen) return;

    lastScrollYRef.current = Math.max(0, window.scrollY);
    setIsVisible(true);

    const update = () => {
      scrollFrameRef.current = null;
      const currentY = Math.max(0, window.scrollY);
      const previousY = lastScrollYRef.current;
      if (Math.abs(currentY - previousY) < 18 && currentY > 60) return;
      const shouldShow = currentY <= 60 || currentY < previousY;
      setIsVisible(visible => visible === shouldShow ? visible : shouldShow);
      lastScrollYRef.current = currentY;
    };
    const onScroll = () => {
      if (scrollFrameRef.current === null) {
        scrollFrameRef.current = window.requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollFrameRef.current !== null) {
        window.cancelAnimationFrame(scrollFrameRef.current);
        scrollFrameRef.current = null;
      }
    };
  }, [location.pathname]);

  if (location.pathname === '/' || location.pathname === '/admin-dashboard' || location.pathname === '/about' || location.pathname === '/tutorial') return null;

  const allLinks: NavLink[] = [
    { path: '/search', label: locale === 'en' ? 'Search' : 'البحث بالمكتبة', hint: 'Search', color: 'bg-rose-500', roles: ['student', 'teacher', 'admin'] },
    { path: '/digital-library', label: locale === 'en' ? 'Digital' : 'المكتبة الرقمية', hint: 'Digital', color: 'bg-blue-500', roles: ['student', 'teacher', 'admin'] },
    { path: '/creators', label: locale === 'en' ? 'Creators' : 'بوابة المبدعين', hint: 'Creators', color: 'bg-purple-500', roles: ['student', 'admin'] },
    { path: '/saqr-national-identity', label: locale === 'en' ? 'UAE Heritage' : 'صقر وهوية وطن', hint: 'UAE Heritage', color: 'bg-emerald-700', roles: ['student', 'admin'] },
    { path: '/schedule', label: locale === 'en' ? 'Schedule' : 'جدول المكتبة', hint: 'Schedule', color: 'bg-teal-500', roles: ['teacher', 'admin'] },
    { path: '/feedback', label: locale === 'en' ? 'Ideas' : 'مقترحات', hint: 'Feedback', color: 'bg-emerald-500', roles: ['student', 'teacher', 'admin'] },
    { path: '/admin-dashboard', label: locale === 'en' ? 'Admin' : 'الإدارة', hint: 'Admin', color: 'bg-rose-600', roles: ['admin'] },
  ];

  const headerService:Record<string,keyof EfipsFeatureMap> = {
    '/search':'catalog','/digital-library':'digital_library','/creators':'creators',
    '/saqr-national-identity':'national_identity','/schedule':'schedule','/feedback':'suggestions',
  };
  const allowedLinks = allLinks.filter(link =>
    link.path === '/admin-dashboard' ? (headerFeatures!==null && userRole==='admin') :
    (headerFeatures!==null && headerFeatures[headerService[link.path]]===true)
  );

  return (
    <header
      className={`fixed top-4 left-0 right-0 z-[60] px-2 flex justify-center transition-[transform,opacity] duration-300 ease-in-out ${
        isVisible ? 'translate-y-0 opacity-100' : '-translate-y-[150%] opacity-0 pointer-events-none'
      }`}
    >
      <div className="efips-navbar-surface w-full max-w-[98%] md:w-fit px-4 py-2.5 rounded-[2rem] border-4 border-white/70 dark:border-slate-700/40 flex items-center justify-between md:justify-center gap-4 shadow-2xl bg-white/50 dark:bg-slate-900/50 backdrop-blur-2xl">
        
        <Link to="/home" className="flex items-center gap-2 group flex-shrink-0 me-3">
          <img
            src="/school-logo.png"
            alt="EFIPS"
            className="h-8 w-8 md:h-10 md:w-10 object-contain dark:brightness-0 dark:invert shrink-0 transition-transform group-hover:scale-110"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        </Link>

        <nav className="flex-1 overflow-x-auto no-scrollbar flex items-center h-10 md:h-12 px-1">
          <div className="flex items-center gap-1.5 h-full mx-auto min-w-max">
            {allowedLinks.map((l, index) => {
              const isActive = location.pathname === l.path;

              return (
                <Link
                  key={l.path}
                  to={l.path}
                  className={`px-3 py-1.5 md:px-5 md:py-2 text-[10px] md:text-sm font-black rounded-full transition-colors duration-200 shrink-0 ${
                    isActive
                      ? `${l.color} text-white shadow-md`
                      : 'text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
            aria-label={locale === 'ar' ? 'تغيير لغة الموقع إلى الإنجليزية' : 'Change website language to Arabic'}
            className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center text-slate-700 dark:text-slate-200 font-black text-[10px] border-2 border-slate-300/80 dark:border-slate-600 rounded-full bg-slate-50/80 dark:bg-slate-800/80 transition-colors duration-200"
          >
            {locale === 'en' ? 'AR' : 'EN'}
          </button>
          <button
            onClick={toggleTheme}
            aria-label={locale === 'ar' ? 'تبديل الوضع الفاتح والداكن' : 'Toggle light and dark mode'}
            className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-slate-100/80 dark:bg-slate-800/80 rounded-full text-sm border-2 border-slate-200/80 dark:border-slate-600 transition-colors duration-200"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </div>
    </header>
  );
};

// -------- 3. سياق اللغة والثيم --------
const LanguageContext = createContext<any>(null);

export const useLanguage = () => useContext(LanguageContext);

const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // English is the default; a valid visitor choice is shared across all routes.
  const [locale, setLocale] = useState<Locale>(() => {
    try {
      return localStorage.getItem('saqr_lang') === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('saqr_lang', locale);
    } catch {
      // Language switching still works when browser storage is unavailable.
    }
  }, [locale]);

  useEffect(() => {
    const syncLanguage = (event: StorageEvent) => {
      if (event.key === 'saqr_lang' || event.key === null) {
        setLocale(event.newValue === 'ar' ? 'ar' : 'en');
      }
    };
    window.addEventListener('storage', syncLanguage);
    return () => window.removeEventListener('storage', syncLanguage);
  }, []);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, dir: locale === 'ar' ? 'rtl' : 'ltr' }}>
      {children}
    </LanguageContext.Provider>
  );
};

const ThemeContext = createContext<any>(null);

export const useTheme = () => useContext(ThemeContext);

const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const storedTheme = localStorage.getItem('saqr_theme');
      return storedTheme === 'dark' ? 'dark' : 'light';
    } catch {
      // Storage can be blocked in private or restricted browser contexts.
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('saqr_theme', theme);
    } catch {
      // The current page theme still works even when persistence is unavailable.
    }
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme: () => setTheme(prev => (prev === 'light' ? 'dark' : 'light')),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

// Keep a failure inside the public tutorial route from turning into a blank page.
// The original error is also written to the browser console for diagnostics.
class ApplicationErrorBoundary extends React.Component<
  { children: ReactNode },
  { errorMessage: string | null }
> {
  state = { errorMessage: null as string | null };

  static getDerivedStateFromError(error: Error) {
    return {
      errorMessage: error instanceof Error ? error.message : String(error || 'Unknown runtime error')
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[Saqr App] Runtime render error:', error, info.componentStack);
  }

  render() {
    if (!this.state.errorMessage) return this.props.children;

    return (
      <section
        dir="rtl"
        role="alert"
        className="min-h-[75vh] w-full flex items-center justify-center px-4 py-12 bg-[#f8fafc] dark:bg-slate-950"
      >
        <div className="w-full max-w-2xl rounded-[2rem] border-2 border-emerald-200 dark:border-emerald-900 bg-white/95 dark:bg-slate-900/95 p-6 sm:p-9 shadow-2xl text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
            <svg className="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M10.3 3.9 1.8 18.6A1.6 1.6 0 0 0 3.2 21h17.6a1.6 1.6 0 0 0 1.4-2.4L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">تعذر تحميل الصفحة</h1>
          <p className="mt-3 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-300">
            حدث خطأ أثناء تشغيل الصفحة. تم منع انهيار الواجهة بالكامل وإظهار رسالة التشخيص بدلًا من ترك الشاشة بيضاء.
          </p>
          <div className="mt-5 rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 p-4 text-start">
            <p className="text-xs font-black text-amber-800 dark:text-amber-300 mb-2">رسالة التشخيص</p>
            <code dir="ltr" className="block break-words text-xs sm:text-sm leading-6 text-slate-800 dark:text-slate-100">{this.state.errorMessage}</code>
          </div>
          <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-3 font-black transition-colors"
            >
              إعادة المحاولة
            </button>
            <a
              href="#/"
              className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-100 px-6 py-3 font-black transition-colors"
            >
              العودة لتسجيل الدخول
            </a>
          </div>
        </div>
      </section>
    );
  }
}

// The accessibility display state stays mounted while an authorized user
// navigates between school pages. Access is always verified on the server.
const SaqrAccessibilityContext = createContext<{
  quiet: boolean;
  onQuietChange: (enabled: boolean) => void;
}>({ quiet: false, onQuietChange: () => {} });

export const useSaqrAccessibilityDisplay = () => useContext(SaqrAccessibilityContext);

const AuthorizedAccessibilityToolbar: React.FC = () => {
  const location = useLocation();
  const { locale } = useLanguage();
  const { quiet, onQuietChange } = useSaqrAccessibilityDisplay();
  const [permitted, setPermitted] = useState(false);

  useEffect(() => {
    let live = true;
    const verify = () => {
      if (location.pathname === '/') {
        setPermitted(false);
        onQuietChange(false);
        return;
      }
      // Not a localStorage role check: the protected Edge Function validates
      // school Google identity, admin role or the individual student grant.
      getSaqrLearningAccess().then(result => {
        if (!live) return;
        const authorized = result.allowed &&
          (result.viewer === 'admin' || result.features?.calm_display === true);
        setPermitted(authorized);
        if (!authorized) onQuietChange(false);
      }).catch(() => {
        if (live) {
          setPermitted(false);
          onQuietChange(false);
        }
      });
    };
    verify();
    window.addEventListener('focus', verify);
    window.addEventListener('storage', verify);
    return () => {
      live = false;
      window.removeEventListener('focus', verify);
      window.removeEventListener('storage', verify);
    };
  }, [location.pathname, onQuietChange]);

  if (location.pathname === '/' || !permitted) return null;
  return <SaqrAccessibilityToolbar
    isAr={locale === 'ar'} quiet={quiet} onQuietChange={onQuietChange} />;
};

// -------- 4. المكون الرئيسي --------
const MainLayout: React.FC = () => {
  const [isSaqrModalOpen, setIsSaqrModalOpen] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const location = useLocation();
  const { locale } = useLanguage();

  // The tutorial has its own matching footer, so show this footer everywhere else.
  const hideFooter = location.pathname === '/tutorial';

  return (
    <SaqrAccessibilityContext.Provider value={{ quiet, onQuietChange: setQuiet }}>
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 font-sans transition-colors duration-300 flex flex-col relative">
      <button
        type="button"
        onClick={() => document.getElementById('main-content')?.focus()}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[1000000] focus:rounded-xl focus:bg-emerald-700 focus:px-4 focus:py-3 focus:font-black focus:text-white focus:shadow-xl"
      >
        {locale === 'ar' ? 'تخطي إلى المحتوى الرئيسي' : 'Skip to main content'}
      </button>
      <Header />
      <FloatingSaqr onOpenModal={() => setIsSaqrModalOpen(true)} />
      <AuthorizedAccessibilityToolbar />

      <main
        id="main-content"
        tabIndex={-1}
        className={`flex-1 relative z-10 w-full focus:outline-none ${
          location.pathname === '/' || location.pathname === '/admin-dashboard' || location.pathname === '/about' || location.pathname === '/tutorial'
            ? 'pt-0'
            : 'pt-20 md:pt-24'
        }`}
      >
        <Suspense fallback={<div className="flex items-center justify-center py-24" role="status" aria-label="Loading"><div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-700 border-t-transparent" /></div>}>
        <Routes>
          {/* صفحات عامة لا تتطلب تسجيل الدخول */}
          <Route path="/" element={<Login />} />
          <Route path="/tutorial" element={<TutorialPage />} />
          
          {/* باقي الصفحات محمية تتطلب تسجيل الدخول */}
          <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/saqr-learning" element={<ProtectedRoute><SchoolFeatureRoute feature="saqr_learning"><SaqrLearningPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/my-library" element={<ProtectedRoute><Navigate to="/home" replace /></ProtectedRoute>} />
          <Route path="/admin-dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute><SchoolFeatureRoute feature="catalog"><SearchPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/smart-search" element={<ProtectedRoute><SchoolFeatureRoute feature="saqr_ai"><SmartSearchPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/digital-library" element={<ProtectedRoute><SchoolFeatureRoute feature="digital_library"><DigitalLibraryPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/digital-library/arabic" element={<ProtectedRoute><SchoolFeatureRoute feature="digital_library"><ArabicLibraryInternalPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/digital-library/english" element={<ProtectedRoute><SchoolFeatureRoute feature="digital_library"><EnglishLibraryInternalPage /></SchoolFeatureRoute></ProtectedRoute>} />
            <Route path="/digital-library/english/ielts" element={<ProtectedRoute><SchoolFeatureRoute feature="ielts"><IeltsPreparationCenterPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/digital-library/national-identity" element={<ProtectedRoute><SchoolFeatureRoute feature="national_books"><NationalIdentityDigitalBooksPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/creators" element={<ProtectedRoute><SchoolFeatureRoute feature="creators"><CreatorsPortalPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/saqr-studio" element={<ProtectedRoute><SchoolFeatureRoute feature="saqr_studio"><SaqrStudioPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/saqr-reading-quest" element={<ProtectedRoute><SchoolFeatureRoute feature="reading_quest"><SaqrReadingQuestPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/saqr-challenges" element={<ProtectedRoute><SchoolFeatureRoute feature="challenges"><SaqrChallengesHubPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/podcast" element={<ProtectedRoute><SchoolFeatureRoute feature="podcast"><PodcastPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/feedback" element={<ProtectedRoute><SchoolFeatureRoute feature="suggestions"><FeedbackPage /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/game" element={<ProtectedRoute><SchoolFeatureRoute feature="sort_library"><DeweyGame /></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/saqr-national-identity" element={<ProtectedRoute><SchoolFeatureRoute feature="national_identity"><NationalIdentityRoute><NationalIdentityPage /></NationalIdentityRoute></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/saqr-national-identity/books" element={<ProtectedRoute><SchoolFeatureRoute feature="national_books"><NationalIdentityRoute><NationalIdentityBooksPage /></NationalIdentityRoute></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/saqr-national-identity/anthem" element={<ProtectedRoute><SchoolFeatureRoute feature="voice_union"><NationalIdentityRoute><NationalAnthemChallengePage /></NationalIdentityRoute></SchoolFeatureRoute></ProtectedRoute>} />
          <Route path="/schedule" element={<ProtectedRoute><SchoolFeatureRoute feature="schedule">{access => access.role === 'student' ? <StudentLibraryScheduleView /> : <SchedulePage />}</SchoolFeatureRoute></ProtectedRoute>} />
        </Routes>
        </Suspense>
      </main>

      {!hideFooter && (
        <footer className={`relative z-10 py-8 text-center border-t-4 border-slate-200 dark:border-slate-800 mx-4 md:mx-20 mt-10 ${location.pathname === '/' ? 'hidden' : location.pathname === '/saqr-learning' ? 'lg:hidden' : ''}`}>
          <p className="font-black text-xs text-slate-500 dark:text-slate-400" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
            {locale === 'ar' ? "© 2026 جميع الحقوق محفوظة لمدرسة صقر الإمارات الدولية الخاصة." : "© 2026 EFIPS. All rights reserved."}
          </p>
        </footer>
      )}

      <DraggableSaqrModal
        isOpen={isSaqrModalOpen}
        onClose={() => setIsSaqrModalOpen(false)}
      >
        <div className="w-full h-full flex flex-col saqr-chat-container overflow-hidden">
          <Suspense fallback={null}><SmartSearchPage /></Suspense>
        </div>
      </DraggableSaqrModal>

      {/* Opaque fixed navigation avoids per-frame backdrop recomposition in
          Safari, Chromium and Firefox while preserving the original colors. */}
      <style>{`
        .efips-navbar-surface, .tutorial-topbar {
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
          background-color: rgba(255,255,255,.96) !important;
        }
        .dark .efips-navbar-surface, .dark .tutorial-topbar {
          background-color: rgba(15,23,42,.96) !important;
        }
      `}</style>

      {/* الستايلات الخاصة بتنسيق الرسائل وتكبيرها داخل النافذة وتأثيرات التلاشي */}
      <style>{`
        /* تحسينات الشات بحيث تلغي أي أشرطة تمرير زائدة في الحاويات الخارجية */
        .saqr-modal-override {
           overflow: hidden !important;
        }

        /* تحسين حجم خطوط وأحجام ردود المستخدم وصقر */
        .saqr-chat-container .user-message {
          font-size: 1.15rem !important; 
          padding: 1rem 1.25rem !important;
          line-height: 1.5 !important;
        }
        
        .saqr-chat-container .markdown-body {
          font-size: 1.15rem !important;
          line-height: 1.6 !important;
        }

        .saqr-chat-container input {
          font-size: 1.1rem !important;
          padding: 1rem 1.5rem !important;
        }
        
        .saqr-chat-container .markdown-body p, 
        .saqr-chat-container .markdown-body li {
          margin-bottom: 0.75rem !important;
        }

        @keyframes fade-in-up { 
          0% { opacity: 0; transform: translateY(15px); } 
          100% { opacity: 1; transform: translateY(0); } 
        }
        .animate-fade-in-up { animation: fade-in-up 0.5s ease-out forwards; opacity: 0; }
        
        @keyframes zoom-in { 
          0% { opacity: 0; transform: scale(0.95); } 
          100% { opacity: 1; transform: scale(1); } 
        }
        .animate-zoom-in { animation: zoom-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        @keyframes fade-in { 
          0% { opacity: 0; } 
          100% { opacity: 1; } 
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }

      `}</style>
    </div>
    </SaqrAccessibilityContext.Provider>
  );
};

const App: React.FC = () => {
  const [catalogRevision,setCatalogRevision]=useState(0);
  const lastApprovedCount=useRef(0);
  useEffect(()=>{
    let active=true;
    const refresh=()=>{void syncApprovedPhysicalCatalog().then(count=>{if(active){void refreshAdminCatalogAdditions().catch(error=>console.warn('Physical book metadata overlay unavailable',error));}if(active&&(count>0||lastApprovedCount.current>0)){lastApprovedCount.current=count;setCatalogRevision(value=>value+1);}}).catch(error=>console.warn('Approved catalog sync unavailable; using unchanged school catalog',error));};
    refresh();
    window.addEventListener('efips-catalog-approved-changed',refresh);
    return ()=>{active=false;window.removeEventListener('efips-catalog-approved-changed',refresh);};
  },[]);
  // Approved catalog additions are appended in memory. Never remount other pages
  // or change Google login and Saqr behavior while these records load.
  useEffect(()=>{
    const refresh=()=>{void refreshAdminCatalogAdditions().catch(error=>
      console.warn('Optional catalog additions unavailable; original library remains intact',error));};
    refresh();
    window.addEventListener('efips-admin-catalog-changed',refresh);
    return()=>window.removeEventListener('efips-admin-catalog-changed',refresh);
  },[]);
  return (
    <ApplicationErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          {new URLSearchParams(window.location.search).get('efips_hamlet_drive_return') === '1' ? <HamletDriveReturn /> : new URLSearchParams(window.location.search).get('efips_google_teacher') === '1' ? <GoogleTeacherReturn /> : new URLSearchParams(window.location.search).get('efips_google_student') === '1' ? <GoogleSchoolReturn /> : <HashRouter key={catalogRevision}><MainLayout /></HashRouter>}
        </LanguageProvider>
      </ThemeProvider>
    </ApplicationErrorBoundary>
  );
};

export default App;
