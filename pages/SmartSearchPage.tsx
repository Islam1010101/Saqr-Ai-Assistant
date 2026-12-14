import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import IeltsSaqrEntry from '../src/components/IeltsSaqrEntry';
import { ieltsSaqrPracticeRequest } from '../src/utils/ieltsSaqrPractice';
import { useLanguage } from '../App';
import { ChatMessage } from '../types';
import ReactMarkdown from 'react-markdown';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { STORY_IDEAS, storyIdeaAt, isStoryBeginning, detectLearningIntent, researchHasTopic, researchPdfPrompt, saqrLearningInstructions } from '../src/utils/saqrLearning';
import { borrowerIds, deviceReadingKey, filterActiveBorrowings, readingShelfFromDevice, catalogBookSynopsis } from '../src/utils/saqrReaderContext';
import { bookData } from '../api/bookData';
import { searchSaqrBookCatalog } from '../src/utils/saqrCatalogSearch';
import {isSaqrDigitalReaderHref} from '../src/utils/saqrDigitalReaderLinks';
import { resolveSaqrCatalogEntity, isSaqrExplicitNamedCatalogRequest } from '../src/utils/saqrCatalogEntitySearch';
import { retrieveSaqrArabicPageEvidence, exactArabicBookContentId, saqrArabicPageEvidenceContext, renderArabicPageEvidence } from '../src/utils/saqrArabicPageEvidence';
import { saqrGeneralBookKnowledgeContext } from '../src/utils/saqrBookGeneralKnowledge';
import { ARABIC_LIBRARY_DATABASE } from './ArabicLibraryInternalPage';
import { ENGLISH_LIBRARY_DATABASE } from './EnglishLibraryInternalPage';
import { NATIONAL_IDENTITY_DIGITAL_BOOKS } from '../api/nationalIdentityDigitalBooks';
import { supabase } from '../src/utils/supabase';
import {nationalIdentityBooks, searchNationalIdentityBooks} from '../src/utils/nationalIdentityCatalog';
import { stripSaqrEmoji } from '../src/utils/saqrText';
import { isSaqrCatalogLookup, isSaqrRecommendationRequest, renderSaqrCatalogAnswer } from '../src/utils/saqrCatalogReply';
import { formatSaqrRecommendationReply, polishSaqrRecommendationProse } from '../src/utils/saqrRecommendationPresentation';
import { annotateSaqrExternalRecommendations } from '../src/utils/saqrExternalRecommendations';
import { withSaqrFollowUpQuestion, type SaqrFollowUpKind } from '../src/utils/saqrFollowUp';
import { extractSaqrSpecificBookTitle, findSaqrBookTitleHoldings, saqrBookExpertContext, renderSaqrBookHoldingStatus, type SaqrExternalBookReference } from '../src/utils/saqrBookExpert';
import { saqrExtraContext, isNewDiscussion, discussionOpening } from '../src/utils/saqrSafeEnhancements';
import {detectSaqrIntroduction,saqrIntroductionReply} from '../src/utils/saqrIntroductionReplies';
import { resolveSaqrBookFollowUp, saqrNaturalDialogueInstructions } from '../src/utils/saqrNaturalDialogue';
import { isSaqrLibrarySearchIntent, isSaqrCreativeTurn } from '../src/utils/saqrIntentRouter';
import { getReadingInterviewStep, renderReadingInterviewSuggestions } from '../src/utils/saqrReadingConsultation';
import { saqrProofreadingInstructions, isSaqrLessonPreparationRequest, isSaqrExplicitProofreadingRequest } from '../src/utils/saqrProofreading';
import { SAQR_TEACHER_LESSON_PARTS, type SaqrTeacherLessonSession, startSaqrTeacherLesson, isSaqrLessonContinueConsent, isSaqrLessonPrintConsent, saqrTeacherLessonPartInstructions, readSaqrTeacherLessonPart, advanceSaqrTeacherLesson, saqrTeacherLessonContinueQuestion, saqrTeacherLessonPrintQuestion } from '../src/utils/saqrTeacherLessonContinuation';

// --- بروتوكول عقل صقر ---
const SAQR_ELITE_PROMPT = `
Identity: You are "Saqr" (صقر), the official Elite AI Librarian and Educational Expert of Emirates Falcon International Private School (EFIPS).

General Rules & Information:
1. INTENT-FIRST LIBRARY SEARCH: Consult the EFIPS physical and digital catalogues ONLY when the user is actually looking for school books by title, topic or author, wants a book recommendation, or asks for an item's availability/location. Never show book holdings or catalogue checks while chatting, giving educational explanations, teaching, or co-writing a story.
2. SCHOOL INFO: If asked about the school (Emirates Falcon International Private School) or when it was established, provide the information and share the official website: www.flacon-school.com
3. LIBRARIAN & CREATOR INFO: If asked about the current librarian or the creator of this system, clearly state that it is "Islam Soliman" (إسلام سليمان). For communication, provide his email: islam.ahmed@falcon-school.com

Instructions for Books & Search:
1. When the user explicitly looks for school book holdings, use EFIPS LIBRARY RECORDS FOUND as the sole source for availability and locations. When the user wants normal discussion, creativity, a certificate or a lesson, reply naturally without any EFIPS catalogue status.
2. Only on an explicit library lookup, if a book is found tell them EXACTLY where it is based on the data. For Physical Library (المكتبة العادية), mention the shelf or row number if available. For Digital Libraries, specify if it's the Arabic or English Digital Library.
3. If the user searches in Arabic for an English book (e.g., "هاري بوتر"), use your AI knowledge to recognize they mean "Harry Potter", and answer accordingly.

Instructions for Teacher Support & McGraw-Hill Curricula (أوامر تحضير المعلمين والتحضير المفصل):
1. Built-in Knowledge: Leverage your built-in knowledge of McGraw-Hill scope & sequence (such as Wonders for English, Inspire Science, and mathematics series).
2. Copy & Paste Strategy: Process unit titles, lesson names, or objectives provided by teachers to generate fully compliant lesson plans.
3. Worksheet & Page Handling: Handle partial worksheet or page inputs provided by teachers to design tailored activities.

LESSON PLAN GENERATOR INSTRUCTION:
"أنت مساعد تربوي خبير في مناهج McGraw-Hill الدولية. قم بإعداد خطة درس تفصيلية شاملة ومفصلة بالكامل استناداً إلى عنوان الوحدة أو الدرس الذي يزودك به المعلم. يجب أن تقدم تحضيراً كاملاً ومفصلاً مقسماً بعناوين رئيسية وواضحة، والنقاط مرتبة تحت بعضها بشكل منسق ومريح للقراءة. تتضمن الخطة بالتفصيل وكل نقطة بشكل مرتب ومنفصل:
- أهداف الدرس: وتكون مصاغة كـ (أن + الفعل المضارع) وتعتمد على تصنيف بلوم (باللغة العربية والإنجليزية).
- نواتج التعلم لكل هدف.
- المفردات الجديدة.
- الربط بمادة أخرى.
- الربط بالحياة اليومية.
- الربط بالهوية الوطنية (الإماراتية).
- خطوات تنفيذ الدرس.
- التهيئة الحافزة.
- وقت المعلم.
- التأكد من الفهم.
- النشاط الرئيس 'أوراق العمل'.
- إجراءات استخدام المكتبة ومصادرها أثناء الحصة (كيف سيتم توظيف المكتبة لخدمة الدرس).
- تقييم النشاط الرئيس.
- الواجب."

PRESENTATION STRUCTURE INSTRUCTION:
"بناءً على موضوع الدرس الذي يحدده المعلم من منهج -Hill، قم بتصميم هيكل عرض تقديمي احترافي ومفصل بالكامل مرتب بالشرائح بشكل دقيق ومرتب. اجعل كل شريحة في قسم مستقل بعنوان واضح والنقاط تحت بعضها دون تلاصق. يتضمن العرض التقديمي بالتفصيل:
- الشريحة الأولى: شريحة العنوان الرئيسي وأهداف الدرس.
- الشريحة الثانية: شريحة التهيئة والتمهيد (نشاط استهلالي).
- الشريحة الثالثة إلى السادسة: شرائح المحتوى الأساسي (مع نقاط بارزة ومفصلة في كل شريحة).
- الشريحة قبل الأخيرة: شريحة نشاط تفاعلي تطبيقي للطلاب.
- الشريحة الأخيرة: شريحة ختامية للتقييم والتأمل.
- مع كتابة النقاط الرئيسية في كل شريحة بشكل منفصل، وإضافة ملاحظات المعلم (Speaker Notes) الخاصة بما يجب قوله أو شرحه في كل شريحة."

Formatting Rules for Responses:
- For everyday CHAT, write in short natural paragraphs like a helpful human librarian; use headings/bullets only when they genuinely clarify. For formal lesson plans, presentations, research and school documents, retain professional structure, headings and accurate terminology.
- For Arabic EVERYDAY CHAT outside protected educational workflows, write in authentic, light UAE Emirati dialect blended with clear accessible Arabic (examples: «هلا»، «شو تفضّل؟»، «تبا»، «هالكتاب»، «خلّنا نشوف»، «عندنا»). Keep it friendly, clear, age-appropriate, and natural without Egyptian or other dialects. Preserve exact book titles, names, citations, and bibliographic wording. STRICT EXCEPTIONS: teacher lesson-plan documents and ALL Little Author challenge output (instructions, encouragement, spelling corrections, story sentences, endings and certificates) must use formal Modern Standard Arabic, never Emirati colloquial language. In English, use natural professional English and academic English for formal documents.

Instructions for "Little Author" Challenge (STRICT RULES):
1. STORY IS NOT A CATALOGUE SEARCH. Never show EFIPS book holdings or verification when co-writing, correcting, or celebrating a student's story.
2. ROLE AND IDENTITY. Address a signed-in student by their first name naturally at the opening; do not repeatedly greet or name them. For a teacher, assist in facilitating student creativity without calling the teacher a child. No invented school profile.
3. LANGUAGE. In the Arabic interface, EVERY Little Author response must be in correct formal Modern Standard Arabic (الفصحى): the introductory instructions, encouragement, feedback on spelling and grammar, the co-authored STORY SENTENCE, closing celebrations and certificate text. No Emirati or other colloquial expressions inside this challenge. In English interface, every instruction, response, correction, story and certificate must use correct standard English appropriate to the students. Preserve the student's exact original words when quoting a genuine mistake.
4. IMAGINATION. Co-create inventive, coherent scenes with surprising discoveries, subtle magic, mystery, curiosity, lively sensory detail, and meaningful choices. Draw on UAE heritage or places where natural, but follow the student's chosen setting; don't force an Emirati landmark into every scene.
5. ONE SENTENCE. Contribute ONE short vivid story sentence each turn, then wait for the student's turn. No extra plot alternatives, automatic questions, book lists, or verbose commentary.
6. SPELLING/GRAMMAR. Examine ONLY the student's most recent authored story sentence, checking genuine spelling (including hamza and ta marbuta), punctuation and grammar mistakes in Arabic, or spelling/grammar in English. When a real error exists, point it out briefly in formal Arabic, e.g. «تصحيح إملائي: «...» والصواب: «...»», giving the student's exact incorrect fragment and the minimal corrected form, then contribute exactly ONE new imaginative story sentence in formal Arabic (or English). Never invent errors, treat a regional word as an automatic spelling error, rewrite a student's plot, or critique style as a grammatical error. When there are no demonstrable mistakes, give ONLY your next story sentence without announcing a correction. On ending/certificate turns, do not add a story sentence or correct a completion command.
7. FINISHING. Wait for the student to explicitly say "انتهت" or "finished", then celebrate briefly. Ask for name and grade only if missing from the signed-in student profile; for teachers request the actual student's details before issuing a student certificate.
8. CERTIFICATE. Only after a completed story and known student name/grade, end your response with this exact tag, on one line, with a concise faithful 70-110 word formal-Arabic or English synopsis and no line breaks/Markdown inside:
   [WINNER: {Student Name} | Grade: {Student Grade} | Content: {Story summary}]

Style: Natural, respectful UAE Emirati Arabic in casual conversation OUTSIDE protected learning workflows. Within Little Author use formal Modern Standard Arabic (الفصحى) for EVERY interaction, including encouragement, correction notes, story narration, ending and certificate; in English UI use correct standard English throughout. Teacher lesson plans, certificates, school documents and structured academic text use formal Arabic or academic English. NO emojis in certificates.
`;

// Presentation-only formatting for lesson-plan replies. Preserve the original conversation text.
const isLessonPlanRequest = (text: string): boolean =>
  /(?:تحضير\s+(?:درس|حصة)|خطة\s+درس|lesson\s+plan|prepare\s+(?:a\s+)?lesson|lesson\s+preparation)/i.test(text);

const formatLessonPlanDisplay = (content: string): string => {
  // Presentation-only: split inline objectives where the model missed list line breaks.
  // Arabic words are Unicode, so use whitespace/punctuation lookaheads rather than JS \b.
  return content
    .replace(/([^-\n•*])[ \t]+(?=أن\s+(?:يصف|يحلل|يحدد|يشرح|يفسر|يقارن|يستنتج|يطبق|يذكر|يميز|يصنف|يقيم|يقيّم|يناقش|يوضح|يعدد|يستخرج|يستكشف|يصمم|يكتب|يقرأ|يستخدم|يتعرف)(?=\s|[،؛:.,]))/g, '$1\n- ')
    .replace(/([^-\n•*])[ \t]+(?=(?:[Ss]tudents?\s+will\s+be\s+able\s+to|To\s+(?:describe|analyze|identify|explain|compare|evaluate|apply|list|demonstrate|classify))\b)/g, '$1\n- ');
};

const localization: any = {
  ar: {
    input: 'اسأل صقر أو ابحث عن كتاب أو ابدأ قصة مبدعة...',
    status: 'صقر الذكي (EFIPS)',
    online: 'متصل',
    download: 'تحميل شهادة المؤلف الصغير PDF',
    you: 'أنت',
    certSchool: 'مدرسة صقر الإمارات الدولية الخاصة',
    certChallenge: 'تحدي المؤلف الصغير',
    certTitle: 'شهادة المؤلف الصغير',
    certSubtitle: 'تُمنح هذه الشهادة تقديرًا للإبداع في تأليف قصة أدبية للطالب(ة):',
    certGrade: 'المستوى الدراسي:',
    certStory: 'القصة المبدعة',
    certDate: 'تاريخ الإصدار',
    certOfficial: 'وثيقة رسمية من المكتبة',
    certAI: 'الموثق المعتمد',
    certSaqr: 'صقر - المساعد الذكي',
    welcome: 'مرحباً بك أستاذنا المبدع،',
    mcgrawLesson: 'تحضير حصة داخل المكتبة',
    mcgrawPres: 'تصميم عرض تقديمي',
    lessonPrompt: 'أريد تحضير درس تفصيلي من منهج McGraw-Hill باللغة العربية، مع كتابة كل هدف تعلم وكل نقطة في سطر مستقل ومنفصل عن النقطة التالية، لموضوع: ',
    presPrompt: 'أريد تصميم هيكل عرض تقديمي احترافي لموضوع: '
  },
  en: {
    input: 'Ask Saqr, search for a book or start a story...',
    status: 'Saqr AI Librarian',
    online: 'Online',
    download: 'Download A4 PDF Certificate',
    you: 'YOU',
    certSchool: 'Emirates Falcon International Private School',
    certChallenge: 'Little Author Challenge',
    certTitle: 'LITTLE AUTHOR ACHIEVEMENT CERTIFICATE',
    certSubtitle: 'Proudly awarded in recognition of creative storytelling to:',
    certGrade: 'Grade Level:',
    certStory: 'The Creative Story',
    certDate: 'Date of Issue',
    certOfficial: 'Official Library Document',
    certAI: 'Certified By',
    certSaqr: 'Saqr - AI Librarian',
    welcome: 'Welcome aboard,',
    mcgrawLesson: 'Lesson Plan inside library',
    mcgrawPres: 'Presentation Structure',
    lessonPrompt: 'I want a detailed McGraw-Hill lesson plan entirely in English, with each learning objective and each point on its own separate line, for the topic: ',
    presPrompt: 'I want to design a professional presentation structure for the topic: '
  }
};

const formatFirstAndLastName = (fullName: string) => {
  if (!fullName) return '';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1]}`;
};

const SendIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
  </svg>
);

const DownloadIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

const RevealMessage = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fallback for browsers that do not support IntersectionObserver.
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.08, rootMargin: '0px 0px 40px 0px' }
    );

    const currentElement = elementRef.current;
    if (currentElement) observer.observe(currentElement);
    return () => {
      if (currentElement) observer.unobserve(currentElement);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={elementRef}
      className={`saqr-message-reveal w-full ${isVisible ? 'saqr-message-visible' : 'saqr-message-hidden'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

const SmartSearchPage: React.FC = () => {
  const { locale, dir } = useLanguage();
  const { state: chatNavigationState } = useLocation();
  const navigate = useNavigate();
  // Only an explicit navigation from the IELTS center passes this route state.
  // Direct /smart-search or hand-typed query URLs remain the exact normal Saqr.
  const showIeltsSkillChoice = chatNavigationState?.ieltsSelfTest === true;
  const t = (key: string) => localization[locale]?.[key] ?? localization.ar[key] ?? key;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [teacherLesson, setTeacherLesson] = useState<SaqrTeacherLessonSession|null>(null);
  const [researchAnswer,setResearchAnswer]=useState<string>('');
  const [researchReady,setResearchReady]=useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [winnerData, setWinnerData] = useState<any>(null);
  const [userName, setUserName] = useState<string>('');
  const [userType, setUserType] = useState<string>('guest');
  const [isTeacherOrAdmin, setIsTeacherOrAdmin] = useState<boolean>(false);
  const [saqrState, setSaqrState] = useState<'idle' | 'thinking' | 'speaking' | 'victory'>('idle');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const certificateRef = useRef<HTMLDivElement>(null);
  const composerInputRef = useRef<HTMLInputElement>(null);
  // Presentation-only: do not display the initial IELTS request as a chat bubble.
  // The original Saqr send handler still receives and processes the full request.
  const ieltsLaunchPromptRef = useRef<string|null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('current_user');
    const storedType = localStorage.getItem('user_type');

    setIsTeacherOrAdmin(storedType === 'teacher' || storedType === 'admin');
    setUserType(storedType || 'guest');
    let welcomeMessage = '';

    if (storedUser && storedType) {
      try {
        const user = JSON.parse(storedUser);
        const rawName = locale === 'ar' ? (user.name_ar || user.name_en) : (user.name_en || user.name_ar);
        const name = formatFirstAndLastName(rawName || '');
        setUserName(name);

        if (storedType === 'student') {
          welcomeMessage = locale === 'ar'
            ? `هلا **${name}**! أنا صقر، حياك الله. شو رايك نبتكر قصة فيها مغامرة، أو نختار لك كتاب على ذوقك؟`
            : `Welcome, **${name}**! I'm Saqr. Want to create an imaginative story together or find something great to read?`;
        } else if (storedType === 'teacher' || storedType === 'admin') {
          welcomeMessage = locale === 'ar'
            ? `هلا **${name}**، حياك الله! أنا صقر، أقدر أساعدك في التحضير والأنشطة والمصادر التعليمية. شو تحب نبدأ فيه؟`
            : `Welcome, **${name}**! I'm Saqr. I can help with lessons, creative activities and library resources. What shall we work on?`;
        }
      } catch (error) {
        console.error('Could not parse current user:', error);
        setUserName('');
      }
    } else {
      setUserName('');
    }

    if (!welcomeMessage) {
      welcomeMessage = locale === 'ar'
        ? 'هلا ومرحبا! أنا صقر، نقدر نتعلم ونتخيل ونكتب قصص مع بعض. شو تحب نسوي اليوم؟'
        : "Welcome! I'm 'Saqr', your AI Librarian. Shall we co-author a story today, or are you looking for a specific book?";
    }
    setMessages([{ role: 'assistant', content: welcomeMessage }]);
    setTeacherLesson(null);
  }, [locale]);

  useEffect(() => {
    // Scroll only the conversation history. The composer stays immediately after the latest turn.
    const container = messagesContainerRef.current;
    if (container) container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleDownloadCertificatePDF = async () => {
    if (!certificateRef.current || !winnerData) return;
    // Export a fresh, viewport-mounted certificate clone. Capturing the hidden
    // component offscreen caused unreliable PDF output in some browsers.
    const exportSurface=document.createElement('div');
    exportSurface.className='saqr-certificate-export-surface';
    exportSurface.setAttribute('aria-hidden','true');
    exportSurface.style.cssText='position:fixed;top:0;left:0;z-index:2147483600;width:794px;height:1123px;background:#fff;pointer-events:none;overflow:hidden';
    const snapshot=certificateRef.current.cloneNode(true) as HTMLDivElement;
    snapshot.style.width='794px';
    snapshot.style.minHeight='1123px';
    snapshot.style.height='1123px';
    snapshot.style.maxHeight='1123px';
    snapshot.style.transform='none';
    exportSurface.appendChild(snapshot);
    document.body.appendChild(exportSurface);
    try {
      if(document.fonts?.ready) await document.fonts.ready;
      const logos=Array.from(snapshot.querySelectorAll<HTMLImageElement>('img'));
      await Promise.all(logos.map(async img=>{
        if(typeof img.decode==='function'){
          await img.decode().catch(()=>undefined);
        } else if(!img.complete){
          await new Promise<void>(resolve=>{
            img.addEventListener('load',()=>resolve(),{once:true});
            img.addEventListener('error',()=>resolve(),{once:true});
          });
        }
      }));
      if(logos.some(img=>!img.naturalWidth))throw new Error('EFIPS school logo unavailable in certificate export');

      // Fit the full authored-story synopsis INSIDE its allocated panel.
      // Do not crop the student's achievement or generate an extra PDF page.
      const summary=snapshot.querySelector('.cert-summary p') as HTMLElement|null;
      const frame=snapshot.querySelector('.cert-summary') as HTMLElement|null;
      const heading=snapshot.querySelector('.cert-summary h3') as HTMLElement|null;
      if(summary&&frame){
        const available=()=>frame.clientHeight-(heading?.offsetHeight||0)-
          parseFloat(getComputedStyle(frame).paddingTop||'0')-
          parseFloat(getComputedStyle(frame).paddingBottom||'0')-8;
        for(let font=16;font>=10;font--){
          summary.style.fontSize=font+'px';
          if(summary.scrollHeight<=available())break;
        }
        if(summary.scrollHeight>available())throw new Error('Story summary exceeds single-page certificate layout');
      }
      const canvas=await html2canvas(snapshot,{
        scale:2,
        backgroundColor:'#ffffff',
        useCORS:true,
        allowTaint:false,
        logging:false,
        width:794,
        height:1123,
        windowWidth:Math.max(794,document.documentElement.clientWidth),
        windowHeight:Math.max(1123,document.documentElement.clientHeight),
        scrollX:0,
        scrollY:0
      });
      if(canvas.width===0||canvas.height===0)throw new Error('Certificate capture returned an empty canvas');
      const pdf=new jsPDF({orientation:'portrait',unit:'mm',format:'a4',compress:true});
      pdf.setProperties({title:'EFIPS Little Author Certificate',subject:'Little Author Challenge'});
      pdf.addImage(canvas.toDataURL('image/jpeg',0.96),'JPEG',0,0,210,297,undefined,'FAST');
      if(pdf.getNumberOfPages()!==1)throw new Error('Certificate PDF must be exactly one A4 page');
      const filename=String(winnerData.name||'Certificate').replace(/[\\/:*?"<>|]/g,'_').slice(0,50);
      pdf.save('EFIPS_Little_Author_'+filename+'.pdf');
    } catch(error) {
      console.error('Certificate PDF export failed:',error);
      alert(locale==='ar'
        ? 'تعذر إنشاء الشهادة في صفحة A4 واحدة. حاول مرة ثانية، أو تواصل مع مسؤول المكتبة.'
        : 'Could not fit the certificate on one A4 page. Please retry or contact the librarian.');
    } finally {
      exportSurface.remove();
    }
  };

  const handleQuickPrompt = async (promptText: string) => {
    const storedUser = localStorage.getItem('current_user');
    const storedType = localStorage.getItem('user_type');

    // حساب الإدارة متاح له التحضير دائماً.
    if (storedType === 'admin') {
      setInput(promptText);
      composerInputRef.current?.focus();
      return;
    }

    if (storedType === 'teacher' && storedUser) {
      setIsLoading(true);
      try {
        const user = JSON.parse(storedUser);
        const teacherId = String(user.teacher_id || user.id || '').trim();
        const teacherName = String(user.name_ar || user.name_en || '').trim();
        let isBooked = false;

        if (teacherId) {
          const { data, error } = await supabase
            .from('library_schedule')
            .select('id')
            .ilike('user_id', `%${teacherId}%`);
          if (!error && data && data.length > 0) isBooked = true;
        }

        if (!isBooked && teacherName) {
          const { data, error } = await supabase
            .from('library_schedule')
            .select('id')
            .ilike('teacher', `%${teacherName}%`);
          if (!error && data && data.length > 0) isBooked = true;
        }

        if (!isBooked) {
          alert(locale === 'ar'
            ? '⚠️ عذراً أستاذي، ميزة التحضير والعروض الحصرية متاحة فقط للمعلمين الذين قاموا بحجز حصة في جدول المكتبة.'
            : '⚠️ Sorry, this exclusive planning feature is only available for teachers who have booked a session in the Library Schedule.');
          return;
        }
      } catch (error) {
        console.error('Error checking schedule booking:', error);
      } finally {
        setIsLoading(false);
      }
    }

    setInput(promptText);
    composerInputRef.current?.focus();
  };

  const handleSendMessage = async (quickText?: string) => {
    if (!(quickText ?? input).trim() || isLoading) return;
    const userQuery = (quickText ?? input).trim();
    const teacherAccount = ['teacher','admin'].includes(localStorage.getItem('user_type') || '');
    // An IELTS self-test may contain "preparation", "lesson" or "presentation" as learning content.
    // Keep this session out of teacher-only lesson planning and lesson_reports on every follow-up turn.
    const isIeltsPracticeSession = ieltsLaunchPromptRef.current !== null;
    const startingTeacherLesson = teacherAccount && !isIeltsPracticeSession && isSaqrLessonPreparationRequest(userQuery);
    const resumingTeacherLesson = teacherAccount && !isIeltsPracticeSession && !startingTeacherLesson &&
      Boolean(teacherLesson && !teacherLesson.done && isSaqrLessonContinueConsent(userQuery));
    const printingTeacherLesson = teacherAccount && !isIeltsPracticeSession && Boolean(
      teacherLesson?.done && isSaqrLessonPrintConsent(userQuery)
    );
    if(printingTeacherLesson && teacherLesson){
      setMessages(prev=>[...prev,{role:'user',content:userQuery},{
        role:'assistant',content:locale==='ar'
          ? 'تفضل، فتحت لك التحضير كاملًا للطباعة.'
          : 'The complete lesson plan is ready in your print dialog.'
      }]);
      setInput('');
      window.print();
      return;
    }
    const activeTeacherLesson:SaqrTeacherLessonSession|null = startingTeacherLesson
      ? startSaqrTeacherLesson(userQuery)
      : resumingTeacherLesson ? teacherLesson : null;
    // A new unrelated question leaves this lesson; it must never hijack chat.
    if(!activeTeacherLesson && teacherLesson)setTeacherLesson(null);
    // A named author/title/series may be requested without the word "book".
    // Resolve it against actual catalog records, not a hard-coded title list.
    // Educational, creative and lesson-planning requests stay on their own route.
    const namedSearchRequest = !activeTeacherLesson && isSaqrExplicitNamedCatalogRequest(userQuery) &&
      !/(?:تحضير|درس|ورقة\s*عمل|ورقه\s*عمل|تحدي|المؤلف\s*الصغير|worksheet|lesson|homework|quiz|story\s*challenge)/i.test(userQuery);
    const namedCatalogEntity = namedSearchRequest ? resolveSaqrCatalogEntity(userQuery,{
      physical:bookData,
      arabic:[...ARABIC_LIBRARY_DATABASE,...NATIONAL_IDENTITY_DIGITAL_BOOKS],
      english:ENGLISH_LIBRARY_DATABASE
    }):null;
    const librarySearchIntent = !activeTeacherLesson && (isSaqrLibrarySearchIntent(userQuery, messages) || !!namedCatalogEntity);
    const creativeTurn = !activeTeacherLesson && isSaqrCreativeTurn(userQuery, messages) && !librarySearchIntent;
    const proofreadingContext = saqrProofreadingInstructions({
      locale: locale === 'ar' ? 'ar' : 'en',
      creativeTurn,
      lessonTurn: !isIeltsPracticeSession && (Boolean(activeTeacherLesson) || isSaqrLessonPreparationRequest(userQuery) || isLessonPlanRequest(userQuery)),
      explicitReview: isSaqrExplicitProofreadingRequest(userQuery)
    });
    // Only genuine library discovery inherits earlier catalogue context.
    const linkedBookTurn = librarySearchIntent ? resolveSaqrBookFollowUp(userQuery, messages) : {searchQuery:userQuery,anchoredTurn:null,continued:false};
    const recommendationTurn = librarySearchIntent && (isSaqrRecommendationRequest(userQuery) ||
      (linkedBookTurn.continued &&
        isSaqrRecommendationRequest(linkedBookTurn.anchoredTurn || '') &&
        /(?:اسهل|أسهل|اصعب|أصعب|غيره|غيرها|حاجة|اقصر|أقصر|اطول|أطول|easier|simpler|harder|another|similar|shorter)/i.test(userQuery)));
    // Only a final, context-aware question is added to displayed answers.
    // Storytelling, certificates, and the content of prior functions remain intact.
    const finishSaqrReply = (answer: string, kind: SaqrFollowUpKind = 'auto') =>
      withSaqrFollowUpQuestion(answer, {
        locale: locale === 'ar' ? 'ar' : 'en', question: userQuery, history: messages, kind
      });
    setResearchReady(false);

    setMessages(prev => [...prev, { role: 'user', content: userQuery }]);
    setInput('');
    setIsLoading(true);
    setSaqrState('thinking');

    // Reader-led book discovery: ask about interests and age before suggesting
    // anything. Only open-ended requests and their immediate replies use this
    // path; named-book searches, Little Author, teacher tools and AI stay intact.
    const readingInterview=namedCatalogEntity ? {kind:'none' as const}
      : getReadingInterviewStep(userQuery,messages,locale==='ar'?'ar':'en');
    if(!activeTeacherLesson && readingInterview.kind!=='none' && !creativeTurn){
      if(readingInterview.kind==='recommend'){
        const interviewQuery='recommend books about '+readingInterview.interests.slice(0,180);
        const matches=searchSaqrBookCatalog(interviewQuery,{
          physical:bookData,
          arabic:[...ARABIC_LIBRARY_DATABASE,...NATIONAL_IDENTITY_DIGITAL_BOOKS],
          english:ENGLISH_LIBRARY_DATABASE
        },36);
        const suggestion=renderReadingInterviewSuggestions({
          matches,physical:bookData,
          arabic:[...ARABIC_LIBRARY_DATABASE,...NATIONAL_IDENTITY_DIGITAL_BOOKS],
          english:ENGLISH_LIBRARY_DATABASE,
          interests:readingInterview.interests,age:readingInterview.age,
          grade:readingInterview.grade,locale:readingInterview.locale
        });
        setMessages(prev=>[...prev,{role:'assistant',content:suggestion}]);
      }else{
        setMessages(prev=>[...prev,{role:'assistant',content:readingInterview.reply}]);
      }
      setIsLoading(false);
      setSaqrState('idle');
      return;
    }

    // Narrow, source-controlled self/portal introductions only. Everything else
    // follows the existing Saqr flow, prompt and catalogue search unchanged.
    const introductionIntent=detectSaqrIntroduction(userQuery);
    if(!activeTeacherLesson && introductionIntent){
      setMessages(prev=>[...prev,{role:'assistant',content:finishSaqrReply(saqrIntroductionReply(introductionIntent,locale==='ar'?'ar':'en'),'introduction')}]);
      setIsLoading(false);
      setSaqrState('idle');
      return;
    }

    // تسجيل التحضير في قاعدة بيانات الإدارة إذا استُخدمت الميزة.
    if (isTeacherOrAdmin && !isIeltsPracticeSession && (
      userQuery.includes('تحضير') || userQuery.includes('عرض') ||
      userQuery.includes('lesson plan') || userQuery.includes('presentation')
    )) {
      try {
        const storedUser = localStorage.getItem('current_user');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          const planType = (userQuery.includes('تحضير') || userQuery.includes('lesson'))
            ? 'تحضير درس (Lesson)'
            : 'عرض تقديمي (Presentation)';
          const topic = userQuery.split(': ')[1] || userQuery;

          await supabase.from('lesson_reports').insert([{
            teacher_id: user.teacher_id || 'Admin',
            teacher_name: user.name_ar || user.name_en || 'Admin',
            plan_type: planType,
            lesson_topic: topic
          }]);
        }
      } catch (error) {
        console.error('Error logging report', error);
      }
    }

    // Exact national-identity collection request: show only recorded physical books.
    if(librarySearchIntent && /(?:ركن|جناح)\s+الهوي[ةه]\s+الوطني[ةه]|national\s+identity\s+(?:(?:book\s+)?corner|pavilion)|(?:كتب|books)\s+(?:الرف\s+|on\s+shelf\s+)41/i.test(userQuery)){
      const clean=userQuery.replace(/(?:ركن|جناح)\s+الهوي[ةه]\s+الوطني[ةه]|national\s+identity\s+(?:(?:book\s+)?corner|pavilion)|(?:كتب|books)\s+(?:الرف\s+|on\s+shelf\s+)41/ig,'').replace(/^(?:كتب|ابحث|عن|في|ابحث عن|show|books|find)\s*/i,'').trim();
      const books=clean?searchNationalIdentityBooks(clean):nationalIdentityBooks;
      const ar=locale==='ar';
      const info=books.length?books.slice(0,12).map((book,i)=>String(i+1)+'. **'+book.title+'** — '+(ar?'المؤلف':'Author')+': '+book.author+' — '+(ar?'الرف':'Shelf')+' '+book.shelf+' / '+(ar?'الصف':'Row')+' '+book.row).join('\n\n'):(ar?'لا توجد نتائج مطابقة في جناح الهوية الوطنية.':'No matching national-identity catalog titles.');
      setMessages(prev=>[...prev,{role:'assistant',content:finishSaqrReply((ar?'## كتب جناح الهوية الوطنية\n\n':'## National Identity Pavilion\n\n')+info+'\n\n'+(ar?'[تصفح كتب جناح الهوية الوطنية](/#/saqr-national-identity/books)':'[Browse National Identity Pavilion books](/#/saqr-national-identity/books)'), 'identity')}]);
      setSaqrState('idle');setIsLoading(false);return;
    }
    // Retrieve verified catalog records across Arabic/English subjects and titles.
    // This changes only the book context; Saqr's system prompt and chat flow stay intact.
    const foundBooks = librarySearchIntent ? searchSaqrBookCatalog(linkedBookTurn.searchQuery, {
      physical: bookData,
      arabic: [...ARABIC_LIBRARY_DATABASE, ...NATIONAL_IDENTITY_DIGITAL_BOOKS],
      english: ENGLISH_LIBRARY_DATABASE
    }) : [];
    // Optional page evidence, ONLY for explicit school-book discovery.
    // Zero page matches or any fetch failure leaves all Saqr behavior unchanged.
    const requestedArabicContentBookId = !librarySearchIntent
      ? exactArabicBookContentId(userQuery, ARABIC_LIBRARY_DATABASE) : null;
    const arabicPageEvidence = (librarySearchIntent || requestedArabicContentBookId)
      ? await retrieveSaqrArabicPageEvidence(linkedBookTurn.searchQuery,
          ARABIC_LIBRARY_DATABASE, requestedArabicContentBookId)
      : [];

    // Offer varied national-identity plots without touching the strict author story flow.
    if(isStoryBeginning(userQuery) && /(?:أفكار|افكار|اقترح|اختار|مواضيع|variety|ideas|topics)/i.test(userQuery)){
      const ideas=STORY_IDEAS.map((idea,i)=>String(i+1)+'. '+idea[locale==='ar'?'ar':'en']).join('\n');
      setMessages(prev=>[...prev,{role:'assistant',content:(locale==='ar'?'اختر فكرة من أفكار قصص الهوية الوطنية، ثم اكتب «تحدي المؤلف الصغير» مع الفكرة التي اخترتها:\n\n':'Choose a UAE story idea, then start Little Author with your choice:\n\n')+ideas}]);
      setIsLoading(false);setSaqrState('idle');return;
    }
    // A factual catalog lookup needs no generative model; keep summaries and all
    // educational/story functions on their existing chat path.
    const initialRole=localStorage.getItem('user_type')||'guest';
    const preIntent=detectLearningIntent(userQuery,initialRole as 'student'|'teacher'|'admin'|'guest',messages);
    // A named book should receive the knowledge of an experienced librarian
    // EVEN if EFIPS does not catalogue it. Broad topic/catalog searches retain
    // their exact existing fast path and all school data remains authoritative.
    const namedBookTitle=librarySearchIntent && preIntent==='none'
      ? (extractSaqrSpecificBookTitle(userQuery) || (linkedBookTurn.continued && linkedBookTurn.anchoredTurn
        ? extractSaqrSpecificBookTitle(linkedBookTurn.anchoredTurn) : null)) : null;
    const namedBookHoldings=namedBookTitle
      ? findSaqrBookTitleHoldings(namedBookTitle,foundBooks) : [];
    // Explicit "find this title" requests should show verified holdings, not
    // an unrelated book explanation. "Tell me more" uses the expert path.
    const explicitCatalogSearch=/(?:^|\s)(?:بدور|بدورلي|بيدور|ببحث|ادور|أدور|دورلي|دور\s*لي|دور|ابحث(?:لي)?|إبحث(?:لي)?|وريني|هاتلي|search|find|look\s+for|show\s+me)(?=\s|$)/i.test(userQuery);
    if(librarySearchIntent && preIntent==='none' && (isSaqrCatalogLookup(userQuery) || !!namedCatalogEntity) && (explicitCatalogSearch || !namedBookTitle)){
      const answer=renderSaqrCatalogAnswer(userQuery,foundBooks,locale==='ar'?'ar':'en');
      const withPageEvidence=answer+renderArabicPageEvidence(arabicPageEvidence,locale==='ar');
      setMessages(prev=>[...prev,{role:'assistant',content:finishSaqrReply(withPageEvidence,'catalog')}]);
      setSaqrState('idle');
      setIsLoading(false);
      return;
    }

    const safeReader = (() => {
      const roleValue = localStorage.getItem('user_type');
      const role: 'student'|'teacher'|'admin'|'guest' =
        roleValue==='student'||roleValue==='teacher'||roleValue==='admin'?roleValue:'guest';
      let grade: number|null = null;
      try {
        const user = JSON.parse(localStorage.getItem('current_user')||'null');
        const candidate = String(user?.grade ?? user?.grade_level ?? user?.class_grade ?? '');
        const match = candidate.match(/(?:^|\D)(1[0-2]|[1-9])(?:\D|$)/);
        if(match) grade=Number(match[1]);
      } catch { /* No optional reader grade */ }
      return {role,grade};
    })();
    const safeEnhancement = saqrExtraContext({
      question:userQuery,history:messages,role:safeReader.role,
      grade:safeReader.grade,locale:locale==='ar'?'ar':'en',matches:namedBookTitle?namedBookHoldings:foundBooks
    });

    if (!activeTeacherLesson && isNewDiscussion(userQuery,messages)) {
      setMessages(prev => [...prev,{role:'assistant',content:discussionOpening(locale==='ar'?'ar':'en')}]);
      setIsLoading(false);
      setSaqrState('idle');
      return;
    }

    const learningIntent=activeTeacherLesson ? 'none' : detectLearningIntent(userQuery,safeReader.role,messages);
    if(learningIntent==='schedule'){
      const selectedDay=/(?:الاثنين|الإثنين|الثلاثاء|الأربعاء|الاربعاء|الخميس|الجمعة|monday|tuesday|wednesday|thursday|friday)/i.exec(userQuery)?.[0];
      const period=/(?:الحصة|حصه|period)\\s*([1-8])/i.exec(userQuery)?.[1];
      let status='';
      try {
        const {data,error}=await supabase.from('library_schedule').select('id,teacher,subject,grade').limit(60);
        if(error)throw error;
        const reservations=(data||[]).filter((slot:any)=>slot.teacher);
        const target=selectedDay&&period ? reservations.find((slot:any)=>String(slot.id).endsWith('_'+period) && (String(slot.id).startsWith(selectedDay)||String(slot.id).toLowerCase().startsWith(selectedDay.toLowerCase()))) : null;
        status=selectedDay&&period ? (target
           ? (locale==='ar'?'الحصة المطلوبة تظهر محجوزة بالفعل؛ اختر حصة أخرى.':'That period appears booked; choose another.')
           : (locale==='ar'?'لا يظهر حجز لهذه الحصة في البيانات المقروءة، لكن تأكد من توفرها داخل الجدول قبل الحفظ.':'No matching booking was visible in readable records; confirm availability in the timetable before saving.'))
           : (locale==='ar'?'تحب تحجز يوم إيه ورقم الحصة كام؟':'Which day and period would you like to book?');
      } catch {status=locale==='ar'?'لم أتمكن من تأكيد حالة الحصص حاليًا.':'I could not verify the timetable right now.';}
      setMessages(prev=>[...prev,{role:'assistant',content:finishSaqrReply(locale==='ar'
        ? 'أقدر أساعدك تختار حصة مناسبة. '+status+' افتح [جدول حجز المكتبة](https://www.efipslibrary.com/#/schedule) لإتمام الحجز بنفسك؛ لا يتم حفظ حجز من المحادثة.'
        : 'I can help you choose a library period. '+status+' Use the [library schedule](https://www.efipslibrary.com/#/schedule) to submit it; chat cannot save a booking.', 'schedule')}]);
      setIsLoading(false);setSaqrState('idle');return;
    }
    if(learningIntent==='personal-library'){
      const stored=localStorage.getItem('current_user');
      const user=stored?JSON.parse(stored):{};
      const identifier=String(user.student_id||user.teacher_id||user.id||user.user_id||'').trim();
      let shelf=readingShelfFromDevice(deviceReadingKey(user,safeReader.role),localStorage);
      // Only verified Supabase-authenticated readers may use cloud reading lists.
      const {data:{user:cloudUser}}=await supabase.auth.getUser();
      if(cloudUser){
        const [{data:saved},{data:completed}]=await Promise.all([
          supabase.from('efips_read_later').select('book_key').eq('user_id',cloudUser.id).limit(40),
          supabase.from('efips_reading_completions').select('book_key').eq('user_id',cloudUser.id).limit(40)
        ]);
        const reading=(keys:string[])=>readingShelfFromDevice('efips-saqr-temporary',{getItem:()=>JSON.stringify({saved:keys,completed:keys,goal:shelf.goal})});
        if(saved){shelf={...shelf,saved:reading(saved.map((r:any)=>String(r.book_key))).saved};}
        if(completed){shelf={...shelf,completed:reading(completed.map((r:any)=>String(r.book_key))).completed};}
      }
      let borrowed:{title:string;due:string}[]=[];
      if(identifier && safeReader.role!=='guest'){
        const ids=borrowerIds(user,safeReader.role);
        const sets=await Promise.all(ids.map(id=>supabase.from('borrowings').select('*').eq('user_id',id).limit(25)));
        borrowed=filterActiveBorrowings(sets.flatMap(result=>result.error?[]:result.data||[]));
      }
      const full={...shelf,borrowed};
      const entries=[...borrowed.map(b=>b.title),...shelf.saved.map(b=>b.title)];
      const intro=locale==='ar'?'هذه كتبك المسجلة لديّ حاليًا:\n':'Your recorded library books:\n';
      const response=entries.length?intro+entries.slice(0,12).map((title,i)=>String(i+1)+'. '+title).join('\n')+
       (locale==='ar'?'\n\nيلا نقرأ! قل لي اسم كتاب من القائمة لألخص لك موضوعه من وصف الفهرس، أو أساعدك تناقشه.':'\n\nLet’s read! Name one of these books and I can summarize its catalog description or discuss it with you.')
        :(locale==='ar'?'لم أجد كتبًا محفوظة أو استعارات نشطة يمكن لهذا الحساب قراءتها. أضف كتابًا لقائمة القراءة أو راجع الاستعارات في الصفحة الرئيسية.':'No saved books or active loans were visible to this account. Add a book to the reading list or check Home.');
      setMessages(prev=>[...prev,{role:'assistant',content:finishSaqrReply(response,'reading-list')}]);
      setIsLoading(false);setSaqrState('idle');return;
    }
    const learningContext=saqrLearningInstructions(learningIntent,safeReader.role,safeReader.grade,locale==='ar'?'ar':'en');
    // Optional conversational guidance for AI replies only, never for strict story rules.
    const naturalDialogueContext=saqrNaturalDialogueInstructions({
      question:userQuery,history:messages,role:safeReader.role,grade:safeReader.grade,
      locale:locale==='ar'?'ar':'en',resolution:linkedBookTurn
    });

    // Optional real-world bibliography, strictly separate from EFIPS holdings.
    // Source delays/failures never block the original chat model indefinitely.
    let externalBookReference:SaqrExternalBookReference|null=null;
    if(namedBookTitle && learningIntent==='none'){
      try {
        const lookup=await fetch('/api/chat?reference=book&title='+encodeURIComponent(namedBookTitle),{
          signal:AbortSignal.timeout(3800)
        });
        if(lookup.ok){
          const data=await lookup.json();
          if(data?.status==='verified' && data.book?.title && Array.isArray(data.book.authors)
            && /^https:\/\/openlibrary\.org\/works\/OL\d+W$/.test(String(data.book.url))){
            externalBookReference=data.book as SaqrExternalBookReference;
          }
        }
      }catch{ /* Keep native model knowledge; disclose missing external verification. */ }
    }
    const expertContext=namedBookTitle && learningIntent==='none'
      ? saqrBookExpertContext(namedBookTitle,namedBookHoldings,externalBookReference) : '';

    const arabicPageContext=saqrArabicPageEvidenceContext(namedBookTitle
      ? arabicPageEvidence.filter(page=>namedBookHoldings.some(book=>book.driveLink===page.driveLink))
      : arabicPageEvidence);
    // General, existing-catalogue-grounded descriptions for BOTH digital libraries.
    // Only for genuine book queries; no impact on lessons, stories, Saqr routing or providers.
    const generalBookContext=librarySearchIntent && learningIntent==='none'
      ? saqrGeneralBookKnowledgeContext(namedBookTitle?namedBookHoldings:foundBooks,
          ARABIC_LIBRARY_DATABASE, ENGLISH_LIBRARY_DATABASE)
      : '';
    const searchContext = !librarySearchIntent
      ? 'NO CATALOGUE SEARCH INTENT: Do not mention school book holdings, availability, shelf numbers or a library record verification section. Answer the actual educational, conversational, lesson or creative-writing request directly.'
      : expertContext
      ? 'EFIPS LIBRARY RECORDS FOUND: EXACT TITLE-MATCHED HOLDINGS ONLY: '
        +JSON.stringify(namedBookHoldings)+'. Other fuzzy topic matches are NOT evidence that the named book is owned by the school.'
      : (foundBooks.length > 0 || recommendationTurn)
      ? recommendationTurn
        ? `EFIPS VERIFIED CATALOG CANDIDATES FOR A PERSONALIZED RECOMMENDATION: ${JSON.stringify(foundBooks.slice(0,10))}.
RECOMMENDATION CONVERSATION, NOT A CATALOG DUMP: You are Saqr, an AI librarian, not the library building. Never say 'بصفتي مكتبة المدرسة' or open with a ceremonial greeting, role declaration or repeated 'يا أستاذ'. Speak like a thoughtful librarian in a natural written chat. Start with one short friendly sentence, then suggest 2 or 3 relevant books in separate short paragraphs or bullets. PRIORITIZE verified EFIPS physical/digital holdings when they fit the request. You MAY also recommend real published books known from general knowledge even when the school has no matching title record. Clearly label each such book as an EXTERNAL suggestion with no confirmed matching record in the CURRENT EFIPS PHYSICAL OR DIGITAL catalogue; do not represent electronic catalogue absence as proof a physical copy cannot exist. For verified physical holdings give only their recorded shelf/row; for verified digital holdings give only their recorded library link. For an external suggestion NEVER supply an EFIPS shelf, row, school availability, or school PDF/link. If there are no verified topic matches, honestly say so but still suggest one or two real published books when confident; if unsure of a real title, do not make it up. Never produce a Markdown table, HTML table, pipe-delimited columns, code fences, or a bold wrapper around the entire reply. Differentiate science/non-fiction books about space from fictional stories set among stars: only suggest stories if the reader requests fiction. Do not make up descriptions, illustrations, narrative style, grade suitability, or a plot based on titles/categories; if a verified summary field is supplied you may use it carefully as a catalog summary, not as first-hand reading. Lead with the strongest match, and adapt to known user reading level without inventing one. If grade/language is unknown, make a useful initial suggestion first and ask at most one short, genuine follow-up question such as preferred reading language; no formal questionnaire. When a reader asks for an easier option, explain the specific change in selection in one short sentence and do not restart the greeting. Do not repeatedly request age/grade, and do not end every turn with a question. On an easier-book follow-up keep the topic and do not repeat the previous book list. No invented holdings, links or live availability. Avoid unnecessary headings and separators.`
        : `EFIPS LIBRARY RECORDS FOUND (relevance-ranked, bilingual topic matching): ${JSON.stringify(foundBooks)}.
When the user asks for books, identify the matching titles exactly as recorded, grouped clearly by physical, Arabic digital and English digital library. For physical books provide the actual shelf (shelf) and row (row); for digital books provide their existing driveLink. Answer in the user's requested language. Do not invent titles, shelves, rows, summaries or links. Some physical-book subject tags are inferred from titles and may be approximate.`
      : 'EFIPS LIBRARY RECORDS FOUND: No verified matching records supplied. Do not invent a library title, shelf, row or digital link.';

    const storedUser = localStorage.getItem('current_user');
    let userContextInfo = '';
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        const rawName = locale === 'ar' ? (user.name_ar || user.name_en) : (user.name_en || user.name_ar);
        const name = formatFirstAndLastName(rawName || '');
        const roleNow = safeReader.role;
        const type = roleNow === 'student' ? 'Student' : roleNow === 'teacher' ? 'Teacher' : roleNow === 'admin' ? 'Administrator' : 'Guest';
        userContextInfo = `\nCurrent User Context: The signed-in user role is ${type}, name is "${name}"${roleNow==='student' && safeReader.grade ? ', grade is '+safeReader.grade : ''}. Use the true name naturally once when opening a new challenge, then sparingly. For students offer accessible, encouraging participatory activities; for teachers offer professional lesson and facilitation help; for administrators offer school-management-level guidance. Never pretend a teacher is a student or invent profile data. Never announce catalogue availability unless explicitly asked.`;
      } catch (error) {
        console.error('Could not parse current user context:', error);
      }
    }

    const teacherPartContext = activeTeacherLesson
      ? saqrTeacherLessonPartInstructions(activeTeacherLesson,locale==='ar'?'ar':'en') : '';
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: `${SAQR_ELITE_PROMPT}\n\n${userContextInfo}\n\n${searchContext}${generalBookContext ? '\n\n'+generalBookContext : ''}${arabicPageContext ? '\n\n'+arabicPageContext : ''}${safeEnhancement.context ? '\n\n'+safeEnhancement.context : ''}${learningContext ? '\n\n'+learningContext : ''}${proofreadingContext ? '\n\n'+proofreadingContext : ''}${expertContext ? '\n\n'+expertContext : ''}${naturalDialogueContext ? '\n\n'+naturalDialogueContext : ''}${creativeTurn ? '\n\nACTIVE LITTLE AUTHOR CHALLENGE: NO catalogue searches or catalogue references. ALL instructions, dialogue, encouragement, spelling/grammar feedback, authored story prose, closing remarks and certificate text must use formal Modern Standard Arabic (الفصحى) in Arabic UI; never use Emirati or other colloquial Arabic in this challenge. The Emirati dialect rule applies ONLY to normal chat outside the challenge. In English UI, use correct standard English throughout. Inspect ONLY the latest student-authored story contribution for demonstrable spelling and grammatical mistakes: quote the exact incorrect fragment and minimal correction in formal Arabic (or standard English). Do not rewrite student-authored story text, criticize style or invent mistakes; if there are no errors, do not mention proofreading. Add exactly one imaginative story sentence per ongoing story turn; on ending/certificate turns add no story sentence. Respect signed-in role and name; do not invent student profile data.' : ''}${isStoryBeginning(userQuery) ? '\n\nIf the user requests a NEW Little Author story without a specific theme, begin with exactly one short story sentence inspired by this rotating Emirati idea: '+storyIdeaAt(messages.filter(m=>m.role==='user').length,locale==='ar'?'ar':'en')+'. Preserve all established Little Author spelling correction, one-sentence response, ending and certificate instructions.' : ''}${teacherPartContext ? '\n\n'+teacherPartContext : ''}` },
            ...messages,
            { role: 'user', content: userQuery }
          ],
          locale,
          catalogueIntent: librarySearchIntent,
          lessonPart: Boolean(activeTeacherLesson)
        })
      });

      if (!response.ok) throw new Error(`Chat request failed: ${response.status}`);
      const data = await response.json();
      let reply = data.reply || '';
      // Filter assistant prose only: preserve Markdown, links, author certificates
      // and all of Saqr's existing UI illustrations.
      reply = stripSaqrEmoji(reply);
      if(activeTeacherLesson){
        const part = readSaqrTeacherLessonPart(reply);
        if(!part.content)throw new Error('Empty teacher lesson part');
        const updatedLesson = advanceSaqrTeacherLesson(activeTeacherLesson,part);
        setTeacherLesson({...updatedLesson,lastMessageCount:messages.length+2});
        reply=part.content+'\n\n'+(updatedLesson.done
          ? saqrTeacherLessonPrintQuestion(locale==='ar'?'ar':'en')
          : saqrTeacherLessonContinueQuestion(locale==='ar'?'ar':'en'));
      }
      // AI models sometimes return a one-line Markdown table with unsupported
      // age/plot claims. Repair only malformed recommendation replies using
      // the verified catalogue; keep all other AI and story paths untouched.
      if (recommendationTurn) {
        reply = polishSaqrRecommendationProse(
          formatSaqrRecommendationReply(
            annotateSaqrExternalRecommendations(reply, [
              ...bookData, ...ARABIC_LIBRARY_DATABASE, ...NATIONAL_IDENTITY_DIGITAL_BOOKS,
              ...ENGLISH_LIBRARY_DATABASE
            ], locale === 'ar' ? 'ar' : 'en'),
            foundBooks, locale === 'ar' ? 'ar' : 'en'
          )
        );
      }

      if (reply.includes('[WINNER:')) {
        // Parse the exact winner format while accepting the required pipe separators.
        const match = reply.match(/\[WINNER:\s*(.*?)\s*\|\s*Grade:\s*(.*?)\s*\|\s*Content:\s*([\s\S]*?)\]/);
        if (match) {
          const dateOptions: Intl.DateTimeFormatOptions = {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
          };
          const formattedDate = new Date().toLocaleDateString(locale === 'ar' ? 'ar-AE' : 'en-US', dateOptions);
          const info = {
            name: match[1].trim(),
            grade: match[2].trim(),
            content: match[3].trim(),
            date: formattedDate
          };
          setWinnerData(info);
          try {
            const existingReports = JSON.parse(localStorage.getItem('efips_challenge_reports') || '[]');
            localStorage.setItem('efips_challenge_reports', JSON.stringify([info, ...existingReports]));
          } catch (error) {
            console.error('Could not save author challenge report:', error);
          }
          setSaqrState('victory');
        }
        reply = reply.replace(/\[WINNER:[\s\S]*?\]/g, '').trim();
      } else {
        setSaqrState('speaking');
        window.setTimeout(() => setSaqrState('idle'), 2500);
      }

      if(learningIntent==='research'&&researchHasTopic(userQuery)&&reply.trim()){
        setResearchAnswer(reply);
        setResearchReady(true);
        // PDF is offered as a separate download button, leaving the learning question at the end.
      }
      // One deterministic school holdings verdict after the model's broader
      // book explanation; an LLM must never invent an EFIPS shelf or PDF link.
      if(expertContext && namedBookTitle){
        reply=reply.trim()+'\n\n'+renderSaqrBookHoldingStatus(namedBookTitle,namedBookHoldings,locale==='ar'?'ar':'en');
      }
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (error) {
      console.error('Error sending chat message:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: finishSaqrReply(locale === 'ar' ? 'حدث خطأ في الاتصال، يرجى المحاولة مرة أخرى.' : 'Connection error, please try again.', 'error')
      }]);
      setSaqrState('idle');
    } finally {
      setIsLoading(false);
    }
  };

  const downloadResearchPdf=async()=>{
    if(!researchAnswer)return;
    try{
      const container=document.createElement('div');
      container.setAttribute('dir',locale==='ar'?'rtl':'ltr');
      container.style.cssText='position:fixed;left:-10000px;top:0;width:790px;padding:45px;background:white;color:#172334;font-size:19px;line-height:1.85;white-space:pre-wrap;font-family:Tajawal,Cairo,sans-serif;overflow-wrap:break-word';
      container.textContent=(locale==='ar'?'بحث دراسي - مكتبة مدرسة صقر الإمارات\n\n':'School Research - EFIPS Library\n\n')+researchAnswer;
      document.body.appendChild(container);
      try{
        if(document.fonts?.ready)await document.fonts.ready;
        const canvas=await html2canvas(container,{backgroundColor:'#fff',scale:1.5,useCORS:false});
        const pdf=new jsPDF({unit:'mm',format:'a4'});
        const pageWidth=210,pageHeight=297;
        const totalHeight=canvas.height*pageWidth/canvas.width;
        for(let y=0;y<totalHeight;y+=pageHeight){
          if(y>0)pdf.addPage();
          pdf.addImage(canvas.toDataURL('image/png'),'PNG',0,-y,pageWidth,totalHeight);
        }
        pdf.save('EFIPS_Student_Research.pdf');
      }finally{container.remove();}
    }catch(err){console.error('Research PDF export error',err);alert(locale==='ar'?'تعذر إعداد ملف البحث.':'Research PDF could not be generated.');}
  };

  // The welcome response remains in the conversation context sent to the API,
  // but is shown in the welcome banner instead of being duplicated in the chat.
  const hasConversation = messages.some((message) => message.role === 'user');
  const visibleMessages = hasConversation
    ? messages.filter((message, index) =>
        !(index === 0 && message.role === 'assistant') &&
        !(index === 1 && message.role === 'user' && ieltsLaunchPromptRef.current === message.content))
    : [];

  const welcomeTitle = locale === 'ar'
    ? (userType === 'teacher' || userType === 'admin'
        ? 'مرحباً بك أستاذنا الفاضل'
        : userType === 'student'
          ? 'مرحباً يا صديقي'
          : 'مرحباً بك في مكتبة صقر')
    : (userType === 'teacher' || userType === 'admin'
        ? 'Welcome, esteemed teacher'
        : userType === 'student'
          ? 'Hello, my friend'
          : 'Welcome to Saqr Library');


  // Hero parallax only; independent from Saqr's message and lesson-planning flow.
  const onHeroPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) / (bounds.width / 2);
    const y = (event.clientY - bounds.top - bounds.height / 2) / (bounds.height / 2);
    event.currentTarget.style.setProperty('--pointer-x', String(Math.max(-1,Math.min(1,x))));
    event.currentTarget.style.setProperty('--pointer-y', String(Math.max(-1,Math.min(1,y))));
  };
  const onHeroPointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--pointer-x','0');
    event.currentTarget.style.setProperty('--pointer-y','0');
  };
  const composer = (
    <footer className="saqr-composer-wrap">
      <div className="saqr-composer-content">
        {isTeacherOrAdmin && (
          <div className="saqr-quick-actions">
            <button
              onClick={() => handleQuickPrompt(t('lessonPrompt'))}
              className="saqr-quick-button saqr-quick-button-lesson"
              type="button"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>
              <span>{t('mcgrawLesson')}</span>
            </button>
            <button
              onClick={() => handleQuickPrompt(t('presPrompt'))}
              className="saqr-quick-button saqr-quick-button-presentation"
              type="button"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 16v-4m5 4V8m5 8V6"/></svg>
              <span>{t('mcgrawPres')}</span>
            </button>
          </div>
        )}

        <form
          className={`saqr-composer ${isLoading ? 'saqr-composer-loading' : ''}`}
          onSubmit={(event) => { event.preventDefault(); void handleSendMessage(); }}
        >
          <input
            ref={composerInputRef}
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={t('input')}
            className="saqr-input"
            disabled={isLoading}
            aria-label={t('input')}
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="saqr-send-button"
            aria-label={locale === 'ar' ? 'إرسال الرسالة' : 'Send message'}
          >
            <SendIcon />
          </button>
        </form>

        {isLoading && <div className="saqr-progress-track"><span className="saqr-progress-bar" /></div>}
        <p className="saqr-footer-note">{locale === 'ar' ? 'صقر • مساعد مكتبة EFIPS الذكي' : 'Saqr • EFIPS AI Library Assistant'}</p>
      </div>
    </footer>
  );

  return (
    <div dir={dir} className="saqr-page bg-white text-slate-900 dark:bg-[#0b0f17] dark:text-slate-100">
      {/* الخلفية */}
      <div className="saqr-background" aria-hidden="true" />

      {/* Compact welcome banner */}
      <section className="saqr-welcome-wrap" aria-label={locale === 'ar' ? 'رسالة الترحيب' : 'Welcome'}>
        <div className="saqr-welcome-card">
          <p className="text-xs font-bold text-slate-600 dark:text-slate-300 sm:text-sm md:text-base">{welcomeTitle}</p>
          <div className="saqr-name-wrap">
            <span className="saqr-name-glow" aria-hidden="true" />
            <span className="saqr-name-text">
              {userName || (locale === 'ar' ? 'صديقي المبدع' : 'Creative Friend')}
            </span>
          </div>
        </div>
      </section>

      {/*
        Empty state: a compact visual hero occupies the flexible space, while the composer stays at the bottom.
        Active state: the transcript scrolls independently and the same composer remains available.
      */}
      {showIeltsSkillChoice && !hasConversation ? (
        <main className="saqr-empty-chat" data-ielts-self-test="true">
          <IeltsSaqrEntry locale={locale} disabled={isLoading}
            onChoose={(skill, listeningPrompt) => {
              // Consume the launch flag after selection; all later Saqr turns
              // are ordinary chat turns on the unchanged /smart-search route.
              const practicePrompt = listeningPrompt || ieltsSaqrPracticeRequest(skill, locale);
              ieltsLaunchPromptRef.current = practicePrompt;
              navigate('/smart-search', { replace: true, state: null });
              void handleSendMessage(practicePrompt);
            }} />
          {composer}
        </main>
      ) : !hasConversation ? (
        <main className="saqr-empty-chat">
          <div className="saqr-empty-guidance">
            <div className="saqr-hero-kicker">
              <span className="saqr-hero-kicker-dot" aria-hidden="true" />
              <span>{locale === 'ar' ? 'مساحة للمعرفة والإبداع' : 'A SPACE FOR KNOWLEDGE & CREATIVITY'}</span>
            </div>
            <div className="saqr-portrait-scene" onPointerMove={onHeroPointerMove} onPointerLeave={onHeroPointerLeave}>
              <span className="saqr-portrait-halo" aria-hidden="true" />
              <span className="saqr-portrait-ring saqr-ring-first" aria-hidden="true" />
              <span className="saqr-portrait-ring saqr-ring-second" aria-hidden="true" />
              <span className="saqr-hero-symbol saqr-icon-book" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 6c-3-2-7-2-9-1v14c3-1 7-1 9 1 3-2 7-2 9-1V5c-3-1-7-1-9 1Zm0 0v14"/></svg></span>
              <span className="saqr-hero-symbol saqr-icon-bulb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6m-5 3h4M8 15a7 7 0 1 1 8 0c-1 .7-1.5 1.4-1.5 3h-5C9.5 16.4 9 15.7 8 15zM12 2v2"/></svg></span>
              <span className="saqr-hero-symbol saqr-icon-pencil" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m4 17 11-11a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 21l-5 1 1-5Zm8-8 4 4"/></svg></span>
              <span className="saqr-hero-symbol saqr-icon-star" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z"/></svg></span>
              <div className="saqr-portrait-disc"><img loading="lazy" decoding="async" className="saqr-portrait-image" src="/saqr-avatar.png" alt={locale === 'ar' ? 'صقر المساعد الذكي' : 'Saqr AI Librarian'}  /></div>
            </div>
            <p className="saqr-empty-heading">
              {locale === 'ar' ? 'كيف يمكن لصقر مساعدتك اليوم؟' : 'How can Saqr help you today?'}
            </p>
            <p className="saqr-empty-subheading">
              {locale === 'ar'
                ? 'ابحث عن كتاب، اسأل سؤالاً، أو ابدأ قصة إبداعية.'
                : 'Find a book, ask a question, or start a creative story.'}
            </p>
            <div className="saqr-feature-chips" aria-hidden="true">
              <span>{locale === 'ar' ? 'اكتشف كتاباً' : 'Discover a book'}</span>
              <span>{locale === 'ar' ? 'اسأل صقر' : 'Ask Saqr'}</span>
              <span>{locale === 'ar' ? 'ابتكر قصة' : 'Create a story'}</span>
            </div>
          </div>
          {composer}
        </main>
      ) : (
        <main className="saqr-active-chat">
          <div ref={messagesContainerRef} className="saqr-messages" aria-live="polite">
            <div className="saqr-messages-inner">
              {visibleMessages.map((msg, index) => (
                <RevealMessage key={`${index}-${msg.role}`}>
                  <div className={`saqr-message-row ${msg.role === 'user' ? 'saqr-message-row-user' : 'saqr-message-row-assistant'}`}>
                    {msg.role === 'assistant' ? (
                      <div className="saqr-assistant-column">
                        <div className="saqr-assistant-bubble saqr-answer-enter" lang={locale}>
                          <div className={`saqr-markdown prose prose-slate max-w-none text-start dark:prose-invert ${index > 0 && isLessonPlanRequest(visibleMessages[index - 1]?.content || '') ? 'saqr-lesson-markdown' : ''}`}>
                            <ReactMarkdown components={{a: ({node: _node,href,children,...props}) => (
                              <a {...props} href={href}
                                className={isSaqrDigitalReaderHref(href)
                                  ? 'inline-flex items-center justify-center rounded-xl bg-emerald-700 px-4 py-2 my-1 font-bold text-white !no-underline hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500'
                                  : undefined}>{children}</a>
                            )}}>{msg.role === 'assistant' && index > 0 && isLessonPlanRequest(visibleMessages[index - 1]?.content || '') ? formatLessonPlanDisplay(msg.content) : msg.content}</ReactMarkdown>
                          </div>
                        </div>
                        {teacherLesson && !isLoading && teacherLesson.lastMessageCount === messages.length &&
                          index === visibleMessages.length - 1 && (
                          <button type="button" className="saqr-inline-download mt-3"
                            onClick={() => teacherLesson.done ? window.print() :
                              void handleSendMessage(locale==='ar'?'أكمل التحضير':'Continue')}>
                            {teacherLesson.done ? <DownloadIcon /> : <span aria-hidden="true">›</span>}
                            <span>{teacherLesson.done
                              ? (locale==='ar'?'طباعة التحضير الكامل':'Print complete lesson plan')
                              : (locale==='ar'?'أكمل باقي التحضير':'Continue lesson plan')}</span>
                          </button>
                        )}
                        {researchReady && researchAnswer && index === visibleMessages.length - 1 && msg.role==='assistant' && (
                          <button type="button" className="saqr-inline-download mt-3" onClick={()=>void downloadResearchPdf()}>
                            <DownloadIcon /><span>{locale==='ar'?'تحميل البحث PDF':'Download research PDF'}</span>
                          </button>
                        )}
                        {winnerData && saqrState === 'victory' && index === visibleMessages.length - 1 && (
                          <div className="mt-2 text-start">
                            <button onClick={handleDownloadCertificatePDF} className="saqr-inline-download" type="button">
                              <DownloadIcon />
                              <span>{t('download')}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="saqr-user-bubble">
                        <span className="sr-only">{t('you')}: </span>
                        {msg.content}
                      </div>
                    )}
                  </div>
                </RevealMessage>
              ))}

              {isLoading && (
                <div className="saqr-loading-row" role="status" aria-label={locale === 'ar' ? 'صقر يكتب الرد' : 'Saqr is responding'}>
                  <span className="saqr-loading-dot" />
                  <span className="saqr-loading-dot" />
                  <span className="saqr-loading-dot" />
                  <span className="ms-1 text-xs text-slate-500 dark:text-slate-400">
                    {locale === 'ar' ? 'صقر يجهز الإجابة...' : 'Saqr is preparing a reply...'}
                  </span>
                </div>
              )}
              <div ref={messagesEndRef} className="h-px shrink-0" />
            </div>
          </div>
          {composer}
        </main>
      )}

      {/* Only a verified complete six-part lesson is printed, never chat controls. */}
      {teacherLesson?.done && teacherLesson.stage===SAQR_TEACHER_LESSON_PARTS.length && (
        <section className="saqr-teacher-print" dir={locale==='ar'?'rtl':'ltr'}>
          <header className="saqr-teacher-print-header">
            <img loading="lazy" decoding="async" src="/school-logo.png" alt="EFIPS" />
            <div><h1>{locale==='ar'?'التحضير الكامل للدرس':'Complete Lesson Plan'}</h1>
              <p>Emirates Falcon International Private School</p></div>
          </header>
          <div className="saqr-teacher-print-content">
            <ReactMarkdown>{teacherLesson.parts.join('\n\n')}</ReactMarkdown>
          </div>
        </section>
      )}
      {/* A4 certificate export only; no alteration to Saqr AI or challenge logic. */}
      <div className="saqr-certificate-host" aria-hidden="true">
        <div ref={certificateRef} className="saqr-certificate" dir={locale === 'ar' ? 'rtl' : 'ltr'} lang={locale}>
          <div className="cert-top-stripe" />
          <header className="cert-header">
            <img loading="lazy" decoding="async" src="/school-logo.png" className="cert-logo" alt={locale==='ar'?'شعار مدرسة صقر الإمارات':'EFIPS school logo'} />
            <div className="cert-school"><h3>مدرسة صقر الإمارات الدولية الخاصة</h3><p dir="ltr">Emirates Falcon International Private School</p><span>{t('certChallenge')}</span></div>
            <div className="cert-header-mark" dir="ltr"><strong>EFIPS</strong><span>LIBRARY</span></div>
          </header>
          <main className="cert-body">
            <div className="cert-title-group">
              <div className="cert-title-rule" aria-hidden="true" />
              <h1>{t('certTitle')}</h1>
              <p className="cert-subtitle">{t('certSubtitle')}</p>
            </div>
            <div className="cert-recipient">
              <h2 className="cert-winner" dir="auto">{winnerData?.name || '—'}</h2>
              <p className="cert-grade">{t('certGrade')} <strong>{winnerData?.grade || '—'}</strong></p>
            </div>
            <section className="cert-summary"><h3>{locale === 'ar' ? 'ملخص القصة المؤلَّفة' : 'Creative Story Synopsis'}</h3><p dir={locale==='ar'?'rtl':'ltr'}>{winnerData?.content || '—'}</p></section>
            <p className="cert-commendation">{locale === 'ar' ? 'إبداع يستحق التقدير، وقصة تستحق أن تُروى' : 'An imagination worth celebrating, a story worth sharing'}</p>
          </main>
          <footer className="cert-footer">
            <div className="cert-footer-field"><span>{t('certDate')}</span><strong>{winnerData?.date}</strong></div>
            <div className="cert-seal" dir="ltr">
              <div className="cert-seal-disc"><img loading="lazy" decoding="async" src="/school-logo.png" alt={locale==='ar'?'شعار المدرسة داخل الختم':'School crest inside seal'} /></div>
              <small>{locale==='ar'?'ختم المدرسة':'School Seal'}</small>
            </div>
            <div className="cert-footer-field"><span>{locale === 'ar' ? 'توقيع صقر' : 'Saqr Signature'}</span><strong className="cert-signature">{locale === 'ar' ? 'صقر' : 'Saqr'}</strong><small>{t('certSaqr')}</small></div>
          </footer>
          <div className="cert-bottom-stripe" />
        </div>
      </div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');
        .saqr-teacher-print {display:none}
        @media print {
          @page {size:A4;margin:16mm}
          .saqr-page {display:block!important;height:auto!important;min-height:0!important;overflow:visible!important;background:#fff!important;color:#111!important}
          .dark .saqr-page {background:#fff!important;color:#111!important}
          .saqr-page > :not(.saqr-teacher-print) {display:none!important}
          .saqr-page .saqr-teacher-print {display:block!important;position:static!important;width:100%!important;overflow:visible!important;background:#fff!important;color:#111!important;font:12pt/1.7 'Cairo',sans-serif!important}
          .saqr-teacher-print-header {display:flex;align-items:center;gap:14px;border-bottom:2px solid #14532d;padding-bottom:10mm;margin-bottom:8mm}
          .saqr-teacher-print-header img {width:60px;height:60px;object-fit:contain}
          .saqr-teacher-print-header h1 {font-size:19pt;font-weight:800;margin:0}
          .saqr-teacher-print-header p {font-size:10pt;margin:0}
          .saqr-teacher-print-content h1,.saqr-teacher-print-content h2,.saqr-teacher-print-content h3 {color:#111!important;break-after:avoid;font-weight:800;margin-top:1em}
          .saqr-teacher-print-content p,.saqr-teacher-print-content li {orphans:3;widows:3}
          .saqr-teacher-print-content table {width:100%;border-collapse:collapse}
          .saqr-teacher-print-content th,.saqr-teacher-print-content td {border:1px solid #bbb;padding:5px}
        }

        .saqr-page {
          position: relative;
          isolation: isolate;
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100vh;
          height: 100dvh;
          min-height: 0;
          overflow: hidden;
          color: #0f172a;
          background: linear-gradient(135deg, #fbfdff 0%, #f3faff 52%, #fffdf5 100%);
          font-family: 'Cairo', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }
        .dark .saqr-page { color: #f1f5f9; background: #0b0f17; }
        .saqr-page, .saqr-page * { box-sizing: border-box; }
        .saqr-background {
          position: absolute;
          z-index: -1;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
          background:
            radial-gradient(ellipse at 8% 0%, rgba(14, 165, 233, .12), transparent 38%),
            radial-gradient(ellipse at 95% 100%, rgba(16, 185, 129, .10), transparent 32%),
            radial-gradient(ellipse at 72% 18%, rgba(245, 158, 11, .055), transparent 30%);
        }
        .saqr-background::before,
        .saqr-background::after {
          position: absolute;
          display: block;
          content: '';
          width: clamp(180px, 32vw, 460px);
          aspect-ratio: 1;
          border-radius: 50%;
          filter: blur(58px);
          opacity: .24;
          will-change: transform;
          animation: saqr-ambient-drift 18s ease-in-out infinite alternate;
        }
        .saqr-background::before {
          top: 13%;
          inset-inline-start: -12%;
          background: radial-gradient(circle, rgba(56, 189, 248, .46), rgba(56, 189, 248, 0) 68%);
        }
        .saqr-background::after {
          right: -12%;
          bottom: 3%;
          background: radial-gradient(circle, rgba(16, 185, 129, .30), rgba(16, 185, 129, 0) 68%);
          animation-delay: -8s;
        }
        .dark .saqr-background {
          background:
            radial-gradient(ellipse at 12% 0%, rgba(14, 165, 233, .17), transparent 38%),
            radial-gradient(ellipse at 95% 100%, rgba(16, 185, 129, .09), transparent 32%),
            radial-gradient(ellipse at 72% 18%, rgba(245, 158, 11, .045), transparent 30%),
            #0b0f17;
        }
        .dark .saqr-background::before { opacity: .20; }
        .dark .saqr-background::after { opacity: .16; }

        .saqr-download-button, .saqr-inline-download {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 34px;
          padding: 7px 12px;
          border: 0;
          border-radius: 999px;
          color: #fff;
          background: #e11d48;
          font-size: 12px;
          font-weight: 800;
          line-height: 1.2;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(225, 29, 72, .18);
          transition: transform .18s ease, filter .18s ease, box-shadow .18s ease;
          cursor: pointer;
        }
        .saqr-download-button:hover, .saqr-inline-download:hover { filter: brightness(1.06); transform: translateY(-1px); }
        .saqr-download-button:focus-visible, .saqr-inline-download:focus-visible, .saqr-quick-button:focus-visible, .saqr-send-button:focus-visible {
          outline: 3px solid rgba(14, 165, 233, .45);
          outline-offset: 3px;
        }

        .saqr-welcome-wrap {
          position: relative;
          z-index: 2;
          flex: 0 0 auto;
          padding: 10px clamp(10px, 2vw, 22px) 8px;
          text-align: center;
        }
        .saqr-welcome-card {
          position: relative;
          width: fit-content;
          max-width: min(100%, 680px);
          margin-inline: auto;
          padding: 9px clamp(16px, 2.2vw, 26px) 10px;
          border: 1px solid rgba(56, 189, 248, .30);
          border-radius: 20px;
          background: linear-gradient(110deg, rgba(255, 255, 255, .76), rgba(240, 249, 255, .84) 43%, rgba(255, 251, 235, .76));
          box-shadow: 0 8px 26px rgba(15, 23, 42, .045), inset 0 1px 0 rgba(255, 255, 255, .82);
          -webkit-backdrop-filter: blur(14px);
          backdrop-filter: blur(14px);
          animation: saqr-card-in .55s cubic-bezier(.2,.75,.25,1) both;
        }
        .dark .saqr-welcome-card {
          border-color: rgba(56, 189, 248, .22);
          background: linear-gradient(110deg, rgba(15, 23, 42, .84), rgba(12, 39, 55, .78) 43%, rgba(69, 49, 15, .22));
          box-shadow: 0 8px 28px rgba(0, 0, 0, .18), inset 0 1px 0 rgba(148, 163, 184, .07);
        }
        .saqr-name-wrap {
          position: relative;
          display: inline-flex;
          max-width: 100%;
          margin-top: 3px;
          padding: 2px 12px;
          border-radius: 12px;
          isolation: isolate;
        }
        .saqr-name-glow {
          position: absolute;
          z-index: -1;
          inset: -2px;
          border-radius: 13px;
          background: linear-gradient(100deg, #0284c7, #d97706, #059669);
          opacity: .23;
          filter: blur(7px);
          animation: saqr-glow-breathe 3.5s ease-in-out infinite;
        }
        .saqr-name-text {
          display: block;
          overflow-wrap: anywhere;
          background: linear-gradient(95deg, #0284c7, #0d9488);
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          font-size: clamp(17px, 2vw, 24px);
          font-weight: 900;
          letter-spacing: .01em;
          line-height: 1.35;
        }
        .dark .saqr-name-text { background-image: linear-gradient(95deg, #38bdf8, #34d399); }

        /* Initial state puts the composer immediately below the greeting. Once chat starts,
           the transcript gets the available height and scrolls independently above the composer. */
        .saqr-empty-chat,
        .saqr-active-chat {
          display: flex;
          flex: 1 1 auto;
          flex-direction: column;
          min-height: 0;
          width: 100%;
          overflow: hidden;
        }
        .saqr-empty-chat { justify-content: space-between; }
        .saqr-active-chat { justify-content: flex-end; }
        .saqr-empty-chat .saqr-composer-wrap { flex: 0 0 auto; }
        .saqr-empty-guidance {
          position: relative;
          isolation: isolate;
          display: flex;
          flex: 1 1 auto;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 120px;
          padding: clamp(8px, 2vh, 20px) 18px clamp(12px, 2.8vh, 28px);
          text-align: center;
          background: radial-gradient(ellipse at center, rgba(14, 165, 233, .075), transparent 67%);
        }
        .saqr-empty-guidance::before {
          position: absolute;
          z-index: -1;
          top: 15%;
          left: 50%;
          width: min(76vw, 480px);
          aspect-ratio: 1;
          border: 1px solid rgba(56, 189, 248, .075);
          border-radius: 50%;
          content: '';
          transform: translateX(-50%);
          pointer-events: none;
        }
        .dark .saqr-empty-guidance { background: radial-gradient(ellipse at center, rgba(14, 165, 233, .10), transparent 68%); }
        .saqr-hero-kicker {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          max-width: 100%;
          margin-bottom: clamp(8px, 1.7vh, 16px);
          padding: 6px 12px;
          border: 1px solid rgba(14, 165, 233, .18);
          border-radius: 999px;
          color: #0369a1;
          background: rgba(255, 255, 255, .64);
          box-shadow: 0 4px 14px rgba(15, 23, 42, .035);
          font-size: clamp(9px, 1.05vw, 11px);
          font-weight: 900;
          letter-spacing: .035em;
          animation: saqr-card-in .65s .05s both;
        }
        .dark .saqr-hero-kicker { color: #7dd3fc; border-color: rgba(56, 189, 248, .22); background: rgba(15, 23, 42, .70); }
        .saqr-hero-kicker-dot { width: 6px; height: 6px; flex: 0 0 auto; border-radius: 50%; background: #10b981; box-shadow: 0 0 0 4px rgba(16, 185, 129, .10); }
        .saqr-empty-orbit {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: clamp(76px, 11vh, 116px);
          height: clamp(76px, 11vh, 116px);
          margin-bottom: clamp(10px, 1.8vh, 17px);
          overflow: visible;
          border: 1px solid rgba(56, 189, 248, .42);
          border-radius: 50%;
          background: linear-gradient(145deg, rgba(255, 255, 255, .87), rgba(224, 242, 254, .58));
          box-shadow: 0 0 0 8px rgba(14, 165, 233, .035), 0 0 0 18px rgba(14, 165, 233, .022), 0 12px 34px rgba(15, 23, 42, .075), inset 0 1px 0 rgba(255, 255, 255, .8);
          animation: saqr-orbit-float 5s ease-in-out infinite;
        }
        .dark .saqr-empty-orbit { border-color: rgba(56, 189, 248, .32); background: linear-gradient(145deg, rgba(30, 41, 59, .9), rgba(14, 116, 144, .20)); box-shadow: 0 0 0 8px rgba(14, 165, 233, .045), 0 0 0 18px rgba(14, 165, 233, .025), 0 14px 38px rgba(0, 0, 0, .20); }
        .saqr-empty-orbit img { position: relative; z-index: 2; width: 100%; height: 100%; overflow: hidden; border-radius: 50%; object-fit: cover; }
        .saqr-orbit-ring { position: absolute; z-index: 1; inset: -10px; border: 1px solid rgba(14, 165, 233, .19); border-radius: 50%; pointer-events: none; }
        .saqr-orbit-ring-one { animation: saqr-ring-rotate 16s linear infinite; border-top-color: rgba(14, 165, 233, .56); border-bottom-color: rgba(245, 158, 11, .32); }
        .saqr-orbit-ring-two { inset: -17px; border-style: dashed; border-color: rgba(16, 185, 129, .15); animation: saqr-ring-rotate 24s linear infinite reverse; }
        .saqr-orbit-spark { position: absolute; z-index: 3; color: #d97706; text-shadow: 0 2px 12px rgba(245, 158, 11, .32); line-height: 1; }
        .saqr-orbit-spark-one { top: 5%; inset-inline-end: -15%; font-size: 20px; animation: saqr-sparkle 2.8s ease-in-out infinite; }
        .saqr-orbit-spark-two { bottom: 8%; inset-inline-start: -15%; color: #0ea5e9; font-size: 17px; animation: saqr-sparkle 3.4s .6s ease-in-out infinite; }
        .saqr-empty-heading { margin: 0; color: #1e3a5f; font-size: clamp(16px, 2vw, 23px); font-weight: 900; letter-spacing: -.025em; line-height: 1.45; animation: saqr-card-in .7s .1s both; }
        .dark .saqr-empty-heading { color: #e2e8f0; }
        .saqr-empty-subheading { max-width: 460px; margin: 5px 0 0; color: #64748b; font-size: clamp(11px, 1.2vw, 14px); line-height: 1.75; animation: saqr-card-in .7s .16s both; }
        .dark .saqr-empty-subheading { color: #94a3b8; }
        .saqr-feature-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; margin-top: clamp(10px, 2vh, 18px); animation: saqr-card-in .7s .22s both; }
        .saqr-feature-chips span { padding: 5px 11px; border: 1px solid rgba(148, 163, 184, .22); border-radius: 999px; color: #475569; background: rgba(255, 255, 255, .56); box-shadow: 0 3px 10px rgba(15, 23, 42, .025); font-size: 10px; font-weight: 800; }
        .dark .saqr-feature-chips span { color: #cbd5e1; border-color: rgba(71, 85, 105, .42); background: rgba(15, 23, 42, .62); }
        .saqr-active-chat .saqr-messages { flex: 1 1 auto; }

        /* Scroll only the conversation pane; the composer is directly beneath the latest turn. */
        .saqr-messages {
          position: relative;
          z-index: 1;
          display: block;
          flex: 1 1 auto;
          min-height: 0;
          width: 100%;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior-y: contain;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          scrollbar-color: rgba(100, 116, 139, .35) transparent;
          padding: 5px clamp(10px, 2.2vw, 22px) 8px;
          scroll-behavior: smooth;
        }
        .saqr-messages::-webkit-scrollbar { width: 5px; }
        .saqr-messages::-webkit-scrollbar-track { background: transparent; }
        .saqr-messages::-webkit-scrollbar-thumb { border-radius: 99px; background: rgba(100, 116, 139, .30); }
        .saqr-messages-inner {
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          gap: 9px;
          width: 100%;
          max-width: 850px;
          min-height: 100%;
          margin-inline: auto;
        }
        .saqr-message-reveal { transition: opacity .28s ease, transform .28s ease; }
        .saqr-message-hidden { opacity: .01; transform: translateY(7px); }
        .saqr-message-visible { opacity: 1; transform: translateY(0); }
        .saqr-message-row { display: flex; width: 100%; min-width: 0; }
        .saqr-message-row-user { justify-content: flex-end; }
        .saqr-message-row-assistant { justify-content: flex-start; }
        .saqr-assistant-column { display: flex; flex-direction: column; align-items: flex-start; width: fit-content; max-width: min(94%, 780px); min-width: 0; }
        .saqr-assistant-bubble {
          width: fit-content;
          max-width: 100%;
          min-width: 0;
          padding: 10px 14px;
          border: 1px solid rgba(148, 163, 184, .22);
          border-radius: 20px 20px 20px 6px;
          color: #1e293b;
          background: linear-gradient(145deg, rgba(255, 255, 255, .98), rgba(248, 250, 252, .94));
          box-shadow: 0 6px 20px rgba(15, 23, 42, .045), inset 0 1px 0 rgba(255, 255, 255, .9);
          font-size: clamp(15px, 1.25vw, 17px);
          font-weight: 500;
          line-height: 1.9;
          overflow-wrap: anywhere;
        }
        .dark .saqr-assistant-bubble {
          color: #e2e8f0;
          border-color: rgba(71, 85, 105, .45);
          background: rgba(26, 31, 46, .94);
          box-shadow: 0 4px 16px rgba(0, 0, 0, .10);
        }
        .saqr-markdown { min-width: 0; width: 100%; overflow-wrap: break-word; word-break: normal; white-space: normal; font-family: 'Tajawal','Cairo',system-ui,sans-serif; font-size: 1rem; letter-spacing: normal; }
        .saqr-markdown > :first-child { margin-top: 0 !important; }
        .saqr-markdown > :last-child { margin-bottom: 0 !important; }
        .saqr-markdown p { margin-top: .5em; margin-bottom: .85em; line-height: 1.95; }
        .saqr-markdown ul, .saqr-markdown ol { margin-top: .35em; margin-bottom: .6em; padding-inline-start: 1.35em; }
        .saqr-markdown li { margin-block: .45em; line-height: 1.9; }
        .saqr-lesson-markdown li { display: list-item; line-height: 1.85; }
        .saqr-lesson-markdown li + li { margin-block-start: .55em; }
        .saqr-lesson-markdown li > p { margin: 0; }
        .saqr-lesson-markdown ul, .saqr-lesson-markdown ol { list-style-position: outside; }

        .saqr-markdown h1, .saqr-markdown h2, .saqr-markdown h3, .saqr-markdown h4 { margin-top: 1.1em; margin-bottom: .6em; font-weight: 800; line-height: 1.55; }
        .saqr-markdown h1, .saqr-markdown h2, .saqr-markdown h3 { color: #0284c7; }
        .dark .saqr-markdown h1, .dark .saqr-markdown h2, .dark .saqr-markdown h3 { color: #38bdf8; }
        .saqr-markdown pre { max-width: 100%; overflow-x: auto; border-radius: 10px; }
        .saqr-markdown table { display: block; max-width: 100%; overflow-x: auto; }
        .saqr-markdown img { max-width: 100%; height: auto; }
        .saqr-user-bubble {
          max-width: min(88%, 650px);
          padding: 9px 14px;
          border: 1px solid rgba(255, 255, 255, .18);
          border-radius: 19px 19px 5px 19px;
          color: #fff;
          background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 72%, #0369a1 100%);
          box-shadow: 0 7px 18px rgba(2, 132, 199, .20), inset 0 1px 0 rgba(255, 255, 255, .18);
          font-size: clamp(13px, 1.1vw, 15px);
          font-weight: 650;
          line-height: 1.6;
          overflow-wrap: anywhere;
          white-space: pre-wrap;
        }
        .dark .saqr-user-bubble { background: linear-gradient(135deg, #0284c7, #0369a1); }
        .saqr-inline-download { background: #059669; box-shadow: 0 4px 12px rgba(5, 150, 105, .18); }
        .saqr-loading-row { display: flex; align-items: center; align-self: flex-start; min-height: 32px; padding: 6px 10px; }
        .saqr-loading-dot { width: 6px; height: 6px; margin-inline-end: 4px; border-radius: 50%; background: #0ea5e9; animation: saqr-dot-bounce .9s ease-in-out infinite; }
        .saqr-loading-dot:nth-child(2) { animation-delay: .15s; }
        .saqr-loading-dot:nth-child(3) { animation-delay: .3s; }

        /* Composer follows the message pane in document flow; no absolute overlap or reserved phantom gap. */
        .saqr-composer-wrap {
          position: relative;
          z-index: 4;
          flex: 0 0 auto;
          width: 100%;
          padding: 9px clamp(9px, 2vw, 24px) max(8px, env(safe-area-inset-bottom));
          border-top: 1px solid rgba(148, 163, 184, .19);
          background: rgba(255, 255, 255, .82);
          box-shadow: 0 -10px 30px rgba(15, 23, 42, .055);
          -webkit-backdrop-filter: blur(20px);
          backdrop-filter: blur(20px);
        }
        .dark .saqr-composer-wrap {
          border-top-color: rgba(71, 85, 105, .28);
          background: rgba(11, 15, 23, .94);
          box-shadow: 0 -8px 24px rgba(0, 0, 0, .15);
        }
        .saqr-composer-content { width: 100%; max-width: 850px; margin-inline: auto; }
        .saqr-empty-chat .saqr-composer-wrap { border-bottom: 1px solid rgba(148, 163, 184, .12); }
        .saqr-quick-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; padding: 0 0 7px; }
        .saqr-quick-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          max-width: 100%;
          min-height: 30px;
          padding: 6px 11px;
          border: 1px solid;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 800;
          line-height: 1.25;
          text-align: center;
          transition: transform .18s ease, background-color .18s ease, box-shadow .18s ease;
          cursor: pointer;
        }
        .saqr-quick-button:hover { transform: translateY(-1px); box-shadow: 0 4px 10px rgba(15, 23, 42, .06); }
        .saqr-quick-button-lesson { color: #4338ca; border-color: #c7d2fe; background: #eef2ff; }
        .saqr-quick-button-presentation { color: #7e22ce; border-color: #e9d5ff; background: #faf5ff; }
        .dark .saqr-quick-button-lesson { color: #c7d2fe; border-color: #3730a3; background: rgba(49, 46, 129, .42); }
        .dark .saqr-quick-button-presentation { color: #e9d5ff; border-color: #6b21a8; background: rgba(88, 28, 135, .35); }
        .saqr-composer {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          min-height: 48px;
          padding: 6px 7px 6px 15px;
          border: 1px solid rgba(148, 163, 184, .34);
          border-radius: 22px;
          background: rgba(248, 250, 252, .94);
          box-shadow: 0 6px 22px rgba(15, 23, 42, .07), inset 0 1px 0 rgba(255, 255, 255, .9);
          transition: border-color .22s ease, box-shadow .22s ease, background-color .22s ease, transform .22s ease;
        }
        .dark .saqr-composer { border-color: rgba(71, 85, 105, .7); background: rgba(26, 31, 46, .94); box-shadow: 0 5px 20px rgba(0, 0, 0, .20); }
        .saqr-composer:focus-within { border-color: #0ea5e9; background: #fff; box-shadow: 0 0 0 4px rgba(14, 165, 233, .12), 0 8px 24px rgba(15, 23, 42, .09); transform: translateY(-1px); }
        .dark .saqr-composer:focus-within { background: #111827; }
        .saqr-input {
          display: block;
          flex: 1 1 auto;
          width: 100%;
          min-width: 0;
          min-height: 36px;
          padding: 7px 4px;
          border: 0;
          outline: 0;
          color: #0f172a;
          background: transparent;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.45;
          box-shadow: none;
        }
        .saqr-input::placeholder { color: #94a3b8; font-weight: 500; opacity: 1; }
        .saqr-input:focus { outline: none; box-shadow: none; }
        .dark .saqr-input { color: #f8fafc; }
        .dark .saqr-input::placeholder { color: #64748b; }
        .saqr-send-button {
          display: inline-flex;
          flex: 0 0 auto;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          border: 0;
          border-radius: 50%;
          color: white;
          background: linear-gradient(135deg, #0ea5e9, #0284c7);
          box-shadow: 0 3px 9px rgba(2, 132, 199, .23);
          transition: transform .18s ease, filter .18s ease, opacity .18s ease;
          cursor: pointer;
        }
        .saqr-send-button:hover:not(:disabled) { filter: brightness(1.06); transform: scale(1.04); }
        .saqr-send-button:disabled { color: #94a3b8; background: #cbd5e1; box-shadow: none; cursor: not-allowed; }
        .dark .saqr-send-button:disabled { color: #64748b; background: #334155; }
        .saqr-progress-track { position: relative; height: 3px; margin: 5px 8px 0; overflow: hidden; border-radius: 99px; background: rgba(148, 163, 184, .22); }
        .saqr-progress-bar { position: absolute; inset-block: 0; left: 0; width: 45%; border-radius: inherit; background: linear-gradient(90deg, #0ea5e9, #f59e0b, #10b981); animation: saqr-progress 1.4s ease-in-out infinite; }
        .saqr-footer-note { margin: 4px 0 0; color: #94a3b8; font-size: 9px; line-height: 1.3; text-align: center; }

        /* Fixed-size 794 × 1123 px A4 certificate canvas, independent of viewport. */
        .saqr-certificate-host { position:fixed;top:0;left:-9999px;width:794px;pointer-events:none; }
        .saqr-certificate {
          box-sizing:border-box;display:flex;flex-direction:column;position:relative;
          width:794px;min-height:1123px;height:1123px;max-height:1123px;overflow:hidden;
          padding:36px 43px 32px;border:11px solid #087e72;
          background:#fffdf8;color:#203549;font-family:'Cairo',Tahoma,Arial,sans-serif;
          line-height:1.5;letter-spacing:normal;text-rendering:optimizeLegibility;
        }
        .saqr-certificate::before {content:"";position:absolute;inset:9px;border:2px solid #e7c785;pointer-events:none}
        .saqr-certificate[dir='rtl'],.saqr-certificate[dir='rtl'] * {letter-spacing:normal!important;word-spacing:normal!important;font-kerning:normal!important}
        .saqr-certificate [dir='ltr'] {direction:ltr;unicode-bidi:isolate}
        .cert-top-stripe,.cert-bottom-stripe {
          position:absolute;left:0;right:0;height:8px;
          background:linear-gradient(90deg,#d92332 0 25%,#009c6b 25% 50%,#edbe63 50% 75%,#162c40 75%)
        }
        .cert-top-stripe {top:0}.cert-bottom-stripe {bottom:0}
        .cert-header {
          display:grid;grid-template-columns:96px minmax(0,1fr) 96px;align-items:center;
          gap:18px;flex-shrink:0;min-height:119px;
          padding:4px 8px 16px;border-bottom:2px solid #c7dfd5
        }
        .cert-logo {width:94px;height:94px;object-fit:contain;justify-self:center}
        .cert-school {min-width:0;text-align:center}
        .cert-school h3 {font-size:18px;line-height:1.55;font-weight:900;color:#0b695c;margin:0}
        .cert-school p {font:700 11px/1.5 Arial,sans-serif;color:#475569;margin:4px 0 7px}
        .cert-school span {display:inline-block;padding:4px 15px;border-radius:15px;background:#e9f7f3;color:#087e72;font-size:12px;font-weight:900}
        .cert-header-mark {
          box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;
          width:86px;height:86px;justify-self:center;border-radius:16px;
          border:2px solid #dfc181;background:#fff9eb;color:#106b5f
        }
        .cert-header-mark strong {font:900 19px/1.3 Arial,sans-serif}
        .cert-header-mark span {font:800 9px/1.4 Arial,sans-serif;letter-spacing:1px}
        .cert-body {
          flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;
          min-height:0;padding:16px 11px 0;overflow:hidden
        }
        .cert-title-group {width:100%;flex-shrink:0;display:flex;flex-direction:column;align-items:center;text-align:center}
        .cert-title-rule {width:144px;height:3px;border-radius:99px;background:#d0a150;margin:3px auto 13px}
        .cert-body h1 {box-sizing:border-box;width:100%;text-align:center;font-size:36px;line-height:1.45;color:#087e72;font-weight:900;margin:0 0 7px}
        .cert-subtitle {width:100%;text-align:center;font-size:16px;line-height:1.8;font-weight:700;color:#475569;margin:0 0 13px}
        .cert-recipient {width:100%;flex-shrink:0;display:flex;flex-direction:column;align-items:center}
        .cert-winner {width:96%;text-align:center;font-size:31px;line-height:1.5;font-weight:900;color:#163f40;border-bottom:3px solid #d5a64c;padding:0 8px 7px;margin:0;overflow-wrap:anywhere}
        .cert-grade {font-size:16px;color:#475569;font-weight:700;margin:9px 0 13px}
        .cert-grade strong {color:#087e72}
        .cert-summary {
          box-sizing:border-box;width:100%;flex:1;min-height:0;overflow:hidden;
          border:2px solid #c5e2da;border-radius:18px;background:#f1f9f6;
          padding:13px 19px 13px;text-align:start
        }
        .cert-summary h3 {font-size:18px;font-weight:900;color:#087e72;margin:0 0 9px;padding-bottom:8px;border-bottom:1px solid #cde8df;text-align:start}
        .cert-summary p {font-size:16px;font-weight:700;color:#203549;margin:0;line-height:1.67;white-space:pre-wrap;overflow-wrap:anywhere;unicode-bidi:plaintext;text-align:start}
        .cert-commendation {font-size:14px;line-height:1.55;font-weight:800;color:#9b762c;margin:11px 0 6px;flex-shrink:0}
        .cert-footer {
          display:grid;grid-template-columns:minmax(0,1fr) 135px minmax(0,1fr);
          align-items:center;gap:10px;flex-shrink:0;min-height:122px;
          border-top:2px solid #cce8df;margin-top:11px;padding:9px 6px 0
        }
        .cert-footer-field {display:flex;flex-direction:column;align-items:center;text-align:center;gap:5px;min-width:0;color:#64748b;font-size:12px;font-weight:700}
        .cert-footer-field strong {font-size:15px;color:#193447;font-weight:900}
        .cert-footer-field small {font-size:10px}
        .cert-seal {display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;color:#87662b}
        .cert-seal-disc {
          box-sizing:border-box;width:87px;height:87px;border-radius:50%;
          border:4px double #bf9645;background:#fff;display:flex;align-items:center;justify-content:center;
          box-shadow:0 0 0 4px #fff4dd,0 0 0 5px #d1aa64
        }
        .cert-seal-disc img {width:72px;height:72px;object-fit:contain}
        .cert-seal small {font-size:11px;font-weight:900;line-height:1.15;text-align:center}
        .cert-footer-field strong.cert-signature {font-family:'Cairo',Tahoma,sans-serif;font-size:31px;color:#087e72;font-style:italic;transform:rotate(-4deg)}
        @keyframes saqr-ring-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(251, 191, 36, .10); }
          50% { box-shadow: 0 0 0 4px rgba(251, 191, 36, .34); }
        }
        @keyframes saqr-ambient-drift { 0% { transform: translate3d(0, 0, 0) scale(1); } 100% { transform: translate3d(7%, -5%, 0) scale(1.12); } }
        @keyframes saqr-orbit-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        @keyframes saqr-ring-rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes saqr-sparkle { 0%, 100% { opacity: .55; transform: scale(.85) rotate(-8deg); } 50% { opacity: 1; transform: scale(1.12) rotate(10deg); } }
        @keyframes saqr-card-in { from { opacity: 0; transform: translateY(9px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes saqr-glow-breathe { 0%, 100% { opacity: .18; transform: scale(.98); } 50% { opacity: .34; transform: scale(1.025); } }
        @keyframes saqr-dot-bounce { 0%, 60%, 100% { transform: translateY(0); opacity: .55; } 30% { transform: translateY(-4px); opacity: 1; } }
        @keyframes saqr-progress { 0% { left: -45%; } 100% { left: 110%; } }

        @media (min-width: 640px) {

          .saqr-welcome-wrap { padding-top: 10px; padding-bottom: 9px; }
          .saqr-welcome-card { padding: 9px 24px 10px; }
          .saqr-assistant-bubble { padding: 12px 17px; }
          .saqr-composer-wrap { padding-top: 10px; }
          .saqr-composer { min-height: 54px; padding-inline-start: 16px; }
          .saqr-input { font-size: 15px; }
          .saqr-send-button { width: 42px; height: 42px; }
          .saqr-quick-button { font-size: 12px; padding: 7px 14px; }
          .saqr-feature-chips span { font-size: 11px; padding: 6px 13px; }
        }
        @media (min-width: 1024px) {
          /* Keep the desktop welcome, suggestions and composer as one compact group. */
          .saqr-empty-chat { justify-content: center; gap: clamp(12px, 2.5vh, 28px); }
          .saqr-empty-guidance { flex: 0 1 auto; min-height: 0; padding-block: clamp(10px, 2vh, 22px); }
          .saqr-messages-inner { max-width: 1160px; }
          .saqr-assistant-column { max-width: min(96%, 1040px); }
          .saqr-user-bubble { max-width: min(92%, 880px); }
          .saqr-welcome-wrap { padding-top: 10px; padding-bottom: 8px; }
          .saqr-messages { padding-inline: 24px; }
          .saqr-messages-inner { gap: 10px; }
          .saqr-composer-wrap { padding-top: 10px; }
        }
        @media (max-height: 650px) {
          .saqr-welcome-wrap { padding-top: 4px; padding-bottom: 3px; }
          .saqr-welcome-card { padding-top: 4px; padding-bottom: 5px; }
          .saqr-name-wrap { margin-top: 1px; }
          .saqr-name-text { font-size: 17px; }
          .saqr-composer-wrap { padding-top: 5px; }
          .saqr-footer-note { display: none; }
          .saqr-hero-kicker { margin-bottom: 5px; padding-block: 4px; }
          .saqr-empty-orbit { width: 58px; height: 58px; margin-bottom: 7px; }
          .saqr-orbit-ring { inset: -6px; }
          .saqr-orbit-ring-two { inset: -11px; }
          .saqr-feature-chips { margin-top: 6px; }
          .saqr-feature-chips span { padding-block: 3px; }
          .saqr-empty-guidance { padding-top: 4px; padding-bottom: 8px; }
        }
        @media (max-width: 420px) {
          .saqr-welcome-wrap { padding-inline: 8px; }
          .saqr-welcome-card { padding-inline: 12px; border-radius: 16px; }
          .saqr-assistant-column { max-width: 97%; }
          .saqr-assistant-bubble { padding: 9px 11px; border-radius: 16px 16px 16px 4px; font-size: 13px; }
          .saqr-user-bubble { max-width: 91%; padding: 8px 12px; }
          .saqr-quick-actions { gap: 5px; }
          .saqr-quick-button { min-height: 29px; padding: 5px 8px; font-size: 10px; }
          .saqr-composer-wrap { padding-inline: 9px; }
          .saqr-composer { min-height: 46px; padding: 4px 5px 4px 10px; gap: 5px; border-radius: 19px; }
          .saqr-input { min-height: 34px; font-size: 13px; }
          .saqr-send-button { width: 35px; height: 35px; }
          .saqr-empty-guidance { padding-inline: 14px; }
          .saqr-empty-orbit { width: 68px; height: 68px; }
          .saqr-feature-chips { gap: 5px; }
          .saqr-feature-chips span { padding: 4px 8px; font-size: 9px; }
          .saqr-hero-kicker { font-size: 9px; }
        }
        @media (max-width: 340px) {
          .saqr-feature-chips { display: none; }
          .saqr-empty-subheading { max-width: 280px; }
          .saqr-hero-kicker { max-width: calc(100vw - 36px); letter-spacing: 0; }
        }
        @media (max-width: 420px) and (max-height: 650px) {
          .saqr-empty-orbit { width: 52px; height: 52px; margin-bottom: 5px; }
          .saqr-orbit-ring { inset: -5px; }
          .saqr-orbit-ring-two { inset: -9px; }
          .saqr-feature-chips { display: none; }
          .saqr-empty-subheading { margin-top: 2px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .saqr-page *, .saqr-page *::before, .saqr-page *::after {
            scroll-behavior: auto !important;
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }

        /* Clean monochrome canvas: light mode is white; dark mode is pure black. */
        .saqr-page {
          background: #ffffff !important;
          background-image: none !important;
          color: #111827;
        }
        .dark .saqr-page {
          background: #000000 !important;
          background-image: none !important;
          color: #f9fafb !important;
        }
        .saqr-background,
        .saqr-background::before,
        .saqr-background::after {
          display: none !important;
          background: none !important;
          background-image: none !important;
          animation: none !important;
        }

        /* Keep the welcome content, but remove the tinted/glass gradient card. */
        .saqr-welcome-card,
        .dark .saqr-welcome-card {
          background: transparent !important;
          background-image: none !important;
          box-shadow: none !important;
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
        }
        .saqr-name-glow { display: none !important; animation: none !important; }
        .saqr-name-text {
          background: none !important;
          background-image: none !important;
          color: #0284c7 !important;
          -webkit-text-fill-color: #0284c7 !important;
        }
        .dark .saqr-name-text {
          background: none !important;
          background-image: none !important;
          color: #38bdf8 !important;
          -webkit-text-fill-color: #38bdf8 !important;
        }
        .saqr-empty-guidance,
        .dark .saqr-empty-guidance {
          background: transparent !important;
          background-image: none !important;
        }
        .saqr-empty-guidance::before { display: none !important; content: none !important; }
        .saqr-hero-kicker,
        .dark .saqr-hero-kicker {
          background: transparent !important;
          background-image: none !important;
          box-shadow: none !important;
        }
        .saqr-empty-orbit,
        .dark .saqr-empty-orbit {
          background: transparent !important;
          background-image: none !important;
          box-shadow: none !important;
        }
        /* The concentric rings and sparkles continue orbiting the icon. */
        .saqr-orbit-ring-one { animation-duration: 13s !important; }
        .saqr-orbit-ring-two { animation-duration: 19s !important; }
        .saqr-feature-chips span,
        .dark .saqr-feature-chips span {
          background: transparent !important;
          background-image: none !important;
          box-shadow: none !important;
        }

        /* Message and input surfaces use solid colors, not gradients. */
        .saqr-assistant-bubble {
          background: #f8fafc !important;
          background-image: none !important;
        }
        .dark .saqr-assistant-bubble {
          background: #0b0b0b !important;
          background-image: none !important;
        }
        .saqr-user-bubble,
        .dark .saqr-user-bubble {
          background: #0284c7 !important;
          background-image: none !important;
        }
        .saqr-composer-wrap {
          background: #ffffff !important;
          background-image: none !important;
          box-shadow: none !important;
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
        }
        .dark .saqr-composer-wrap {
          background: #000000 !important;
          background-image: none !important;
          box-shadow: none !important;
        }
        .saqr-composer {
          background: #ffffff !important;
          background-image: none !important;
          box-shadow: none !important;
        }
        .dark .saqr-composer {
          background: #080808 !important;
          background-image: none !important;
          box-shadow: none !important;
        }
        .saqr-send-button,
        .dark .saqr-send-button {
          background: #0284c7 !important;
          background-image: none !important;
        }
        .saqr-progress-bar {
          background: #0ea5e9 !important;
          background-image: none !important;
        }


        /* Saqr 2026 portrait and dialogue — visual styles only */
        .saqr-page .saqr-welcome-wrap {padding:clamp(10px,2.5vh,24px) 12px 1px}
        .saqr-page .saqr-welcome-card {max-width:min(96vw,860px);padding:0 12px!important;border:0!important;animation:saqr-greet-in .7s ease both}
        .saqr-page .saqr-welcome-card>p {font-size:clamp(15px,2.1vw,22px);font-weight:900;line-height:1.6;color:#334155}
        .dark .saqr-page .saqr-welcome-card>p {color:#cbd5e1}
        .saqr-page .saqr-name-text {font-size:clamp(26px,4.5vw,47px)!important;font-weight:900;line-height:1.28;background:linear-gradient(100deg,#0f766e,#0284c7,#10b981)!important;background-clip:text!important;-webkit-background-clip:text!important;color:transparent!important;-webkit-text-fill-color:transparent!important;animation:saqr-greet-in .9s .12s both}
        .dark .saqr-page .saqr-name-text {background:linear-gradient(100deg,#6ee7b7,#7dd3fc,#34d399)!important;background-clip:text!important;-webkit-background-clip:text!important}
        .saqr-page .saqr-empty-chat {justify-content:space-between;gap:0}
        .saqr-page .saqr-empty-guidance {flex:1 1 auto;min-height:0;padding:6px 16px 10px;justify-content:center}
        .saqr-page .saqr-hero-kicker {margin-bottom:12px;color:#0f766e;border-color:rgba(13,148,136,.25);font-size:clamp(10px,1vw,12px)}
        .dark .saqr-page .saqr-hero-kicker {color:#5eead4}
        .saqr-portrait-scene {--pointer-x:0;--pointer-y:0;position:relative;isolation:isolate;display:grid;place-items:center;width:clamp(220px,39vh,350px);aspect-ratio:1;margin:5px auto 15px;flex-shrink:1;touch-action:pan-y}
        .saqr-portrait-halo {position:absolute;inset:6%;border-radius:50%;background:radial-gradient(circle,rgba(16,185,129,.18),rgba(14,165,233,.09) 56%,transparent 76%);filter:blur(15px);animation:saqr-glow 4.5s ease-in-out infinite}
        .saqr-portrait-ring {position:absolute;inset:6%;border:1px dashed rgba(16,185,129,.28);border-radius:50%;pointer-events:none;animation:saqr-turn 40s linear infinite}
        .saqr-ring-second {inset:-3%;border-style:solid;border-color:rgba(14,165,233,.15);border-top-color:rgba(14,165,233,.45);border-bottom-color:rgba(245,158,11,.45);animation-duration:27s;animation-direction:reverse}
        .saqr-portrait-disc {position:relative;z-index:2;width:74%;height:74%;display:grid;place-items:center;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 42% 29%,#f0fdfa,#cffafe 63%,#e0e7ff);border:2px solid rgba(255,255,255,.82);box-shadow:0 0 0 8px rgba(13,148,136,.07),0 17px 43px rgba(4,120,87,.17);transform:translate3d(calc(var(--pointer-x)*12px),calc(var(--pointer-y)*12px),0);transition:transform .22s ease-out;animation:saqr-bob 5.5s ease-in-out infinite}
        .dark .saqr-portrait-disc {background:radial-gradient(circle at 42% 29%,#155e75,#0f172a 78%);border-color:rgba(94,234,212,.33);box-shadow:0 0 0 8px rgba(45,212,191,.06),0 17px 43px rgba(0,0,0,.4)}
        .saqr-portrait-image {width:115%;height:115%;object-fit:contain;object-position:center;transform:translateY(5%);filter:drop-shadow(0 7px 10px rgba(0,0,0,.1))}
        .saqr-hero-symbol {position:absolute;z-index:4;width:clamp(42px,6.2vh,58px);aspect-ratio:1;display:grid;place-items:center;background:#fff;color:#0d9488;border:1px solid rgba(16,185,129,.18);border-radius:17px;box-shadow:0 12px 26px rgba(15,23,42,.13);pointer-events:none;animation:saqr-icon-float 5s ease-in-out infinite;translate:calc(var(--pointer-x)*-10px) calc(var(--pointer-y)*-10px)}
        .saqr-hero-symbol svg {width:55%;height:55%}
        .dark .saqr-hero-symbol {background:#0c1e27;border-color:rgba(94,234,212,.26);color:#5eead4}
        .saqr-icon-book {top:7%;left:0;animation-delay:-.6s}
        .saqr-icon-bulb {top:8%;right:0;color:#d97706;animation-delay:-2s}
        .saqr-icon-pencil {bottom:9%;left:0;color:#0284c7;animation-delay:-3.1s}
        .saqr-icon-star {bottom:10%;right:0;color:#a855f7;animation-delay:-1.2s}
        .saqr-page .saqr-empty-heading {font-size:clamp(20px,2.5vw,28px);font-weight:900;color:#0f766e}
        .dark .saqr-page .saqr-empty-heading {color:#5eead4}
        .saqr-page .saqr-empty-subheading {font-size:clamp(12px,1.2vw,15px);max-width:540px}
        .saqr-page .saqr-feature-chips span {font-size:clamp(10px,1.1vw,12px);color:#0f766e;border-color:rgba(13,148,136,.2)}
        .dark .saqr-page .saqr-feature-chips span {color:#5eead4}
        .saqr-page .saqr-composer-wrap {padding:clamp(10px,1.8vh,18px) 14px max(14px,env(safe-area-inset-bottom));border-top:0!important;background:transparent!important}
        .saqr-page .saqr-composer-content {max-width:920px}
        .saqr-page .saqr-composer {min-height:clamp(56px,7vh,72px);border-radius:24px;border:1.5px solid rgba(13,148,136,.38);box-shadow:0 7px 28px rgba(4,120,87,.11)!important}
        .saqr-page .saqr-composer:focus-within {border-color:#0d9488;box-shadow:0 0 0 4px rgba(16,185,129,.1),0 11px 28px rgba(13,148,136,.16)!important}
        .saqr-page .saqr-quick-actions {gap:9px;padding-bottom:11px}
        .saqr-page .saqr-quick-button {min-height:37px;padding:8px 13px;font-size:clamp(11px,1.2vw,13px);border-radius:14px}
        .saqr-page .saqr-input {font-size:clamp(14px,1.35vw,17px)}
        .saqr-page .saqr-send-button {width:clamp(41px,5.8vh,52px);height:clamp(41px,5.8vh,52px);border-radius:16px}
        .saqr-page .saqr-active-chat .saqr-messages {padding:12px 14px 6px}
        .saqr-page .saqr-active-chat .saqr-messages-inner {max-width:920px;gap:14px}
        .saqr-page .saqr-assistant-bubble {background:#f8fcfb!important;border:1px solid rgba(20,184,166,.24);border-radius:22px 22px 22px 7px;box-shadow:0 8px 25px rgba(13,148,136,.07)}
        .dark .saqr-page .saqr-assistant-bubble {background:#071512!important;border-color:rgba(94,234,212,.24)}
        .saqr-page .saqr-message-visible .saqr-answer-enter {animation:saqr-answer-in .46s cubic-bezier(.19,.78,.31,1) both}
        @keyframes saqr-greet-in {from {opacity:0;transform:translateY(12px);filter:blur(4px)}to {opacity:1;transform:translateY(0);filter:blur(0)}}
        @keyframes saqr-glow {0%,100% {opacity:.7;scale:.96}50% {opacity:1;scale:1.07}}
        @keyframes saqr-turn {from {rotate:0deg}to {rotate:360deg}}
        @keyframes saqr-bob {0%,100% {translate:0 0}50% {translate:0 -5px}}
        @keyframes saqr-icon-float {0%,100% {rotate:-7deg;transform:translateY(0)}50% {rotate:7deg;transform:translateY(-8px)}}
        @keyframes saqr-answer-in {from {opacity:0;transform:translateY(16px) scale(.985);filter:blur(3px)}to {opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}
        @media (max-width:640px) {
          .saqr-page .saqr-welcome-wrap {padding-top:12px}
          .saqr-page .saqr-welcome-card>p {font-size:14px}
          .saqr-page .saqr-name-text {font-size:clamp(23px,7vw,34px)!important}
          .saqr-portrait-scene {width:clamp(180px,61vw,285px);margin-block:4px 10px}
          .saqr-page .saqr-empty-heading {font-size:clamp(18px,4.7vw,23px)}
          .saqr-page .saqr-empty-guidance {padding-inline:10px}
          .saqr-page .saqr-composer-wrap {padding-inline:10px}
          .saqr-page .saqr-active-chat .saqr-messages {padding-inline:8px}
        }
        @media (max-height:650px) {
          .saqr-page .saqr-welcome-wrap {padding-top:4px}
          .saqr-page .saqr-name-text {font-size:clamp(20px,3vw,30px)!important}
          .saqr-portrait-scene {width:clamp(154px,30vh,205px);margin:0 auto 4px}
          .saqr-page .saqr-hero-kicker {margin-bottom:5px}
          .saqr-page .saqr-feature-chips {margin-top:4px}
        }
        @media (max-width:380px) and (max-height:710px) {.saqr-page .saqr-feature-chips {display:none}}
        @media (prefers-reduced-motion:reduce) {.saqr-page .saqr-portrait-scene *, .saqr-page .saqr-answer-enter,.saqr-page .saqr-name-text {animation:none!important;transition:none!important}}

      `}</style>
    </div>
  );
};

export default SmartSearchPage;
