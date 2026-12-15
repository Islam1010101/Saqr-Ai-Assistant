/**
 * Human-authored, bilingual comprehension scaffolds.
 * These explanations quote evidence from the existing approved story text;
 * the story narrations, question prompts, and answer keys are unchanged.
 */
export type ReadingQuestionSupport = {
  evidenceLine: number;
  hintAr: string;
  hintEn: string;
  explanationAr: string;
  explanationEn: string;
};

export const questionSupport: Record<string, ReadingQuestionSupport> = {
  "saqr-library-1": {
    "evidenceLine": 0,
    "hintAr": "فكر في المكان اللي تترتب فيه الكتب على الرفوف.",
    "hintEn": "Think of the place where books are kept on shelves.",
    "explanationAr": "دخل صقر المكتبة، وهي المكان اللي بدت فيه أحداث القصة.",
    "explanationEn": "Saqr entered the library, where the story began."
  },
  "saqr-library-2": {
    "evidenceLine": 2,
    "hintAr": "تذكر نوع الحكاية اللي طلبها صقر من أمين المكتبة.",
    "hintEn": "Remember the kind of story Saqr asked the librarian to find.",
    "explanationAr": "طلب صقر قصة عن الربع ومساعدة غيره، مو عن موضوع ثاني.",
    "explanationEn": "Saqr specifically asked for a story about friendship and helping others."
  },
  "saqr-library-3": {
    "evidenceLine": 5,
    "hintAr": "فكر: شو فايدة القراية بدون عجلة؟",
    "hintEn": "Think: why might someone read without rushing?",
    "explanationAr": "قرا صقر شوي شوي لأنه كان يبغي يفهم كل جملة، مو بس يخلص الكتاب.",
    "explanationEn": "Saqr read slowly to understand every sentence, not just to finish quickly."
  },
  "saqr-library-4": {
    "evidenceLine": 6,
    "hintAr": "تذكر شو سوّى الولد لما ضاعت شنطة رفيجه.",
    "hintEn": "Recall what the child did when a friend lost a school bag.",
    "explanationAr": "كان تصرفه حلو لأنه ساعد رفيجه يلقى الشنطة الضايعة.",
    "explanationEn": "The action was kind because the child helped a friend find a lost bag."
  },
  "saqr-library-5": {
    "evidenceLine": 9,
    "hintAr": "شو التصرف الحلو اللي عجب صقر وكان يبغي يسوي مثله؟",
    "hintEn": "Which kind action did Saqr admire and want to copy?",
    "explanationAr": "تبين القصة إن مساعدة غيرنا قيمة نقدر نسويها ويّا ربعنا.",
    "explanationEn": "The story shows that helping others is a useful lesson we can practice."
  },
  "little-tree-1": {
    "evidenceLine": 0,
    "hintAr": "شو أول شي حطته ليلى داخل التراب؟",
    "hintEn": "What did Layla first place in the soil?",
    "explanationAr": "بدت ليلى بزراعة بذرة صغيرة في حديقة المدرسة.",
    "explanationEn": "Layla began by planting a tiny seed in the school garden."
  },
  "little-tree-2": {
    "evidenceLine": 2,
    "hintAr": "شو يابت ليلى في الكوب؟",
    "hintEn": "What did Layla bring in the cup?",
    "explanationAr": "سقت ليلى البذرة بالماي عشان تعتني فيها عقب ما زرعتها.",
    "explanationEn": "Layla gave the seed water to care for it after planting."
  },
  "little-tree-3": {
    "evidenceLine": 4,
    "hintAr": "شوف شو طلع فوق التراب عقب كم يوم.",
    "hintEn": "Notice what appeared above the soil after several days.",
    "explanationAr": "طلوع الورقة الخضرا الصغيرة كان علامة إن البذرة بدت تكبر.",
    "explanationEn": "The small green leaf showed that the seed had started to grow."
  },
  "little-tree-4": {
    "evidenceLine": 6,
    "hintAr": "شو تبغي النبتة خلال الأيام والأسابيع؟",
    "hintEn": "What does a plant need over days and weeks?",
    "explanationAr": "ظلت ليلى تسقي النبتة وتعتني فيها لأن النمو يبغي وقت وعناية.",
    "explanationEn": "Layla kept watering and caring for the plant because growing takes time and care."
  },
  "little-tree-5": {
    "evidenceLine": 9,
    "hintAr": "فكر في نتيجة العناية بالشجرة مع الوقت.",
    "hintEn": "Think about what happened after the tree received care over time.",
    "explanationAr": "الصبر والعناية ساعدوا الشجرة تكبر، لين قدر طير يرتاح على غصنها.",
    "explanationEn": "Patience and care helped the tree grow until a bird could rest on a branch."
  },
  "school-morning-1": {
    "evidenceLine": 2,
    "hintAr": "تذكر واحد من الأشياء اللي شافها سالم قبل ما يروح المدرسة.",
    "hintEn": "Remember an item Salem packed before school.",
    "explanationAr": "حط سالم كتاب القراية في الشنطة ويّا دفتره وقلمه.",
    "explanationEn": "Salem packed his reading book along with his notebook and pencil."
  },
  "school-morning-2": {
    "evidenceLine": 3,
    "hintAr": "فكر شو سوّى سالم عشان يبدا يومه جاهز.",
    "hintEn": "Think about what Salem did to get ready for his day.",
    "explanationAr": "تريق سالم وشرب الماي قبل ما يروح المدرسة.",
    "explanationEn": "Salem ate breakfast and drank water before going to school."
  },
  "school-morning-3": {
    "evidenceLine": 5,
    "hintAr": "شوف شلون جهز سالم مكانه لما دخل الفصل.",
    "hintEn": "Notice how Salem prepared his space when he entered class.",
    "explanationAr": "ترتيب الأدوات على الطاولة بيّن إن سالم جاهز يبدا ويتعلم.",
    "explanationEn": "Putting his supplies neatly on the desk showed that Salem was ready to learn."
  },
  "school-morning-4": {
    "evidenceLine": 7,
    "hintAr": "شو يسوي الطالب لما يحتاج مساعدة المعلم؟",
    "hintEn": "What can a student do when they need the teacher's help?",
    "explanationAr": "رفع سالم إيده وطلب المساعدة بهدوء بدال ما يوقف بدون ما يسأل.",
    "explanationEn": "Salem raised his hand and asked for help calmly instead of giving up."
  },
  "school-morning-5": {
    "evidenceLine": 9,
    "hintAr": "فكر شلون ساعد التنظيم سالم يخلص يومه.",
    "hintEn": "Think about how being organized helped Salem finish his day.",
    "explanationAr": "حس سالم بالفخر لأنه خلص شغله بترتيب وهدوء.",
    "explanationEn": "Salem felt proud because he completed his work calmly and stayed organized."
  },
  "friendly-ball-1": {
    "evidenceLine": 0,
    "hintAr": "شو الشي اللي يابه راشد للساحة؟",
    "hintEn": "What did Rashid carry into the playground?",
    "explanationAr": "يا راشد ساحة المدرسة وشايل كرة ملونة.",
    "explanationEn": "Rashid arrived at the playground with a colorful ball."
  },
  "friendly-ball-2": {
    "evidenceLine": 1,
    "hintAr": "منو كان واقف بروحه صوب الملعب؟",
    "hintEn": "Who was standing alone near the field?",
    "explanationAr": "شاف راشد طالب يديد واقف بروحه، فراح صوبه.",
    "explanationEn": "Rashid noticed a new student standing alone and went over to him."
  },
  "friendly-ball-3": {
    "evidenceLine": 2,
    "hintAr": "تذكر الكلمات الحلوة اللي قالها راشد للطالب اليديد.",
    "hintEn": "Recall the friendly words Rashid said to the new student.",
    "explanationAr": "ابتسم الطالب لأن راشد دعاه يلعب ويّاهم، فحس إنه مرحب فيه.",
    "explanationEn": "The new student smiled because Rashid invited him to play and feel welcome."
  },
  "friendly-ball-4": {
    "evidenceLine": 4,
    "hintAr": "شلون نخلي اللعب عادل لكل الأولاد؟",
    "hintEn": "How can children make a game fair for everyone?",
    "explanationAr": "اللعب بالدور عطى كل ولد فرصة يشارك، بدال ما يبقى أحد برا اللعب.",
    "explanationEn": "Taking turns gave each child a chance to join instead of leaving someone out."
  },
  "friendly-ball-5": {
    "evidenceLine": 9,
    "hintAr": "شلون حس الطالب لما دعاه راشد يلعب؟",
    "hintEn": "How did the new student feel after Rashid invited him to play?",
    "explanationAr": "دعوة راشد الطيبة ساعدت الطالب اليديد يحس إنه مرحب فيه.",
    "explanationEn": "Rashid's kind invitation helped the new student feel welcome."
  },
  "rainy-day-1": {
    "evidenceLine": 0,
    "hintAr": "شو نوّر غرفة صقر في الصباح؟",
    "hintEn": "What made Saqr's room bright in the morning?",
    "explanationAr": "شاف صقر نور الشمس يدخل من دريشته لما قام.",
    "explanationEn": "Saqr saw sunlight coming through his window when he woke up."
  },
  "rainy-day-2": {
    "evidenceLine": 2,
    "hintAr": "وين راح صقر عشان يلقى كتاب يشرح سؤاله؟",
    "hintEn": "Where did Saqr go to find a book that explained his question?",
    "explanationAr": "راح صقر مكتبة المدرسة عشان يدور الجواب.",
    "explanationEn": "Saqr went to the school library to look for an answer."
  },
  "rainy-day-3": {
    "evidenceLine": 4,
    "hintAr": "فكر شو يصير لما تدور الأرض حول نفسها.",
    "hintEn": "Think about what happens as Earth turns on its axis.",
    "explanationAr": "دوران الأرض حول نفسها يخلي الليل والنهار ييون واحد عقب الثاني.",
    "explanationEn": "Earth's rotation on its axis causes day and night."
  },
  "rainy-day-4": {
    "evidenceLine": 6,
    "hintAr": "شلون يقدر الرسم يساعدنا نشرح فكرة علمية؟",
    "hintEn": "How might a drawing help explain a science idea?",
    "explanationAr": "استخدم صقر رسم الشمس والأرض وعقب شرح الصورة، فقرّب الفكرة لربعه.",
    "explanationEn": "Saqr drew the Sun and Earth and explained the picture to help his friends understand."
  },
  "rainy-day-5": {
    "evidenceLine": 9,
    "hintAr": "ليش نسأل أسئلة يديدة عقب ما نتعلم شي؟",
    "hintEn": "Why might learning something lead us to ask more questions?",
    "explanationAr": "فضول صقر وربعه شجعهم يكملون البحث ويتعلمون أشياء يديدة.",
    "explanationEn": "Saqr and his friends were curious, so they wanted to keep exploring and learning."
  },
  "my-small-project-1": {
    "evidenceLine": 1,
    "hintAr": "في أي جزء من المكتبة شاف صقر صورة السفينة الخشب؟",
    "hintEn": "Which part of the library had the picture of a wooden boat?",
    "explanationAr": "شاف صقر صورة السفينة في جناح التراث بمكتبة المدرسة.",
    "explanationEn": "Saqr saw the wooden boat picture in the library's heritage corner."
  },
  "my-small-project-2": {
    "evidenceLine": 3,
    "hintAr": "شو الشغل اللي كانوا يسوونه أهل البحر في الماضي؟",
    "hintEn": "What jobs did people do at sea in the past?",
    "explanationAr": "كان بعض أهل الإمارات يروحون البحر عشان يصيدون ويدورون اللؤلؤ.",
    "explanationEn": "Some people in the UAE sailed to fish and search for pearls."
  },
  "my-small-project-3": {
    "evidenceLine": 5,
    "hintAr": "تذكر شلون تعاملوا الغواصين ويّا الشغل الصعب ويّا بعض.",
    "hintEn": "Remember how the divers approached difficult work together.",
    "explanationAr": "بيّنت حكايات الغواصين الشجاعة والتعاون ومساعدتهم لبعضهم بعض.",
    "explanationEn": "The divers showed courage and teamwork by helping one another."
  },
  "my-small-project-4": {
    "evidenceLine": 7,
    "hintAr": "شوف الكلمات الثلاث اللي كتبها صقر تحت رسمته.",
    "hintEn": "Think about the three words Saqr wrote under his drawing.",
    "explanationAr": "كتب صقر شجاعة وتعاون وعزيمة لأنها قيم تعلمها من تراث الغوص.",
    "explanationEn": "Saqr wrote courage, teamwork, and determination because these were values he learned from pearl diving."
  },
  "my-small-project-5": {
    "evidenceLine": 9,
    "hintAr": "شو نتعلم عن وطننا لما نقرا قصص أهل البحر؟",
    "hintEn": "What can stories about people at sea teach us about our country?",
    "explanationAr": "قراية التراث تعرفنا على حياة أهل الإمارات وشغلهم وقيمهم في الماضي.",
    "explanationEn": "Reading about heritage helps us understand UAE people's past lives, work, and values."
  }
};
