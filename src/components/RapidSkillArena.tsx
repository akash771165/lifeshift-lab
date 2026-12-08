import React, { useEffect, useState } from 'react';
import { Timer, ShieldAlert, MessageSquare, Check, Copy, RotateCcw, Zap } from 'lucide-react';
import {
  AgeMode,
  BLITZ_QUESTIONS,
  LifeStats,
  TRAP_CHALLENGES,
} from '../data/lifeverseData';

interface RapidSkillArenaProps {
  ageMode: AgeMode;
  onAwardXp: (xp: number, delta: Partial<LifeStats>, label: string) => void;
  onArenaComplete: () => void;
}

type ArenaTab = 'blitz' | 'traps' | 'reply';

export const RapidSkillArena: React.FC<RapidSkillArenaProps> = ({
  ageMode,
  onAwardXp,
  onArenaComplete,
}) => {
  const [tab, setTab] = useState<ArenaTab>('blitz');

  // 1. 60-Second Blitz State
  const questions = BLITZ_QUESTIONS[ageMode];
  const [blitzPhase, setBlitzPhase] = useState<'ready' | 'playing' | 'summary'>('ready');
  const [timeLeft, setTimeLeft] = useState(60);
  const [qIndex, setQIndex] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [blitzXp, setBlitzXp] = useState(0);
  const [lastAnswerFeedback, setLastAnswerFeedback] = useState<{
    correct: boolean;
    text: string;
  } | null>(null);

  // 2. Spot the Trap State
  const [trapIdx, setTrapIdx] = useState(0);
  const [trapPicked, setTrapPicked] = useState<number | null>(null);

  // 3. Reply & Negotiation Builder State
  const [replyScenario, setReplyScenario] = useState<'peer' | 'parents' | 'mentor'>('peer');
  const [customTarget, setCustomTarget] = useState(
    ageMode === 'teens' ? '8 PM study goal' : ageMode === 'college' ? 'internship portfolio' : 'morning focus block'
  );
  const [copiedReply, setCopiedReply] = useState(false);

  useEffect(() => {
    setBlitzPhase('ready');
    setTimeLeft(60);
    setQIndex(0);
    setCombo(0);
    setCorrectCount(0);
    setBlitzXp(0);
    setLastAnswerFeedback(null);
    setCustomTarget(
      ageMode === 'teens' ? '8 PM study goal' : ageMode === 'college' ? 'internship portfolio' : 'morning focus block'
    );
  }, [ageMode]);

  useEffect(() => {
    if (blitzPhase !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setBlitzPhase('summary');
          onArenaComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [blitzPhase, onArenaComplete]);

  const startBlitz = () => {
    setBlitzPhase('playing');
    setTimeLeft(60);
    setQIndex(0);
    setCombo(0);
    setCorrectCount(0);
    setBlitzXp(0);
    setLastAnswerFeedback(null);
  };

  const handleBlitzAnswer = (optIdx: number) => {
    if (blitzPhase !== 'playing' || lastAnswerFeedback) return;
    const currentQ = questions[qIndex % questions.length];
    const isCorrect = optIdx === currentQ.correctIndex;
    const nextCombo = isCorrect ? combo + 1 : 0;
    const gainedXp = isCorrect ? 15 + Math.min(20, combo * 5) : 5;

    setCombo(nextCombo);
    if (isCorrect) setCorrectCount((c) => c + 1);
    setBlitzXp((x) => x + gainedXp);
    setLastAnswerFeedback({
      correct: isCorrect,
      text: currentQ.explanation,
    });

    onAwardXp(
      gainedXp,
      isCorrect ? { [currentQ.category]: 2 } : {},
      isCorrect ? `Blitz Combo x${nextCombo}` : 'Blitz Attempt'
    );

    window.setTimeout(() => {
      setLastAnswerFeedback(null);
      if (qIndex + 1 >= questions.length) {
        setBlitzPhase('summary');
        onArenaComplete();
      } else {
        setQIndex((i) => i + 1);
      }
    }, 950);
  };

  const currentTrap = TRAP_CHALLENGES[trapIdx];
  const handlePickTrap = (idx: number) => {
    if (trapPicked !== null) return;
    setTrapPicked(idx);
    const right = idx === currentTrap.correctIndex;
    onAwardXp(
      right ? 25 : 8,
      right ? { streetSmarts: 4 } : { streetSmarts: 1 },
      right ? 'Trap Spotted!' : 'Trap Reviewed'
    );
    onArenaComplete();
  };

  const generatedReply =
    replyScenario === 'peer'
      ? `Bhai aaj skip kar raha hoon — mujhe apna ${customTarget} finish karna hai. Kal shaam pakka milte hain!`
      : replyScenario === 'parents'
      ? `Main aapki concern samajh raha hoon. Isliye pehle apna daily core target complete karunga, aur roz 45 min ${customTarget} pe lagake 2 weeks mein result dikhaunga.`
      : `Hi! I spent 20 mins studying your work and built a tiny idea around ${customTarget}. Would love your 2-line honest feedback whenever free.`;

  const handleCopyReply = async () => {
    try {
      await navigator.clipboard.writeText(generatedReply);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedReply(true);
    onAwardXp(15, { confidence: 3 }, 'Reply Script Built');
    onArenaComplete();
    window.setTimeout(() => setCopiedReply(false), 1600);
  };

  return (
    <section id="zone-arena" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-sky-400">
            Zone 3 · Rapid Skill Arena · Play in 60-Second Bursts
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Test Your Street Smarts Under Pressure
          </h2>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#111827] p-1"
          role="tablist"
        >
          <button
            type="button"
            onClick={() => setTab('blitz')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              tab === 'blitz'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            60s Scenario Blitz
          </button>
          <button
            type="button"
            onClick={() => setTab('traps')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              tab === 'traps'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Spot the Trap
          </button>
          <button
            type="button"
            onClick={() => setTab('reply')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              tab === 'reply'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Negotiation Reply Builder
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
        {/* TAB 1: 60-Second Scenario Blitz */}
        {tab === 'blitz' && (
          <div>
            {blitzPhase === 'ready' && (
              <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div className="max-w-xl">
                  <div className="text-xs font-semibold text-sky-400">
                    Timed Challenge · {questions.length} Real-Life Dilemmas
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-white">
                    60-Second Scenario Blitz
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Har sahi answer pe combo streak multiplier badhega! Dekhte hain 60 seconds mein kitna Money IQ, Focus aur Street Smarts score kar paate ho.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startBlitz}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Zap className="h-4 w-4" />
                  Start 60s Blitz
                </button>
              </div>
            )}

            {blitzPhase === 'playing' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-4 text-xs">
                    <span className="font-mono font-bold text-slate-300 tabular-nums">
                      Q{qIndex + 1}/{questions.length}
                    </span>
                    <span className="font-mono font-bold text-amber-300 tabular-nums">
                      Combo: {combo}x
                    </span>
                    <span className="font-mono font-bold text-emerald-400 tabular-nums">
                      +{blitzXp} XP
                    </span>
                  </div>
                  <div
                    className={`font-mono text-base font-bold tabular-nums ${
                      timeLeft <= 12 ? 'text-rose-400' : 'text-sky-300'
                    }`}
                  >
                    {timeLeft}s left
                  </div>
                </div>

                {(() => {
                  const activeQ = questions[qIndex % questions.length];
                  return (
                    <div className="mt-5">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                        {activeQ.question}
                      </h3>
                      <div className="mt-4 grid grid-cols-1 gap-2.5">
                        {activeQ.options.map((opt, idx) => (
                          <button
                            key={opt}
                            type="button"
                            disabled={Boolean(lastAnswerFeedback)}
                            onClick={() => handleBlitzAnswer(idx)}
                            className="rounded-xl border border-slate-800 bg-[#0B111E] p-4 text-left text-sm font-medium text-slate-100 hover:border-sky-500 transition-colors cursor-pointer"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>

                      {lastAnswerFeedback && (
                        <div
                          className={`mt-4 rounded-xl border p-3.5 text-xs font-medium ${
                            lastAnswerFeedback.correct
                              ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200'
                              : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
                          }`}
                        >
                          <span className="font-bold">
                            {lastAnswerFeedback.correct ? 'Sahi Pakda! ' : 'Trap Alert: '}
                          </span>
                          {lastAnswerFeedback.text}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {blitzPhase === 'summary' && (
              <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div>
                  <div className="text-xs font-bold text-emerald-400">Blitz Complete</div>
                  <h3 className="mt-1 font-display text-2xl font-bold text-white">
                    You scored {correctCount}/{questions.length} · +{blitzXp} XP Earned
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-300">
                    Great reps! Har roz 1 Blitz round khelne se real-world traps turant dikhne lagte hain.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startBlitz}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-xs font-bold text-slate-950 hover:bg-sky-400 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-4 w-4" />
                  Play Again
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Spot the Trap */}
        {tab === 'traps' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4 text-xs text-slate-400">
              <span>
                Trap {trapIdx + 1} of {TRAP_CHALLENGES.length} · Real-World BS Detector
              </span>
              <div className="flex gap-1.5">
                {TRAP_CHALLENGES.map((tr, i) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => {
                      setTrapIdx(i);
                      setTrapPicked(null);
                    }}
                    className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold cursor-pointer ${
                      i === trapIdx
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    #{i + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <h3 className="font-display text-xl font-bold text-white">{currentTrap.title}</h3>
              <div className="mt-3 rounded-xl border border-amber-500/30 bg-[#0B111E] p-4 font-mono text-xs leading-relaxed text-amber-200">
                {currentTrap.pitch}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {currentTrap.options.map((opt, idx) => {
                  const isPicked = trapPicked === idx;
                  const isCorrect = idx === currentTrap.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={trapPicked !== null}
                      onClick={() => handlePickTrap(idx)}
                      className={`rounded-xl border p-3.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        trapPicked !== null
                          ? isCorrect
                            ? 'border-emerald-500 bg-emerald-950/50 text-emerald-200'
                            : isPicked
                            ? 'border-rose-500 bg-rose-950/40 text-rose-200'
                            : 'border-slate-800 bg-[#0B111E] text-slate-500'
                          : 'border-slate-800 bg-[#0B111E] text-slate-100 hover:border-slate-600'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {trapPicked !== null && (
                <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl bg-[#0B111E] p-4 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-slate-300">
                    <span className="font-bold text-emerald-400">Street-Smart Breakdown: </span>
                    {currentTrap.breakdown}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTrapIdx((i) => (i + 1) % TRAP_CHALLENGES.length);
                      setTrapPicked(null);
                    }}
                    className="rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Next Trap
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Rapid Negotiation & Reply Builder */}
        {tab === 'reply' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-bold text-white">
                Build a Zero-Awkward Reply in 15 Seconds
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['peer', 'Say No to Peer Pressure'],
                    ['parents', 'Calm Plan to Parents'],
                    ['mentor', 'Value Pitch to Mentor'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setReplyScenario(id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      replyScenario === id
                        ? 'bg-emerald-500 text-slate-950'
                        : 'border border-slate-700 bg-[#0B111E] text-slate-300 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-slate-400">
                Your real priority / project / goal
              </span>
              <input
                type="text"
                value={customTarget}
                onChange={(e) => setCustomTarget(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#0B111E] px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </label>

            <div className="rounded-xl border border-slate-800 bg-[#0B111E] p-4">
              <p className="text-sm leading-relaxed text-slate-100">“{generatedReply}”</p>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={handleCopyReply}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                >
                  {copiedReply ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedReply ? 'Copied (+15 XP)' : 'Copy Script & Claim +15 XP'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
