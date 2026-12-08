import React, { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { AgeMode, SimulatorKind } from '../data/lifeshiftData';

interface MiniSimulatorProps {
  kind: SimulatorKind;
  ageMode: AgeMode;
  onLogSavedMoney?: (amount: number) => void;
  onToolUsed?: (kind: SimulatorKind) => void;
}

function formatINR(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(n)));
}

export const MiniSimulator: React.FC<MiniSimulatorProps> = ({
  kind,
  ageMode,
  onLogSavedMoney,
  onToolUsed,
}) => {
  // 1. Impulse Filter State
  const [itemName, setItemName] = useState(
    ageMode === 'teens' ? 'Sneakers / Cafe Snack' : ageMode === 'college' ? 'Gadget Upgrade' : 'Impulse Cart Order'
  );
  const [itemPrice, setItemPrice] = useState(
    ageMode === 'teens' ? 499 : ageMode === 'college' ? 1999 : 3500
  );
  const [isNeed, setIsNeed] = useState(false);
  const [waited24h, setWaited24h] = useState(false);
  const [loggedSave, setLoggedSave] = useState(false);

  // 2. Budget Splitter State
  const [monthlyIncome, setMonthlyIncome] = useState(
    ageMode === 'teens' ? 2000 : ageMode === 'college' ? 12000 : 60000
  );

  // 3. Time Audit State
  const [sleepHrs, setSleepHrs] = useState(7.5);
  const [workStudyHrs, setWorkStudyHrs] = useState(ageMode === 'teens' ? 7 : 8);
  const [scrollHrs, setScrollHrs] = useState(ageMode === 'teens' ? 3 : 2.5);

  // 4. Decision Matrix State
  const [decisionText, setDecisionText] = useState(
    ageMode === 'teens'
      ? 'Start a small weekend coding/design project'
      : ageMode === 'college'
      ? 'Message 5 alumni for feedback'
      : 'Start a 30-day morning skill sprint'
  );
  const [reversible, setReversible] = useState(true);
  const [highImpact, setHighImpact] = useState(true);

  // 5. Script Builder State
  const [recipient, setRecipient] = useState(
    ageMode === 'teens' ? 'Papa / Mentor' : ageMode === 'college' ? 'Founder / Senior' : 'Manager / Client'
  );
  const [askGoal, setAskGoal] = useState(
    ageMode === 'teens'
      ? 'joining a ₹1,200 weekend design workshop'
      : ageMode === 'college'
      ? 'a 10-min feedback call on my project'
      : 'reallocating 2 low-value meetings to deep work'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // 6. Boundary Builder State
  const [pressureSource, setPressureSource] = useState<'friend' | 'group' | 'senior' | 'relative'>(
    ageMode === 'adults' ? 'senior' : 'friend'
  );

  // 7. Prompt Transformer State
  const [promptMode, setPromptMode] = useState<'weak' | 'strong'>('strong');
  const [promptTopic, setPromptTopic] = useState(
    ageMode === 'teens'
      ? 'Compound Interest & Trigonometry basics'
      : ageMode === 'college'
      ? 'My React portfolio project review'
      : 'Weekly team workflow bottleneck'
  );

  // 8. Proof-of-Work Picker State
  const [proofArea, setProofArea] = useState<'tech' | 'design' | 'money' | 'speaking'>('tech');

  // Update age-appropriate defaults when ageMode switches
  useEffect(() => {
    setItemName(
      ageMode === 'teens' ? 'Sneakers / Cafe Snack' : ageMode === 'college' ? 'Gadget Upgrade' : 'Impulse Cart Order'
    );
    setItemPrice(ageMode === 'teens' ? 499 : ageMode === 'college' ? 1999 : 3500);
    setMonthlyIncome(ageMode === 'teens' ? 2000 : ageMode === 'college' ? 12000 : 60000);
    setDecisionText(
      ageMode === 'teens'
        ? 'Start a small weekend coding/design project'
        : ageMode === 'college'
        ? 'Message 5 alumni for feedback'
        : 'Start a 30-day morning skill sprint'
    );
    setRecipient(
      ageMode === 'teens' ? 'Papa / Mentor' : ageMode === 'college' ? 'Founder / Senior' : 'Manager / Client'
    );
    setAskGoal(
      ageMode === 'teens'
        ? 'joining a ₹1,200 weekend design workshop'
        : ageMode === 'college'
        ? 'a 10-min feedback call on my project'
        : 'reallocating 2 low-value meetings to deep work'
    );
    setPromptTopic(
      ageMode === 'teens'
        ? 'Compound Interest & Trigonometry basics'
        : ageMode === 'college'
        ? 'My React portfolio project review'
        : 'Weekly team workflow bottleneck'
    );
    setLoggedSave(false);
  }, [ageMode]);

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored if clipboard blocked
    }
    setCopiedId(id);
    onToolUsed?.(kind);
    window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
  };

  if (kind === 'impulse-filter') {
    const verdict = isNeed
      ? { label: 'Smart Essential', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200', note: 'Genuine need — buy mindfully and compare prices once.' }
      : waited24h
      ? { label: 'Deliberate Want', tone: 'text-amber-700 bg-amber-50 border-amber-200', note: 'You waited 24h. Only buy if it fits your 30% fun bucket.' }
      : { label: 'Pause 24 Hours', tone: 'text-rose-700 bg-rose-50 border-rose-200', note: `Dopamine spike! Skip right now and keep ${formatINR(itemPrice)} for Future-You.` };

    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <label className="block">
            <span className="text-[11px] font-medium text-slate-600">Item on your mind</span>
            <input
              type="text"
              value={itemName}
              onChange={(e) => {
                setItemName(e.target.value);
                setLoggedSave(false);
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-medium text-slate-600">Price (₹)</span>
            <input
              type="number"
              min={10}
              step={50}
              value={itemPrice}
              onChange={(e) => {
                setItemPrice(Math.max(0, Number(e.target.value)));
                setLoggedSave(false);
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums focus:border-emerald-500 focus:outline-none"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIsNeed((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              isNeed
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {isNeed ? '✓ Real Need' : 'Is it a real Need?'}
          </button>
          <button
            type="button"
            onClick={() => setWaited24h((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              waited24h
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {waited24h ? '✓ Waited 24 Hours' : 'Waited 24h already?'}
          </button>
        </div>

        <div className={`rounded-lg border p-3 ${verdict.tone}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold">{verdict.label}</span>
            {!isNeed && !waited24h && itemPrice > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (!loggedSave) {
                    onLogSavedMoney?.(itemPrice);
                    onToolUsed?.(kind);
                    setLoggedSave(true);
                  }
                }}
                className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                {loggedSave ? `Saved ${formatINR(itemPrice)} ✓` : `Skip & Save ${formatINR(itemPrice)}`}
              </button>
            )}
          </div>
          <p className="mt-1 text-xs opacity-90">{verdict.note}</p>
        </div>
      </div>
    );
  }

  if (kind === 'budget-splitter') {
    const essentials = monthlyIncome * 0.5;
    const fun = monthlyIncome * 0.3;
    const future = monthlyIncome * 0.2;

    return (
      <div className="space-y-3">
        <label className="block">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">
              {ageMode === 'teens'
                ? 'Monthly Pocket Money'
                : ageMode === 'college'
                ? 'Monthly Stipend / Allowance'
                : 'Monthly Take-Home Income'}
            </span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {formatINR(monthlyIncome)}
            </span>
          </div>
          <input
            type="range"
            min={ageMode === 'teens' ? 500 : ageMode === 'college' ? 3000 : 15000}
            max={ageMode === 'teens' ? 10000 : ageMode === 'college' ? 40000 : 200000}
            step={ageMode === 'teens' ? 250 : 1000}
            value={monthlyIncome}
            onChange={(e) => {
              setMonthlyIncome(Number(e.target.value));
              onToolUsed?.(kind);
            }}
            className="lab-slider mt-2 w-full bg-slate-200"
          />
        </label>

        {/* Visual Split Bar */}
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="bg-slate-800" style={{ width: '50%' }} />
          <div className="bg-blue-600" style={{ width: '30%' }} />
          <div className="bg-emerald-600" style={{ width: '20%' }} />
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
            <div className="text-[11px] font-medium text-slate-500">50% Must-Pay</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
              {formatINR(essentials)}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
            <div className="text-[11px] font-medium text-blue-700">30% Fun / Skills</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-blue-700 tabular-nums">
              {formatINR(fun)}
            </div>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5">
            <div className="text-[11px] font-medium text-emerald-800">20% Future-You</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-emerald-700 tabular-nums">
              {formatINR(future)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'time-audit') {
    const fixedRoutine = 2.5; // meals, commute, chores
    const remaining = Math.max(0, 24 - sleepHrs - workStudyHrs - scrollHrs - fixedRoutine);
    const yearlyLostScroll = Math.round(scrollHrs * 365);

    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div>
            <div className="flex justify-between text-[11px] text-slate-600">
              <span>Sleep</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{sleepHrs}h</span>
            </div>
            <input
              type="range"
              min={5}
              max={10}
              step={0.5}
              value={sleepHrs}
              onChange={(e) => {
                setSleepHrs(Number(e.target.value));
                onToolUsed?.(kind);
              }}
              className="lab-slider mt-1 w-full bg-slate-200"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-slate-600">
              <span>{ageMode === 'adults' ? 'Work' : 'School/Classes'}</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{workStudyHrs}h</span>
            </div>
            <input
              type="range"
              min={3}
              max={12}
              step={0.5}
              value={workStudyHrs}
              onChange={(e) => {
                setWorkStudyHrs(Number(e.target.value));
                onToolUsed?.(kind);
              }}
              className="lab-slider mt-1 w-full bg-slate-200"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-rose-700">
              <span>Scroll Leak</span>
              <span className="font-mono font-semibold text-rose-700 tabular-nums">{scrollHrs}h</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={6}
              step={0.5}
              value={scrollHrs}
              onChange={(e) => {
                setScrollHrs(Number(e.target.value));
                onToolUsed?.(kind);
              }}
              className="lab-slider mt-1 w-full bg-slate-200"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs">
          <div>
            <span className="text-slate-500">True Focus Window Left: </span>
            <span className="font-mono font-bold text-emerald-700 tabular-nums">
              {remaining.toFixed(1)} hrs/day
            </span>
          </div>
          <div className="font-mono text-[11px] text-rose-600 tabular-nums">
            Scroll cost: {yearlyLostScroll} hrs/year
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'decision-matrix') {
    const verdict = reversible
      ? {
          badge: '2-Way Door · Act in 2 Minutes',
          tone: 'border-emerald-200 bg-emerald-50 text-emerald-800',
          advice: 'Low permanent downside! Stop researching, start a tiny 7-day trial today.',
        }
      : highImpact
      ? {
          badge: '1-Way Door · 48-Hour Rule',
          tone: 'border-amber-200 bg-amber-50 text-amber-800',
          advice: 'Hard to reverse and high impact. Talk to 2 people who already did it before locking in.',
        }
      : {
          badge: 'Drop or Delegate',
          tone: 'border-slate-200 bg-slate-100 text-slate-700',
          advice: 'Low upside + sticky commitment — politely skip it.',
        };

    return (
      <div className="space-y-3">
        <input
          type="text"
          value={decisionText}
          onChange={(e) => setDecisionText(e.target.value)}
          placeholder="Decision you are stuck on..."
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setReversible((v) => !v);
              onToolUsed?.(kind);
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
              reversible
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            {reversible ? '✓ Reversible (Can undo)' : 'Irreversible (Hard to undo)'}
          </button>
          <button
            type="button"
            onClick={() => {
              setHighImpact((v) => !v);
              onToolUsed?.(kind);
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
              highImpact
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            {highImpact ? '✓ High 1-Year Impact' : 'Low 1-Year Impact'}
          </button>
        </div>
        <div className={`rounded-lg border p-3 ${verdict.tone}`}>
          <div className="text-xs font-bold">{verdict.badge}</div>
          <p className="mt-1 text-xs">{verdict.advice}</p>
        </div>
      </div>
    );
  }

  if (kind === 'script-builder') {
    const generated =
      ageMode === 'teens'
        ? `Hi ${recipient}, I want to try ${askGoal}. I've already checked the schedule so my school prep stays on track, and after 2 weeks I'll share what I actually built. Can we try this plan?`
        : ageMode === 'college'
        ? `Hi ${recipient}, I really liked your recent work and took 20 mins to study how you approach it. I'm currently working on ${askGoal} — would you be open to a quick 10-min feedback reply?`
        : `Hi ${recipient}, to move our key deliverable faster this week, I propose ${askGoal}. This keeps our core milestone safe and saves ~3 hours of review cycles. Does Tuesday work to align?`;

    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            aria-label="Who you are messaging"
            placeholder="Who (e.g., Mentor, Papa)"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="text"
            value={askGoal}
            onChange={(e) => setAskGoal(e.target.value)}
            aria-label="What you are asking for"
            placeholder="Specific ask..."
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs leading-relaxed text-slate-800">{generated}</p>
          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={() => copyText(generated, 'script')}
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              {copiedId === 'script' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copiedId === 'script' ? 'Copied' : 'Copy Script'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'boundary-builder') {
    const scripts: Record<'friend' | 'group' | 'senior' | 'relative', string> = {
      friend: 'Bhai aaj skip kar raha hoon — 9 baje tak ek important target finish karna hai. Kal shaam pakka milte hain!',
      group: 'Sounds fun yaar, par aaj mera focus block chal raha hai. Next weekend plan karte hain, enjoy!',
      senior: 'I can definitely take this up! Just to protect quality, if I prioritize this today, Task B will move to tomorrow morning — works?',
      relative: 'Aapki baat sahi hai, main abhi is skill aur career roadmap pe 3 months test kar raha hoon — progress aapko zaroor dikhaunga.',
    };

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['friend', 'Close Friend'],
              ['group', 'Group Hangout'],
              ['senior', 'Manager / Lead'],
              ['relative', 'Relative Advice'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setPressureSource(id);
                onToolUsed?.(kind);
              }}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                pressureSource === id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs leading-relaxed text-slate-800">“{scripts[pressureSource]}”</p>
          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={() => copyText(scripts[pressureSource], 'boundary')}
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              {copiedId === 'boundary' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copiedId === 'boundary' ? 'Copied' : 'Copy Reply'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'prompt-transformer') {
    const weakPrompt = `Tell me about ${promptTopic}.`;
    const strongPrompt = `Act as a practical coach for a ${
      ageMode === 'teens' ? 'Class 11 student' : ageMode === 'college' ? 'college builder' : 'busy professional'
    }. Explain "${promptTopic}" using 1 real-world Indian example, skip textbook jargon, point out 2 common traps, and end with 3 quick quiz questions so I test my understanding.`;

    const activePrompt = promptMode === 'weak' ? weakPrompt : strongPrompt;

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            type="text"
            value={promptTopic}
            onChange={(e) => setPromptTopic(e.target.value)}
            aria-label="Topic to learn with AI"
            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
          <div className="inline-flex rounded-lg bg-slate-200 p-0.5">
            <button
              type="button"
              onClick={() => setPromptMode('weak')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                promptMode === 'weak' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Weak
            </button>
            <button
              type="button"
              onClick={() => {
                setPromptMode('strong');
                onToolUsed?.(kind);
              }}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                promptMode === 'strong' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Coach Mode
            </button>
          </div>
        </div>

        <div
          className={`rounded-lg border p-3 ${
            promptMode === 'weak'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-emerald-200 bg-emerald-50 text-slate-900'
          }`}
        >
          <p className="font-mono text-[11px] leading-relaxed">{activePrompt}</p>
          {promptMode === 'strong' && (
            <div className="mt-2.5 flex justify-end">
              <button
                type="button"
                onClick={() => copyText(strongPrompt, 'prompt')}
                className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                {copiedId === 'prompt' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                {copiedId === 'prompt' ? 'Copied' : 'Copy Coach Prompt'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 8. Proof-of-Work Picker
  const ideas: Record<'tech' | 'design' | 'money' | 'speaking', { title: string; steps: string[] }> = {
    tech: {
      title:
        ageMode === 'teens'
          ? 'Build a 1-Page Exam Marks & Study Hour Tracker'
          : 'Build a Mini Niche Calculator / Problem Solver Page',
      steps: [
        'Pick 1 annoying daily calculation you or friends do.',
        'Build a clean single-page tool in 90 mins and host it free.',
        'Share a 30-second screen recording of how it works.',
      ],
    },
    design: {
      title: 'Redesign 1 Confusing Local Brand Menu or App Screen',
      steps: [
        'Screenshot 1 cluttered app screen or poster.',
        'Clean spacing, contrast, and hierarchy in Figma/Canva in 2 hours.',
        'Write 3 bullet points explaining WHY your redesign is easier to read.',
      ],
    },
    money: {
      title: 'Create a Real ₹10,000 Monthly Student/Starter Expense Teardown',
      steps: [
        'Track 14 days of real UPI spends in 4 clear categories.',
        'Spot the top 2 silent leaks and calculate 1-year savings.',
        'Turn it into a neat 1-page visual sheet others can copy.',
      ],
    },
    speaking: {
      title: 'Record a 90-Second "Explain Like I’m 12" Breakdown',
      steps: [
        'Pick 1 concept you learned this week.',
        'Explain it on camera in simple Hinglish/English without reading notes.',
        'Review once to cut filler words ("umm", "basically") and re-record.',
      ],
    },
  };

  const activeIdea = ideas[proofArea];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['tech', 'Tech / Build'],
            ['design', 'Design / Visual'],
            ['money', 'Money / Ops'],
            ['speaking', 'Speaking / Content'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setProofArea(id);
              onToolUsed?.(kind);
            }}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
              proofArea === id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-3">
        <div className="text-xs font-bold text-slate-900">{activeIdea.title}</div>
        <ol className="mt-2 space-y-1 text-xs text-slate-600 list-decimal list-inside">
          {activeIdea.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
    </div>
  );
};
