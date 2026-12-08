import React, { useState } from 'react';
import { Check, Copy, RotateCcw, Flame, CheckCircle2 } from 'lucide-react';
import { AgeMode, AGE_PROFILES, SkillModule, SKILL_MODULES } from '../data/lifeshiftData';

interface PlaybookSectionProps {
  ageMode: AgeMode;
  completedModules: string[];
  twoMinDone: boolean;
  notes: Record<string, string>;
  streakDays: number;
  savedMoneyTotal: number;
  toolsUsedCount: number;
  onToggleModule: (id: string) => void;
  onResetProgress: () => void;
}

function formatINR(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

export const PlaybookSection: React.FC<PlaybookSectionProps> = ({
  ageMode,
  completedModules,
  twoMinDone,
  notes,
  streakDays,
  savedMoneyTotal,
  toolsUsedCount,
  onToggleModule,
  onResetProgress,
}) => {
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const profile = AGE_PROFILES[ageMode];
  const completedList: SkillModule[] = SKILL_MODULES.filter((m) =>
    completedModules.includes(m.id)
  );
  const totalActions = completedModules.length + (twoMinDone ? 1 : 0);
  const maxActions = SKILL_MODULES.length + 1;

  const handleCopyPlaybook = async () => {
    const lines: string[] = [
      `My LifeShift Lab Playbook (${profile.label})`,
      `Applied Today: ${totalActions}/${maxActions} · Streak: ${streakDays} day(s) · Saved via Filter: ${formatINR(savedMoneyTotal)}`,
      '',
    ];

    if (twoMinDone) {
      lines.push(`✓ 2-Minute Action: ${profile.twoMinAction.title}`);
      lines.push('');
    }

    if (completedList.length === 0) {
      lines.push('No skill module actions marked yet — complete 1 "Do This Today" task above to build your playbook!');
    } else {
      completedList.forEach((mod) => {
        const adapted = mod.byAge[ageMode];
        lines.push(`✓ ${mod.indexLabel}. ${mod.title}`);
        lines.push(`   Rule: ${adapted.rule}`);
        lines.push(`   Action Applied: ${adapted.doTodayTitle}`);
        if (notes[mod.id]?.trim()) {
          lines.push(`   My Note: ${notes[mod.id].trim()}`);
        }
        lines.push('');
      });
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
    } catch {
      // Ignore clipboard permission errors
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="playbook" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Saved Automatically on This Device · {profile.label}
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              My Real-Life Playbook
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyPlaybook}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Playbook Copied' : 'Copy My Playbook'}
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5">
                <span className="text-[11px] font-medium text-rose-800">Clear progress?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-rose-700 cursor-pointer"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 border border-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 4-Column Tabular Metrics Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-[#F6F7F9] p-4">
            <div className="text-xs font-medium text-slate-500">Applied Today</div>
            <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {totalActions} / {maxActions}
            </div>
          </div>

          <div className="rounded-xl bg-[#F6F7F9] p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Flame className="h-3.5 w-3.5 text-amber-600" />
              Action Streak
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {streakDays} {streakDays === 1 ? 'day' : 'days'}
            </div>
          </div>

          <div className="rounded-xl bg-[#F6F7F9] p-4">
            <div className="text-xs font-medium text-slate-500">Impulse Saved</div>
            <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              {formatINR(savedMoneyTotal)}
            </div>
          </div>

          <div className="rounded-xl bg-[#F6F7F9] p-4">
            <div className="text-xs font-medium text-slate-500">Simulators Tried</div>
            <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {toolsUsedCount}
            </div>
          </div>
        </div>

        {/* Playbook Items List */}
        <div className="mt-8 border-t border-slate-100 pt-6">
          {totalActions === 0 ? (
            <div className="rounded-xl bg-[#F6F7F9] p-6 text-center">
              <p className="text-sm font-semibold text-slate-800">
                Your playbook starts with just 1 real-world action today.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try the 2-Minute Action in the hero or check off any “Do This Today” card above — your rules and notes will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {twoMinDone && (
                <div className="flex items-start justify-between gap-4 rounded-xl bg-emerald-50/70 p-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      2-Minute Quick Win · {profile.twoMinAction.title}
                    </div>
                    <p className="mt-1 text-xs text-slate-700">{profile.twoMinAction.expectedWin}</p>
                  </div>
                </div>
              )}

              {completedList.map((mod) => {
                const adapted = mod.byAge[ageMode];
                return (
                  <div
                    key={mod.id}
                    className="flex flex-col justify-between gap-3 rounded-xl bg-[#F6F7F9] p-4 sm:flex-row sm:items-start"
                  >
                    <div className="space-y-1">
                      <div className="text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-700">{mod.indexLabel}.</span>{' '}
                        {mod.trackName}
                      </div>
                      <div className="text-sm font-bold text-slate-900">{mod.title}</div>
                      <p className="text-xs leading-relaxed text-slate-700">
                        <span className="font-semibold text-emerald-800">Rule:</span> {adapted.rule}
                      </p>
                      {notes[mod.id]?.trim() && (
                        <p className="pt-1 text-xs italic text-slate-600">
                          Your note: “{notes[mod.id].trim()}”
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleModule(mod.id)}
                      className="self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Mark Undone
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
