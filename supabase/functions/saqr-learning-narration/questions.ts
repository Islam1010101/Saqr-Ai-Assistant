// Approved, fictional classroom questions only. No pupil details or diagnoses.
// The same bank is used for visual activities and server-side narration.
export type LearningPicture = 'book' | 'sun' | 'tree' | 'apple' | 'house' | 'desk' | 'ball' | 'pencil';
export type StoryQuizOption = { ar: string; en: string; picture?: LearningPicture };
export type StoryQuizQuestion = {
  id: string; storyId: string; afterLine: number; level: 1|2|3;
  promptAr: string; promptEn: string; options: StoryQuizOption[]; correctIndex: number;
};
export const learningQuestions: StoryQuizQuestion[] = [
  {
    "id": "saqr-library-1",
    "storyId": "saqr-library",
    "afterLine": 1,
    "level": 1,
    "promptAr": "وين دخل صقر في الصباح؟",
    "promptEn": "Where did Saqr go in the morning?",
    "options": [
      {
        "ar": "المكتبة",
        "en": "The library",
        "picture": "book"
      },
      {
        "ar": "الملعب",
        "en": "The playground",
        "picture": "ball"
      },
      {
        "ar": "الحديقة",
        "en": "The garden",
        "picture": "tree"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "saqr-library-2",
    "storyId": "saqr-library",
    "afterLine": 3,
    "level": 1,
    "promptAr": "شو القصة اللي طلبها صقر؟",
    "promptEn": "What kind of story did Saqr ask for?",
    "options": [
      {
        "ar": "الربع والمساعدة",
        "en": "Friendship and helping"
      },
      {
        "ar": "السيارات السريعة",
        "en": "Fast cars"
      },
      {
        "ar": "رحلة البحر",
        "en": "A sea trip"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "saqr-library-3",
    "storyId": "saqr-library",
    "afterLine": 5,
    "level": 2,
    "promptAr": "ليش كان صقر يقرا الكتاب بهدوء؟",
    "promptEn": "Why did Saqr read the book slowly?",
    "options": [
      {
        "ar": "عشان يفهم الجمل زين",
        "en": "To understand every sentence"
      },
      {
        "ar": "عشان يخلص الكتاب بسرعة",
        "en": "To finish as fast as possible"
      },
      {
        "ar": "عشان يمنع غيره من القراية",
        "en": "To stop others from reading"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "saqr-library-4",
    "storyId": "saqr-library",
    "afterLine": 7,
    "level": 2,
    "promptAr": "ليش كان تصرف الولد في القصة حلو؟",
    "promptEn": "Why was the child's action in the story kind?",
    "options": [
      {
        "ar": "لأنه ساعد رفيجه يلقى الشنطة",
        "en": "He helped a friend find a lost bag"
      },
      {
        "ar": "لأنه خبّى شنطة رفيجه",
        "en": "He hid a friend's bag"
      },
      {
        "ar": "لأنه ما رضى يساعد رفيجه",
        "en": "He refused to help a friend"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "saqr-library-5",
    "storyId": "saqr-library",
    "afterLine": 9,
    "level": 3,
    "promptAr": "شو نتعلم من قصة صقر؟",
    "promptEn": "What can we learn from Saqr's story?",
    "options": [
      {
        "ar": "نساعد غيرنا",
        "en": "We help others"
      },
      {
        "ar": "نخرب الكتب",
        "en": "We damage books"
      },
      {
        "ar": "نخلي الأشياء مو مرتبة",
        "en": "We leave things messy"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "little-tree-1",
    "storyId": "little-tree",
    "afterLine": 1,
    "level": 1,
    "promptAr": "شو زرعت ليلى في الحديقة؟",
    "promptEn": "What did Layla plant in the garden?",
    "options": [
      {
        "ar": "بذرة صغيرة",
        "en": "A tiny seed",
        "picture": "tree"
      },
      {
        "ar": "كرة ملونة",
        "en": "A colorful ball",
        "picture": "ball"
      },
      {
        "ar": "كتاب",
        "en": "A book",
        "picture": "book"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "little-tree-2",
    "storyId": "little-tree",
    "afterLine": 3,
    "level": 1,
    "promptAr": "شو عطت ليلى البذرة؟",
    "promptEn": "What did Layla give the seed?",
    "options": [
      {
        "ar": "الماي",
        "en": "Water"
      },
      {
        "ar": "العصير",
        "en": "Juice"
      },
      {
        "ar": "الصبغ",
        "en": "Paint"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "little-tree-3",
    "storyId": "little-tree",
    "afterLine": 5,
    "level": 2,
    "promptAr": "شلون عرفت ليلى إن البذرة بدت تكبر؟",
    "promptEn": "How did Layla know the seed was beginning to grow?",
    "options": [
      {
        "ar": "طلعت ورقة خضرا صغيرة",
        "en": "A small green leaf appeared"
      },
      {
        "ar": "اختفت الحديقة",
        "en": "The garden disappeared"
      },
      {
        "ar": "صارت البذرة كرة",
        "en": "The seed turned into a ball"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "little-tree-4",
    "storyId": "little-tree",
    "afterLine": 7,
    "level": 2,
    "promptAr": "ليش ظلت ليلى تعتني بالنبتة؟",
    "promptEn": "Why did Layla keep caring for the plant?",
    "options": [
      {
        "ar": "عشان تساعدها تكبر",
        "en": "To help it grow"
      },
      {
        "ar": "عشان توديها البيت",
        "en": "To move it inside"
      },
      {
        "ar": "عشان تخليها تختفي",
        "en": "To make it disappear"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "little-tree-5",
    "storyId": "little-tree",
    "afterLine": 9,
    "level": 3,
    "promptAr": "ليش كان صبر ليلى وعنايتها بالشجرة مهمين؟",
    "promptEn": "Why were Layla's patience and care important?",
    "options": [
      {
        "ar": "لأنهما ساعدوا الشجرة تكبر وصارت مكان يرتاح فيه طير",
        "en": "They helped the tree grow and shelter a bird"
      },
      {
        "ar": "لأن الشجرة تكبر بدون ماي ولا عناية",
        "en": "Because trees need no water or care"
      },
      {
        "ar": "لأن الطير زرع الشجرة بدالها",
        "en": "Because the bird planted the tree for her"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "school-morning-1",
    "storyId": "school-morning",
    "afterLine": 1,
    "level": 1,
    "promptAr": "شو حط سالم في شنطته؟",
    "promptEn": "What did Salem put in his bag?",
    "options": [
      {
        "ar": "كتاب القراية",
        "en": "A reading book",
        "picture": "book"
      },
      {
        "ar": "كرة القدم",
        "en": "A football",
        "picture": "ball"
      },
      {
        "ar": "تفاحة فوق الشنطة",
        "en": "An apple on the bag",
        "picture": "apple"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "school-morning-2",
    "storyId": "school-morning",
    "afterLine": 3,
    "level": 1,
    "promptAr": "شو تريق سالم قبل ما يروح المدرسة؟",
    "promptEn": "What did Salem have before school?",
    "options": [
      {
        "ar": "الريوق والماي",
        "en": "Breakfast and water"
      },
      {
        "ar": "الحلاوة بس",
        "en": "Only sweets"
      },
      {
        "ar": "ما كل شي",
        "en": "Nothing"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "school-morning-3",
    "storyId": "school-morning",
    "afterLine": 5,
    "level": 2,
    "promptAr": "أي تصرف بيّن إن سالم جاهز يتعلم؟",
    "promptEn": "Which action showed Salem was ready to learn?",
    "options": [
      {
        "ar": "رتب أدواته على الطاولة",
        "en": "He organized his school supplies"
      },
      {
        "ar": "خلى أدواته في الممر",
        "en": "He left his supplies in the hallway"
      },
      {
        "ar": "بدا يركض في الفصل",
        "en": "He ran around the classroom"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "school-morning-4",
    "storyId": "school-morning",
    "afterLine": 7,
    "level": 2,
    "promptAr": "ليش رفع سالم إيده وقت المهمة؟",
    "promptEn": "Why did Salem raise his hand during the task?",
    "options": [
      {
        "ar": "عشان يطلب مساعدة المعلمة بهدوء",
        "en": "To ask his teacher for help calmly"
      },
      {
        "ar": "عشان ما يكمل المهمة",
        "en": "To avoid finishing his task"
      },
      {
        "ar": "عشان يشتت ربعه",
        "en": "To distract his classmates"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "school-morning-5",
    "storyId": "school-morning",
    "afterLine": 9,
    "level": 3,
    "promptAr": "ليش استانس سالم وحس بالفخر في آخر اليوم؟",
    "promptEn": "Why did Salem feel proud and happy at the end of the day?",
    "options": [
      {
        "ar": "لأنه نظم وقته وخلص مهامه بهدوء",
        "en": "He managed his time and completed tasks calmly"
      },
      {
        "ar": "لأنه خلى شغله بدون ما يكمله",
        "en": "He left his work unfinished"
      },
      {
        "ar": "لأنه نسى أدوات المدرسة",
        "en": "He forgot his school supplies"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "friendly-ball-1",
    "storyId": "friendly-ball",
    "afterLine": 1,
    "level": 1,
    "promptAr": "شو ياب راشد للملعب؟",
    "promptEn": "What did Rashid bring to the playground?",
    "options": [
      {
        "ar": "كرة ملونة",
        "en": "A colorful ball",
        "picture": "ball"
      },
      {
        "ar": "قلم",
        "en": "A pencil",
        "picture": "pencil"
      },
      {
        "ar": "كتاب",
        "en": "A book",
        "picture": "book"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "friendly-ball-2",
    "storyId": "friendly-ball",
    "afterLine": 3,
    "level": 1,
    "promptAr": "منو شاف راشد صوب الملعب؟",
    "promptEn": "Who did Rashid notice near the field?",
    "options": [
      {
        "ar": "طالب يديد",
        "en": "A new student"
      },
      {
        "ar": "قطو",
        "en": "A cat"
      },
      {
        "ar": "معلم شايل شنطة",
        "en": "A teacher with a bag"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "friendly-ball-3",
    "storyId": "friendly-ball",
    "afterLine": 5,
    "level": 2,
    "promptAr": "ليش ابتسم الطالب اليديد لما راح صوبه راشد؟",
    "promptEn": "Why did the new student smile when Rashid approached?",
    "options": [
      {
        "ar": "لأن راشد دعاه يلعب ويّا المجموعة",
        "en": "Rashid invited him to join the game"
      },
      {
        "ar": "لأن راشد طلب منه يروح",
        "en": "Rashid asked him to leave"
      },
      {
        "ar": "لأن اللعب خلص على طول",
        "en": "Playtime ended immediately"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "friendly-ball-4",
    "storyId": "friendly-ball",
    "afterLine": 7,
    "level": 2,
    "promptAr": "ليش اتفقوا الربع يلعبون بالدور؟",
    "promptEn": "Why did the friends agree to take turns?",
    "options": [
      {
        "ar": "عشان كل ولد يحصل فرصة يشارك",
        "en": "So every child could take part"
      },
      {
        "ar": "عشان راشد يخلي الكرة عنده دايماً",
        "en": "So Rashid could keep the ball"
      },
      {
        "ar": "عشان الطالب اليديد ما يلعب",
        "en": "So the new student would not play"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "friendly-ball-5",
    "storyId": "friendly-ball",
    "afterLine": 9,
    "level": 3,
    "promptAr": "شو تعلم راشد؟",
    "promptEn": "What did Rashid learn?",
    "options": [
      {
        "ar": "الدعوة الطيبة تخلي غيرنا يحسون إنهم مرحب فيهم",
        "en": "A kind invitation makes others welcome"
      },
      {
        "ar": "نمنع غيرنا من اللعب",
        "en": "Keep others out of games"
      },
      {
        "ar": "ننسى ربعنا",
        "en": "Forget friends"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "rainy-day-1",
    "storyId": "rainy-day",
    "afterLine": 1,
    "level": 1,
    "promptAr": "شو شاف صقر يدخل من دريشته؟",
    "promptEn": "What did Saqr see coming through his window?",
    "options": [
      {
        "ar": "نور الشمس",
        "en": "Sunlight"
      },
      {
        "ar": "قطرات المطر",
        "en": "Raindrops"
      },
      {
        "ar": "أوراق الشجر",
        "en": "Tree leaves"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "rainy-day-2",
    "storyId": "rainy-day",
    "afterLine": 3,
    "level": 1,
    "promptAr": "وين دور صقر جواب لسؤاله؟",
    "promptEn": "Where did Saqr search for an answer?",
    "options": [
      {
        "ar": "مكتبة المدرسة",
        "en": "The school library"
      },
      {
        "ar": "الملعب",
        "en": "The playground"
      },
      {
        "ar": "غرفة الرياضة",
        "en": "The gym"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "rainy-day-3",
    "storyId": "rainy-day",
    "afterLine": 5,
    "level": 2,
    "promptAr": "شو يصير لما تدور الأرض حول نفسها؟",
    "promptEn": "What does Earth's rotation cause?",
    "options": [
      {
        "ar": "يي الليل والنهار",
        "en": "Day and night"
      },
      {
        "ar": "توقف الشمس",
        "en": "The Sun to stop"
      },
      {
        "ar": "تختفي الكواكب",
        "en": "Planets to disappear"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "rainy-day-4",
    "storyId": "rainy-day",
    "afterLine": 7,
    "level": 2,
    "promptAr": "شلون ساعد رسم صقر ربعه يتعلمون؟",
    "promptEn": "How did Saqr's drawing help his friends learn?",
    "options": [
      {
        "ar": "وضّح فكرة الشمس والأرض وشرحها لهم",
        "en": "It showed the Sun and Earth and he explained the idea"
      },
      {
        "ar": "خبّى الكتاب عن ربعه",
        "en": "He hid the book from his friends"
      },
      {
        "ar": "منعهم يسألون",
        "en": "It stopped them from asking questions"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "rainy-day-5",
    "storyId": "rainy-day",
    "afterLine": 9,
    "level": 3,
    "promptAr": "ليش كان صقر وربعه متحمسين يدورون أسرار ثانية في الكون؟",
    "promptEn": "Why were Saqr and his friends excited to explore more of the universe?",
    "options": [
      {
        "ar": "لأن فضولهم شجعهم يسألون أسئلة يديدة ويتعلمون",
        "en": "Their curiosity inspired more questions and learning"
      },
      {
        "ar": "لأنهم قرروا يوقفون القراية",
        "en": "They decided to stop reading"
      },
      {
        "ar": "لأنهم ظنوا ما في شي يديد يتعلمونه",
        "en": "They thought nothing new could be learned"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "my-small-project-1",
    "storyId": "my-small-project",
    "afterLine": 1,
    "level": 1,
    "promptAr": "وين شاف صقر صورة السفينة الخشب؟",
    "promptEn": "Where did Saqr see the picture of a wooden boat?",
    "options": [
      {
        "ar": "في جناح التراث بالمكتبة",
        "en": "In the library heritage corner"
      },
      {
        "ar": "في الملعب",
        "en": "On the playground"
      },
      {
        "ar": "في باص المدرسة",
        "en": "On the school bus"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "my-small-project-2",
    "storyId": "my-small-project",
    "afterLine": 3,
    "level": 1,
    "promptAr": "ليش كان بعض أهل الإمارات يروحون البحر؟",
    "promptEn": "Why did some people in the UAE go to sea?",
    "options": [
      {
        "ar": "عشان يصيدون ويدورون اللؤلؤ",
        "en": "To fish and search for pearls"
      },
      {
        "ar": "عشان يجمعون الكتب",
        "en": "To collect books"
      },
      {
        "ar": "عشان يلعبون كرة",
        "en": "To play football"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "my-small-project-3",
    "storyId": "my-small-project",
    "afterLine": 5,
    "level": 2,
    "promptAr": "شو القيم اللي تعلمها صقر عن الغواصين؟",
    "promptEn": "What did Saqr learn about the divers?",
    "options": [
      {
        "ar": "الشجاعة والتعاون",
        "en": "Courage and teamwork"
      },
      {
        "ar": "الكسل والخوف",
        "en": "Laziness and fear"
      },
      {
        "ar": "نسيان الربع",
        "en": "Forgetting friends"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "my-small-project-4",
    "storyId": "my-small-project",
    "afterLine": 7,
    "level": 2,
    "promptAr": "شو كان يبغي صقر يوضح بالكلمات اللي كتبها تحت رسم السفينة؟",
    "promptEn": "What did Saqr want to show with the words under his boat drawing?",
    "options": [
      {
        "ar": "قيم الغواصين مثل الشجاعة والتعاون والعزيمة",
        "en": "The divers' values: courage, teamwork, determination"
      },
      {
        "ar": "أسماء ربعه في الفصل",
        "en": "The names of his classmates"
      },
      {
        "ar": "ألوان موج البحر",
        "en": "The colors of the sea waves"
      }
    ],
    "correctIndex": 0
  },
  {
    "id": "my-small-project-5",
    "storyId": "my-small-project",
    "afterLine": 9,
    "level": 3,
    "promptAr": "ليش تساعدنا قراية قصص الغوص واللؤلؤ نفهم وطننا؟",
    "promptEn": "Why can reading stories of pearl diving help us understand our country?",
    "options": [
      {
        "ar": "لأنها تعرفنا على شغل أهل الإمارات وقيمهم في الماضي",
        "en": "They teach us about UAE history, work, and values"
      },
      {
        "ar": "لأنها تخلينا ننسى تاريخنا",
        "en": "They help us forget our history"
      },
      {
        "ar": "لأنها تقول إن التعاون مو مهم",
        "en": "They show teamwork was unimportant"
      }
    ],
    "correctIndex": 0
  }
];
