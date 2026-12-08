import React, { useEffect, useState } from 'react';
import { X, Check, Copy, Play, Pause, RotateCcw, Swords } from 'lucide-react';
import { AgeMode, LifeStats } from '../data/lifeverseData';

interface QuickToolsDrawerProps {
  open: boolean;
  ageMode: AgeMode;
  onClose: () => void;
  onAwardXp: (xp: number, delta: Partial<LifeStats>, label: string) => void;
  onLogSavedMoney: (amount: number) => void;
}

function formatINR(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(n)));
}

export const QuickToolsDrawer: React.FC<QuickToolsDrawerProps> = ({
  open,
  ageMode,
  onClose,
  onAwardXp,
  onLogSavedMoney,
}) => {
  const [activeTool, setActiveTool] = useState<'impulse' | 'boss' | 'script'>('impulse');

  // Tool 1: Impulse Buy & Pocket Money Checker
  const [itemName, setItemName] = useState('Hoodie / Impulse Snack');
  const [itemCost, setItemCost] = useState(ageMode === 'teens' ? 499 : ageMode === 'college' ? 1499 : 2999);
  const [monthlyBudget, setMonthlyBudget] = useState(
    ageMode === 'teens' ? 2000 : ageMode === 'college' ? 12000 : 60000
  );
  const [isNeed, setIsNeed] = useState(false);
  const [savedLogged, setSavedLogged] = useState(false);

  // Tool 2: 25-Min Focus Boss-Battle Timer
  const [bossName, setBossName] = useState('Endless Reels Hydra');
  const [durationSec, setDurationSec] = useState(25 * 60);
  const [remainingSec, setRemainingSec] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [bossDefeated, setBossDefeated] = useState(false);

  // Tool 3: Smart Reply & Confidence Script Generator
  const [scriptKind, setScriptKind] = useState<'no' | 'doubt' | 'pitch'>('no');
  const [copiedScript, setCopiedScript] = useState(false);

  useEffect(() => {
    setItemCost(ageMode === 'teens' ? 499 : ageMode === 'college' ? 1499 : 2999);
    setMonthlyBudget(ageMode === 'teens' ? 2000 : ageMode === 'college' ? 12000 : 60000);
    setSavedLogged(false);
  }, [ageMode]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          setBossDefeated(true);
          onAwardXp(40, { focusPower: 6 }, `${bossName} Defeated!`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, bossName, onAwardXp]);

  if (!open) return null;

  const selectBossDuration = (secs: number) => {
    setTimerRunning(false);
    setBossDefeated(false);
    setDurationSec(secs);
    setRemainingSec(secs);
  };

  const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secs = String(remainingSec % 60).padStart(2, '0');
  const progressPct = Math.round(((durationSec - remainingSec) / Math.max(1, durationSec)) * 100);

  const percentOfBudget = Math.round((itemCost / Math.max(1, monthlyBudget)) * 100);

  const scripts: Record<'no' | 'doubt' | 'pitch', string> = {
    no: 'Bhai aaj pass kar raha hoon — 1 ghante ka focus target lock hai. Kal milte hain!',
    doubt:
      'Excuse me, I understood Point A, par Point B kaise connect hota hai? Can you give 1 quick example?',
    pitch:
      ageMode === 'teens'
        ? 'Papa/Mom, main chahta hoon is weekend 2 ghante ye skill try karun — meri board prep pe 0 impact hoga aur Sunday ko demo dikhaunga.'
        : 'Hi, I noticed a small gap in [Area] and put together a 2-minute prototype. Can I send the link for quick feedback?',
  };

  const copyScript = async () => {
    try {
      await navigator.clipboard.writeText(scripts[scriptKind]);
    } catch {
      // Ignore
    }
    setCopiedScript(true);
    onAwardXp(15, { confidence: 3 }, 'Confidence Script Copied');
    window.setTimeout(() => setCopiedScript(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Life Tools"
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-slate-800 bg-[#0D1321] text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <div className="text-[11px] font-semibold text-emerald-400">
              Daily Utility Kit · Earn XP While Using Real Tools
            </div>
            <h2 className="font-display text-lg font-bold text-white">Quick Life Tools</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick Life Tools"
            className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tool Switcher */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-slate-800 bg-[#0A101C] p-3">
          <button
            type="button"
            onClick={() => setActiveTool('impulse')}
            className={`rounded-lg px-2 py-2 text-xs font-semibold cursor-pointer ${
              activeTool === 'impulse'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-800/70 text-slate-300 hover:text-white'
            }`}
          >
            Impulse Checker
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('boss')}
            className={`rounded-lg px-2 py-2 text-xs font-semibold cursor-pointer ${
              activeTool === 'boss'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-800/70 text-slate-300 hover:text-white'
            }`}
          >
            Focus Boss Timer
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('script')}
            className={`rounded-lg px-2 py-2 text-xs font-semibold cursor-pointer ${
              activeTool === 'script'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-800/70 text-slate-300 hover:text-white'
            }`}
          >
            Reply Generator
          </button>
        </div>

        {/* Active Tool Panel */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {activeTool === 'impulse' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">
                24-Hour Impulse Buy & Pocket Money Checker: check karo ye purchase aapke monthly budget ka kitna % kha raha hai.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs text-slate-400">Item Name</span>
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => {
                      setItemName(e.target.value);
                      setSavedLogged(false);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-400">Item Price (₹)</span>
                  <input
                    type="number"
                    min={10}
                    value={itemCost}
                    onChange={(e) => {
                      setItemCost(Math.max(0, Number(e.target.value)));
                      setSavedLogged(false);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 font-mono text-xs text-white tabular-nums"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs text-slate-400">
                  {ageMode === 'teens'
                    ? 'Monthly Pocket Money (₹)'
                    : ageMode === 'college'
                    ? 'Monthly Allowance / Stipend (₹)'
                    : 'Monthly Fun + Discretionary Budget (₹)'}
                </span>
                <input
                  type="number"
                  min={100}
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(Math.max(100, Number(e.target.value)))}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 font-mono text-xs text-white tabular-nums"
                />
              </label>

              <button
                type="button"
                onClick={() => setIsNeed((v) => !v)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                  isNeed
                    ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                    : 'border-slate-700 bg-[#111827] text-slate-200'
                }`}
              >
                {isNeed ? '✓ Genuine Essential Need' : 'Toggle: Is this an Essential Need?'}
              </button>

              <div className="rounded-xl border border-slate-700 bg-[#111827] p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">Budget Impact</span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      percentOfBudget > 25 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {percentOfBudget}% of monthly budget
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  {isNeed
                    ? 'Essential item — compare prices once and buy without guilt.'
                    : `Non-essential want! 24-Hour Rule lagao: agar kal bhi utna hi zaroori lage tabhi lena.`}
                </p>

                {!isNeed && itemCost > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!savedLogged) {
                        onLogSavedMoney(itemCost);
                        onAwardXp(20, { moneyIq: 5, streetSmarts: 2 }, `Saved ${formatINR(itemCost)}`);
                        setSavedLogged(true);
                      }
                    }}
                    className="mt-2 w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    {savedLogged
                      ? `Logged ${formatINR(itemCost)} Saved ✓`
                      : `Skip Today & Save ${formatINR(itemCost)} (+20 XP)`}
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTool === 'boss' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">
                Focus Boss-Battle Timer: Ek real study ya skill task pick karo, timer start karo, aur distraction boss ko hara ke +40 XP jeeto!
              </p>

              <div className="flex flex-wrap gap-1.5">
                {['Endless Reels Hydra', 'Notification Goblin', 'Overthinking Phantom'].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBossName(b)}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                      bossName === b
                        ? 'bg-rose-500 text-white'
                        : 'border border-slate-700 bg-[#111827] text-slate-300'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  [25 * 60, '25m Standard'],
                  [10 * 60, '10m Quick'],
                  [15, '15s Demo Battle'],
                ].map(([s, label]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => selectBossDuration(Number(s))}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-mono font-semibold cursor-pointer ${
                      durationSec === Number(s)
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 text-center">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                  <Swords className="h-4 w-4" />
                  Boss: {bossName}
                </div>
                <div className="mt-3 font-mono text-5xl font-bold tracking-tight text-white tabular-nums">
                  {mins}:{secs}
                </div>

                {/* Boss HP / Progress Bar */}
                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-400">
                  <span>Boss HP: {Math.max(0, 100 - progressPct)}%</span>
                  <span>{progressPct}% Focus Complete</span>
                </div>

                {bossDefeated ? (
                  <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs font-bold text-emerald-300">
                    Victory! {bossName} defeated · +40 XP & +6 Focus Power awarded!
                  </div>
                ) : (
                  <div className="mt-5 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                    >
                      {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      {timerRunning ? 'Pause Battle' : 'Start Battle'}
                    </button>
                    <button
                      type="button"
                      onClick={() => selectBossDuration(durationSec)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTool === 'script' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">
                Smart Reply & Confidence Script Generator: pick situation aur ready-to-use natural Hinglish/English script copy karo.
              </p>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['no', 'Say No to Peer Pressure'],
                    ['doubt', 'Ask Doubt Confidently'],
                    ['pitch', 'Pitch Parents / Mentor'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setScriptKind(id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      scriptKind === id
                        ? 'bg-emerald-500 text-slate-950'
                        : 'border border-slate-700 bg-[#111827] text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-slate-700 bg-[#111827] p-4">
                <p className="text-sm leading-relaxed text-slate-100">“{scripts[scriptKind]}”</p>
                <button
                  type="button"
                  onClick={copyScript}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                >
                  {copiedScript ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedScript ? 'Copied (+15 XP)' : 'Copy Script & Earn +15 XP'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
