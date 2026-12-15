import React from 'react';

// Animated drawn scenes for the «اقرأ معي» stories in صقر يساعدني.
// Pure inline SVG (no media files): each of the 10 sentences of every story
// has one scene, shown in sync with the approved recorded narration.
// Characters keep the same look across scenes. Motion is gentle and is
// fully disabled when `animate` is false (quiet mode / reduced motion).

export type SceneBg = 'library' | 'garden' | 'home' | 'classroom' | 'playground' | 'sea' | 'space' | 'heritage';
export type SceneChar = 'saqr' | 'girl' | 'boy' | 'boy2' | 'teacher' | 'librarian' | 'friend';
export type SceneProp =
  | 'book' | 'bookBlue' | 'bookOpen' | 'shelf' | 'chair' | 'bag' | 'heart' | 'star'
  | 'seed' | 'soil' | 'sprout' | 'treeSmall' | 'treeBig' | 'water' | 'bird'
  | 'breakfast' | 'pencil' | 'deskItems' | 'ball' | 'goal' | 'sun' | 'earth'
  | 'drawing' | 'boat' | 'pearl' | 'question' | 'idea' | 'steps' | 'flag';

export type StoryScene = { bg: SceneBg; chars: SceneChar[]; props: SceneProp[] };

// Saqr's presence follows the text and dialogue, never a uniform narrator
// pasted into every scene holding a book. He appears only when he is in the
// event or addressing the student, in a pose/motion matching the action,
// and he is absent from scenes (and whole stories) where he has no place:
// Layla's tree, Salem's morning, and Rashid's ball are told without him.
// Poses reuse the site's existing Saqr assets; no new media is added.
export type SaqrPose = 'enter' | 'reaching' | 'helping' | 'reading' | 'teacher' | 'creative' | 'search' | 'flag' | 'avatar';
export type SaqrMotion = 'walk' | 'wave' | 'point' | 'think' | 'draw' | 'search' | 'celebrate' | 'talk' | 'read' | 'flag';
export type SaqrPresence = { pose: SaqrPose; motion: SaqrMotion; side: 'start' | 'end' | 'center'; size: 'lg' | 'md' | 'sm' };
export const saqrPoseAssets: Record<SaqrPose, string> = {
  enter: '/SAQR%20ENTER.png',
  reaching: '/Saqr%20Reaching.png',
  helping: '/Saqr%20Hellping.png',
  reading: '/Saqr%20Reading.png',
  teacher: '/Saqr%20Teacher.png',
  creative: '/Saqr%20Creative.png',
  search: '/Saqr%20Challenges.png',
  flag: '/Saqr%20Flag.png',
  avatar: '/saqr-avatar.png',
};
const P = (pose: SaqrPose, motion: SaqrMotion, side: SaqrPresence['side'], size: SaqrPresence['size']): SaqrPresence =>
  ({ pose, motion, side, size });
export const saqrPresence: Record<string, (SaqrPresence | null)[]> = {
  'saqr-library': [
    P('enter', 'walk', 'start', 'lg'),       // enters the library excited
    null,                                     // the shelves alone
    P('avatar', 'talk', 'end', 'md'),         // asks the librarian
    P('reaching', 'point', 'end', 'lg'),      // guided to the story shelf
    P('reading', 'read', 'start', 'md'),      // sits with the blue book
    P('reading', 'read', 'end', 'lg'),        // opens the first page
    null,                                     // the boy and friend inside the book
    P('avatar', 'think', 'start', 'md'),      // thinks how to help his friends
    P('reaching', 'point', 'end', 'md'),      // returns the book, thanks
    P('enter', 'celebrate', 'center', 'lg'),  // smiling closing line
  ],
  'little-tree': [null, null, null, null, null, null, null, null, null, null],
  'school-morning': [null, null, null, null, null, null, null, null, null, null],
  'friendly-ball': [null, null, null, null, null, null, null, null, null, null],
  'rainy-day': [
    P('avatar', 'think', 'end', 'md'),        // wakes, sunlight at the window
    P('avatar', 'think', 'start', 'lg'),      // wonders why the sun rises
    P('enter', 'walk', 'start', 'lg'),        // goes to the library
    P('search', 'search', 'end', 'lg'),       // finds the sun/Earth book
    P('teacher', 'point', 'end', 'md'),       // Earth spins: day and night
    P('search', 'search', 'start', 'md'),     // studies the Earth picture
    P('creative', 'draw', 'end', 'lg'),       // draws sun and Earth
    P('teacher', 'point', 'start', 'lg'),     // explains to his friends
    P('helping', 'talk', 'end', 'lg'),        // friends explore together
    P('enter', 'celebrate', 'center', 'lg'),  // closing line
  ],
  'my-small-project': [
    P('enter', 'walk', 'start', 'lg'),        // visits the heritage corner
    null,                                     // the wooden boat at sea
    P('avatar', 'talk', 'end', 'md'),         // asks the librarian
    null,                                     // pearl divers at sea
    P('search', 'search', 'start', 'lg'),     // opens the diving book
    null,                                     // the divers helping each other
    P('avatar', 'think', 'end', 'md'),        // has his idea
    P('creative', 'draw', 'start', 'lg'),     // draws the boat and words
    P('teacher', 'point', 'end', 'lg'),       // presents to the class
    P('flag', 'flag', 'center', 'lg'),        // homeland closing line
  ],
};

// One scene per sentence, in story order. Texts live in stories.ts and are
// unchanged; this only describes what is drawn while each sentence plays.
export const storyScenes: Record<string, StoryScene[]> = {
  'saqr-library': [
    { bg: 'library', chars: ['saqr'], props: ['star'] },
    { bg: 'library', chars: [], props: ['shelf'] },
    { bg: 'library', chars: ['saqr', 'librarian'], props: ['question'] },
    { bg: 'library', chars: ['librarian', 'saqr'], props: ['shelf'] },
    { bg: 'library', chars: ['saqr'], props: ['chair', 'bookBlue'] },
    { bg: 'library', chars: ['saqr'], props: ['bookOpen'] },
    { bg: 'library', chars: ['boy', 'friend'], props: ['bag', 'heart'] },
    { bg: 'library', chars: ['saqr'], props: ['heart', 'idea'] },
    { bg: 'library', chars: ['saqr', 'librarian'], props: ['book'] },
    { bg: 'library', chars: ['saqr'], props: ['book', 'star'] },
  ],
  'little-tree': [
    { bg: 'garden', chars: ['girl', 'teacher'], props: ['seed', 'soil'] },
    { bg: 'garden', chars: ['girl'], props: ['soil', 'seed'] },
    { bg: 'garden', chars: ['girl'], props: ['water', 'soil'] },
    { bg: 'garden', chars: ['girl'], props: ['sun', 'soil'] },
    { bg: 'garden', chars: ['girl'], props: ['sprout'] },
    { bg: 'garden', chars: ['girl'], props: ['sprout', 'heart'] },
    { bg: 'garden', chars: ['girl'], props: ['water', 'sprout'] },
    { bg: 'garden', chars: ['girl'], props: ['treeSmall'] },
    { bg: 'garden', chars: [], props: ['treeBig', 'bird'] },
    { bg: 'garden', chars: ['girl'], props: ['treeBig', 'heart'] },
  ],
  'school-morning': [
    { bg: 'home', chars: ['boy'], props: ['sun'] },
    { bg: 'home', chars: ['boy'], props: ['bag'] },
    { bg: 'home', chars: ['boy'], props: ['bag', 'book', 'pencil'] },
    { bg: 'home', chars: ['boy'], props: ['breakfast', 'water'] },
    { bg: 'classroom', chars: ['boy', 'teacher'], props: ['heart'] },
    { bg: 'classroom', chars: ['boy'], props: ['deskItems'] },
    { bg: 'classroom', chars: ['boy'], props: ['steps', 'pencil'] },
    { bg: 'classroom', chars: ['boy', 'teacher'], props: ['question'] },
    { bg: 'classroom', chars: ['boy'], props: ['bag', 'pencil'] },
    { bg: 'classroom', chars: ['boy'], props: ['star', 'heart'] },
  ],
  'friendly-ball': [
    { bg: 'playground', chars: ['boy'], props: ['ball'] },
    { bg: 'playground', chars: ['boy2'], props: ['goal'] },
    { bg: 'playground', chars: ['boy', 'boy2'], props: ['ball', 'heart'] },
    { bg: 'playground', chars: ['boy2', 'boy'], props: ['ball'] },
    { bg: 'playground', chars: ['boy', 'boy2', 'friend'], props: ['ball'] },
    { bg: 'playground', chars: ['boy2'], props: ['ball', 'goal'] },
    { bg: 'playground', chars: ['boy', 'boy2', 'friend'], props: ['star', 'heart'] },
    { bg: 'playground', chars: ['boy'], props: ['ball'] },
    { bg: 'playground', chars: ['boy', 'boy2'], props: ['heart'] },
    { bg: 'playground', chars: ['boy', 'boy2', 'friend'], props: ['heart', 'ball'] },
  ],
  'rainy-day': [
    { bg: 'home', chars: ['saqr'], props: ['sun'] },
    { bg: 'home', chars: ['saqr'], props: ['question', 'sun'] },
    { bg: 'library', chars: ['saqr'], props: ['shelf'] },
    { bg: 'library', chars: ['saqr'], props: ['book', 'sun', 'earth'] },
    { bg: 'space', chars: ['saqr'], props: ['earth', 'sun'] },
    { bg: 'space', chars: ['saqr'], props: ['earth'] },
    { bg: 'library', chars: ['saqr'], props: ['drawing', 'sun'] },
    { bg: 'classroom', chars: ['saqr', 'friend'], props: ['drawing'] },
    { bg: 'space', chars: ['saqr', 'friend'], props: ['star', 'earth'] },
    { bg: 'library', chars: ['saqr'], props: ['sun', 'star'] },
  ],
  'my-small-project': [
    { bg: 'heritage', chars: ['saqr'], props: ['boat'] },
    { bg: 'sea', chars: [], props: ['boat'] },
    { bg: 'heritage', chars: ['saqr', 'librarian'], props: ['question', 'boat'] },
    { bg: 'sea', chars: [], props: ['boat', 'pearl'] },
    { bg: 'library', chars: ['saqr'], props: ['bookOpen', 'pearl'] },
    { bg: 'sea', chars: [], props: ['boat', 'heart'] },
    { bg: 'library', chars: ['saqr'], props: ['idea', 'boat'] },
    { bg: 'library', chars: ['saqr'], props: ['drawing', 'boat'] },
    { bg: 'classroom', chars: ['saqr', 'friend'], props: ['drawing'] },
    { bg: 'heritage', chars: ['saqr'], props: ['flag', 'heart'] },
  ],
};

const charX = [118, 252, 318];
const propPos: Record<string, [number, number, number]> = {
  // [x, y, scale] slots inside the 400x250 stage
  book: [200, 168, 1], bookBlue: [212, 160, 1], bookOpen: [200, 162, 1.25],
  shelf: [200, 118, 1.5], chair: [150, 176, 1], bag: [238, 186, 1],
  heart: [200, 66, 1], star: [322, 58, 1], seed: [210, 196, 1], soil: [212, 204, 1.2],
  sprout: [222, 178, 1.1], treeSmall: [238, 150, 1], treeBig: [238, 128, 1.25],
  water: [176, 150, 1], bird: [268, 92, 1], breakfast: [216, 176, 1],
  pencil: [262, 168, 1], deskItems: [210, 178, 1.1], ball: [212, 196, 1],
  goal: [318, 150, 1.1], sun: [330, 56, 1], earth: [262, 104, 1.15],
  drawing: [222, 150, 1.1], boat: [216, 150, 1.2], pearl: [286, 186, 1],
  question: [196, 58, 1], idea: [196, 56, 1], steps: [252, 120, 1], flag: [292, 96, 1],
};

function Background({ bg }: { bg: SceneBg }) {
  const sky = bg === 'space' ? '#1E2A5A' : bg === 'sea' ? '#BDEBFF' : '#DFF3FF';
  return (
    <g>
      <rect width="400" height="250" fill={sky} />
      {bg === 'space' && (
        <g fill="#FFE9A8">
          {[[30, 34], [86, 66], [150, 26], [228, 48], [310, 30], [366, 78], [52, 118], [356, 140]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 ? 2.4 : 3.4} className="saqr-twinkle" style={{ animationDelay: `${i * 0.35}s` }} />
          ))}
        </g>
      )}
      {(bg === 'library' || bg === 'heritage' || bg === 'classroom' || bg === 'home') && (
        <g>
          <rect width="400" height="196" fill={bg === 'classroom' ? '#FFF3D6' : bg === 'home' ? '#FFE9D2' : '#F3E5CF'} />
          <rect y="196" width="400" height="54" fill="#D9B98A" />
          {bg === 'classroom' && (
            <g>
              <rect x="118" y="26" width="164" height="86" rx="8" fill="#2E7D6B" stroke="#8A5A33" strokeWidth="6" />
              <path d="M140 58 H260 M140 80 H232" stroke="#E8FFF6" strokeWidth="5" strokeLinecap="round" opacity=".8" />
            </g>
          )}
          {bg === 'home' && (
            <g>
              <rect x="286" y="30" width="86" height="96" rx="8" fill="#BDEBFF" stroke="#B07B4F" strokeWidth="6" />
              <path d="M329 30 V126 M286 78 H372" stroke="#B07B4F" strokeWidth="5" />
            </g>
          )}
          {(bg === 'library' || bg === 'heritage') && (
            <g>
              {[18, 306].map(x => (
                <g key={x}>
                  <rect x={x} y="30" width="76" height="150" rx="6" fill="#9C6B43" />
                  {[52, 92, 132].map(y => (
                    <g key={y}>
                      <rect x={x + 6} y={y + 22} width="64" height="7" fill="#7A4F2C" />
                      {['#E4572E', '#2E86AB', '#F2C14E', '#3FA46A', '#8E5EA2'].map((c, i) => (
                        <rect key={c} x={x + 9 + i * 12} y={y} width="9" height="23" rx="2" fill={c} />
                      ))}
                    </g>
                  ))}
                </g>
              ))}
              {bg === 'heritage' && (
                <g>
                  <rect x="150" y="24" width="100" height="66" rx="6" fill="#BDEBFF" stroke="#8A5A33" strokeWidth="6" />
                  <path d="M158 76 Q176 66 194 76 T230 76 T246 72" fill="none" stroke="#2E86AB" strokeWidth="4" strokeLinecap="round" />
                </g>
              )}
            </g>
          )}
        </g>
      )}
      {(bg === 'garden' || bg === 'playground') && (
        <g>
          <circle cx="52" cy="44" r="24" fill="#F7BF37" stroke="#D9910B" strokeWidth="4" className="saqr-sunpulse" />
          <ellipse cx="320" cy="42" rx="42" ry="15" fill="#FFFFFF" opacity=".9" className="saqr-drift" />
          <path d="M0 178 Q100 158 200 176 T400 172 V250 H0Z" fill={bg === 'garden' ? '#8ED081' : '#6FCF7B'} />
          {bg === 'playground' && <path d="M0 214 H400 M200 176 V250" stroke="#FFFFFF" strokeWidth="5" opacity=".75" />}
          {bg === 'garden' && (
            <g fill="#F28BB4">
              {[[40, 214], [96, 232], [330, 220], [368, 238]].map(([x, y], i) => (
                <g key={i} className="saqr-sway" style={{ transformOrigin: `${x}px ${y + 12}px`, animationDelay: `${i * 0.4}s` }}>
                  <circle cx={x} cy={y} r="6" /><circle cx={x} cy={y} r="2.4" fill="#FFE066" />
                </g>
              ))}
            </g>
          )}
        </g>
      )}
      {bg === 'sea' && (
        <g>
          <circle cx="52" cy="42" r="22" fill="#F7BF37" stroke="#D9910B" strokeWidth="4" className="saqr-sunpulse" />
          <rect y="150" width="400" height="100" fill="#3FA7D6" />
          {[168, 196, 224].map((y, i) => (
            <path key={y} d={`M-20 ${y} Q30 ${y - 12} 80 ${y} T180 ${y} T280 ${y} T380 ${y} T480 ${y}`}
              fill="none" stroke="#BDEBFF" strokeWidth="5" strokeLinecap="round"
              className="saqr-wave" style={{ animationDelay: `${i * 0.5}s` }} />
          ))}
        </g>
      )}
      {bg === 'space' && <path d="M0 222 Q200 198 400 222 V250 H0Z" fill="#2B3A7A" />}
    </g>
  );
}

function Character({ kind, x, delay }: { kind: SceneChar; x: number; delay: number }) {
  const skin = '#F2C29B';
  const clothes: Record<string, string> = {
    girl: '#E4572E', boy: '#2E86AB', boy2: '#3FA46A', friend: '#F2C14E',
    teacher: '#8E5EA2', librarian: '#FFFFFF',
  };
  if (kind === 'saqr') {
    // Saqr the falcon librarian: white kandura, brown wings, friendly beak.
    return (
      <g transform={`translate(${x} 196)`}><g className="saqr-bob" style={{ animationDelay: `${delay}s` }}>
        <path d="M-26 0 Q-34 -58 -12 -74 L12 -74 Q34 -58 26 0Z" fill="#FFFFFF" stroke="#C9D4DE" strokeWidth="3" />
        <path d="M-24 -66 Q-46 -44 -38 -14 Q-26 -26 -20 -40Z" fill="#8A5A33" className="saqr-wing" style={{ transformOrigin: '-22px -64px' }} />
        <path d="M24 -66 Q46 -44 38 -14 Q26 -26 20 -40Z" fill="#8A5A33" className="saqr-wing-r" style={{ transformOrigin: '22px -64px' }} />
        <circle cx="0" cy="-92" r="24" fill="#F7F3EA" stroke="#C9D4DE" strokeWidth="3" />
        <path d="M-24 -100 Q0 -124 24 -100 Q12 -112 0 -110 Q-12 -112 -24 -100Z" fill="#5B4632" />
        <circle cx="-8" cy="-94" r="3.2" fill="#263238" /><circle cx="8" cy="-94" r="3.2" fill="#263238" />
        <path d="M-6 -84 Q0 -76 6 -84 Q0 -80 -6 -84Z" fill="#F2A93B" stroke="#D9910B" strokeWidth="2" />
        <rect x="-11" y="-58" width="22" height="15" rx="3" fill="#2E86AB" />
        <path d="M-6 -50 H6" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </g></g>
    );
  }
  const adult = kind === 'teacher' || kind === 'librarian';
  const h = adult ? 1.18 : 1;
  return (
    <g transform={`translate(${x} 196) scale(${h})`}><g className="saqr-bob" style={{ animationDelay: `${delay}s` }}>
      <path d="M-20 0 Q-22 -44 -10 -56 L10 -56 Q22 -44 20 0Z" fill={clothes[kind]} stroke="#00000022" strokeWidth="2" />
      <path d="M-16 -48 Q-34 -34 -30 -16" fill="none" stroke={skin} strokeWidth="9" strokeLinecap="round" />
      <path d="M16 -48 Q34 -58 32 -74" fill="none" stroke={skin} strokeWidth="9" strokeLinecap="round" className="saqr-wave-arm" style={{ transformOrigin: '16px -48px' }} />
      <circle cx="0" cy="-74" r="19" fill={skin} />
      {kind === 'girl' || kind === 'teacher' ? (
        <path d="M-19 -74 Q-20 -96 0 -95 Q20 -96 19 -74 Q19 -58 13 -52 L13 -72 Q0 -84 -13 -72 L-13 -52 Q-19 -58 -19 -74Z" fill="#4A2F23" />
      ) : (
        <path d="M-19 -78 Q-14 -95 0 -94 Q14 -95 19 -78 Q8 -86 0 -85 Q-8 -86 -19 -78Z" fill="#33241B" />
      )}
      {kind === 'librarian' && <path d="M-19 -80 Q0 -98 19 -80 L19 -72 Q0 -82 -19 -72Z" fill="#FFFFFF" stroke="#C9D4DE" strokeWidth="2" />}
      <circle cx="-6.5" cy="-74" r="2.4" fill="#263238" /><circle cx="6.5" cy="-74" r="2.4" fill="#263238" />
      <path d="M-5 -65 Q0 -60 5 -65" fill="none" stroke="#8A4B2A" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="-11" cy="-67" r="3.4" fill="#F6A6A6" opacity=".7" /><circle cx="11" cy="-67" r="3.4" fill="#F6A6A6" opacity=".7" />
    </g></g>
  );
}

function Prop({ kind }: { kind: SceneProp }) {
  const [x, y, s] = propPos[kind] || [200, 160, 1];
  const wrap = (cls: string, children: React.ReactNode) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}><g className={cls}>{children}</g></g>
  );
  switch (kind) {
    case 'book': case 'bookBlue':
      return wrap('saqr-float', <>
        <rect x="-24" y="-32" width="48" height="62" rx="5" fill={kind === 'bookBlue' ? '#2E6FCE' : '#E4572E'} stroke="#00000033" strokeWidth="3" />
        <rect x="-16" y="-22" width="32" height="26" rx="3" fill="#FFF7E0" />
        <path d="M-10 -12 H10 M-10 -4 H6" stroke="#9AB" strokeWidth="3" strokeLinecap="round" />
      </>);
    case 'bookOpen':
      return wrap('saqr-float', <>
        <path d="M-46 -22 Q-24 -32 0 -20 Q24 -32 46 -22 V28 Q24 18 0 30 Q-24 18 -46 28Z" fill="#FFFDF4" stroke="#266F95" strokeWidth="4" strokeLinejoin="round" />
        <path d="M0 -20 V30" stroke="#266F95" strokeWidth="3" />
        <path d="M-36 -10 Q-20 -16 -8 -10 M-36 2 Q-20 -4 -8 2 M8 -10 Q20 -16 36 -10 M8 2 Q20 -4 36 2" stroke="#7A9CB1" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path className="saqr-page" style={{ transformOrigin: '0px 0px' }} d="M0 -20 Q22 -30 42 -22 V24 Q22 15 0 26Z" fill="#FFF3C4" opacity=".85" />
      </>);
    case 'shelf':
      return wrap('', <>
        <rect x="-62" y="-58" width="124" height="112" rx="8" fill="#9C6B43" />
        {[-34, 2, 38].map(yy => (
          <g key={yy}>
            <rect x="-54" y={yy + 18} width="108" height="7" fill="#7A4F2C" />
            {['#E4572E', '#2E86AB', '#F2C14E', '#3FA46A', '#8E5EA2', '#E4572E', '#2E86AB', '#F2C14E'].map((c, i) => (
              <rect key={i} x={-50 + i * 13} y={yy - 8} width="10" height="27" rx="2" fill={c} />
            ))}
          </g>
        ))}
      </>);
    case 'chair':
      return wrap('', <>
        <rect x="-26" y="-52" width="52" height="52" rx="10" fill="#F2C14E" stroke="#C98B2C" strokeWidth="4" />
        <rect x="-30" y="0" width="60" height="14" rx="6" fill="#E4572E" />
        <path d="M-22 14 V34 M22 14 V34" stroke="#8A5A33" strokeWidth="6" strokeLinecap="round" />
      </>);
    case 'bag':
      return wrap('saqr-float', <>
        <rect x="-24" y="-26" width="48" height="52" rx="12" fill="#3FA46A" stroke="#25734A" strokeWidth="4" />
        <path d="M-12 -26 Q0 -42 12 -26" fill="none" stroke="#25734A" strokeWidth="6" />
        <rect x="-14" y="-2" width="28" height="20" rx="6" fill="#F2C14E" />
      </>);
    case 'heart':
      return wrap('saqr-heartbeat', <path d="M0 20 C-30 -2 -22 -30 -6 -30 C-1 -30 0 -24 0 -20 C0 -24 1 -30 6 -30 C22 -30 30 -2 0 20Z" fill="#F04D6D" stroke="#C22E4C" strokeWidth="3" />);
    case 'star':
      return wrap('saqr-spin-slow', <path d="M0 -26 L7 -8 L26 -8 L11 3 L16 22 L0 11 L-16 22 L-11 3 L-26 -8 L-7 -8Z" fill="#F7BF37" stroke="#D9910B" strokeWidth="3" strokeLinejoin="round" />);
    case 'seed':
      return wrap('saqr-float', <ellipse cx="0" cy="0" rx="11" ry="15" fill="#B07B4F" stroke="#7A4F2C" strokeWidth="3" transform="rotate(18)" />);
    case 'soil':
      return wrap('', <>
        <path d="M-52 14 Q0 -16 52 14 Q26 26 0 26 Q-26 26 -52 14Z" fill="#7A4F2C" />
        <circle cx="-22" cy="8" r="4" fill="#5D3A1F" /><circle cx="14" cy="4" r="4" fill="#5D3A1F" /><circle cx="30" cy="12" r="3" fill="#5D3A1F" />
      </>);
    case 'sprout':
      return wrap('saqr-sway', <>
        <path d="M0 26 V-8" stroke="#2E8B57" strokeWidth="6" strokeLinecap="round" />
        <path d="M0 -6 Q-26 -24 -30 -6 Q-14 4 0 -6Z" fill="#43B46A" />
        <path d="M0 -12 Q24 -32 30 -12 Q14 0 0 -12Z" fill="#50C988" />
        <path d="M-34 28 Q0 16 34 28 Q18 36 0 36 Q-18 36 -34 28Z" fill="#7A4F2C" />
      </>);
    case 'treeSmall': case 'treeBig':
      return wrap('saqr-sway', <>
        <rect x="-7" y="6" width="14" height="48" rx="4" fill="#986237" />
        <circle cx="-24" cy="-6" r="24" fill="#23A464" /><circle cx="24" cy="-10" r="26" fill="#31B778" />
        <circle cx="0" cy="-34" r="27" fill="#50C988" />
        <circle cx="-14" cy="-16" r="4" fill="#E4572E" /><circle cx="16" cy="-26" r="4" fill="#E4572E" /><circle cx="4" cy="-2" r="4" fill="#E4572E" />
      </>);
    case 'water':
      return wrap('saqr-float', <>
        <path d="M-16 -20 H18 L12 24 H-10Z" fill="#7AC7E8" stroke="#2E86AB" strokeWidth="4" strokeLinejoin="round" />
        <path d="M-16 -20 Q0 -34 18 -20" fill="none" stroke="#2E86AB" strokeWidth="4" />
        <path className="saqr-drop" d="M26 2 q6 10 0 15 q-6 -5 0 -15" fill="#3FA7D6" />
        <path className="saqr-drop" style={{ animationDelay: '.6s' }} d="M36 12 q6 10 0 15 q-6 -5 0 -15" fill="#3FA7D6" />
      </>);
    case 'bird':
      return wrap('saqr-bob', <>
        <ellipse cx="0" cy="0" rx="20" ry="15" fill="#5BB8E8" />
        <circle cx="15" cy="-10" r="11" fill="#7AC7E8" />
        <path d="M25 -10 L38 -6 L25 -2Z" fill="#F2A93B" />
        <circle cx="17" cy="-12" r="2.4" fill="#263238" />
        <path d="M-6 -4 Q-20 -18 -26 -4 Q-14 4 -6 -4Z" fill="#2E86AB" className="saqr-wing" style={{ transformOrigin: '-6px -4px' }} />
        <path d="M-18 4 L-34 12 M-18 0 L-34 -2" stroke="#2E86AB" strokeWidth="5" strokeLinecap="round" />
      </>);
    case 'breakfast':
      return wrap('saqr-float', <>
        <ellipse cx="0" cy="14" rx="40" ry="12" fill="#FFFFFF" stroke="#C9D4DE" strokeWidth="3" />
        <circle cx="-10" cy="4" r="13" fill="#F7BF37" stroke="#D9910B" strokeWidth="3" />
        <path d="M14 -8 Q34 -8 32 8 Q30 18 14 14Z" fill="#F2D3A4" stroke="#C98B2C" strokeWidth="3" />
      </>);
    case 'pencil':
      return wrap('saqr-float', <g transform="rotate(32)">
        <rect x="-7" y="-34" width="14" height="52" rx="2" fill="#F7C04B" stroke="#BE852D" strokeWidth="3" />
        <rect x="-7" y="-34" width="14" height="9" fill="#E48C99" />
        <path d="M-7 18 L0 34 L7 18Z" fill="#F2D3A4" stroke="#BE852D" strokeWidth="3" />
        <path d="M-3 27 L0 34 L3 27Z" fill="#464B50" />
      </g>);
    case 'deskItems':
      return wrap('', <>
        <rect x="-52" y="8" width="104" height="12" rx="4" fill="#BD7B4A" stroke="#93552C" strokeWidth="3" />
        <path d="M-42 20 V42 M42 20 V42" stroke="#93552C" strokeWidth="7" strokeLinecap="round" />
        <path d="M-30 -14 Q-14 -22 0 -13 Q14 -22 30 -14 V4 Q14 -3 0 6 Q-14 -3 -30 4Z" fill="#FFFDF4" stroke="#157A73" strokeWidth="3" />
      </>);
    case 'ball':
      return wrap('saqr-bounce', <>
        <circle cx="0" cy="0" r="26" fill="#FFFFFF" stroke="#455A64" strokeWidth="4" />
        <path d="M0 -12 L11 -4 L7 10 H-7 L-11 -4Z" fill="#263238" />
        <path d="M0 -26 V-12 M24 -8 L11 -4 M15 21 L7 10 M-15 21 L-7 10 M-24 -8 L-11 -4" stroke="#455A64" strokeWidth="3" />
      </>);
    case 'goal':
      return wrap('', <>
        <path d="M-40 34 V-30 H40 V34" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
        <path d="M-40 -8 H40 M-40 14 H40 M-14 -30 V34 M14 -30 V34" stroke="#FFFFFF" strokeWidth="2.5" opacity=".8" />
      </>);
    case 'sun':
      return wrap('saqr-spin-slow', <>
        {Array.from({ length: 8 }, (_, i) => {
          const a = i * Math.PI / 4;
          return <line key={i} x1={Math.cos(a) * 30} y1={Math.sin(a) * 30} x2={Math.cos(a) * 40} y2={Math.sin(a) * 40}
            stroke="#D9910B" strokeWidth="6" strokeLinecap="round" />;
        })}
        <circle r="24" fill="#F7BF37" stroke="#D9910B" strokeWidth="4" />
        <circle cx="-7" cy="-3" r="2.6" fill="#71420F" /><circle cx="7" cy="-3" r="2.6" fill="#71420F" />
        <path d="M-7 6 Q0 12 7 6" fill="none" stroke="#71420F" strokeWidth="3" strokeLinecap="round" />
      </>);
    case 'earth':
      return wrap('saqr-float', <>
        <circle r="34" fill="#3FA7D6" stroke="#2E6FCE" strokeWidth="4" />
        <path d="M-26 -14 Q-8 -26 4 -14 Q-2 -2 -16 -4 Q-28 -6 -26 -14Z" fill="#43B46A" />
        <path d="M8 8 Q26 2 28 16 Q18 28 6 20Z" fill="#43B46A" />
        <path d="M-30 16 Q-16 10 -12 20 Q-22 28 -30 16Z" fill="#50C988" />
        <ellipse cx="-12" cy="-24" rx="14" ry="5" fill="#FFFFFF" opacity=".85" />
      </>);
    case 'drawing':
      return wrap('saqr-float', <>
        <rect x="-42" y="-36" width="84" height="70" rx="6" fill="#FFFDF4" stroke="#B07B4F" strokeWidth="5" />
        <circle cx="-20" cy="-14" r="11" fill="#F7BF37" stroke="#D9910B" strokeWidth="3" />
        <path d="M-34 22 Q-12 4 8 18 T36 14" fill="none" stroke="#3FA7D6" strokeWidth="5" strokeLinecap="round" />
        <path d="M14 22 L26 2 L38 22Z" fill="#E4572E" opacity=".85" />
      </>);
    case 'boat':
      return wrap('saqr-rock', <>
        <path d="M0 -52 V18" stroke="#7A4F2C" strokeWidth="6" strokeLinecap="round" />
        <path d="M4 -50 Q40 -34 34 8 L4 8Z" fill="#FFF7E0" stroke="#C9A86A" strokeWidth="3" />
        <path d="M-4 -40 Q-30 -28 -26 4 L-4 4Z" fill="#F2D3A4" stroke="#C9A86A" strokeWidth="3" />
        <path d="M-56 16 H56 L40 42 H-38Z" fill="#9C6B43" stroke="#7A4F2C" strokeWidth="4" strokeLinejoin="round" />
        <path d="M-56 16 H56" stroke="#E4572E" strokeWidth="6" strokeLinecap="round" />
      </>);
    case 'pearl':
      return wrap('saqr-float', <>
        <path d="M-30 12 Q0 -26 30 12 Q14 24 0 24 Q-14 24 -30 12Z" fill="#F6C6D8" stroke="#D87CA3" strokeWidth="4" />
        <circle cx="0" cy="2" r="13" fill="#FFFFFF" stroke="#E3D7E8" strokeWidth="3" />
        <circle cx="-4" cy="-3" r="4" fill="#F3E9FF" />
      </>);
    case 'question':
      return wrap('saqr-bob', <>
        <circle r="24" fill="#FFF3C4" stroke="#D9910B" strokeWidth="4" />
        <text x="0" y="11" textAnchor="middle" fontSize="34" fontWeight="900" fill="#B26A00">?</text>
      </>);
    case 'idea':
      return wrap('saqr-bob', <>
        <circle cy="-6" r="22" fill="#FFE066" stroke="#D9910B" strokeWidth="4" />
        <path d="M-8 14 H8 L5 26 H-5Z" fill="#90A4AE" />
        <path d="M-10 -12 Q0 -22 10 -12" fill="none" stroke="#D9910B" strokeWidth="4" strokeLinecap="round" />
      </>);
    case 'steps':
      return wrap('', <>
        {[0, 1, 2].map(i => (
          <g key={i}>
            <rect x={-42 + i * 30} y={26 - i * 26} width="34" height="14" rx="4" fill={['#3FA46A', '#F2C14E', '#E4572E'][i]} />
            <text x={-25 + i * 30} y={37 - i * 26} textAnchor="middle" fontSize="12" fontWeight="900" fill="#FFFFFF">{i + 1}</text>
          </g>
        ))}
      </>);
    case 'flag':
      return wrap('saqr-sway', <>
        <path d="M-24 44 V-44" stroke="#7A4F2C" strokeWidth="6" strokeLinecap="round" />
        <path d="M-24 -44 H36 V-8 H-24Z" fill="#FFFFFF" stroke="#C9D4DE" strokeWidth="3" />
        <path d="M-24 -44 H36 V-32 H-24Z" fill="#00732F" />
        <path d="M-24 -20 H36 V-8 H-24Z" fill="#000000" />
        <path d="M-24 -44 L-2 -26 L-24 -8Z" fill="#E4572E" />
      </>);
    default:
      return null;
  }
}

const sceneCss = `
@keyframes saqrBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
@keyframes saqrFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes saqrSway { 0%,100% { transform: rotate(-2.4deg); } 50% { transform: rotate(2.4deg); } }
@keyframes saqrBounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-26px); } }
@keyframes saqrRock { 0%,100% { transform: rotate(-2.6deg) translateY(0); } 50% { transform: rotate(2.6deg) translateY(-5px); } }
@keyframes saqrSpinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes saqrHeartbeat { 0%,100% { transform: scale(1); } 30% { transform: scale(1.14); } 55% { transform: scale(1.02); } }
@keyframes saqrWaveMove { 0%,100% { transform: translateX(0); } 50% { transform: translateX(-16px); } }
@keyframes saqrDrift { 0%,100% { transform: translateX(0); } 50% { transform: translateX(-18px); } }
@keyframes saqrTwinkle { 0%,100% { opacity: .35; } 50% { opacity: 1; } }
@keyframes saqrDrop { 0% { transform: translateY(-4px); opacity: 0; } 35% { opacity: 1; } 100% { transform: translateY(20px); opacity: 0; } }
@keyframes saqrWing { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(-14deg); } }
@keyframes saqrWingR { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(14deg); } }
@keyframes saqrWaveArm { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(-16deg); } }
@keyframes saqrPage { 0%,100% { transform: scaleX(1); opacity: .85; } 50% { transform: scaleX(.25); opacity: .45; } }
@keyframes saqrSceneIn { from { opacity: 0; transform: scale(1.035); } to { opacity: 1; transform: scale(1); } }
.saqr-scene-animated .saqr-bob { animation: saqrBob 2.6s ease-in-out infinite; }
.saqr-scene-animated .saqr-float { animation: saqrFloat 3s ease-in-out infinite; }
.saqr-scene-animated .saqr-sway { animation: saqrSway 3.4s ease-in-out infinite; }
.saqr-scene-animated .saqr-bounce { animation: saqrBounce 1.5s ease-in-out infinite; }
.saqr-scene-animated .saqr-rock { animation: saqrRock 3.6s ease-in-out infinite; }
.saqr-scene-animated .saqr-spin-slow { animation: saqrSpinSlow 26s linear infinite; }
.saqr-scene-animated .saqr-heartbeat { animation: saqrHeartbeat 1.8s ease-in-out infinite; }
.saqr-scene-animated .saqr-wave { animation: saqrWaveMove 4s ease-in-out infinite; }
.saqr-scene-animated .saqr-drift { animation: saqrDrift 7s ease-in-out infinite; }
.saqr-scene-animated .saqr-twinkle { animation: saqrTwinkle 2.2s ease-in-out infinite; }
.saqr-scene-animated .saqr-drop { animation: saqrDrop 1.6s ease-in infinite; }
.saqr-scene-animated .saqr-wing { animation: saqrWing 2.6s ease-in-out infinite; }
.saqr-scene-animated .saqr-wing-r { animation: saqrWingR 2.6s ease-in-out infinite; }
.saqr-scene-animated .saqr-wave-arm { animation: saqrWaveArm 2.2s ease-in-out infinite; }
.saqr-scene-animated .saqr-page { animation: saqrPage 3.2s ease-in-out infinite; }
.saqr-scene-animated .saqr-sunpulse { animation: saqrHeartbeat 4s ease-in-out infinite; transform-origin: 52px 44px; }
.saqr-scene-in { animation: saqrSceneIn .55s ease-out; }
/* Saqr himself must clearly move: big narrator gestures, not a subtle drift.
   Layered: wrapper sways side to side, image nods/bounces/breathes,
   a pointing hand and mood badge react to the scene. All off when calm. */
@keyframes saqrMascotIdle {
  0%,100% { transform: translateY(0) rotate(-1.6deg) scale(1); }
  25% { transform: translateY(-12px) rotate(1.4deg) scale(1.025); }
  50% { transform: translateY(-4px) rotate(-.6deg) scale(1.01); }
  75% { transform: translateY(-14px) rotate(1.8deg) scale(1.03); }
}
@keyframes saqrMascotSpeaking {
  0%,100% { transform: translateY(0) rotate(-2.4deg) scale(1); }
  20% { transform: translateY(-16px) rotate(2deg) scale(1.045); }
  40% { transform: translateY(-5px) rotate(-1.4deg) scale(1.02); }
  60% { transform: translateY(-18px) rotate(2.6deg) scale(1.05); }
  80% { transform: translateY(-6px) rotate(-2deg) scale(1.025); }
}
@keyframes saqrMascotSway {
  0%,100% { transform: translateX(0); }
  50% { transform: translateX(14px); }
}
@keyframes saqrPointHand {
  0%,100% { transform: translate(0,0) rotate(-8deg); }
  50% { transform: translate(10px,-12px) rotate(10deg); }
}
@keyframes saqrMoodPop {
  0%,100% { transform: translateY(0) scale(1) rotate(-6deg); }
  50% { transform: translateY(-12px) scale(1.18) rotate(8deg); }
}
@keyframes saqrVoiceBar { 0%,100% { transform: scaleY(.4); } 50% { transform: scaleY(1.45); } }
.saqr-scene-animated .saqr-mascot-wrap { animation: saqrMascotSway 3.6s ease-in-out infinite; }
.saqr-scene-animated .saqr-mascot-idle { animation: saqrMascotIdle 2.8s ease-in-out infinite; transform-origin: 50% 92%; }
.saqr-scene-animated .saqr-mascot-speaking { animation: saqrMascotSpeaking 1.05s ease-in-out infinite; transform-origin: 50% 92%; }
.saqr-scene-animated .saqr-point-hand { animation: saqrPointHand 1.05s ease-in-out infinite; }
.saqr-scene-animated .saqr-mood-badge { animation: saqrMoodPop 1.6s ease-in-out infinite; }
.saqr-scene-animated .saqr-voice-bar { animation: saqrVoiceBar .7s ease-in-out infinite; transform-origin: bottom; }
/* Varied Saqr presence: each pose moves the way the action reads.
   Walk crosses into the scene, wave greets, point reaches toward the
   prop, think tilts slowly, draw circles, search leans in, celebrate
   jumps, flag sways. Speaking adds a lively bounce on the image. */
@keyframes saqrPoseWalk {
  0% { transform: translateX(-46px) translateY(0); }
  25% { transform: translateX(-22px) translateY(-12px); }
  50% { transform: translateX(2px) translateY(0); }
  75% { transform: translateX(18px) translateY(-12px); }
  100% { transform: translateX(-46px) translateY(0); }
}
@keyframes saqrPoseWave {
  0%,100% { transform: rotate(-3.4deg) translateY(0); }
  50% { transform: rotate(3.4deg) translateY(-10px); }
}
@keyframes saqrPosePoint {
  0%,100% { transform: translate(0,0) rotate(-1.6deg); }
  50% { transform: translate(16px,-10px) rotate(1.8deg); }
}
@keyframes saqrPoseThink {
  0%,100% { transform: rotate(-2.6deg) translateY(0); }
  50% { transform: rotate(2.2deg) translateY(-7px); }
}
@keyframes saqrPoseDraw {
  0%,100% { transform: translate(0,0) rotate(-1.4deg); }
  25% { transform: translate(9px,-6px) rotate(1.2deg); }
  50% { transform: translate(2px,-13px) rotate(-.6deg); }
  75% { transform: translate(-8px,-6px) rotate(1.6deg); }
}
@keyframes saqrPoseSearch {
  0%,100% { transform: translateX(-8px) rotate(-2.8deg); }
  50% { transform: translateX(12px) rotate(2.8deg) translateY(-5px); }
}
@keyframes saqrPoseCelebrate {
  0%,100% { transform: translateY(0) scale(1) rotate(-1.6deg); }
  35% { transform: translateY(-26px) scale(1.05) rotate(2.2deg); }
  60% { transform: translateY(-6px) scale(1.02) rotate(-1deg); }
  80% { transform: translateY(-20px) scale(1.04) rotate(1.6deg); }
}
@keyframes saqrPoseFlag {
  0%,100% { transform: rotate(-2.2deg) translateY(0); }
  50% { transform: rotate(2.2deg) translateY(-9px); }
}
.saqr-scene-animated .saqr-pose-walk { animation: saqrPoseWalk 3.4s ease-in-out infinite; }
.saqr-scene-animated .saqr-pose-wave { animation: saqrPoseWave 1.8s ease-in-out infinite; transform-origin: 50% 92%; }
.saqr-scene-animated .saqr-pose-point { animation: saqrPosePoint 1.7s ease-in-out infinite; transform-origin: 50% 92%; }
.saqr-scene-animated .saqr-pose-think { animation: saqrPoseThink 3.2s ease-in-out infinite; transform-origin: 50% 88%; }
.saqr-scene-animated .saqr-pose-draw { animation: saqrPoseDraw 2.2s ease-in-out infinite; transform-origin: 50% 92%; }
.saqr-scene-animated .saqr-pose-search { animation: saqrPoseSearch 2.4s ease-in-out infinite; transform-origin: 50% 92%; }
.saqr-scene-animated .saqr-pose-celebrate { animation: saqrPoseCelebrate 1.5s ease-in-out infinite; transform-origin: 50% 94%; }
.saqr-scene-animated .saqr-pose-flag { animation: saqrPoseFlag 2.8s ease-in-out infinite; transform-origin: 50% 94%; }
.saqr-scene-animated .saqr-pose-talk { animation: saqrMascotSway 3.6s ease-in-out infinite; }
.saqr-scene-animated .saqr-pose-read { animation: saqrPoseThink 3.8s ease-in-out infinite; transform-origin: 50% 92%; }
@media (prefers-reduced-motion: reduce) {
  .saqr-scene-animated *, .saqr-scene-in { animation: none !important; }
}
`;

type Props = {
  storyId: string;
  lineIndex: number;
  animate: boolean;
  label: string;
  speaking?: boolean;
  mascotLabel: string;
};

const moodFor = (scene: StoryScene): string => {
  if (scene.props.includes('question')) return '❓';
  if (scene.props.includes('idea')) return '💡';
  if (scene.props.includes('heart')) return '❤️';
  if (scene.props.includes('star')) return '⭐';
  if (scene.props.includes('ball')) return '⚽';
  if (scene.props.includes('sun')) return '☀️';
  if (scene.props.includes('boat')) return '⛵';
  if (scene.props.includes('sprout') || scene.props.includes('treeBig')) return '🌱';
  return '📖';
};

export default function StorySceneArt({ storyId, lineIndex, animate, label, speaking, mascotLabel }: Props) {
  const scenes = storyScenes[storyId] || storyScenes['saqr-library'];
  const scene = scenes[Math.max(0, Math.min(lineIndex, scenes.length - 1))];
  const presence = (saqrPresence[storyId] || [])[Math.max(0, Math.min(lineIndex, scenes.length - 1))] ?? null;
  const presenceBox = presence && (
    presence.size === 'lg' ? 'h-[82%] w-[52%]' : presence.size === 'md' ? 'h-[68%] w-[42%]' : 'h-[54%] w-[34%]');
  const presenceSide = presence && (
    presence.side === 'start' ? 'start-0' : presence.side === 'end' ? 'end-0' : 'start-1/2 -translate-x-1/2 rtl:translate-x-1/2');
  return (
    <div className={'relative ' + (animate ? 'saqr-scene-animated' : '')}>
      <style>{sceneCss}</style>
      <svg key={`${storyId}-${lineIndex}`} viewBox="0 0 400 250"
        className={'block h-auto w-full ' + (animate ? 'saqr-scene-in' : '')}
        role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
        <Background bg={scene.bg} />
        {scene.props.map(prop => <Prop key={prop} kind={prop} />)}
        {scene.chars.filter(kind => kind !== 'saqr').map((kind, i) => (
          <Character key={`${kind}-${i}`} kind={kind}
            x={scene.chars.filter(k => k !== 'saqr').length === 1 ? 150 : charX[i] ?? 150} delay={i * 0.45} />
        ))}
      </svg>
      {/* Saqr himself, only where the text puts him: an existing site asset
          in the pose and motion the action calls for, interacting with the
          scene. Absent entirely from scenes and stories that are not his.
          No new media file is added to the repository. */}
      {presence && (
        <span aria-hidden="true" data-saqr-pose={presence.pose} data-saqr-motion={presence.motion}
          className={'pointer-events-none absolute bottom-0 block ' + presenceBox + ' ' + presenceSide}>
          <span className={'block h-full w-full ' + (animate ? 'saqr-pose-' + presence.motion : '')}>
          <img key={presence.pose} src={saqrPoseAssets[presence.pose]} alt={mascotLabel} loading="lazy" decoding="async"
            className={'h-full w-full object-contain object-bottom drop-shadow-[0_12px_18px_rgba(0,0,0,.3)] ' +
              (animate ? (speaking ? 'saqr-mascot-speaking' : 'saqr-mascot-idle') : '')} />
          </span>
          <span key={`${storyId}-${lineIndex}`}
            className={'absolute top-[2%] end-[8%] flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-2xl shadow-lg ring-2 ring-amber-300 ' + (animate ? 'saqr-mood-badge' : '')}>
            {moodFor(scene)}
          </span>
        </span>
      )}
      {speaking && (
        <span aria-hidden="true" className={'absolute flex items-end gap-1 rounded-full bg-white/95 px-3 py-2 shadow-lg ring-2 ring-emerald-300 ' +
          (presence ? (presence.side === 'end' ? 'bottom-[70%] end-[38%]' : 'bottom-[70%] start-[38%]') : 'bottom-3 end-3')}>
          {[0, 1, 2, 3].map(i => (
            <span key={i} className={'w-2 rounded-full bg-emerald-600 ' + (animate ? 'saqr-voice-bar' : '')}
              style={{ height: 16, animationDelay: `${i * 0.14}s` }} />
          ))}
        </span>
      )}
    </div>
  );
}
