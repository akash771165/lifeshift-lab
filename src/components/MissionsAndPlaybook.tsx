import React, { useState } from 'react';
import { CheckCircle2, Circle, Copy, Check, RotateCcw, Flame } from 'lucide-react';
import {
  AgeMode,
  AGE_PROFILES,
  DAILY_MISSIONS,
  LIFE_EPISODES,
  LifeStats,
} from '../data/lifeverseData';

interface MissionsAndPlaybookProps {
  ageMode: AgeMode;
  completedMissionIds: string[];
  completedEpisodeIds: string[];
  missionNotes: Record<string, string>;
  xp: number;
  level: number;
  streakDays: number;
  savedMoneyTotal: number;
  onToggleMission: (missionId: string, statKey: keyof LifeStats, statBoost: number, xp: number) => void;
  onSaveMissionNote: (missionId: string, note: string) => void;
  onResetAll: () => void;
}

function formatINR(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

export const MissionsAndPlaybook: React.FC<MissionsAndPlaybookProps> = ({
  ageMode,
  completedMissionIds,
  completedEpisodeIds,
  missionNotes,
  xp,
  level,
  streakDays,
  savedMoneyTotal,
  onToggleMission,
  onSaveMissionNote,
  onResetAll,
}) => {
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const profile = AGE_PROFILES[ageMode];
  const unlockedEpisodes = LIFE_EPISODES.filter((ep) => completedEpisodeIds.includes(ep.id));

  const copyPlaybook = async () => {
    const lines: string[] = [
      `LifeVerse 3D — My Life Playbook (${profile.label})`,
      `Level ${level} · ${xp} XP · ${streakDays} Day Streak · Saved via Filter: ${formatINR(savedMoneyTotal)}`,
      '',
      '--- Unlocked Hidden Rules ---',
    ];

    if (unlockedEpisodes.length === 0) {
      lines.push('Play any Life Episode to unlock its Hidden Rule.');
    } else {
      unlockedEpisodes.forEach((ep) => {
        lines.push(`• ${ep.hiddenRuleTitle} (${ep.title})`);
        lines.push(`  ${ep.hiddenRuleBody}`);
      });
    }

    lines.push('', '--- Aaj Ka Real-World Missions ---');
    DAILY_MISSIONS.forEach((m) => {
      const done = completedMissionIds.includes(m.id);
      const adapted = m.byAge[ageMode];
      if (done || missionNotes[m.id]?.trim()) {
        lines.push(`${done ? '✓' : '○'} ${adapted.title}`);
        if (missionNotes[m.id]?.trim()) {
          lines.push(`  Note: ${missionNotes[m.id].trim()}`);
        }
      }
    });

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section id="zone-missions" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-16 space-y-10">
      {/* Zone 4: Aaj Ka Real-World Mission */}
      <div>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-emerald-400">
              Zone 4 · Aaj Ka Real-World Mission · {completedMissionIds.length}/{DAILY_MISSIONS.length} Done
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Apply It Offline in 10 Minutes Today
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Sirf screen pe mat ruko — 1 real mission complete karke Streak + XP lock karo.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {DAILY_MISSIONS.map((m) => {
            const done = completedMissionIds.includes(m.id);
            const adapted = m.byAge[ageMode];
            return (
              <article
                key={m.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  done
                    ? 'border-emerald-500/50 bg-emerald-950/20'
                    : 'border-slate-800 bg-[#111827]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>
                      <span className="font-semibold text-emerald-400">{m.statLabel}</span> ·{' '}
                      {m.duration}
                    </span>
                    <span className="font-mono font-semibold text-amber-300">
                      +{m.xp} XP · +{m.statBoost} {m.statLabel}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-white">
                    {adapted.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{adapted.steps}</p>

                  <label className="mt-4 block">
                    <span className="text-[11px] font-medium text-slate-400">
                      {adapted.proofPrompt}
                    </span>
                    <input
                      type="text"
                      value={missionNotes[m.id] ?? ''}
                      onChange={(e) => onSaveMissionNote(m.id, e.target.value)}
                      placeholder="Write 1 line about what you applied..."
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-[#0B111E] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </label>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onToggleMission(m.id, m.statKey, m.statBoost, m.xp)}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      done
                        ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                        : 'bg-slate-800 text-white hover:bg-slate-700'
                    }`}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Mission Applied
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4" />
                        Complete Mission (+{m.xp} XP)
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* My Life Playbook */}
      <div id="playbook" className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Saved Locally on Your Device · {profile.label}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              My Life Playbook & Unlocked Rules
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyPlaybook}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Playbook Copied' : 'Copy My Playbook'}
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/50 px-2.5 py-1.5">
                <span className="text-[11px] text-rose-200">Reset all XP?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                  }}
                  className="rounded bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white cursor-pointer"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200 cursor-pointer"
                >
                  No
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0B111E] p-4">
            <div className="text-xs text-slate-400">Current Rank</div>
            <div className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
              Level {level} · {xp} XP
            </div>
          </div>
          <div className="rounded-xl bg-[#0B111E] p-4">
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              Daily Streak
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-amber-300 tabular-nums">
              {streakDays} {streakDays === 1 ? 'day' : 'days'}
            </div>
          </div>
          <div className="rounded-xl bg-[#0B111E] p-4">
            <div className="text-xs text-slate-400">Hidden Rules</div>
            <div className="mt-1 font-mono text-xl font-bold text-emerald-400 tabular-nums">
              {unlockedEpisodes.length} / {LIFE_EPISODES.length}
            </div>
          </div>
          <div className="rounded-xl bg-[#0B111E] p-4">
            <div className="text-xs text-slate-400">Impulse Saved</div>
            <div className="mt-1 font-mono text-xl font-bold text-emerald-300 tabular-nums">
              {formatINR(savedMoneyTotal)}
            </div>
          </div>
        </div>

        {/* Unlocked Rules List */}
        <div className="mt-6 border-t border-slate-800 pt-6">
          {unlockedEpisodes.length === 0 ? (
            <p className="text-xs text-slate-400">
              Play any Life Episode in Zone 2 to unlock its Hidden Rule inside your personal Playbook.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {unlockedEpisodes.map((ep) => (
                <div key={ep.id} className="rounded-xl bg-[#0B111E] p-4">
                  <div className="text-[11px] font-mono font-semibold text-amber-300">
                    {ep.number} · {ep.category}
                  </div>
                  <div className="mt-1 text-sm font-bold text-white">{ep.hiddenRuleTitle}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{ep.hiddenRuleBody}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
