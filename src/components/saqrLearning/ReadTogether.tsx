import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { learningStories } from '../../../supabase/functions/saqr-learning-narration/stories';
import { learningQuestions, type StoryQuizQuestion } from '../../../supabase/functions/saqr-learning-narration/questions';
import LearningPictureArt, { type LearningPicture } from './LearningPictureArt';
import StorySceneArt from './StorySceneArt';
import { questionSupport } from './readingQuestionSupport';
import { questionClipTimes, questionRecordingUrl, feedbackClipTimes, feedbackRecordingUrl } from './recordedQuestionClips';

type ReadTogetherProps = { isAr: boolean; large: boolean; quiet: boolean; isAdmin?: boolean };
const stories = learningStories;

// Recording timings mark the silent gaps between the spoken title and ten sentences.
// Arabic stories use the Emirati-dialect narration generated from the exact
// on-screen sentences; English keeps its approved MP3 in /public. No device
// voice is called by this activity. Review timings if media is replaced.
const recordedCuts: Record<string, { ar: number[]; en: number[] }> = {
  "saqr-library": {
    "ar": [
      3.15,
      9.78,
      16.81,
      23.56,
      30.19,
      36.46,
      42.73,
      47.96,
      53.75,
      59.58,
      65.08
    ],
    "en": [
      2.205,
      7.501,
      12.155,
      16.922,
      21.317,
      25.848,
      30.491,
      34.918,
      39.103,
      43.341
    ]
  },
  "little-tree": {
    "ar": [
      2.87,
      9.26,
      15.77,
      20.56,
      25.63,
      30.82,
      36.69,
      41.44,
      46.15,
      52.14,
      58.16
    ],
    "en": [
      1.717,
      6.066,
      9.51,
      14.287,
      18.242,
      22.62,
      26.596,
      30.094,
      34.799,
      38.352
    ]
  },
  "school-morning": {
    "ar": [
      3.11,
      8.62,
      13.73,
      18.44,
      22.07,
      27.26,
      31.09,
      36.92,
      41.51,
      46.5,
      52.2
    ],
    "en": [
      2.063,
      5.997,
      9.989,
      14.024,
      17.531,
      21.372,
      25.037,
      29.552,
      33.293,
      37.293
    ]
  },
  "friendly-ball": {
    "ar": [
      3.55,
      8.54,
      12.45,
      17.0,
      22.23,
      27.14,
      32.01,
      37.32,
      41.99,
      47.3,
      53.44
    ],
    "en": [
      2.573,
      6.978,
      10.587,
      14.336,
      18.123,
      22.119,
      26.241,
      29.811,
      33.883,
      37.9
    ]
  },
  "rainy-day": {
    "ar": [
      2.79,
      9.1,
      14.13,
      19.0,
      24.39,
      30.86,
      36.29,
      41.68,
      47.63,
      53.66,
      59.88
    ],
    "en": [
      2.77,
      8.015,
      11.982,
      16.505,
      21.736,
      26.511,
      31.215,
      35.948,
      40.594,
      45.806
    ]
  },
  "my-small-project": {
    "ar": [
      2.79,
      8.82,
      13.73,
      19.64,
      25.83,
      31.1,
      37.37,
      41.84,
      49.51,
      54.7,
      60.28
    ],
    "en": [
      2.731,
      7.886,
      11.985,
      17.567,
      22.935,
      27.699,
      31.614,
      37.018,
      43.865,
      48.009
    ]
  }
};
// Arabic narration is the Emirati-dialect recording matching the on-screen
// text word for word. It is hosted on the school Drive (anyone-with-link
// reader, like the digital library book pages) because the repository
// upload tooling cannot carry binary audio; English keeps its local file.
const emiratiAudioDriveIds: Record<string, string> = {
  'saqr-library': '1aXLmQ-gR0YPVYzRxqffJw8RnE58cZO6e',
  'little-tree': '1cY3sgpCh6s_8KA0HMX_Rl-B6pQOfQv-9',
  'school-morning': '1ieG5gk1heMib8MOahoAXFm8iVU9K89PN',
  'friendly-ball': '1z4mc2ZaOy1dNMNjeoEsKAY5vS2MTtEru',
  'rainy-day': '19tmq0I9vvkLAmf5GXoc_uCChghdpYAYs',
  'my-small-project': '1Id544IslUkDgYEajrhSLRr4RrnPWTKKZ',
};
const recordedAudioUrl = (id: string, language: 'ar' | 'en') =>
  language === 'ar' && emiratiAudioDriveIds[id]
    ? 'https://drive.google.com/uc?export=download&id=' + emiratiAudioDriveIds[id]
    : '/audio/saqr-reading/' + encodeURIComponent(id) + '/' + language + '.mp3';

export default function ReadTogether({ isAr, large, quiet }: ReadTogetherProps) {
  const [story, setStory] = useState(0);
  const [difficulty, setDifficulty] = useState<'gentle' | 'explorer'>('gentle');
  const [questionId, setQuestionId] = useState<string | null>(null);
  const [choice, setChoice] = useState<number | null>(null);
  const [nextIndex, setNextIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [answeredCount, setAnsweredCount] = useState(0);
  // Session-only measures; do not store a student's identity or ability label.
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [hintedCount, setHintedCount] = useState(0);
  const wrongFirstRef = useRef(new Set<string>());
  const answeredRef = useRef(new Set<string>());
  const questionRef = useRef<HTMLElement | null>(null);
  const [fullStory, setFullStory] = useState(false);
  const [rate, setRate] = useState(0.9);
  const [state, setState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [currentLine, setCurrentLine] = useState(-1);
  const [error, setError] = useState('');
  const sessionRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const clueAudioRef = useRef<HTMLAudioElement | null>(null);
  const quizAudioRef = useRef<HTMLAudioElement | null>(null);
  const feedbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const [clueError, setClueError] = useState('');
  // Scene preview only: browsing scenes never changes progress, checkpoints,
  // permissions, or who can see the story.
  const [previewLine, setPreviewLine] = useState<number | null>(null);
  // Word-by-word karaoke highlight synced to the recorded narration, as it
  // was before the drawn scenes: each word lights up while it is read.
  const [highlight, setHighlight] = useState<{ line: number; word: number } | null>(null);
  const highlightRafRef = useRef(0);
  // Gentle question introduction: Saqr announces the little question first,
  // the student taps ready, then the question itself appears. Same
  // questions, answers, checkpoints, and progress as before.
  const [questionIntro, setQuestionIntro] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const [quizAudioError, setQuizAudioError] = useState('');
  const lines = isAr ? stories[story].ar : stories[story].en;
  const language = isAr ? 'ar' : 'en';
  // Both routes start with recall and end with reasoning. Gentle uses three spaced
  // checkpoints; Explorer includes all five in their original story order.
  const storyQuestions = learningQuestions.filter(q => q.storyId === stories[story].id &&
    (difficulty === 'explorer' || q.afterLine === 1 || q.afterLine === 5 || q.afterLine === 9));
  const question = storyQuestions.find(q => q.id === questionId);
  const support = question ? questionSupport[question.id] : undefined;
  const choiceOrder = useMemo(() => {
    if (!question) return [] as number[];
    const other = question.options.map((_, i) => i).filter(i => i !== question.correctIndex);
    const allowed = difficulty === 'gentle' ? [question.correctIndex, other[0]] :
      question.options.map((_, i) => i);
    return allowed.sort(() => Math.random() - 0.5);
  }, [questionId, difficulty, question?.correctIndex]);
  const correct = !!question && choice === question.correctIndex;
  const coverPictures: LearningPicture[] = ['book', 'tree', 'desk', 'ball', 'sun', 'book'];
  const cover = coverPictures[story] || 'book';
  const displayLine = Math.max(0, Math.min(
    previewLine ?? (currentLine >= 0 ? currentLine : nextIndex), lines.length - 1));
  const sceneAnimate = !quiet && !reducedMotion;
  const wordsOf = (line: string) => line.split(/\s+/).filter(Boolean);
  // Distribute a sentence's recorded segment across its words, weighted by
  // word length, so the highlight lands on the word being read.
  const wordAtTime = (lineIndex: number, time: number, segmentEnd?: number) => {
    const cuts = recordedCuts[stories[story].id][language];
    const begin = cuts[lineIndex] ?? 0;
    const end = segmentEnd ?? cuts[lineIndex + 1] ?? begin + 5;
    const words = wordsOf(lines[lineIndex] || '');
    if (!words.length || end <= begin) return 0;
    const weights = words.map(w => w.replace(/[^\p{L}\p{N}]/gu, '').length + 2);
    const total = weights.reduce((a, b) => a + b, 0);
    let target = Math.max(0, Math.min(1, (time - begin) / (end - begin))) * total;
    for (let i = 0; i < weights.length; i += 1) {
      target -= weights[i];
      if (target < 0) return i;
    }
    return words.length - 1;
  };
  const trackWords = (audio: HTMLAudioElement, lineIndex: number, segmentEnd?: number) => {
    cancelAnimationFrame(highlightRafRef.current);
    const tick = () => {
      if (audio.paused || audio.ended) return;
      setHighlight({ line: lineIndex, word: wordAtTime(lineIndex, audio.currentTime, segmentEnd) });
      highlightRafRef.current = requestAnimationFrame(tick);
    };
    highlightRafRef.current = requestAnimationFrame(tick);
  };
  const stopWordTracking = () => {
    cancelAnimationFrame(highlightRafRef.current);
    setHighlight(null);
  };
  const renderWords = (lineIndex: number) => wordsOf(lines[lineIndex]).map((word, i) => {
    const active = highlight?.line === lineIndex && highlight.word === i;
    const read = highlight?.line === lineIndex && highlight.word > i;
    return <span key={i} data-word={i}
      className={'rounded-lg px-1 -mx-0.5 transition-colors duration-150 ' +
        (active ? 'bg-amber-400 text-slate-950 shadow-sm dark:bg-amber-300' :
          read ? 'bg-amber-200/70 dark:bg-amber-400/25' : '')}>
      {word}{' '}
    </span>;
  });

  const stopClue = useCallback(() => {
    const audio = clueAudioRef.current;
    if (!audio) return;
    clueAudioRef.current = null;
    audio.pause();
    audio.onloadedmetadata = null;
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
    audio.removeAttribute('src');
    audio.load();
  }, []);

  const stopQuizAudio = useCallback(() => {
    const audio = quizAudioRef.current;
    if (!audio) return;
    quizAudioRef.current = null;
    audio.pause();
    audio.onloadedmetadata = null;
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
    audio.removeAttribute('src');
    audio.load();
  }, []);
  const stopFeedbackAudio = useCallback(() => {
    const audio = feedbackAudioRef.current;
    if (!audio) return;
    feedbackAudioRef.current = null;
    audio.pause();
    audio.onloadedmetadata = null;
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
    audio.removeAttribute('src');
    audio.load();
  }, []);

  const stop = useCallback(() => {
    stopQuizAudio();
    stopFeedbackAudio();
    stopClue();
    sessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.ontimeupdate = null;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.onloadedmetadata = null;
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
      audioRef.current = null;
    }
    setState('idle');
    setCurrentLine(-1);
    cancelAnimationFrame(highlightRafRef.current);
    setHighlight(null);
  }, [stopClue, stopQuizAudio, stopFeedbackAudio]);

  useEffect(() => {
    stop();
    answeredRef.current.clear();
    wrongFirstRef.current.clear();
    setFirstTryCount(0);
    setHintedCount(0);
    setQuestionId(null);
    setQuestionIntro(false);
    setChoice(null);
    setAnsweredCount(0);
    setNextIndex(0);
    setFinished(false);
    setClueError('');
    setQuizAudioError('');
  }, [isAr, stop]);

  useEffect(() => () => {
    stopQuizAudio();
    stopFeedbackAudio();
    stopClue();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current = null;
    }
  }, [stopClue, stopQuizAudio, stopFeedbackAudio]);

  useEffect(() => {
    if (!questionId || typeof window === 'undefined') return;
    // Focus/scroll happens for the gentle intro first, then the question.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches || quiet;
    const node = questionRef.current;
    if (!node) return;
    node.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    node.focus({ preventScroll: true });
  }, [questionId, questionIntro, quiet]);

  const resetProgress = () => {
    stop();
    answeredRef.current.clear();
    wrongFirstRef.current.clear();
    setFirstTryCount(0);
    setHintedCount(0);
    setAnsweredCount(0);
    setQuestionId(null);
    setQuestionIntro(false);
    setChoice(null);
    setNextIndex(0);
    setFinished(false);
    setPreviewLine(null);
    setFullStory(false);
    setError('');
    setClueError('');
    setQuizAudioError('');
  };

  // These files contain the question followed by three choices for each
  // checkpoint. Only play the on-screen choices, in their randomized UI order.
  const playRecordedQuiz = (indices: number[]) => {
    if (!question || indices.length === 0) return;
    const storyId = stories[story].id;
    const cuts = questionClipTimes[storyId]?.[language];
    const base = Math.floor((question.afterLine - 1) / 2) * 4;
    const clips = indices.map(index => cuts?.[base + index]).filter(
      (clip): clip is [number, number] => Array.isArray(clip) && clip.length === 2
    );
    if (clips.length !== indices.length) return;
    stopQuizAudio();
    stopFeedbackAudio();
    stopClue();
    setQuizAudioError('');
    const audio = new Audio(questionRecordingUrl(storyId, language));
    quizAudioRef.current = audio;
    audio.preload = 'auto';
    audio.playbackRate = 1;
    let cursor = 0;
    const beginClip = () => {
      if (quizAudioRef.current !== audio) return;
      const [begin, end] = clips[cursor];
      audio.currentTime = Math.min(begin, Math.max(0, audio.duration - 0.08));
      audio.ontimeupdate = () => {
        if (audio.currentTime >= end - 0.06) {
          audio.pause();
          cursor += 1;
          if (cursor === clips.length) stopQuizAudio();
          else beginClip();
        }
      };
      audio.onended = () => {
        cursor += 1;
        if (cursor === clips.length) stopQuizAudio();
        else beginClip();
      };
      void audio.play().catch(() => {
        if (quizAudioRef.current !== audio) return;
        stopQuizAudio();
        setQuizAudioError(isAr ?
          'اضغط زر السمع عشان يشتغل السؤال والاختيارات على جهازك.' :
          'Tap the listen button to play the question and choices on your device.');
      });
    };
    if (audio.readyState >= 1) beginClip();
    else audio.onloadedmetadata = beginClip;
    audio.onerror = () => {
      if (quizAudioRef.current !== audio) return;
      stopQuizAudio();
      setQuizAudioError(isAr ?
        'ما قدرنا نشغّل صوت السؤال، تقدر تقرا وتجاوب.' :
        'Question audio could not load; you can still read and answer.');
    };
    audio.load();
  };

  const playRecordedFeedback = (kind: 'correct' | 'retry') => {
    stopFeedbackAudio();
    const clip = feedbackClipTimes[language][kind];
    const audio = new Audio(feedbackRecordingUrl(language));
    feedbackAudioRef.current = audio;
    audio.preload = 'auto';
    audio.playbackRate = 1;
    const beginClip = () => {
      if (feedbackAudioRef.current !== audio) return;
      audio.currentTime = Math.min(clip[0], Math.max(0, audio.duration - 0.08));
      audio.ontimeupdate = () => {
        if (audio.currentTime >= clip[1] - 0.06) stopFeedbackAudio();
      };
      audio.onended = stopFeedbackAudio;
      void audio.play().catch(() => stopFeedbackAudio());
    };
    if (audio.readyState >= 1) beginClip();
    else audio.onloadedmetadata = beginClip;
    audio.onerror = stopFeedbackAudio;
    audio.load();
  };

  const afterLine = (index: number, id: number, continueReading: (next: number) => void) => {
    if (sessionRef.current !== id) return;
    setNextIndex(index + 1);
    const checkpoint = storyQuestions.find(q => q.afterLine === index && !answeredRef.current.has(q.id));
    if (checkpoint) {
      setQuestionIntro(true);
      setQuestionId(checkpoint.id);
      setChoice(null);
      setQuizAudioError('');
      setClueError('');
      setError('');
      setCurrentLine(-1);
      setState('idle');
      return;
    }
    continueReading(index + 1);
  };

  const chooseAnswer = (index: number) => {
    if (!question || correct) return;
    setChoice(index);
    stopQuizAudio();
    stopClue();
    playRecordedFeedback(index === question.correctIndex ? 'correct' : 'retry');
    if (index === question.correctIndex) {
      if (!answeredRef.current.has(question.id)) {
        if (!wrongFirstRef.current.has(question.id)) setFirstTryCount(value => value + 1);
        answeredRef.current.add(question.id);
        setAnsweredCount(answeredRef.current.size);
      }
      // The recording is paused at the checkpoint; retain its decoded buffer.
      setState('idle');
      setCurrentLine(-1);
      setError('');
    } else if (!wrongFirstRef.current.has(question.id)) {
      wrongFirstRef.current.add(question.id);
      setHintedCount(value => value + 1);
    }
  };

  // Replay the supporting sentence from the original approved story narration.
  const replayStoryClue = () => {
    if (!question || !support) return;
    stopQuizAudio();
    stopFeedbackAudio();
    stopClue();
    setClueError('');
    const cuts = recordedCuts[stories[story].id][language];
    const line = Math.max(0, Math.min(support.evidenceLine, cuts.length - 1));
    const audio = new Audio(recordedAudioUrl(stories[story].id, language));
    clueAudioRef.current = audio;
    audio.preload = 'auto';
    audio.playbackRate = rate;
    const clear = () => {
      if (clueAudioRef.current !== audio) return;
      stopClue();
    };
    audio.onloadedmetadata = () => {
      if (clueAudioRef.current !== audio) return;
      audio.currentTime = Math.min(cuts[line], Math.max(0, audio.duration - 0.1));
      const finish = cuts[line + 1];
      audio.ontimeupdate = () => {
        if (finish !== undefined && audio.currentTime >= finish - 0.07) clear();
      };
      audio.onended = clear;
      void audio.play().catch(() => {
        clear();
        setClueError(isAr ? 'ما اشتغلت الجملة، تقدر تقراها في النص.' :
          'Could not play the sentence. You can read it in the text.');
      });
    };
    audio.onerror = () => {
      clear();
      setClueError(isAr ? 'ما قدرنا نحمّل الصوت، تقدر تقرا الجملة في النص.' :
        'Could not load the recording. You can read the sentence in the text.');
    };
    audio.load();
  };

  // Replay one sentence from the approved recording without touching
  // progress or checkpoints.
  const replayLine = (index: number) => {
    stopQuizAudio();
    stopFeedbackAudio();
    stopClue();
    setClueError('');
    const cuts = recordedCuts[stories[story].id][language];
    const line = Math.max(0, Math.min(index, cuts.length - 1));
    const audio = new Audio(recordedAudioUrl(stories[story].id, language));
    clueAudioRef.current = audio;
    audio.preload = 'auto';
    audio.playbackRate = rate;
    audio.onloadedmetadata = () => {
      if (clueAudioRef.current !== audio) return;
      audio.currentTime = Math.min(cuts[line], Math.max(0, audio.duration - 0.1));
      const finish = cuts[line + 1];
      audio.ontimeupdate = () => {
        if (finish !== undefined && audio.currentTime >= finish - 0.07) { stopWordTracking(); stopClue(); }
      };
      audio.onended = () => { stopWordTracking(); stopClue(); };
      void audio.play().then(() => trackWords(audio, line, finish)).catch(() => {
        stopWordTracking();
        stopClue();
        setError(isAr ? 'ما اشتغلت الجملة، تقدر تقراها في النص.' :
          'Could not play the sentence. You can read it in the text.');
      });
    };
    audio.onerror = () => {
      stopClue();
      setError(isAr ? 'ما قدرنا نحمّل الصوت، تقدر تقرا الجملة في النص.' :
        'Could not load the recording. You can read the sentence in the text.');
    };
    audio.load();
  };

  const play = (startAt = 0) => {
    stopQuizAudio();
    stopFeedbackAudio();
    stopClue();
    if (startAt >= lines.length) {
      stop();
      setNextIndex(lines.length);
      setFinished(true);
      return;
    }
    const url = recordedAudioUrl(stories[story].id, language);
    // Reuse the same decoded recording as we advance through its ten sentences.
    // Recreating Audio for each sentence causes repeated loads and audible gaps.
    const canReuse = audioRef.current?.getAttribute('src') === url;
    if (!canReuse) stop();
    else {
      const current = audioRef.current!;
      sessionRef.current += 1;
      current.pause();
      current.ontimeupdate = null;
      current.onended = null;
      current.onerror = null;
      current.onloadedmetadata = null;
    }
    setError('');
    setFinished(false);
    setPreviewLine(null);
    const id = ++sessionRef.current;
    const audio = canReuse ? audioRef.current! : new Audio(url);
    audio.preload = 'auto';
    audio.playbackRate = rate;
    audioRef.current = audio;
    const cuts = recordedCuts[stories[story].id][language];
    const begin = cuts[startAt];
    const finish = cuts[startAt + 1];

    let handled = false;
    const finishSentence = () => {
      if (handled || sessionRef.current !== id) return;
      handled = true;
      cancelAnimationFrame(highlightRafRef.current);
      audio.pause();
      audio.ontimeupdate = null;
      audio.onended = null;
      setState('idle');
      afterLine(startAt, id, next => {
        if (next >= lines.length) {
          stop();
          setNextIndex(lines.length);
          setFinished(true);
        } else {
          play(next);
        }
      });
    };

    const startSegment = () => {
      if (sessionRef.current !== id) return;
      audio.onloadedmetadata = null;
      audio.currentTime = Math.min(Math.max(0, begin), Math.max(0, audio.duration - 0.1));
      audio.ontimeupdate = () => {
        if (finish !== undefined && audio.currentTime >= finish - 0.07) finishSentence();
      };
      audio.onended = finishSentence;
      void audio.play()
        .then(() => {
          if (sessionRef.current === id) {
            setState('playing');
            setCurrentLine(startAt);
            setNextIndex(startAt);
            trackWords(audio, startAt, finish ?? (audio.duration || undefined));
          }
        })
        .catch(() => {
          if (sessionRef.current === id) {
            setState('paused');
            setError(isAr ?
              'اضغط «كمّل» عشان يشتغل الصوت على هالجهاز.' :
              'Tap Resume to allow audio playback on this device.');
          }
        });
    };
    // Metadata is already in memory when continuing to another sentence.
    if (audio.readyState >= 1) startSegment();
    else audio.onloadedmetadata = startSegment;
    audio.onerror = () => {
      if (sessionRef.current === id) {
        setState('idle');
        setError(isAr ?
          'ما قدرنا نحمّل الصوت، تقدر تقرا الجمل بروحك.' :
          'The recording could not load. You can still read the sentences yourself.');
      }
    };
    if (!canReuse) audio.load();
  };

  // Attempt autoplay when a checkpoint appears; explicit listening controls
  // remain available for browsers that restrict media without a user gesture.
  useEffect(() => {
    if (!questionId || !question || questionIntro) return;
    playRecordedQuiz([0, ...choiceOrder.map(optionIndex => optionIndex + 1)]);
    // Re-run only for a newly displayed question or a new language/story.
    // Choice order is stable for each checkpoint, and never re-shuffled here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionId, questionIntro, story, language]);

  const togglePause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (state === 'paused') {
      void audio.play().then(() => {
        setState('playing');
        setError('');
        if (currentLine >= 0) {
          const cuts = recordedCuts[stories[story].id][language];
          trackWords(audio, currentLine, cuts[currentLine + 1] ?? (audio.duration || undefined));
        }
      }).catch(() => setError(isAr ?
        'ما اشتغل الصوت، تأكد من إعدادات الصوت واضغط «كمّل».' :
        'Audio could not start. Check the device settings and try again.'));
    } else if (state === 'playing') {
      audio.pause();
      cancelAnimationFrame(highlightRafRef.current);
      setState('paused');
    }
  };

  const changeStory = (next: number) => { resetProgress(); setStory(next); };
  const changeRate = (next: number) => {
    stop();
    setRate(next);
  };
  const changeDifficulty = (next: 'gentle' | 'explorer') => {
    resetProgress();
    setDifficulty(next);
    setClueError('');
    setQuizAudioError('');
  };

  const advanceWithoutVoice = () => {
    stop();
    setError('');
    const index = nextIndex;
    if (index >= lines.length) { setFinished(true); return; }
    setCurrentLine(index);
    const id = ++sessionRef.current;
    afterLine(index, id, next => {
      if (next >= lines.length) setFinished(true);
      else setNextIndex(next);
    });
  };

  return <div className="space-y-6">
    <section className="rounded-[1.7rem] border border-emerald-200 dark:border-emerald-900 bg-emerald-50/80 dark:bg-emerald-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{isAr ? 'اختار حكايتك يا بطل' : 'Choose your story'}</h3>
          <p className="mt-1 text-sm leading-7 font-semibold text-slate-600 dark:text-slate-300">
            {isAr ? 'اسمع ويّا صقر، وعقب كل جزء جاوب عن سؤال صغير.' : 'Listen with Saqr, then answer a little question at each stop.'}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {stories.map((item, index) => <button key={item.id} type="button" onClick={() => changeStory(index)}
          aria-pressed={index === story}
          className={'group min-h-[162px] rounded-[1.4rem] border-[3px] p-3 text-center font-black transition-[transform,border-color,box-shadow] duration-200 focus-visible:outline-4 focus-visible:outline-sky-400 ' +
            (index === story ? 'border-emerald-600 bg-white dark:bg-slate-900 shadow-lg' :
              'border-white dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 hover:border-sky-300 hover:-translate-y-1')}>
          <span className="block h-20 sm:h-24 max-w-36 mx-auto overflow-hidden rounded-2xl">
            <LearningPictureArt kind={coverPictures[index] || 'book'} label={isAr ? item.titleAr : item.titleEn} />
          </span>
          <span className="mt-2 block text-sm sm:text-base leading-relaxed text-slate-900 dark:text-white">{isAr ? item.titleAr : item.titleEn}</span>
        </button>)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-200 dark:border-emerald-900">
        <p className="text-sm font-black text-emerald-900 dark:text-emerald-200">{isAr ? 'مستوى الأسئلة' : 'Question level'}</p>
        <div className="inline-flex flex-wrap gap-2">
          <button type="button" onClick={() => changeDifficulty('gentle')} aria-pressed={difficulty === 'gentle'}
            className={'min-h-12 rounded-xl px-4 py-3 border-2 font-black text-sm focus-visible:outline-4 focus-visible:outline-sky-400 ' +
              (difficulty === 'gentle' ? 'bg-emerald-700 text-white border-emerald-700' : 'border-emerald-300 bg-white dark:bg-slate-800 text-slate-800 dark:text-white')}>
            {isAr ? 'هادي · 3 أسئلة بخيارين' : 'Guided · 3 questions, 2 choices'}
          </button>
          <button type="button" onClick={() => changeDifficulty('explorer')} aria-pressed={difficulty === 'explorer'}
            className={'min-h-12 rounded-xl px-4 py-3 border-2 font-black text-sm focus-visible:outline-4 focus-visible:outline-sky-400 ' +
              (difficulty === 'explorer' ? 'bg-sky-700 text-white border-sky-700' : 'border-sky-300 bg-white dark:bg-slate-800 text-slate-800 dark:text-white')}>
            {isAr ? 'مستكشف · 5 أسئلة بثلاثة خيارات' : 'Explorer · 5 questions, 3 choices'}
          </button>
        </div>
      </div>
    </section>

    <section aria-label={isAr ? 'رحلة القراية' : 'Reading journey'} className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <h3 className="text-xl sm:text-2xl font-black">{isAr ? stories[story].titleAr : stories[story].titleEn}</h3>
        <span className="rounded-full bg-amber-100 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200 px-4 py-2 font-black text-sm">
          {isAr ? 'سؤال ' : 'Question '}{answeredCount} / {storyQuestions.length}
        </span>
      </div>
      <div role="progressbar" aria-valuenow={Math.min(nextIndex, lines.length)}
        aria-valuemin={0} aria-valuemax={lines.length} aria-label={isAr ? 'تقدم الحكاية' : 'Story progress'}
        className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-sky-500 transition-[width] duration-300"
          style={{ width: (Math.min(nextIndex, lines.length) / lines.length * 100) + '%' }} />
      </div>
      <article className="rounded-[1.9rem] border-2 border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-950 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-black tracking-wide text-emerald-700 dark:text-emerald-300">
            {isAr ? 'حكاية مرسومة ويّا صقر' : 'AN ANIMATED STORY WITH SAQR'}
          </p>
          <p className="rounded-full bg-sky-100 dark:bg-sky-950/50 px-3 py-1.5 text-sm font-black text-sky-900 dark:text-sky-100">
            {isAr ? 'المشهد ' : 'Scene '}{displayLine + 1} / {lines.length}
          </p>
        </div>
        {!finished && <>
          <div className="overflow-hidden rounded-[1.4rem] border border-sky-100 dark:border-sky-900">
            <StorySceneArt storyId={stories[story].id} lineIndex={displayLine}
              animate={sceneAnimate} speaking={state === 'playing' && previewLine === null}
              mascotLabel={isAr ? 'صقر يحكي الحكاية' : 'Saqr narrating the story'}
              label={(isAr ? 'مشهد مرسوم من الحكاية: ' : 'Drawn story scene: ') + lines[displayLine]} />
          </div>
          <div aria-live="polite" className="rounded-[1.4rem] border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/20 p-5 sm:p-6 min-h-28 flex items-center">
            <p dir={isAr ? 'rtl' : 'ltr'} className={'font-black text-slate-900 dark:text-slate-100 ' +
              (large ? 'text-2xl sm:text-3xl leading-[2]' : 'text-xl sm:text-2xl leading-[1.9]')}>
              {renderWords(displayLine)}
            </p>
          </div>
          {/* Professional story controls: one big play/pause, hear the
              sentence, start over, and tappable progress dots to revisit
              any sentence. No previous/next scene buttons. */}
          <div className="rounded-[1.4rem] border border-emerald-200 dark:border-emerald-900 bg-emerald-50/80 dark:bg-slate-900/80 p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3" role="group"
              aria-label={isAr ? 'التحكم في الحكاية' : 'Story controls'}>
              {!question && (state === 'playing' ? (
                <button type="button" onClick={togglePause}
                  className="min-h-16 flex-1 sm:flex-none rounded-2xl bg-amber-500 hover:bg-amber-600 px-7 py-4 text-lg font-black text-slate-950 shadow-md focus-visible:outline-4 focus-visible:outline-sky-400">
                  {isAr ? '⏸ وقّف شوي' : '⏸ Pause'}
                </button>
              ) : state === 'paused' ? (
                <button type="button" onClick={togglePause}
                  className="min-h-16 flex-1 sm:flex-none rounded-2xl bg-emerald-700 hover:bg-emerald-800 px-7 py-4 text-lg font-black text-white shadow-md focus-visible:outline-4 focus-visible:outline-sky-400">
                  {isAr ? '▶ كمّل الحكاية' : '▶ Continue'}
                </button>
              ) : (
                <button type="button" onClick={() => play(nextIndex)}
                  className="min-h-16 flex-1 sm:flex-none rounded-2xl bg-emerald-700 hover:bg-emerald-800 px-7 py-4 text-lg font-black text-white shadow-md focus-visible:outline-4 focus-visible:outline-sky-400">
                  {isAr ? (nextIndex > 0 ? '▶ كمّل الحكاية' : '▶ اسمع الحكاية ويّا صقر') : (nextIndex > 0 ? '▶ Continue the story' : '▶ Listen with Saqr')}
                </button>
              ))}
              <button type="button" onClick={() => replayLine(displayLine)}
                className="min-h-16 flex-1 sm:flex-none rounded-2xl border-2 border-emerald-600 bg-white dark:bg-slate-800 px-5 py-3 text-base font-black text-emerald-900 dark:text-emerald-100 focus-visible:outline-4 focus-visible:outline-sky-400">
                {isAr ? '🔊 اسمع الجملة' : '🔊 Hear the sentence'}
              </button>
              {(nextIndex > 0 || previewLine !== null) && (
                <button type="button" onClick={resetProgress}
                  className="min-h-16 rounded-2xl border-2 border-amber-400 bg-amber-50 dark:bg-amber-950/30 px-5 py-3 text-base font-black text-amber-900 dark:text-amber-100 focus-visible:outline-4 focus-visible:outline-sky-400">
                  {isAr ? '↺ من الأول' : '↺ Start over'}
                </button>
              )}
              <label className="flex items-center gap-2 text-sm font-black text-slate-700 dark:text-slate-200">
                {isAr ? 'السرعة' : 'Speed'}
                <select aria-label={isAr ? 'سرعة التسجيل' : 'Recording speed'}
                  className="min-h-12 rounded-xl border border-emerald-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 text-slate-900 dark:text-white focus-visible:outline-4 focus-visible:outline-sky-400"
                  value={rate} onChange={e => changeRate(Number(e.target.value))}>
                  <option value={0.75}>{isAr ? 'بطيئة' : 'Slow'}</option>
                  <option value={0.9}>{isAr ? 'هادية' : 'Gentle'}</option>
                  <option value={1}>{isAr ? 'طبيعية' : 'Normal'}</option>
                  <option value={1.15}>{isAr ? 'أسرع' : 'Faster'}</option>
                </select>
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-1.5" role="group"
              aria-label={isAr ? 'جمل الحكاية: اضغط أي رقم عشان تشوف جملته' : 'Story sentences: tap a number to view it'}>
              {lines.map((_, i) => (
                <button key={i} type="button" onClick={() => setPreviewLine(i)}
                  aria-label={(isAr ? 'الجملة ' : 'Sentence ') + (i + 1)}
                  aria-current={displayLine === i ? 'true' : undefined}
                  className={'flex h-11 w-11 items-center justify-center rounded-full border-2 text-sm font-black transition-transform focus-visible:outline-4 focus-visible:outline-sky-400 ' +
                    (displayLine === i
                      ? 'border-emerald-700 bg-emerald-700 text-white scale-110'
                      : i < nextIndex
                        ? 'border-emerald-300 bg-emerald-100 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300')}>
                  {i + 1}
                </button>
              ))}
              {!question && (
                <button type="button" onClick={advanceWithoutVoice}
                  className="ms-auto min-h-11 rounded-xl px-3 py-2 text-sm font-black text-sky-800 underline decoration-2 underline-offset-4 dark:text-sky-200 focus-visible:outline-4 focus-visible:outline-sky-400">
                  {isAr ? 'أقرا جملة بروحي' : 'Read one myself'}
                </button>
              )}
            </div>
            {storyQuestions.some(q => q.afterLine === displayLine && !answeredRef.current.has(q.id)) && !question && (
              <p className="flex items-center gap-2 rounded-xl bg-amber-100 dark:bg-amber-950/40 px-4 py-2.5 text-sm font-black text-amber-950 dark:text-amber-100">
                <span aria-hidden="true" className="text-lg">🦅</span>
                {isAr ? 'عقب هالجملة بيوقف صقر ويسألك سؤال صغير، وبعدين نكمّل الحكاية.' :
                  'After this sentence Saqr will pause for a little question, then the story continues.'}
              </p>
            )}
            {previewLine !== null && previewLine !== nextIndex && state !== 'playing' && (
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                {isAr ? 'أنت تشوف جملة من الحكاية. اضغط «كمّل الحكاية» عشان تكمّل من مكانك.' :
                  'You are viewing one sentence. Tap “Continue the story” to carry on from your place.'}
              </p>
            )}
            {error && <p role="alert" className="font-bold text-rose-700 dark:text-rose-300">{error}</p>}
          </div>
        </>}
        <button type="button" onClick={() => setFullStory(value => !value)} aria-expanded={fullStory}
          className="min-h-11 rounded-xl border-2 border-slate-200 dark:border-slate-700 px-4 py-2.5 font-black text-sm text-emerald-800 dark:text-emerald-200 focus-visible:outline-4 focus-visible:outline-sky-400">
          {fullStory ? (isAr ? 'سكّر النص الكامل' : 'Hide full story') : (isAr ? 'شوف الحكاية كاملة' : 'Read the whole story')}
        </button>
        {fullStory && <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4" aria-label={isAr ? 'نص الحكاية الكامل' : 'Complete story'}>
          {lines.map((line, index) => <p key={index} className={'rounded-xl px-3 py-2 font-semibold ' +
            (large ? 'text-xl leading-[2]' : 'text-base sm:text-lg leading-[1.9]') +
            (currentLine === index ? ' bg-amber-200 text-slate-950 dark:bg-amber-300' : ' text-slate-700 dark:text-slate-200')}>
            {currentLine === index ? renderWords(index) : line}
          </p>)}
        </div>}
      </article>
    </section>

    {question && questionIntro && (
      <section ref={questionRef} tabIndex={-1} aria-live="polite"
        className="scroll-mt-24 rounded-[1.9rem] border-[3px] border-amber-300 dark:border-amber-700 bg-gradient-to-br from-amber-50 to-white dark:from-slate-900 dark:to-slate-950 p-6 sm:p-8 text-center space-y-4 shadow-md">
        <img src="/SAQR%20ENTER.png" alt="" aria-hidden="true" loading="lazy" decoding="async"
          className={'mx-auto h-36 w-auto object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,.25)] ' + (sceneAnimate ? 'saqr-mascot-idle' : '')} />
        <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          {isAr ? 'لحظة يا بطل! 🦅' : 'Wait, hero! 🦅'}
        </h3>
        <p className="mx-auto max-w-md text-lg font-bold leading-relaxed text-slate-700 dark:text-slate-200">
          {isAr ? 'عند صقر سؤال صغير عن اللي سمعناه. جاوب على راحتك، وعقبها نكمّل الحكاية على طول.' :
            'Saqr has a little question about what we heard. Answer at your own pace, then the story continues right away.'}
        </p>
        <button type="button" onClick={() => setQuestionIntro(false)}
          className="min-h-16 rounded-2xl bg-emerald-700 hover:bg-emerald-800 px-8 py-4 text-lg font-black text-white shadow-md focus-visible:outline-4 focus-visible:outline-sky-400">
          {isAr ? 'أنا جاهز، شوّفني السؤال ⭐' : 'I am ready, show me the question ⭐'}
        </button>
      </section>
    )}
    {question && !questionIntro && <section ref={questionRef} tabIndex={-1} aria-labelledby="saqr-reading-question" className="scroll-mt-24 rounded-[1.9rem] border-[3px] border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-slate-900 p-4 sm:p-7 space-y-5 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="rounded-full bg-amber-200 dark:bg-amber-800/50 px-4 py-2 text-amber-950 dark:text-amber-100 font-black text-sm">
          {isAr ? 'سؤال صغير من صقر 🦅' : 'A little question from Saqr 🦅'}
        </p>
        <p className="rounded-full border-2 border-sky-400 dark:border-sky-600 bg-white dark:bg-slate-800 px-4 py-2 text-sky-900 dark:text-sky-100 font-black text-sm">
          {question.level === 1
            ? (isAr ? 'سهل · أتذكّر' : 'Easy · Remember')
            : question.level === 2
              ? (isAr ? 'متوسط · أفهم' : 'Medium · Understand')
              : (isAr ? 'متقدّم · أفكّر' : 'Challenge · Think')}
        </p>
      </div>
      <h3 id="saqr-reading-question" className={'font-black text-center leading-[1.8] text-slate-900 dark:text-white ' + (large ? 'text-3xl' : 'text-2xl')}>
        {isAr ? question.promptAr : question.promptEn}
      </h3>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button"
          onClick={() => playRecordedQuiz([0, ...choiceOrder.map(optionIndex => optionIndex + 1)])}
          className="min-h-12 rounded-xl border-2 border-emerald-700 bg-emerald-800 px-5 py-3 text-white text-base font-black focus-visible:outline-4 focus-visible:outline-amber-500">
          {isAr ? 'اسمع السؤال والاختيارات' : 'Listen to the question and choices'}
        </button>
        <button type="button" onClick={() => playRecordedQuiz([0])}
          className="min-h-12 rounded-xl border-2 border-sky-500 bg-white dark:bg-slate-800 px-4 py-3 text-sky-900 dark:text-sky-100 font-black focus-visible:outline-4 focus-visible:outline-amber-500">
          {isAr ? 'اسمع السؤال مرة ثانية' : 'Replay question'}
        </button>
      </div>
      {quizAudioError && <p role="alert" className="text-center font-semibold text-amber-900 dark:text-amber-200">{quizAudioError}</p>}
      {support && <button type="button" onClick={replayStoryClue}
        className="min-h-12 w-full sm:w-auto rounded-xl border-2 border-sky-500 dark:border-sky-400 bg-white dark:bg-slate-800 px-5 py-3 text-base font-black text-sky-900 dark:text-sky-100 focus-visible:outline-4 focus-visible:outline-amber-500">
        {isAr ? 'اسمع جملة الحكاية مرة ثانية' : 'Replay a clue from the recorded story'}
      </button>}
      {clueError && <p role="alert" className="font-semibold text-amber-900 dark:text-amber-200">{clueError}</p>}
      <div className={'grid grid-cols-1 gap-3 ' + (choiceOrder.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3')}>
        {choiceOrder.map(optionIndex => {
          const item = question.options[optionIndex];
          const selected = choice === optionIndex;
          return <div key={optionIndex} className="flex flex-col gap-2">
            <button type="button" disabled={correct}
              aria-pressed={selected} onClick={() => chooseAnswer(optionIndex)}
              className={'w-full flex-1 min-h-[105px] rounded-[1.4rem] border-[3px] p-4 bg-white dark:bg-slate-950 flex items-center justify-center gap-3 sm:flex-col font-black leading-relaxed text-lg sm:text-xl transition-[transform,border-color] focus-visible:outline-4 focus-visible:outline-sky-400 ' +
                (selected ? (correct ? 'border-emerald-600 ring-2 ring-emerald-200' : 'border-amber-500') :
                  'border-slate-200 dark:border-slate-700 hover:border-sky-400 hover:-translate-y-0.5')}>
              {item.picture && <span className="h-20 w-24 sm:h-24 sm:w-32 shrink-0">
                <LearningPictureArt kind={item.picture} label={isAr ? item.ar : item.en} />
              </span>}
              <span className="text-center text-slate-900 dark:text-white">{isAr ? item.ar : item.en}</span>
            </button>
            <button type="button" onClick={() => playRecordedQuiz([optionIndex + 1])}
              aria-label={isAr ? 'اسمع هالاختيار' : 'Listen to this answer choice'}
              className="min-h-11 rounded-xl border-2 border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-slate-800 px-4 py-2 text-sm font-black text-sky-900 dark:text-sky-100 focus-visible:outline-4 focus-visible:outline-amber-500">
              {isAr ? 'اسمع الاختيار' : 'Listen to choice'}
            </button>
          </div>;
        })}
      </div>
      <div aria-live="polite" aria-atomic="true" className="min-h-14">
        {choice !== null && <div className={'rounded-xl p-4 text-start space-y-2 font-semibold text-base sm:text-lg ' +
          (correct ? 'bg-emerald-100 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100' :
            'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-200')}>
          {correct ? <>
            <p className="font-black">{isAr ? 'أحسنت يا بطل! ليش هالإجابة صح؟' : 'Well done! Why is this answer right?'}</p>
            <p>{isAr ? support?.explanationAr : support?.explanationEn}</p>
            {support && <blockquote className="border-s-4 border-emerald-600 dark:border-emerald-400 ps-3 leading-relaxed">
              <p className="text-xs sm:text-sm font-black mb-1">{isAr ? 'الدليل من الحكاية:' : 'Evidence from the story:'}</p>
              <p>{lines[support.evidenceLine]}</p>
            </blockquote>}
          </> : <>
            <p className="font-black">{isAr ? 'محاولة زينة، جرّب مرة ثانية.' : 'Good try. Have another go.'}</p>
            {support && <p><strong>{isAr ? 'تلميح: ' : 'Hint: '}</strong>{isAr ? support.hintAr : support.hintEn}</p>}
          </>}
        </div>}
      </div>
      {correct && <button type="button" onClick={() => { setQuestionId(null); setChoice(null); play(nextIndex); }}
        className="w-full min-h-14 rounded-2xl bg-emerald-700 hover:bg-emerald-800 px-6 py-4 font-black text-white text-lg focus-visible:outline-4 focus-visible:outline-sky-400">
        {isAr ? (nextIndex >= lines.length ? 'شوف إنجازك' : 'كمّل الحكاية ويّا صقر') :
          (nextIndex >= lines.length ? 'See your achievement' : 'Continue the story with Saqr')}
      </button>}
    </section>}

    {finished && <section aria-live="polite" className="rounded-[1.9rem] border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/20 p-6 sm:p-9 text-center space-y-4">
      <div className="mx-auto h-32 w-40"><LearningPictureArt kind={cover} label={isAr ? 'خلصت الحكاية' : 'Story complete'} /></div>
      <h3 className="text-2xl sm:text-3xl font-black">{isAr ? 'برافو يا بطل! خلصت مغامرتك ويّا صقر' : 'Hooray! You finished your Saqr adventure'}</h3>
      <p className="font-bold text-lg text-emerald-800 dark:text-emerald-200">
        {isAr ? 'جاوبت على ' : 'You answered '}{answeredCount}{isAr ? ' أسئلة من ' : ' of '}{storyQuestions.length}{isAr ? ' أسئلة.' : ' questions.'}
      </p>
      <div role="group" aria-label={isAr ? 'ملخص محاولتك الحين' : 'Current attempt summary'}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-start">
        <p className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-4 font-black text-emerald-900 dark:text-emerald-200">
          {isAr ? 'صح من أول مرة: ' : 'Correct on the first try: '}{firstTryCount} / {storyQuestions.length}
        </p>
        <p className="rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-900 p-4 font-black text-sky-900 dark:text-sky-200">
          {isAr ? 'أسئلة حاولت فيها مرة ثانية: ' : 'Questions needing another try: '}{hintedCount}
        </p>
      </div>
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
        {isAr ? 'هذي نتيجة محاولتك بس؛ ما تقيس مستوى القراية ولا الاحتياجات التعليمية.' :
          'This summarizes this attempt only. It does not assess reading level or educational needs.'}
      </p>
      <button type="button" onClick={resetProgress} className="min-h-14 rounded-2xl bg-emerald-700 text-white px-7 py-4 font-black text-lg focus-visible:outline-4 focus-visible:outline-sky-400 focus-visible:outline-offset-2">
        {isAr ? 'ألعب الحكاية مرة ثانية' : 'Play the story again'}
      </button>
    </section>}
  </div>;
}
