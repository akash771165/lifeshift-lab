export type AgeMode = 'teens' | 'college' | 'adults';

export type LifeTrack =
  | 'all'
  | 'money'
  | 'focus'
  | 'communication'
  | 'ai';

export type SimulatorKind =
  | 'impulse-filter'
  | 'budget-splitter'
  | 'time-audit'
  | 'decision-matrix'
  | 'script-builder'
  | 'boundary-builder'
  | 'prompt-transformer'
  | 'proof-picker';

export interface AgeProfile {
  id: AgeMode;
  label: string;
  shortLabel: string;
  audienceContext: string;
  heroSubline: string;
  twoMinAction: {
    id: string;
    title: string;
    context: string;
    steps: string[];
    expectedWin: string;
  };
  visualizerDefaults: {
    monthlySave: number;
    dailyLeak: number;
    years: number;
    deepFocusMins: number;
    scrollHours: number;
    weeklySkillHours: number;
    projectsShipped: number;
    aiLeverage: number;
  };
}

export interface AgeAdaptedModuleCopy {
  trap: string;
  rule: string;
  doTodayTitle: string;
  doTodaySteps: string;
  exampleScenario: string;
}

export interface SkillModule {
  id: string;
  indexLabel: string;
  track: Exclude<LifeTrack, 'all'>;
  trackName: string;
  durationLabel: string;
  title: string;
  simulatorKind: SimulatorKind;
  simulatorTitle: string;
  byAge: Record<AgeMode, AgeAdaptedModuleCopy>;
}

export const LIFE_TRACKS: { id: LifeTrack; label: string }[] = [
  { id: 'all', label: 'All Tracks' },
  { id: 'money', label: 'Money & Smart Spending' },
  { id: 'focus', label: 'Decision & Focus Systems' },
  { id: 'communication', label: 'Communication & Confidence' },
  { id: 'ai', label: 'Digital & AI Leverage' },
];

export const AGE_PROFILES: Record<AgeMode, AgeProfile> = {
  teens: {
    id: 'teens',
    label: '10th–12th Teens',
    shortLabel: '10th–12th',
    audienceContext: 'Boards, pocket money, stream tension & first real skills',
    heroSubline:
      'Board marks matter, par real life marksheet se nahi chalti. Learn how money, deep focus, bold communication, and AI tools actually work — aaj hi try karo.',
    twoMinAction: {
      id: 'two-min-teens',
      title: 'The 2-Min Phone Detox + Savings Lock',
      context: 'Before scrolling next reel',
      steps: [
        'Move Instagram / YouTube Shorts out of your phone home-screen into a folder on page 3.',
        'Put ₹100 from your pocket money aside in a separate envelope or jar — aaj ka "Future-You" cut.',
      ],
      expectedWin: 'Saves ~45 mins daily & builds your first micro-habit today.',
    },
    visualizerDefaults: {
      monthlySave: 1500,
      dailyLeak: 120,
      years: 8,
      deepFocusMins: 60,
      scrollHours: 3.0,
      weeklySkillHours: 6,
      projectsShipped: 2,
      aiLeverage: 2,
    },
  },
  college: {
    id: 'college',
    label: 'College & Early Career',
    shortLabel: 'College & Job',
    audienceContext: 'Internships, hostel budget, portfolio & career clarity',
    heroSubline:
      'CGPA sirf entry ticket hai — selection aur salary proof-of-work aur smart habits se milti hai. Practice real skills in 10 minutes today.',
    twoMinAction: {
      id: 'two-min-college',
      title: 'The 2-Min Cold Pitch Draft',
      context: 'Unlock hidden internships & mentors',
      steps: [
        'Pick 1 person doing work you admire on LinkedIn or X.',
        'Write a 3-line message: 1 specific thing you liked + 1 tiny value idea + 1 easy question.',
      ],
      expectedWin: 'Beats 95% of students who only send generic "Looking for internship" resumes.',
    },
    visualizerDefaults: {
      monthlySave: 5000,
      dailyLeak: 250,
      years: 10,
      deepFocusMins: 90,
      scrollHours: 2.5,
      weeklySkillHours: 10,
      projectsShipped: 4,
      aiLeverage: 3,
    },
  },
  adults: {
    id: 'adults',
    label: 'Working Adults & All Ages',
    shortLabel: 'All Ages',
    audienceContext: 'Salary compounding, time leverage, boundaries & upskilling',
    heroSubline:
      'Salary badhti hai par savings aur time dono leak hote rehte hain? Replace autopilot stress with simple, repeatable daily systems.',
    twoMinAction: {
      id: 'two-min-adults',
      title: 'The 2-Min Auto-Leak Audit',
      context: 'Stop silent monthly drains',
      steps: [
        'Open your bank / UPI history for the last 7 days and highlight 2 impulse food or subscription spends.',
        'Cancel 1 unused trial or move that exact ₹ amount into your SIP / emergency fund right now.',
      ],
      expectedWin: 'Instant monthly cashflow clarity without making complex Excel sheets.',
    },
    visualizerDefaults: {
      monthlySave: 15000,
      dailyLeak: 400,
      years: 12,
      deepFocusMins: 90,
      scrollHours: 2.0,
      weeklySkillHours: 8,
      projectsShipped: 5,
      aiLeverage: 3,
    },
  },
};

export const SKILL_MODULES: SkillModule[] = [
  {
    id: 'money-24h-rule',
    indexLabel: '01',
    track: 'money',
    trackName: 'Money & Smart Spending',
    durationLabel: '5 min action',
    title: 'Beat the Impulse Trap with the 24-Hour Rule',
    simulatorKind: 'impulse-filter',
    simulatorTitle: 'Impulse & Need-vs-Want Filter',
    byAge: {
      teens: {
        trap: 'Dosto ke saath cafe, quick-commerce snacks, ya trending sneakers dekh kar turant UPI kar dena — aur mahine ke end mein pocket money zero.',
        rule: 'Har non-essential cheez par 24 ghante ka pause lagao. Agar 24h baad bhi utna hi zaroori lage, tabhi lo; warna wo paisa apne skill/saving jar mein daalo.',
        doTodayTitle: 'Pause 1 impulse urge today',
        doTodaySteps: 'Pick 1 item currently in your wishlist/cart, write its ₹ price in the filter below, and wait 24 hours before buying.',
        exampleScenario: '₹499 hoodie deal or ₹220 late-night food delivery craving.',
      },
      college: {
        trap: 'Sale notifications, late-night Zomato/Swiggy orders, aur EMIs on gadgets jo hostel allowance ya stipend ko kha jaate hain.',
        rule: 'Price ko hours-of-effort mein convert karo. Pucho: "Kya ye cheez mere 6 ghante ki internship mehnat ke barabar value deti hai?"',
        doTodayTitle: 'Run 1 cart item through the Effort Test',
        doTodaySteps: 'Check your last 3 UPI impulse buys or current shopping cart and apply the 24-Hour Rule to the next one.',
        exampleScenario: '₹2,499 earbuds upgrade when your current ones work fine.',
      },
      adults: {
        trap: 'Lifestyle inflation — har salary hike ke saath EMI, upgrades, aur convenience spending badh jaana, jabki net savings flat rehti hai.',
        rule: '₹1,000 se upar har non-utility purchase par 24–72 hours ka cooling period rakho. 80% impulse cravings 1 din mein fade ho jaati hain.',
        doTodayTitle: 'Audit 1 recurring comfort spend',
        doTodaySteps: 'Pick 1 planned upgrade or cart item this week and test it with the Impulse Filter below.',
        exampleScenario: '₹4,500 impulse gadget or ₹800/day food delivery habit.',
      },
    },
  },
  {
    id: 'money-paycheck-split',
    indexLabel: '02',
    track: 'money',
    trackName: 'Money & Smart Spending',
    durationLabel: '7 min action',
    title: 'Pay Future-You First (Zero-Jargon Budgeting)',
    simulatorKind: 'budget-splitter',
    simulatorTitle: '50 · 30 · 20 Instant Money Splitter',
    byAge: {
      teens: {
        trap: 'Saara pocket money pehle kharch karna aur sochna "jo bachega wo save karunga" — end mein kuch nahi bachta.',
        rule: 'Jaise hi pocket money ya gift cash mile, pehle 20% alag rakh do (Future-You), phir baaki se kharcha plan karo.',
        doTodayTitle: 'Split your monthly pocket money',
        doTodaySteps: 'Enter your monthly pocket money in the splitter below and set aside your 20% bucket physically or in a separate UPI pocket.',
        exampleScenario: '₹2,000 monthly pocket money -> ₹400 locked first, ₹1,600 guilt-free.',
      },
      college: {
        trap: 'Stipend ya allowance aate hi pehle week mein party/shopping aur last week mein dosto se udhaar.',
        rule: '50% Essentials (mess/travel/books) · 30% Fun & Skill Upgrades · 20% Emergency + Index/RD. Saving pehle day pe auto-move karo.',
        doTodayTitle: 'Set your Day-1 Split Rule',
        doTodaySteps: 'Calculate your exact ₹ buckets below and create a separate bank/saving vault for the 20% share.',
        exampleScenario: '₹12,000 monthly allowance/stipend -> ₹2,400 saved on Day 1.',
      },
      adults: {
        trap: 'Wait karna ki month-end pe surplus bachega toh invest karenge — aur bina tracking ke fixed costs 80% salary kha jaate hain.',
        rule: 'Income - Savings = Expenses (reverse the formula). Day 1 pe minimum 20% automate karo, phir baaki se budget chalao.',
        doTodayTitle: 'Lock your Day-1 Savings Split',
        doTodaySteps: 'Run your monthly take-home through the splitter below and verify if your essentials exceed 55%.',
        exampleScenario: '₹60,000 salary -> ₹12,000 auto-invested on the 1st of every month.',
      },
    },
  },
  {
    id: 'focus-energy-audit',
    indexLabel: '03',
    track: 'focus',
    trackName: 'Decision & Focus Systems',
    durationLabel: '8 min action',
    title: 'Fix Energy Leaks Before Making a Timetable',
    simulatorKind: 'time-audit',
    simulatorTitle: '24-Hour Energy & Focus Audit',
    byAge: {
      teens: {
        trap: '12-ghante ka unrealistic study timetable banana jo Day 2 par hi toot jaata hai, aur phir guilt mein 3 ghante Reels dekhna.',
        rule: 'Time management se pehle Attention management karo. Din ke sirf 2 focused 45-min blocks (phone dusre room mein) 6 ghante ki distracted padhai ko hara dete hain.',
        doTodayTitle: 'Run a 45-min Phone-Outside Block',
        doTodaySteps: 'Use the audit below to find your daily scroll leak, then put your phone in another room for just one 45-minute study/skill block today.',
        exampleScenario: 'Cutting 2h of random shorts gives back 730 hours a year.',
      },
      college: {
        trap: '"Main busy hoon" feel karna kyunki lectures, chats, aur tabs sab ek saath khule hain — par deep skill output zero hai.',
        rule: 'Din ka pehla 60-minute deep block (no notifications) apne sabse tough project ya coding/design skill ko do.',
        doTodayTitle: 'Reclaim your first 60 minutes',
        doTodaySteps: 'Check your daily leak ratio below and schedule tomorrow’s first 60 mins as a zero-notification build block.',
        exampleScenario: 'Building 1 real portfolio feature before checking WhatsApp/Discord.',
      },
      adults: {
        trap: 'Subah se shaam meetings aur messages mein react karte rehna, aur important career/health goals ko "weekend pe dekhunga" bolkar taalna.',
        rule: 'Protect 1 non-negotiable 60-min Deep Work window before noon. Reactive kaam hamesha bacha hua time bhar dega agar tum boundary na banao.',
        doTodayTitle: 'Block 1 Deep Work slot on calendar',
        doTodaySteps: 'Audit your 24h split below and lock a 60-minute "Busy / Focus" block on tomorrow’s calendar right now.',
        exampleScenario: 'Finishing deep strategy work between 9:30–10:30 AM with Slack paused.',
      },
    },
  },
  {
    id: 'focus-decision-matrix',
    indexLabel: '04',
    track: 'focus',
    trackName: 'Decision & Focus Systems',
    durationLabel: '5 min action',
    title: 'Overthinking Stopper: Reversible vs Irreversible',
    simulatorKind: 'decision-matrix',
    simulatorTitle: '2-Minute Decision Clarity Matrix',
    byAge: {
      teens: {
        trap: 'Chhoti decisions (kaunsa coding language start karu, kaunsi book kharidu) par 3 hafte sochna aur start hi na karna.',
        rule: '2-Way Door Rule: Agar decision reverse ho sakta hai (course, club, side project), toh 2 minute mein decide karke start karo. Sirf 1-Way Doors (stream change, big money) par 48h research karo.',
        doTodayTitle: 'Unblock 1 pending decision today',
        doTodaySteps: 'Pick 1 thing you have been procrastinating on this week, test it in the matrix below, and take the first step today.',
        exampleScenario: 'Starting Python vs JS? Both are reversible — pick one in 2 mins and build.',
      },
      college: {
        trap: 'Perfect startup idea, perfect tech stack, ya perfect resume template dhundhte rehna jabki action 0 rehta hai.',
        rule: 'Clarity comes from action, not thinking. Reversible choices ko fast test karo; sirf high-stakes commitments par slow raho.',
        doTodayTitle: 'Execute 1 delayed 2-Way Door choice',
        doTodaySteps: 'Run your stuck choice through the matrix below and commit to a 7-day mini experiment today.',
        exampleScenario: 'Joining a hackathon or emailing a professor — zero permanent downside.',
      },
      adults: {
        trap: 'Analysis paralysis — har side project, workout plan, ya career skill ko over-research karna bina 1 week try kiye.',
        rule: 'Ask: "Agar ye 30 din baad fail hua toh kya main wapas aa sakta hoon?" Haan toh aaj start karo, perfection baad mein aata hai.',
        doTodayTitle: 'Ship 1 small experiment today',
        doTodaySteps: 'Test a decision you have postponed this month in the matrix below and set a 48-hour start trigger.',
        exampleScenario: 'Starting a weekend skill sprint or switching daily routine.',
      },
    },
  },
  {
    id: 'comm-clear-ask',
    indexLabel: '05',
    track: 'communication',
    trackName: 'Communication & Confidence',
    durationLabel: '6 min action',
    title: 'Ask Clearly Without Hesitation (3-Line Script)',
    simulatorKind: 'script-builder',
    simulatorTitle: 'Clear Ask & Pitch Script Builder',
    byAge: {
      teens: {
        trap: 'Parents, teachers, ya seniors se kuch maangne se pehle darna, ya lamba-chauda vague message likhna jiska reply nahi aata.',
        rule: 'Strong communication = Respect + Clarity + Plan. "Mujhe ye chahiye" ke bajay bolo: Context + Why it helps + What exact step you will take.',
        doTodayTitle: 'Send 1 clear, structured ask today',
        doTodaySteps: 'Use the script builder below to draft a clean message to a parent, teacher, or senior — and send or speak it today.',
        exampleScenario: 'Asking parents to support a ₹1,500 coding/design workshop with a clear outcome plan.',
      },
      college: {
        trap: '"Hi sir, any vacancy?" jaise lazy messages bhejna jo har recruiter ignore kar deta hai.',
        rule: '3-Line Rule: (1) Specific compliment/context, (2) Proof of what you built, (3) Low-friction ask (10-min feedback or trial task).',
        doTodayTitle: 'Draft & send 1 high-signal message',
        doTodaySteps: 'Build your personalized 3-line outreach message below and send it to 1 founder, senior, or alumni today.',
        exampleScenario: 'Offering to redesign 1 landing section or analyze 1 dataset as proof of work.',
      },
      adults: {
        trap: 'Apne kaam aur impact ko silently karte rehna aur ummeed karna ki manager ya client khud notice kar lega.',
        rule: 'Make it easy for decision-makers to say Yes: Lead with the Outcome, state your specific Proposal, and suggest next steps.',
        doTodayTitle: 'Send 1 clear value proposal',
        doTodaySteps: 'Generate a sharp 3-line ask below for a raise discussion, deadline reset, or client pitch and save it to use today.',
        exampleScenario: 'Asking for scope clarity or proposing a new workflow improvement.',
      },
    },
  },
  {
    id: 'comm-boundary-no',
    indexLabel: '06',
    track: 'communication',
    trackName: 'Communication & Confidence',
    durationLabel: '5 min action',
    title: 'Say "No" Politely Without Losing Friends',
    simulatorKind: 'boundary-builder',
    simulatorTitle: 'Guilt-Free "No" Boundary Generator',
    byAge: {
      teens: {
        trap: 'Peer pressure mein aakar har outing, gaming session, ya time-pass group call ko "Haan" bol dena taaki FOMO na ho.',
        rule: 'Acknowledge + Honest Boundary + Alternative. Dost asli honge toh tumhari focus boundary respect karenge.',
        doTodayTitle: 'Practice 1 polite "No" today',
        doTodaySteps: 'Pick a real situation in the boundary generator below and keep the 1-line reply ready for the next distraction invite.',
        exampleScenario: '"Bhai aaj skip kar raha hoon — 8 baje ka ek target finish karna hai, kal milte hain!"',
      },
      college: {
        trap: 'Har club duty, random hangout, ya group assignment akele lena kyunki "No" bolne mein awkward lagta hai.',
        rule: 'Every "Yes" to random chaos is a silent "No" to your own career goals. Warm tone rakho, par clear boundary set karo.',
        doTodayTitle: 'Protect 1 evening this week',
        doTodaySteps: 'Choose a scenario below to generate a respectful boundary script and use it on a low-priority request today.',
        exampleScenario: 'Declining a last-minute hangout before an exam or project deadline.',
      },
      adults: {
        trap: 'Har urgent-sounding request, late-evening call, ya uncompensated extra task ko turant "Sure, I will do it" bol dena.',
        rule: 'Protect bandwidth by offering trade-offs: "Main ye kar sakta hoon, par phir Task B kal shift hoga — kaunsa priority rakhein?"',
        doTodayTitle: 'Use 1 trade-off boundary today',
        doTodaySteps: 'Select your current pressure scenario below and customize a calm, firm boundary reply.',
        exampleScenario: 'Handling weekend work pings or unscheduled scope creep politely.',
      },
    },
  },
  {
    id: 'ai-prompt-leverage',
    indexLabel: '07',
    track: 'ai',
    trackName: 'Digital & AI Leverage',
    durationLabel: '6 min action',
    title: 'Turn AI Into a Thinking Coach, Not a Copy-Paste Shortcut',
    simulatorKind: 'prompt-transformer',
    simulatorTitle: 'Weak vs High-Leverage Prompt Lab',
    byAge: {
      teens: {
        trap: 'AI se seedha homework ya essay copy-paste kar lena — isse school task jaldi hota hai par tumhara apna dimaag slow ho jaata hai.',
        rule: 'AI ko "Answer Machine" nahi, "Personal Tutor" banao. Formula: Role + My Level + Ask me 3 questions / Quiz me.',
        doTodayTitle: 'Learn 1 tough topic using Socratic AI',
        doTodaySteps: 'Build a structured tutor prompt below and test it on 1 chapter or concept you find confusing today.',
        exampleScenario: 'Learning Quadratic Equations or Compound Interest with real-life examples + 3 quiz checks.',
      },
      college: {
        trap: 'Generic 1-line prompts likhna ("Write code for X" / "Make resume") aur phir bland, robotic output milna jo har kisi ke paas hai.',
        rule: 'Context + Constraint + Critique. AI se pehle apna rough draft critique karwao ya edge cases pucho — tab output 10x sharp banta hai.',
        doTodayTitle: 'Upgrade 1 study or code workflow',
        doTodaySteps: 'Transform a vague prompt into a structured Context + Constraint prompt below and run it on a real assignment.',
        exampleScenario: 'Getting code review feedback on your React/Python project instead of blind copy-paste.',
      },
      adults: {
        trap: 'Ya toh AI ko bilkul ignore karna, ya generic emails likhwakar robotic sound karna.',
        rule: 'Give AI your raw bullet points, target audience, and tone constraints. Use it to eliminate blank-page friction and structure messy thoughts.',
        doTodayTitle: 'Automate 1 messy task in 5 mins',
        doTodaySteps: 'Use the Prompt Lab below to turn a real work/life bottleneck (meeting summary, learning plan, or email) into a sharp prompt.',
        exampleScenario: 'Turning messy voice notes into a crisp 5-bullet client action plan.',
      },
    },
  },
  {
    id: 'ai-proof-of-work',
    indexLabel: '08',
    track: 'ai',
    trackName: 'Digital & AI Leverage',
    durationLabel: '12 min action',
    title: 'Proof-of-Work > Collecting 20 Certificates',
    simulatorKind: 'proof-picker',
    simulatorTitle: 'Weekend 2-Hour Proof-of-Work Builder',
    byAge: {
      teens: {
        trap: 'Sirf YouTube tutorials aur free certificates ikattha karte rehna bina khud kuch banaye — "Tutorial Hell" mein phans jaana.',
        rule: '1 chhota real project (even a 1-page website, mini budget sheet, or Canva guide) 10 passive video courses se zyada sikhata aur dikhata hai.',
        doTodayTitle: 'Pick & outline your 1st mini-project',
        doTodaySteps: 'Choose an interest area in the Proof Builder below and spend 12 minutes outlining your 1st tiny project today.',
        exampleScenario: 'Building a Cricket Stats Tracker or School Notes Organizer page.',
      },
      college: {
        trap: '25 Udemy/Coursera certificates LinkedIn pe daalna par interview mein "Tumne khud kya banaya?" par blank ho jaana.',
        rule: 'Every skill needs 1 public artifact: GitHub repo, live demo, case study PDF, or teardown thread. Show, don’t just claim.',
        doTodayTitle: 'Scope 1 shippable weekend artifact',
        doTodaySteps: 'Use the Proof Builder below to pick a 2-hour buildable project and create its folder/repo or outline right now.',
        exampleScenario: 'A 1-page UX teardown of a local brand or a mini automation tool.',
      },
      adults: {
        trap: 'Skill upgrade sirf "courses dekhne" tak seemit rakhna bina current role ya side income mein apply kiye.',
        rule: 'Learn -> Apply on a real work problem within 48 hours -> Document the result (time saved, revenue added, clarity built).',
        doTodayTitle: 'Create 1 measurable work artifact',
        doTodaySteps: 'Select your domain below and outline a tiny weekend proof-of-work tool, template, or case study.',
        exampleScenario: 'Building a reusable AI SOP template that saves your team 3 hours/week.',
      },
    },
  },
];
