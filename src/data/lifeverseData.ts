export type AgeMode = 'teens' | 'college' | 'adults';

export interface LifeStats {
  moneyIq: number;
  focusPower: number;
  confidence: number;
  streetSmarts: number;
}

export interface AgeProfile {
  id: AgeMode;
  label: string;
  tagline: string;
  heroHook: string;
  visualizerDefaults: {
    dailySave: number;
    dailyFomoSpend: number;
    horizonDays: number;
    focusHabit: number;
    distractionLoad: number;
    roteMarks: number;
    stackedSkills: number;
    aiLeverage: number;
  };
}

export interface EpisodeChoice {
  id: 'A' | 'B' | 'C';
  label: string;
  tag: string;
  outcome: string;
  statDelta: Partial<LifeStats>;
  xp: number;
  isOptimal?: boolean;
}

export interface EpisodeStage {
  prompt: string;
  choices: EpisodeChoice[];
}

export interface LifeEpisode {
  id: string;
  number: string;
  category: string;
  title: string;
  duration: string;
  xpReward: number;
  hiddenRuleTitle: string;
  hiddenRuleBody: string;
  byAge: Record<
    AgeMode,
    {
      hook: string;
      stage1: EpisodeStage;
      stage2: EpisodeStage;
    }
  >;
}

export interface BlitzQuestion {
  id: string;
  category: keyof LifeStats;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TrapChallenge {
  id: string;
  title: string;
  pitch: string;
  options: string[];
  correctIndex: number;
  breakdown: string;
}

export interface DailyMission {
  id: string;
  statKey: keyof LifeStats;
  statLabel: string;
  duration: string;
  xp: number;
  statBoost: number;
  byAge: Record<
    AgeMode,
    {
      title: string;
      steps: string;
      proofPrompt: string;
    }
  >;
}

export const AGE_PROFILES: Record<AgeMode, AgeProfile> = {
  teens: {
    id: 'teens',
    label: '10th–12th Teens',
    tagline: 'Boards, pocket money, peer pressure & first real-world edge',
    heroHook:
      'School mein sirf marksheet banti hai. Yahan 3D simulators, Hinglish stories aur 60-sec challenges khel kar Money IQ, Focus aur Confidence level-up karo.',
    visualizerDefaults: {
      dailySave: 50,
      dailyFomoSpend: 120,
      horizonDays: 365,
      focusHabit: 60,
      distractionLoad: 65,
      roteMarks: 75,
      stackedSkills: 3,
      aiLeverage: 2,
    },
  },
  college: {
    id: 'college',
    label: 'College & Young Adults',
    tagline: 'Internships, hostel budget, skill stacking & independence',
    heroHook:
      'Degree har kisi ke paas hai — par selection aur early income unhi ko milti hai jo proof-of-work, smart money aur sharp communication stack karte hain.',
    visualizerDefaults: {
      dailySave: 150,
      dailyFomoSpend: 250,
      horizonDays: 365,
      focusHabit: 70,
      distractionLoad: 55,
      roteMarks: 70,
      stackedSkills: 4,
      aiLeverage: 3,
    },
  },
  adults: {
    id: 'adults',
    label: 'Working & All Ages',
    tagline: 'Smart compounding, time leverage, calm boundaries & growth',
    heroHook:
      'Salary badhti hai par time aur savings dono leak ho rahe hain? Daily 15-min systems khel kar autopilot habits ko high-leverage decisions mein badlo.',
    visualizerDefaults: {
      dailySave: 500,
      dailyFomoSpend: 450,
      horizonDays: 1825,
      focusHabit: 75,
      distractionLoad: 45,
      roteMarks: 65,
      stackedSkills: 4,
      aiLeverage: 4,
    },
  },
};

export const LIFE_EPISODES: LifeEpisode[] = [
  {
    id: 'ep-fomo-phone',
    number: 'EP 01',
    category: 'Money IQ',
    title: 'Dost Ka Naya Phone & FOMO Trap',
    duration: '3 min play',
    xpReward: 50,
    hiddenRuleTitle: 'The 72-Hour Status Check',
    hiddenRuleBody:
      'Duniya aapke phone ya sneakers ko sirf 4 second notice karti hai, par EMI aur zero savings ka stress aapko 12 mahine akela jhelna padta hai. Real flex = freedom + cash cushion.',
    byAge: {
      teens: {
        hook: 'Best friend Rohan ne EMI par ₹45,000 ka naya phone liya aur group mein flex kar raha hai. Tumhara 2-saal purana phone bilkul theek chalta hai, par ghar jaake lag raha hai "main peeche reh gaya".',
        stage1: {
          prompt: 'Abhi tumhare pocket money aur festival cash mein ₹6,500 pade hain. Kya karoge?',
          choices: [
            {
              id: 'A',
              label: 'Parents ko force karo ki EMI pe naya phone dila dein',
              tag: 'FOMO Impulse',
              outcome:
                '3 din toh accha laga, par uske baad har weekend outing mein paise tight ho gaye aur ghar pe tension alag.',
              statDelta: { moneyIq: -4, streetSmarts: -2 },
              xp: 10,
            },
            {
              id: 'B',
              label: '72-Hour Rule lagao: phone ko list mein daalo par 3 din ruk jao',
              tag: 'Smart Pause',
              outcome:
                '72 ghante baad hype 70% down ho gayi! Tumne dekha camera sirf ego ke liye chahiye tha, need ke liye nahi.',
              statDelta: { moneyIq: 7, focusPower: 3 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Sasta look-alike cover aur accessories le aao ₹1,500 ke',
              tag: 'Half Trap',
              outcome:
                '₹1,500 phir bhi ud gaye sirf show-off match karne mein. Asli root cause toh compare karna tha.',
              statDelta: { moneyIq: -1, confidence: -1 },
              xp: 15,
            },
          ],
        },
        stage2: {
          prompt: 'Agle din Rohan bolta hai: "Bhai tera phone toh purana lagta hai, upgrade kab kar raha?"',
          choices: [
            {
              id: 'A',
              label: 'Confidently bolo: "Bhai ye makkhan chalta hai, baaki ₹40k toh skill & savings mein kaam aayega"',
              tag: 'Zero-Ego Flex',
              outcome:
                'Group ke 2 aur dost silently impress ho gaye. Tumne bina awkward hue apni self-respect aur paisa dono bachaya!',
              statDelta: { confidence: 6, moneyIq: 5, streetSmarts: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Chup ho jao aur bahana banao "Next month lunga"',
              tag: 'Avoidance',
              outcome:
                'Fake promise se agle mahine phir pressure aayega. Jhooth bolne se confidence girta hai.',
              statDelta: { confidence: -3 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Uske phone mein kamiyaan nikaalne lago',
              tag: 'Defensive',
              outcome:
                'Jealous vibe dikhti hai — aur dosti mein unnecessary friction aa jaati hai.',
              statDelta: { streetSmarts: -2 },
              xp: 10,
            },
          ],
        },
      },
      college: {
        hook: 'Hostel wing ke 3 logon ne stipend aur credit-card/BNPL se flagship phone aur cafe outings shuru kar di hain. Tumhare paas ₹14,000 internship savings hain.',
        stage1: {
          prompt: 'Weekend pe sab ₹4,000/person trip + gadget upgrade plan kar rahe hain. First move?',
          choices: [
            {
              id: 'A',
              label: 'BNPL / No-Cost EMI pe le lo, baad mein stipend se bhar denge',
              tag: 'EMI Trap',
              outcome:
                'Agle 6 mahine tumhari har salary pehle din EMI mein cut gayi — ek emergency laptop repair mein udhaar lena pada.',
              statDelta: { moneyIq: -5, streetSmarts: -2 },
              xp: 10,
            },
            {
              id: 'B',
              label: '20% Future-You lock karo pehle, aur sirf Fun bucket budget se hangout karo',
              tag: 'Pay-Yourself-First',
              outcome:
                'Tumne guilt-free enjoy bhi kiya aur emergency buffer bhi safe rakha!',
              statDelta: { moneyIq: 8, streetSmarts: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Bilkul room mein band ho jao, kisi se milo hi mat',
              tag: 'Over-Restriction',
              outcome:
                'Paisa bacha par networking aur college friendships miss hone lagin. Balance missing hai.',
              statDelta: { moneyIq: 3, confidence: -3 },
              xp: 15,
            },
          ],
        },
        stage2: {
          prompt: 'Friends chhedte hain: "Kitna kanjoos ban gaya hai yaar!" Tumhara reply?',
          choices: [
            {
              id: 'A',
              label: 'Haske bolo: "Main kanjoos nahi, Goa + laptop upgrade fund lock kar raha hoon — chai meri taraf se!"',
              tag: 'High-Status Wit',
              outcome:
                '₹100 ki chai mein baat cool bhi reh gayi aur ₹10,000 FOMO spend bhi bach gaya!',
              statDelta: { confidence: 6, streetSmarts: 5 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Ego mein aake sabka ₹2,500 ka bill pay kar do',
              tag: 'Ego Drain',
              outcome:
                '2 ghante ki taarif mili, par poore mahine mess ka kharcha tight ho gaya.',
              statDelta: { moneyIq: -4 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Unhe lecture dene lago compounding ke baare mein',
              tag: 'Preachy',
              outcome:
                'Dost bore ho jaate hain jab koi gyaan baantne lage. Show results, don’t preach.',
              statDelta: { streetSmarts: -2 },
              xp: 10,
            },
          ],
        },
      },
      adults: {
        hook: 'Colleagues naye SUVs aur flagship upgrades dikha rahe hain, aur sale banner ₹3,999/month EMI dikha raha hai. Tumhara bonus abhi aaya hai.',
        stage1: {
          prompt: 'Bonus aate hi kya decision loge?',
          choices: [
            {
              id: 'A',
              label: 'Lifestyle upgrade kar lo — "Itna kaam karte hain, deserve karte hain"',
              tag: 'Inflation Trap',
              outcome:
                '6 mahine baad upgrade normal lagne laga, par fixed monthly EMIs 18% badh gayin.',
              statDelta: { moneyIq: -5 },
              xp: 10,
            },
            {
              id: 'B',
              label: '70% Freedom/Investment + 30% Guilt-Free Fun split karo Day 1 pe',
              tag: 'Wealth System',
              outcome:
                'Net worth bhi jump hui aur family ke saath bina guilt celebrate bhi kiya!',
              statDelta: { moneyIq: 8, streetSmarts: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Poore bonus ko bank savings account mein bina plan pade rehne do',
              tag: 'Inflation Leak',
              outcome:
                'Safe hai par 3.5% savings interest inflation se peeche reh jaata hai — dheere-dheere impulse mein kharch ho jaata hai.',
              statDelta: { moneyIq: 1 },
              xp: 15,
            },
          ],
        },
        stage2: {
          prompt: 'Peer group mein status comparison ho raha hai. Apna mindset kaise set karoge?',
          choices: [
            {
              id: 'A',
              label: 'True metric track karo: "Kitne mahine bina salary ke sukoon se jee sakta hoon"',
              tag: 'Freedom Metric',
              outcome:
                'Runway clarity aate hi show-off ka pressure 90% khatam ho gaya!',
              statDelta: { confidence: 6, moneyIq: 5 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Bas thoda aur overtime karke sab match karne ki koshish karo',
              tag: 'Burnout Loop',
              outcome:
                'Health aur family time dono sacrifice hue sirf show-off race ke liye.',
              statDelta: { focusPower: -3 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Social circle hi change kar do bina baat kiye',
              tag: 'Extreme Move',
              outcome:
                'Har jagah comparison milega — internal clarity sabse strong shield hai.',
              statDelta: { streetSmarts: 1 },
              xp: 15,
            },
          ],
        },
      },
    },
  },
  {
    id: 'ep-reels-dopamine',
    number: 'EP 02',
    category: 'Focus Power',
    title: 'Padhne Baitha Tha, 2 Ghante Reels Mein Ud Gaye',
    duration: '3 min play',
    xpReward: 50,
    hiddenRuleTitle: 'Friction Controls Your Focus',
    hiddenRuleBody:
      'Willpower phone ke algorithm se hamesha haar jaati hai. Focus badhane ke liye dimaag nahi, environment change karo: phone 10 feet door = 3x focus.',
    byAge: {
      teens: {
        hook: 'Shaam 6 baje Physics/Maths revise karne baithe the. Sirf "5 minute break" ke liye phone uthaya — aur ghadi dekhi toh 8:15 baj chuke the.',
        stage1: {
          prompt: 'Ab guilt aur panic dono aa rahe hain. Agla step kya hoga?',
          choices: [
            {
              id: 'A',
              label: 'Socho "Aaj ka din toh barbaad ho gaya, ab kal subah 4 baje se padhunga"',
              tag: 'Guilt Spiral',
              outcome:
                'Kal subah 4 baje alarm snooze hua aur double regret mila. "All or nothing" sabse bada trap hai.',
              statDelta: { focusPower: -4, confidence: -2 },
              xp: 10,
            },
            {
              id: 'B',
              label: 'Phone silent karke doosre room mein rakho aur sirf 20-min ka micro-block start karo',
              tag: 'Environment Reset',
              outcome:
                'Pehle 4 minute mushkil lage, phir momentum pakda aur 45 minute solid padhai ho gayi!',
              statDelta: { focusPower: 8, confidence: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Phone side mein rakh ke kasam khao "ab nahi dekhunga"',
              tag: 'Weak Friction',
              outcome:
                '12 minute baad ek WhatsApp ping aaya aur haath apne aap phone pe chala gaya.',
              statDelta: { focusPower: -2 },
              xp: 10,
            },
          ],
        },
        stage2: {
          prompt: 'Kal phir ye 2-ghante wala loop na ho, iske liye kaunsa permanent hack lagaoge?',
          choices: [
            {
              id: 'A',
              label: 'Screen grayscale + Reels/Shorts apps ko folder page 3 mein shift + study ke pehle 20 min phone out',
              tag: 'System Design',
              outcome:
                'Dopamine trigger khatam! Bina extra effort ke daily 90 minutes wapas mil gaye.',
              statDelta: { focusPower: 7, streetSmarts: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Instagram delete kar do par YouTube Shorts pe shift ho jao',
              tag: 'Platform Swap',
              outcome:
                'App badla, aadat wahi rahi! Time ab bhi leak ho raha hai.',
              statDelta: { focusPower: -1 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Motivation videos dekho focus karne ke liye',
              tag: 'Fake Productivity',
              outcome:
                'Motivation videos dekhna bhi entertainment hi hai jab tak action na ho.',
              statDelta: { streetSmarts: -1 },
              xp: 10,
            },
          ],
        },
      },
      college: {
        hook: 'Assignment aur coding practice ke beech tabs khule hain, Discord/WhatsApp aur Shorts ek saath chal rahe hain. 3 ghante baad 20% kaam hi hua hai.',
        stage1: {
          prompt: 'Deadline kal hai aur dimaag scattered feel kar raha hai. Kya karoge?',
          choices: [
            {
              id: 'A',
              label: 'Lo-fi music + 4 browser tabs open rakh ke speed mein multitask karo',
              tag: 'Context-Switch Tax',
              outcome:
                'Har switch mein dimaag 15 min khota hai — silly bugs aur double time laga.',
              statDelta: { focusPower: -3 },
              xp: 10,
            },
            {
              id: 'B',
              label: 'Single-tab rule + 25-min Boss Battle timer on (sab notifications paused)',
              tag: 'Deep Sprint',
              outcome:
                '2 sprints mein 80% kaam clean finish ho gaya — raat ki neend bhi bachi!',
              statDelta: { focusPower: 8, streetSmarts: 3 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Pehle 1 ghanta coffee aur chill karke mood banao',
              tag: 'Procrastination',
              outcome:
                'Mood wait karte-karte raat ke 11 baj gaye aur panic mode on ho gaya.',
              statDelta: { focusPower: -2 },
              xp: 10,
            },
          ],
        },
        stage2: {
          prompt: 'Subah uthte hi pehle 30 minute kaise protect karoge?',
          choices: [
            {
              id: 'A',
              label: 'Bed ke paas phone charge mat karo; pehla 45-min block apne hardest skill ko do',
              tag: 'Morning Shield',
              outcome:
                'Din ke pehle ghante mein victory milne se poora din high-energy chalta hai!',
              statDelta: { focusPower: 6, confidence: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Subah sirf emails aur LinkedIn feed check karo',
              tag: 'Reactive Start',
              outcome:
                'Doosron ke updates dekh kar comparison aur distraction se din shuru hua.',
              statDelta: { focusPower: -2 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Weekend pe poora backlog ek saath khatam karne ka plan banao',
              tag: 'Weekend Illusion',
              outcome:
                'Sunday shaam ko guilt ke siwa kuch nahi milta. Daily small blocks jeette hain.',
              statDelta: { streetSmarts: -1 },
              xp: 10,
            },
          ],
        },
      },
      adults: {
        hook: 'Din bhar Slack/WhatsApp pings aur quick status checks mein guzar gaya — shaam 6 baje realize hua ki sabse important deep kaam toh touch hi nahi hua.',
        stage1: {
          prompt: 'Kal ye trap repeat na ho, iske liye kya shift laoge?',
          choices: [
            {
              id: 'A',
              label: 'Raat 11 baje tak jag ke bacha hua kaam niptao',
              tag: 'Burnout Tax',
              outcome:
                'Neend kharab hui aur agle din focus aur zyada toot gaya.',
              statDelta: { focusPower: -4 },
              xp: 10,
            },
            {
              id: 'B',
              label: 'Subah 9:30–10:30 calendar pe "Deep Focus" lock karo, chat notifications 60 min pause',
              tag: 'Time Blocking',
              outcome:
                'Ek hi ghante mein poore din ka sabse high-value output nikal gaya!',
              statDelta: { focusPower: 8, confidence: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Har message ka 30 second mein reply dete raho taaki responsive dikho',
              tag: 'Pseudo-Urgency',
              outcome:
                'Busy dikhe par career-moving deep projects peeche chhoot gaye.',
              statDelta: { streetSmarts: -2 },
              xp: 10,
            },
          ],
        },
        stage2: {
          prompt: 'Shaam ko phone scrolling se family & recharge time kaise bachaoge?',
          choices: [
            {
              id: 'A',
              label: '8:30 PM "Digital Sunset": living room mein phone dock aur 20-min walk/family talk',
              tag: 'Recharge Boundary',
              outcome:
                'Sleep quality aur next-morning clarity dono turbocharge ho gayin!',
              statDelta: { focusPower: 6, streetSmarts: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Dinner ke saath news aur reels dekhte raho unwind hone ke liye',
              tag: 'Fake Rest',
              outcome:
                'Dimaag overstimulated rehta hai aur neend aati nahi.',
              statDelta: { focusPower: -2 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Bas weekends pe phone band karne ki socho',
              tag: 'Delayed Fix',
              outcome:
                'Weekdays ka stress weekends pe bhi carry over ho jaata hai.',
              statDelta: { focusPower: 0 },
              xp: 10,
            },
          ],
        },
      },
    },
  },
  {
    id: 'ep-stage-fear',
    number: 'EP 03',
    category: 'Confidence',
    title: 'Viva / Stage / Public Speaking Fear',
    duration: '3 min play',
    xpReward: 50,
    hiddenRuleTitle: 'Structure Beats Stage Fear',
    hiddenRuleBody:
      'Log perfect English ya fancy words nahi, clear 3-point structure yaad rakhte hain: (1) Main Point, (2) Real Example, (3) Takeaway. Slow pace = instant authority.',
    byAge: {
      teens: {
        hook: 'School assembly ya class viva mein tumhara naam call hua. Answers dimaag mein hain par haath thande ho rahe hain aur lag raha hai sab hasenge.',
        stage1: {
          prompt: 'Mic ya teacher ke saamne jaane se 30 second pehle kya karoge?',
          choices: [
            {
              id: 'A',
              label: 'Poora ratta-maara paragraph speed mein bolne ka try karo taaki jaldi khatam ho',
              tag: 'Panic Speed',
              outcome:
                'Ek word bhoolte hi poora flow toot gaya aur blank ho gaye!',
              statDelta: { confidence: -4 },
              xp: 10,
            },
            {
              id: 'B',
              label: '2 deep breaths lo, aur sirf 3 bullet anchors yaad rakho: Point · Example · Wrap-up',
              tag: '3-Point Anchor',
              outcome:
                'Bina ratte ke natural flow aaya! Teacher ne clarity ki taarif ki.',
              statDelta: { confidence: 8, streetSmarts: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Aaj absent ya tabiyat kharab ka bahana bana do',
              tag: 'Avoidance Trap',
              outcome:
                'Aaj bach gaye, par agle viva ka darr double ho gaya.',
              statDelta: { confidence: -5 },
              xp: 10,
            },
          ],
        },
        stage2: {
          prompt: 'Bolte-bolte beech mein ek tough sawal aa gaya jiska exact answer nahi pata. Reaction?',
          choices: [
            {
              id: 'A',
              label: 'Calmly bolo: "Iska exact data mujhe verify karna hoga, par mere logic ke hisaab se..."',
              tag: 'Honest Poise',
              outcome:
                'Bluff karne ki bajay honesty + logic dikhane se examiner impress ho gaya!',
              statDelta: { confidence: 7, streetSmarts: 5 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Ghuma-phira ke kuch bhi lamba fek do',
              tag: 'Bluff Trap',
              outcome:
                'Teachers aur interviewers bluff 5 second mein pakad lete hain.',
              statDelta: { streetSmarts: -3 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Ghabra ke "Sorry sir kuch nahi aata" bol ke chup ho jao',
              tag: 'Self-Sabotage',
              outcome:
                'Jo aata tha wo bhi showcase nahi kar paaye.',
              statDelta: { confidence: -2 },
              xp: 10,
            },
          ],
        },
      },
      college: {
        hook: 'Internship interview ya college presentation mein 15 logon ke saamne apna project explain karna hai. Dil tez dhadak raha hai.',
        stage1: {
          prompt: 'Presentation start karne ka sabse strong tareeka kaunsa hai?',
          choices: [
            {
              id: 'A',
              label: 'Slide pe likha har sentence word-for-word padh ke sunao',
              tag: 'Slide Reader',
              outcome:
                'Audience 40 second mein phone dekhne lagi.',
              statDelta: { confidence: -3 },
              xp: 10,
            },
            {
              id: 'B',
              label: 'Problem -> What I Built -> 1 Real Result (30-sec hook) se start karo, pauses ke saath',
              tag: 'Hook Structure',
              outcome:
                'Panel turant attentive ho gaya aur cross-questions engaging rahe!',
              statDelta: { confidence: 8, streetSmarts: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Sorry bol ke start karo: "Actually main nervous hoon, English weak hai"',
              tag: 'Pre-Apology',
              outcome:
                'Bina zaroorat apni credibility pehle hi kam kar di. Clarity > accent!',
              statDelta: { confidence: -3 },
              xp: 10,
            },
          ],
        },
        stage2: {
          prompt: 'Stage confidence daily build karne ke liye 10-minute habit kya chunoge?',
          choices: [
            {
              id: 'A',
              label: 'Hafte mein 3 baar 60-sec camera video record karke khud review karo (no posting needed)',
              tag: 'Mirror Reps',
              outcome:
                'Filler words ("umm", "basically") 2 hafte mein gayab aur awaaz solid ho gayi!',
              statDelta: { confidence: 7, focusPower: 3 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Sirf communication books aur TED talks dekhte raho',
              tag: 'Theory Trap',
              outcome:
                'Swimming video dekh kar tairna nahi aata — bolne se hi bolna aata hai.',
              statDelta: { streetSmarts: -1 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Tab tak wait karo jab tak fluent accent na aa jaye',
              tag: 'Perfection Delay',
              outcome:
                'Months nikal gaye aur ek bhi stage chance nahi liya.',
              statDelta: { confidence: -2 },
              xp: 10,
            },
          ],
        },
      },
      adults: {
        hook: 'Senior leadership meeting mein aapke paas ek solid idea hai, par bolne se pehle hesitation ho rahi hai ki log judge karenge.',
        stage1: {
          prompt: 'Apna point rakhne ke liye kaunsa format use karoge?',
          choices: [
            {
              id: 'A',
              label: 'Lambi background story se start karo 4 minute tak',
              tag: 'Slow Lead',
              outcome:
                'Decision makers ne beech mein hi cut karke agla agenda le liya.',
              statDelta: { confidence: -2 },
              xp: 10,
            },
            {
              id: 'B',
              label: 'BLUF Method: Bottom Line Up Front (1 line recommendation + 2 supporting metrics)',
              tag: 'Executive Clarity',
              outcome:
                'Poore room ne dhyan se suna aur aapke proposal pe turant action approve hua!',
              statDelta: { confidence: 8, streetSmarts: 5 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Meeting ke baad chupchap kisi ek colleague ko bata do',
              tag: 'Invisible Credit',
              outcome:
                'Idea kisi aur ne pitch kar diya aur credit bhi le gaya.',
              statDelta: { confidence: -3, streetSmarts: -2 },
              xp: 10,
            },
          ],
        },
        stage2: {
          prompt: 'Kisi ne aapke idea ko aggressively challenge kiya. Calm reply?',
          choices: [
            {
              id: 'A',
              label: '"Great point — let’s compare trade-offs: Option A saves time, Option B cuts risk. Kaunsa priority rakhein?"',
              tag: 'Calm Anchor',
              outcome:
                'Ego fight ki jagah leader-level clarity dikhai — respect double ho gayi!',
              statDelta: { confidence: 7, streetSmarts: 5 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Defensively argue karo aur tone loud kar lo',
              tag: 'Ego Clash',
              outcome:
                'Main point lose ho gaya aur meeting tense ho gayi.',
              statDelta: { streetSmarts: -3 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Turant peeche hat jao: "Haan shayad main galat hoon"',
              tag: 'Under-Assertive',
              outcome:
                'Valid idea bina test kiye drop ho gaya.',
              statDelta: { confidence: -3 },
              xp: 10,
            },
          ],
        },
      },
    },
  },
  {
    id: 'ep-bhedchaal-skill',
    number: 'EP 04',
    category: 'Street Smarts',
    title: '10th/12th Ke Baad Bhedchaal Ya Smart Skill Path?',
    duration: '3 min play',
    xpReward: 55,
    hiddenRuleTitle: 'Skill Stacking Beats Blind Crowd Following',
    hiddenRuleBody:
      'Degree ya stream sirf base hai — asli unfair advantage tab banta hai jab aap apni field ke saath Communication + Digital/AI tools stack karte ho. Proof-of-work > 20 certificates.',
    byAge: {
      teens: {
        hook: 'Sab dost coaching, same stream ya same "trending course" ki bhedchaal mein bhaag rahe hain. Tumhe samajh nahi aa raha ki sirf marks pe bharosa karein ya skills bhi build karein.',
        stage1: {
          prompt: 'Agle 6 mahine ka smart blueprint kya hona chahiye?',
          choices: [
            {
              id: 'A',
              label: 'Sirf textbooks aur 12 ghante ratta — skills college ke baad dekhenge',
              tag: 'Marks-Only Trap',
              outcome:
                'Numbers aa gaye par real-world problem solving, tech aur speaking mein zero confidence raha.',
              statDelta: { streetSmarts: -4 },
              xp: 10,
            },
            {
              id: 'B',
              label: 'Core studies + har weekend 3 ghante 1 real mini-project (AI/design/coding/finance)',
              tag: 'Skill Stacker',
              outcome:
                '12th khatam hone tak tumhare paas marks bhi the aur 4 real projects ka portfolio bhi!',
              statDelta: { streetSmarts: 8, moneyIq: 4, focusPower: 3 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Har hafte naya YouTube "10-lakh package roadmap" dekh ke track badalte raho',
              tag: 'Shiny Object',
              outcome:
                '6 mahine mein 8 fields touch kiye par ek mein bhi depth nahi bani.',
              statDelta: { focusPower: -3 },
              xp: 10,
            },
          ],
        },
        stage2: {
          prompt: 'AI tools (ChatGPT/Gemini) padhai aur skill building mein kaise use karoge?',
          choices: [
            {
              id: 'A',
              label: 'Homework seedha copy-paste kar lo taaki jaldi free ho jao',
              tag: 'Brain Drain',
              outcome:
                'Copy-paste se submission toh hua, par exam aur real test mein dimaag blank ho gaya.',
              statDelta: { focusPower: -3, streetSmarts: -2 },
              xp: 10,
            },
            {
              id: 'B',
              label: 'AI ko "Personal Coach" banao: concepts simple examples se samjho aur khud se 3 quiz puchwao',
              tag: 'AI Leverage',
              outcome:
                'Learning speed 3x badh gayi aur complex topics crystal clear ho gaye!',
              statDelta: { streetSmarts: 7, focusPower: 4 },
              xp: 30,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'AI bilkul use mat karo kyunki "ye cheating hai"',
              tag: 'Old Mindset',
              outcome:
                'Duniya smart tools se aage badh rahi hai — sahi tareeke se seekhna zaroori hai.',
              statDelta: { streetSmarts: -1 },
              xp: 10,
            },
          ],
        },
      },
      college: {
        hook: 'Class ke 80% log wahi 2-3 mass certificates aur same resume template copy kar rahe hain. Recruiter kaise notice karega?',
        stage1: {
          prompt: 'Apna edge banane ke liye kya step loge?',
          choices: [
            {
              id: 'A',
              label: '10 aur free online certificates ikatthe karo LinkedIn pe daalne ke liye',
              tag: 'Certificate Hoarder',
              outcome:
                'Interview mein "Tumne khud kya banaya?" sawal pe blank ho gaye.',
              statDelta: { streetSmarts: -3 },
              xp: 10,
            },
            {
              id: 'B',
              label: '1 Core Skill + AI Workflow + Clear Writing stack karke 2 real public case studies ship karo',
              tag: 'Proof-of-Work',
              outcome:
                'Cold outreach mein turant replies aane lage kyunki kaam dikh raha tha!',
              statDelta: { streetSmarts: 9, confidence: 5 },
              xp: 30,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Sirf CGPA 9.5 ke peeche sab practical clubs aur projects chhod do',
              tag: 'Single-Track Risk',
              outcome:
                'Top CGPA ke baad bhi real-world team skills missing lagin.',
              statDelta: { streetSmarts: -1 },
              xp: 15,
            },
          ],
        },
        stage2: {
          prompt: 'Ek startup founder ko internship ke liye message bhejna hai. Kaunsa message bhejoge?',
          choices: [
            {
              id: 'A',
              label: '"Sir please give internship, I am hardworking, attached resume"',
              tag: 'Generic Spam',
              outcome:
                'Seen-zoned! Roz aise 200 messages aate hain.',
              statDelta: { confidence: -2 },
              xp: 10,
            },
            {
              id: 'B',
              label: '"Built a 2-min teardown of your onboarding flow with 3 quick fixes — can I share the link?"',
              tag: 'Value-First Pitch',
              outcome:
                '18 minute mein reply aa gaya: "Send it over, let’s chat Friday!"',
              statDelta: { confidence: 6, streetSmarts: 6, moneyIq: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Wait karo ki college placement cell khud sab karwa dega',
              tag: 'Passive Mode',
              outcome:
                'Best off-campus opportunities miss ho gayin.',
              statDelta: { streetSmarts: -2 },
              xp: 10,
            },
          ],
        },
      },
      adults: {
        hook: 'Industry AI aur automation se tez badal rahi hai. Sirf purane experience pe tikna risky lag raha hai, par naya start karne ka time kam hai.',
        stage1: {
          prompt: 'Next 90 days ka practical upskilling plan kya hoga?',
          choices: [
            {
              id: 'A',
              label: '₹1,20,000 ka lamba weekend MBA/bootcamp bina clarity kharid lo',
              tag: 'Shiny Credential',
              outcome:
                'Paisa aur weekends gaye, par daily work workflow bilkul nahi badla.',
              statDelta: { moneyIq: -4 },
              xp: 10,
            },
            {
              id: 'B',
              label: 'Apne current role ke 3 repetitive kaam AI + clear frameworks se automate karke measurable impact dikhao',
              tag: 'Applied Leverage',
              outcome:
                'Team ka 5 hrs/week bacha aur appraisal mein aapka case solid ho gaya!',
              statDelta: { streetSmarts: 8, moneyIq: 5 },
              xp: 30,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Socho "Meri field safe hai, AI mujhe touch nahi karega"',
              tag: 'Comfort Trap',
              outcome:
                'AI aapki job nahi lega, par AI use karne wala person aapse tez move karega.',
              statDelta: { streetSmarts: -3 },
              xp: 10,
            },
          ],
        },
        stage2: {
          prompt: 'Nayi skill ko income ya career growth mein kaise convert karoge?',
          choices: [
            {
              id: 'A',
              label: 'Apne results ko 1-page before/after case study mein document karke share karo',
              tag: 'Proof Asset',
              outcome:
                'Inside promotion aur outside offers dono ke doors khul gaye!',
              statDelta: { confidence: 6, moneyIq: 5 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Bas chupchap kaam karte raho bina kisi ko impact bataye',
              tag: 'Silent Worker',
              outcome:
                'Mehnat zyada aur visibility kam reh gayi.',
              statDelta: { confidence: -2 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Har week job switch portals pe bina preparation apply karte raho',
              tag: 'Scattershot',
              outcome:
                'Rejections se unnecessary burnout hua.',
              statDelta: { focusPower: -2 },
              xp: 10,
            },
          ],
        },
      },
    },
  },
  {
    id: 'ep-ghar-argument',
    number: 'EP 05',
    category: 'Confidence',
    title: 'Ghar Mein Argument Ya Misunderstanding',
    duration: '3 min play',
    xpReward: 50,
    hiddenRuleTitle: 'Calm Plan Disarms Emotional Resistance',
    hiddenRuleBody:
      'Parents ya elders jab strict hote hain, toh 80% time uske peeche darr ya care hoti hai, dushmani nahi. Gussa karne se wall banti hai; calm reassurance + clear plan trust jeetta hai.',
    byAge: {
      teens: {
        hook: 'Tumhare parents bol rahe hain: "Phone chhodo, ye coding/design ya art sab time waste hai — sirf board syllabus pe dhyan do!" Ghar mein mahol garam hai.',
        stage1: {
          prompt: 'Uss exact moment mein tumhara response kya hoga?',
          choices: [
            {
              id: 'A',
              label: 'Tez awaaz mein bolo: "Aapko kuch samajh nahi aata, zamana badal gaya hai!" aur room band kar lo',
              tag: 'Ego Escalation',
              outcome:
                'Argument bada hua, phone rules aur strict ho gaye, aur kisi ne tumhari baat suni hi nahi.',
              statDelta: { confidence: -3, streetSmarts: -3 },
              xp: 10,
            },
            {
              id: 'B',
              label: 'Pause lo, unki chinta validate karo: "Main samajh raha hoon aap boards ke liye worried ho. Kya main apna daily study + 45-min skill schedule dikhaun?"',
              tag: 'Calm Alignment',
              outcome:
                'Gusse ki heat 5 second mein neeche aa gayi! Unhe laga aap responsible ban rahe ho.',
              statDelta: { confidence: 7, streetSmarts: 7 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Haan bol ke chup ho jao aur raat ko chhup ke phone chalao',
              tag: 'Trust Leak',
              outcome:
                'Pakde jaane par trust aur zyada toot gaya.',
              statDelta: { streetSmarts: -2 },
              xp: 10,
            },
          ],
        },
        stage2: {
          prompt: 'Trust permanent build karne ke liye 2-week proof kya doge?',
          choices: [
            {
              id: 'A',
              label: 'Pehle school targets complete karke dikhao + Sunday ko apna banaya hua mini project unhe dikhao',
              tag: 'Show Don’t Argue',
              outcome:
                'Parents khud proud feel karne lage aur tumhe support karna shuru kar diya!',
              statDelta: { confidence: 6, focusPower: 4, streetSmarts: 4 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Unhe influencers ke videos bhejo ki dekho log kitna kama rahe hain',
              tag: 'Hype Pitch',
              outcome:
                'Unhe scam aur distraction ka darr aur zyada lagne laga.',
              statDelta: { streetSmarts: -1 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Bas hope karo ki wo khud bhool jayein',
              tag: 'Passive',
              outcome:
                'Agle test score pe wahi argument phir start ho gaya.',
              statDelta: { confidence: -1 },
              xp: 10,
            },
          ],
        },
      },
      college: {
        hook: 'Ghar wale chahte hain tum safe traditional path lo, par tumhe ek startup internship ya creative/tech path try karna hai. Call pe tension ho rahi hai.',
        stage1: {
          prompt: 'Call pe baat bigadne se pehle kaise handle karoge?',
          choices: [
            {
              id: 'A',
              label: 'Call kaat do: "Meri life hai, main khud dekh lunga"',
              tag: 'Burn Bridges',
              outcome:
                'Ghar mein anxiety badhi aur tumhara mental focus bhi disturb raha.',
              statDelta: { streetSmarts: -3 },
              xp: 10,
            },
            {
              id: 'B',
              label: '"Aapki safety concern bilkul valid hai. Mujhe 6 months ka structured trial plan dikhane do — backup plan bhi ready hai"',
              tag: 'Safety + Plan',
              outcome:
                'Backup aur timeline sunte hi resistance 60% kam ho gayi!',
              statDelta: { confidence: 7, streetSmarts: 7 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Bina ladai ke unki baat maan ke apna dream chhod do',
              tag: 'Silent Regret',
              outcome:
                'Shanti toh mili par andar hi andar resentment bhar gayi.',
              statDelta: { confidence: -4 },
              xp: 10,
            },
          ],
        },
        stage2: {
          prompt: '6 months ke trial ke dauran ghar walon ko kaise loop mein rakhoge?',
          choices: [
            {
              id: 'A',
              label: 'Har 2 weeks mein 1 chhota progress update + savings milestone share karo',
              tag: 'Transparent Wins',
              outcome:
                'Unka darr vishwas mein badal gaya — ab wo sabse bade cheerleader hain!',
              statDelta: { confidence: 6, moneyIq: 3 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Koi update mat do, bas end mein surprise dena',
              tag: 'Silence Gap',
              outcome:
                'Communication gap mein relatives ki baatein ghar pe tension badhati rahin.',
              statDelta: { streetSmarts: -1 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Jab paise kam padein tabhi call karo',
              tag: 'Transactional',
              outcome:
                'Trust build nahi ho paaya.',
              statDelta: { streetSmarts: -2 },
              xp: 10,
            },
          ],
        },
      },
      adults: {
        hook: 'Work pressure aur ghar ki expectations ke beech communication gap se misunderstanding ho gayi hai. Partner/family ko lag raha hai aap sunte nahi.',
        stage1: {
          prompt: 'Heated conversation mein sabse pehla step kya loge?',
          choices: [
            {
              id: 'A',
              label: 'Logic aur facts ginana shuru karo ki "Meri galti nahi thi, kaam zyada tha"',
              tag: 'Fix-It Trap',
              outcome:
                'Saamne wale ko laga feelings ignore ho rahi hain — argument aur badha.',
              statDelta: { streetSmarts: -3 },
              xp: 10,
            },
            {
              id: 'B',
              label: 'Pehle 2 minute bina interrupt kiye suno, phir reflect karo: "Main samjha aapko lag raha hai..."',
              tag: 'Empathy Reset',
              outcome:
                'Ego wall turant gir gayi aur real problem 5 minute mein solve ho gayi!',
              statDelta: { confidence: 6, streetSmarts: 8 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'C',
              label: 'Chupchap room chhod ke phone scroll karne lago',
              tag: 'Stonewalling',
              outcome:
                'Cold silence se distance aur badh gaya.',
              statDelta: { streetSmarts: -3 },
              xp: 10,
            },
          ],
        },
        stage2: {
          prompt: 'Ye friction dubara na aaye, uske liye weekly ritual?',
          choices: [
            {
              id: 'A',
              label: 'Sunday 15-min no-phone chai sync: week ke schedules, budgets aur expectations align karna',
              tag: 'Weekly Sync',
              outcome:
                '90% daily chhoti ladaiyan aur surprises khatam ho gaye!',
              statDelta: { focusPower: 4, streetSmarts: 5 },
              xp: 25,
              isOptimal: true,
            },
            {
              id: 'B',
              label: 'Sirf vacations pe baat karenge',
              tag: 'Delayed Repair',
              outcome:
                'Chhoti baatein accumulate hoti rahin.',
              statDelta: { streetSmarts: -1 },
              xp: 10,
            },
            {
              id: 'C',
              label: 'Expensive gift deke baat khatam kar do',
              tag: 'Band-Aid Fix',
              outcome:
                'Paise kharch hue par root misunderstanding wahi rahi.',
              statDelta: { moneyIq: -2 },
              xp: 10,
            },
          ],
        },
      },
    },
  },
];

export const BLITZ_QUESTIONS: Record<AgeMode, BlitzQuestion[]> = {
  teens: [
    {
      id: 'bt-1',
      category: 'moneyIq',
      question: '₹2,000 pocket money milte hi sabse smart Day-1 move kya hai?',
      options: [
        'Jo month-end pe bachega wo save karunga',
        'Pehle ₹400 (20%) alag lock karo, baaki ₹1,600 se enjoy karo',
        'Sabse mehngi cheez pehle kharid lo',
      ],
      correctIndex: 1,
      explanation: 'Pay Future-You First! Month-end pe kabhi kuch nahi bachta.',
    },
    {
      id: 'bt-2',
      category: 'focusPower',
      question: 'Reels ki aadat todne ka sabse reliable tareeka kaunsa hai?',
      options: [
        'Khud ko kasam dena "kal se nahi dekhunga"',
        'Phone doosre room mein rakhna + apps page 3 folder mein shift karna',
        '10 motivational quotes wallpaper pe lagana',
      ],
      correctIndex: 1,
      explanation: 'Environment friction always beats raw willpower.',
    },
    {
      id: 'bt-3',
      category: 'confidence',
      question: 'Class viva mein tough question aaye aur exact answer na pata ho toh?',
      options: [
        'Kuch bhi bluff kar do confidence dikhane ke liye',
        'Calmly bolo kya pata hai, aur jo verify karna hai wo honestly accept karo',
        'Chupchap sir jhuka lo',
      ],
      correctIndex: 1,
      explanation: 'Honesty + structured thinking examiner ka trust jeetti hai.',
    },
    {
      id: 'bt-4',
      category: 'streetSmarts',
      question: 'AI (ChatGPT/Gemini) use karne ka best student tareeka?',
      options: [
        'Seedha homework essay copy-paste karna',
        'Bolna: "Mujhe 12-year-old style example se samjhao aur 3 quiz pucho"',
        'Bilkul use hi na karna',
      ],
      correctIndex: 1,
      explanation: 'AI ko Personal Coach banao, Copy Machine nahi.',
    },
    {
      id: 'bt-5',
      category: 'moneyIq',
      question: '₹999 ki "Limited Time Flash Sale — Ends in 10 mins" dekh ke kya karein?',
      options: [
        'Turant kharido warna offer nikal jayega',
        '24-Hour Rule lagao — agar 24h baad bhi zaroorat lage tabhi socho',
        'Dosto se udhaar leke order karo',
      ],
      correctIndex: 1,
      explanation: 'Fake urgency sales 80% impulse buys karwati hain.',
    },
    {
      id: 'bt-6',
      category: 'streetSmarts',
      question: '10th–12th mein marks ke saath real edge kaise banta hai?',
      options: [
        '20 free certificates ikatthe karke',
        '1–2 real mini projects bana ke + clear communication practice karke',
        'Har roz 5 ghante sirf career videos dekh ke',
      ],
      correctIndex: 1,
      explanation: 'Proof-of-work > passive certificates.',
    },
  ],
  college: [
    {
      id: 'bc-1',
      category: 'streetSmarts',
      question: 'Startup founder ko internship message bhejne ka best hook?',
      options: [
        '"Sir please give internship, I am hardworking"',
        '"Made a 2-min teardown of your product with 3 fixes — can I share?"',
        'Sirf 4-page resume PDF drop kar dena',
      ],
      correctIndex: 1,
      explanation: 'Value-first pitch beats 95% of generic resume spam.',
    },
    {
      id: 'bc-2',
      category: 'moneyIq',
      question: '₹15,000 stipend aate hi Zero-Cost EMI pe ₹40,000 gadget lena kaisa move hai?',
      options: [
        'Smart kyunki "Zero interest" hai',
        'Trap — agle 6–12 months aapka cashflow aur risk-taking bandh jaata hai',
        'Bina soche le lena chahiye',
      ],
      correctIndex: 1,
      explanation: 'No-Cost EMI locks future freedom for depreciating gadgets.',
    },
    {
      id: 'bc-3',
      category: 'focusPower',
      question: 'Coding/design seekhte waqt "Tutorial Hell" se kaise niklein?',
      options: [
        '4 aur playlists save kar lein',
        '20-min video dekh kar video band karo aur 40 min khud toota-phoota project build karo',
        'Jab tak 100% syntax yaad na ho project shuru mat karo',
      ],
      correctIndex: 1,
      explanation: 'Building > passive watching.',
    },
    {
      id: 'bc-4',
      category: 'confidence',
      question: 'Dost peer pressure dein hangout ke liye jab kal deadline hai?',
      options: [
        'Chale jao warna FOMO hoga',
        '"Bhai aaj focus block chal raha hai, kal shaam milte hain!" — warm + firm',
        'Phone switch off karke bhaag jao',
      ],
      correctIndex: 1,
      explanation: 'Warm tone + clear boundary protects both goals and friendships.',
    },
    {
      id: 'bc-5',
      category: 'streetSmarts',
      question: 'Reversible career experiments (hackathon, cold DM, side project) pe kitna time sochna chahiye?',
      options: [
        '3 hafte research karke',
        '2-Way Door Rule: 2 minute mein decide karke 7-day trial start karo',
        'Jab tak sab perfect na ho wait karo',
      ],
      correctIndex: 1,
      explanation: 'Low downside decisions deserve speed, not overthinking.',
    },
  ],
  adults: [
    {
      id: 'ba-1',
      category: 'moneyIq',
      question: 'Wealth building ka sabse practical formula kya hai?',
      options: [
        'Income - Expenses = Savings',
        'Income - Automated Savings (Day 1) = Guilt-Free Expenses',
        'Har bonus se lifestyle upgrade',
      ],
      correctIndex: 1,
      explanation: 'Automate Day-1 savings so lifestyle inflation never eats your surplus.',
    },
    {
      id: 'ba-2',
      category: 'focusPower',
      question: 'Subah se shaam meetings/messages mein din khatam na ho, iska fix?',
      options: [
        'Raat 11 baje tak kaam karna',
        'Calendar pe 60-min Deep Work block subah lock karna + chat pause',
        'Har ping pe 10 second mein reply dena',
      ],
      correctIndex: 1,
      explanation: 'Protect 1 high-value morning block before reacting to everyone else.',
    },
    {
      id: 'ba-3',
      category: 'confidence',
      question: 'Boss ya client Friday shaam ko extra urgent kaam dein toh?',
      options: [
        'Chupchap "Sure" bol ke weekend kharab karo',
        'Trade-off offer karo: "I can do this first, then Task B moves to Tuesday — works?"',
        'Ignore kar do Monday tak',
      ],
      correctIndex: 1,
      explanation: 'Trade-off framing shows maturity and protects bandwidth.',
    },
    {
      id: 'ba-4',
      category: 'streetSmarts',
      question: 'Leadership meetings mein ideas sunne jayein, iska best structure?',
      options: [
        '5 minute ki background history',
        'BLUF: Bottom Line Up Front (Recommendation + 2 Numbers)',
        'Meeting ke baad email bhej dena',
      ],
      correctIndex: 1,
      explanation: 'Decision makers value clarity in the first 20 seconds.',
    },
    {
      id: 'ba-5',
      category: 'streetSmarts',
      question: 'AI tools se real career leverage kaise milta hai?',
      options: [
        'Generic robotic emails likhwa kar',
        'Apne raw thoughts + constraints dekar weekly repetitive bottlenecks automate karke',
        'AI news articles padhte rehkar',
      ],
      correctIndex: 1,
      explanation: 'Context + constraints turn AI into a real productivity multiplier.',
    },
  ],
};

export const TRAP_CHALLENGES: TrapChallenge[] = [
  {
    id: 'trap-urgency',
    title: 'WhatsApp "Limited Batch" Course Offer',
    pitch:
      '"BRO! Sirf aaj raat 12 baje tak ₹9,999 ka AI Mastery Batch sirf ₹1,999 mein! Kal price ₹15,000 ho jayegi — last 2 seats left! Guaranteed ₹80k/month job!"',
    options: [
      'Fake Urgency + Guaranteed Income Bait',
      'Genuine Scholarship Discount',
      'Fair Transparent Pricing',
    ],
    correctIndex: 0,
    breakdown:
      'Red flags: (1) Artificial countdown ("last 2 seats" har roz chalti hai), (2) "Guaranteed job/income" — koi course job guarantee nahi de sakta, sirf aapke skills aur proof-of-work de sakte hain.',
  },
  {
    id: 'trap-fomo-emi',
    title: 'Zero-Cost EMI Lifestyle Hook',
    pitch:
      '"Sirf ₹2,499/month mein le jao ₹60,000 ka flagship phone! Pocket money se easily nikal jayega — abhi upgrade karo warna out-of-date lagoge!"',
    options: [
      'Free Money Opportunity',
      'Cashflow Trap + Status Anchoring',
      'Smart Asset Investment',
    ],
    correctIndex: 1,
    breakdown:
      '₹2,499 chhota lagta hai (anchoring), par 24 mahine tak har mahine aapka cash lock hota hai ek aisi cheez pe jiski value Day 1 se girti hai.',
  },
  {
    id: 'trap-dopamine',
    title: 'The "Bas 5 Minute Aur" Reel Loop',
    pitch:
      '"Abhi toh 7:15 hi baje hain, bas 3-4 informative reels aur dekh leta hoon, phir fresh mind se 7:30 pe full power padhai start karunga!"',
    options: [
      'Healthy Mental Warmup',
      'Dopamine Spiking Before Hard Work',
      'Time Management Hack',
    ],
    correctIndex: 1,
    breakdown:
      'Fast high-dopamine reels ke turant baad textbook ya coding extra boring lagti hai. Pehle 20 min kaam karo, break BAAD mein lo!',
  },
  {
    id: 'trap-sunk-cost',
    title: 'Sunk Cost Peer Trap',
    pitch:
      '"Yaar is 4-ghante ki boring group call ya random game mein 2 ghante toh already lag gaye, ab beech mein chhod ke kya fayda — complete hi kar lete hain."',
    options: [
      'Sunk Cost Fallacy (Protecting Past Waste)',
      'Never-Give-Up Grit',
      'Team Loyalty',
    ],
    correctIndex: 0,
    breakdown:
      'Jo 2 ghante gaye wo wapas nahi aayenge — bache hue 2 ghante bachana hi Street Smartness hai!',
  },
];

export const DAILY_MISSIONS: DailyMission[] = [
  {
    id: 'mission-money',
    statKey: 'moneyIq',
    statLabel: 'Money IQ',
    duration: '10 min',
    xp: 45,
    statBoost: 6,
    byAge: {
      teens: {
        title: 'Build Your First "Future-You" Envelope / UPI Pocket',
        steps: 'Aaj apne pocket money ya cash mein se ₹100–₹200 alag rakh do aur ek chhoti shopping urge ko 24 hours ke liye pause karo.',
        proofPrompt: 'Kya cheez pause ki aur kitne ₹ bachaye?',
      },
      college: {
        title: 'Audit Last 7 Days of UPI Impulse Spends',
        steps: 'UPI history kholo, last 7 days ke 2 unnecessary snack/delivery orders highlight karo, aur unke barabar amount savings vault mein move karo.',
        proofPrompt: 'Kitne ₹ ka leak spot hua?',
      },
      adults: {
        title: 'Kill 1 Silent Subscription or Convenience Leak',
        steps: 'Bank/card statement mein 1 unused subscription ya impulsive convenience habit spot karke cancel/redirect karo.',
        proofPrompt: 'Kaunsa leak band kiya aur monthly saving kitni hui?',
      },
    },
  },
  {
    id: 'mission-focus',
    statKey: 'focusPower',
    statLabel: 'Focus Power',
    duration: '15 min',
    xp: 45,
    statBoost: 6,
    byAge: {
      teens: {
        title: 'Phone-Outside-Room 25-Min Study Sprint',
        steps: 'Apna phone silent karke doosre room mein rakho aur 1 timer set karke 25 minute sirf ek tough chapter ya skill karo.',
        proofPrompt: 'Phone door rakhne ke baad focus kaisa laga?',
      },
      college: {
        title: 'Single-Tab 45-Min Deep Build Block',
        steps: 'Sirf 1 browser tab + 1 editor kholo, WhatsApp/Instagram mute karo, aur apne project ka ek real feature/note finish karo.',
        proofPrompt: '45 min mein kya ship/finish kiya?',
      },
      adults: {
        title: 'Lock Tomorrow’s 60-Min Morning Deep Work Slot',
        steps: 'Kal subah 9:30–10:30 calendar pe "Focus Block" mark karo aur Slack/email pauses plan karo.',
        proofPrompt: 'Kis 1 high-leverage task ke liye slot lock kiya?',
      },
    },
  },
  {
    id: 'mission-confidence',
    statKey: 'confidence',
    statLabel: 'Confidence',
    duration: '10 min',
    xp: 45,
    statBoost: 6,
    byAge: {
      teens: {
        title: 'Record a 60-Second Self-Talk Pitch (Private)',
        steps: 'Apne phone camera ke saamne 60 second mein apna favourite topic 3-Point Rule (Point · Example · Takeaway) se explain karo aur khud dekho.',
        proofPrompt: 'Apni awaaz aur pace mein kya ek cheez improve dikhi?',
      },
      college: {
        title: 'Send 1 Value-First Message to a Senior or Builder',
        steps: 'LinkedIn/X par 1 insaan ko 3-line message bhejo: 1 specific appreciation + 1 tiny idea/question (no generic "Please help").',
        proofPrompt: 'Kisko aur kis topic pe message bheja?',
      },
      adults: {
        title: 'Use the BLUF Rule in 1 Real Conversation or Email',
        steps: 'Agle email ya call mein 2-minute buildup skip karke pehli line mein clear recommendation + next step likho.',
        proofPrompt: 'Saamne wale ka response kitna fast/clear raha?',
      },
    },
  },
  {
    id: 'mission-street',
    statKey: 'streetSmarts',
    statLabel: 'Street Smarts',
    duration: '10 min',
    xp: 45,
    statBoost: 6,
    byAge: {
      teens: {
        title: 'Turn AI Into a Socratic Coach for 1 Tough Topic',
        steps: 'Kisi confusing subject chapter ke liye AI ko bolo: "Give me 1 desi real-life example and quiz me with 3 questions one by one."',
        proofPrompt: 'Kaunsa topic 10 minute mein clear hua?',
      },
      college: {
        title: 'Outline 1 Weekend Proof-of-Work Artifact',
        steps: 'Certificate dekhne ki jagah ek 2-hour buildable mini project, teardown, ya GitHub demo ka 3-step outline likho.',
        proofPrompt: 'Is weekend kya public proof ship karoge?',
      },
      adults: {
        title: 'Document 1 Messy Workflow Into a Reusable AI SOP',
        steps: 'Apne week ke 1 boring repetitive task ke liye ek structured prompt template banao jo 30 min bacha sake.',
        proofPrompt: 'Kaunse task pe kitna time save hone wala hai?',
      },
    },
  },
];
