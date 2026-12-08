import React, { useCallback, useEffect, useState } from 'react';
import { Flame, Wrench, Trophy, CheckCircle2 } from 'lucide-react';
import {
  AGE_PROFILES,
  AgeMode,
  LIFE_EPISODES,
  LifeStats,
  DAILY_MISSIONS,
} from './data/lifeverseData';
import { LifeVerse3DStage, Sim3DMode } from './components/LifeVerse3DStage';
import { LifeEpisodes } from './components/LifeEpisodes';
import { RapidSkillArena } from './components/RapidSkillArena';
import { MissionsAndPlaybook } from './components/MissionsAndPlaybook';
import { QuickToolsDrawer } from './components/QuickToolsDrawer';
import { ConfettiBurst } from './components/ConfettiBurst';

interface PersistedLifeVerseState {
  ageMode: AgeMode;
  xp: number;
  stats: LifeStats;
  streakDays: number;
  lastActiveDate: string;
  explored3DModes: Sim3DMode[];
  completedEpisodeIds: string[];
  arenaCompletedToday: boolean;
  completedMissionIds: string[];
  missionNotes: Record<string, string>;
  savedMoneyTotal: number;
}

interface XpToast {
  id: number;
  text: string;
}

const STORAGE_KEY = 'lifeverse_3d_state_v1';

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function clampStat(val: number): number {
  return Math.max(10, Math.min(100, Math.round(val)));
}

function getLevelFromXp(xp: number): { level: number; intoLevel: number; needed: number } {
  const perLevel = 120;
  const level = Math.floor(xp / perLevel) + 1;
  return {
    level,
    intoLevel: xp % perLevel,
    needed: perLevel,
  };
}

function getInitialState(): PersistedLifeVerseState {
  const fallback: PersistedLifeVerseState = {
    ageMode: 'teens',
    xp: 0,
    stats: {
      moneyIq: 42,
      focusPower: 40,
      confidence: 38,
      streetSmarts: 44,
    },
    streakDays: 0,
    lastActiveDate: '',
    explored3DModes: ['compounding'],
    completedEpisodeIds: [],
    arenaCompletedToday: false,
    completedMissionIds: [],
    missionNotes: {},
    savedMoneyTotal: 0,
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const p = JSON.parse(raw) as Partial<PersistedLifeVerseState>;
    return {
      ageMode:
        p.ageMode === 'teens' || p.ageMode === 'college' || p.ageMode === 'adults'
          ? p.ageMode
          : 'teens',
      xp: typeof p.xp === 'number' ? p.xp : 0,
      stats: p.stats
        ? {
            moneyIq: clampStat(p.stats.moneyIq ?? 42),
            focusPower: clampStat(p.stats.focusPower ?? 40),
            confidence: clampStat(p.stats.confidence ?? 38),
            streetSmarts: clampStat(p.stats.streetSmarts ?? 44),
          }
        : fallback.stats,
      streakDays: typeof p.streakDays === 'number' ? p.streakDays : 0,
      lastActiveDate: typeof p.lastActiveDate === 'string' ? p.lastActiveDate : '',
      explored3DModes: Array.isArray(p.explored3DModes)
        ? p.explored3DModes
        : ['compounding'],
      completedEpisodeIds: Array.isArray(p.completedEpisodeIds) ? p.completedEpisodeIds : [],
      arenaCompletedToday: Boolean(p.arenaCompletedToday),
      completedMissionIds: Array.isArray(p.completedMissionIds) ? p.completedMissionIds : [],
      missionNotes: p.missionNotes && typeof p.missionNotes === 'object' ? p.missionNotes : {},
      savedMoneyTotal: typeof p.savedMoneyTotal === 'number' ? p.savedMoneyTotal : 0,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [state, setState] = useState<PersistedLifeVerseState>(getInitialState);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [toasts, setToasts] = useState<XpToast[]>([]);
  const [burstKey, setBurstKey] = useState(0);
  const [levelBanner, setLevelBanner] = useState<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage failures
    }
  }, [state]);

  const pushToast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const bumpStreak = (prev: PersistedLifeVerseState): { streakDays: number; lastActiveDate: string } => {
    const today = getTodayISO();
    if (!prev.lastActiveDate) return { streakDays: 1, lastActiveDate: today };
    if (prev.lastActiveDate === today) {
      return { streakDays: Math.max(1, prev.streakDays), lastActiveDate: today };
    }
    const diffDays = Math.round(
      (new Date(today).getTime() - new Date(prev.lastActiveDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    return {
      streakDays: diffDays === 1 ? prev.streakDays + 1 : 1,
      lastActiveDate: today,
    };
  };

  const awardXp = useCallback(
    (xpGain: number, delta: Partial<LifeStats>, label: string, celebrate = false) => {
      setState((prev) => {
        const oldLvl = getLevelFromXp(prev.xp).level;
        const nextXp = Math.max(0, prev.xp + xpGain);
        const newLvl = getLevelFromXp(nextXp).level;
        if (newLvl > oldLvl) {
          setBurstKey((k) => k + 1);
          setLevelBanner(newLvl);
          window.setTimeout(() => setLevelBanner(null), 4000);
        } else if (celebrate) {
          setBurstKey((k) => k + 1);
        }

        const nextStats: LifeStats = {
          moneyIq: clampStat(prev.stats.moneyIq + (delta.moneyIq ?? 0)),
          focusPower: clampStat(prev.stats.focusPower + (delta.focusPower ?? 0)),
          confidence: clampStat(prev.stats.confidence + (delta.confidence ?? 0)),
          streetSmarts: clampStat(prev.stats.streetSmarts + (delta.streetSmarts ?? 0)),
        };

        return {
          ...prev,
          xp: nextXp,
          stats: nextStats,
          ...bumpStreak(prev),
        };
      });
      pushToast(`+${xpGain} XP · ${label}`);
    },
    [pushToast]
  );

  const handleExplore3DMode = useCallback(
    (mode: Sim3DMode) => {
      setState((prev) => {
        if (prev.explored3DModes.includes(mode)) return prev;
        const nextModes = [...prev.explored3DModes, mode];
        pushToast('+15 XP · 3D Lab Explored');
        return {
          ...prev,
          xp: prev.xp + 15,
          explored3DModes: nextModes,
          stats: {
            ...prev.stats,
            streetSmarts: clampStat(prev.stats.streetSmarts + 2),
          },
          ...bumpStreak(prev),
        };
      });
    },
    [pushToast]
  );

  const handleEpisodeComplete = useCallback(
    (episodeId: string, bonusXp: number, hiddenRuleTitle: string) => {
      setState((prev) => {
        const already = prev.completedEpisodeIds.includes(episodeId);
        if (already) {
          setBurstKey((k) => k + 1);
          pushToast(`Replayed · ${hiddenRuleTitle}`);
          return prev;
        }
        const oldLvl = getLevelFromXp(prev.xp).level;
        const nextXp = prev.xp + bonusXp;
        const newLvl = getLevelFromXp(nextXp).level;
        if (newLvl > oldLvl) {
          setLevelBanner(newLvl);
          window.setTimeout(() => setLevelBanner(null), 4000);
        }
        setBurstKey((k) => k + 1);
        pushToast(`+${bonusXp} XP · Rule Unlocked!`);
        return {
          ...prev,
          xp: nextXp,
          completedEpisodeIds: [...prev.completedEpisodeIds, episodeId],
          ...bumpStreak(prev),
        };
      });
    },
    [pushToast]
  );

  const handleArenaComplete = useCallback(() => {
    setState((prev) => ({
      ...prev,
      arenaCompletedToday: true,
      ...bumpStreak(prev),
    }));
  }, []);

  const handleToggleMission = useCallback(
    (missionId: string, statKey: keyof LifeStats, statBoost: number, xpGain: number) => {
      setState((prev) => {
        const exists = prev.completedMissionIds.includes(missionId);
        if (exists) {
          return {
            ...prev,
            completedMissionIds: prev.completedMissionIds.filter((id) => id !== missionId),
          };
        }
        const oldLvl = getLevelFromXp(prev.xp).level;
        const nextXp = prev.xp + xpGain;
        const newLvl = getLevelFromXp(nextXp).level;
        if (newLvl > oldLvl) {
          setLevelBanner(newLvl);
          window.setTimeout(() => setLevelBanner(null), 4000);
        }
        setBurstKey((k) => k + 1);
        pushToast(`+${xpGain} XP · Real Mission Done!`);
        return {
          ...prev,
          xp: nextXp,
          completedMissionIds: [...prev.completedMissionIds, missionId],
          stats: {
            ...prev.stats,
            [statKey]: clampStat(prev.stats[statKey] + statBoost),
          },
          ...bumpStreak(prev),
        };
      });
    },
    [pushToast]
  );

  const handleSaveMissionNote = (missionId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      missionNotes: { ...prev.missionNotes, [missionId]: note },
    }));
  };

  const handleLogSavedMoney = useCallback((amount: number) => {
    setState((prev) => ({
      ...prev,
      savedMoneyTotal: prev.savedMoneyTotal + amount,
    }));
  }, []);

  const handleResetAll = () => {
    setState((prev) => ({
      ageMode: prev.ageMode,
      xp: 0,
      stats: { moneyIq: 42, focusPower: 40, confidence: 38, streetSmarts: 44 },
      streakDays: 0,
      lastActiveDate: '',
      explored3DModes: ['compounding'],
      completedEpisodeIds: [],
      arenaCompletedToday: false,
      completedMissionIds: [],
      missionNotes: {},
      savedMoneyTotal: 0,
    }));
  };

  const profile = AGE_PROFILES[state.ageMode];
  const levelInfo = getLevelFromXp(state.xp);

  const zone1Done = state.explored3DModes.length >= 2;
  const zone2Done = state.completedEpisodeIds.length >= 1;
  const zone3Done = state.arenaCompletedToday;
  const zone4Done = state.completedMissionIds.length >= 1;
  const zonesCompleted = [zone1Done, zone2Done, zone3Done, zone4Done].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100">
      <ConfettiBurst burstKey={burstKey} />

      {/* Strict 3-Zone Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#090D16]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            LifeVerse 3D
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a
              href="#zone-3d"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              3D Lab
            </a>
            <a
              href="#zone-episodes"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Episodes
            </a>
            <a
              href="#zone-arena"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Skill Arena
            </a>
            <a
              href="#zone-missions"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Missions
            </a>
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setToolsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Wrench className="h-3.5 w-3.5" />
              Quick Tools
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero RPG Command Stage + Age Switcher + Live RPG Skill Bars */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 pb-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Left: Brand Hook + Age Mode Switcher */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Khel-Khel Mein Real-Life Growth · {profile.tagline}
                </p>

                <h1
                  className="mt-2.5 font-display font-extrabold tracking-tight text-white"
                  style={{
                    fontSize: 'clamp(2.15rem, 4vw, 3.25rem)',
                    lineHeight: 1.08,
                    textWrap: 'balance',
                  }}
                >
                  Ratta Nahi. Maze Ke Saath Aaj Sikho, Aaj Apply Karo.
                </h1>

                <p className="mt-3.5 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-300">
                  {profile.heroHook}
                </p>
              </div>

              {/* Age Mode Switcher */}
              <div className="mt-6">
                <div className="mb-2 text-xs font-semibold text-slate-400">
                  Choose Your Age Mode (Adapts episodes, quizzes, 3D sliders & missions)
                </div>
                <div
                  className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#111827] p-1"
                  role="group"
                  aria-label="Age Mode Selector"
                >
                  {(['teens', 'college', 'adults'] as AgeMode[]).map((id) => {
                    const prof = AGE_PROFILES[id];
                    const active = state.ageMode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setState((p) => ({ ...p, ageMode: id }))}
                        className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-emerald-500 text-slate-950'
                            : 'text-slate-300 hover:text-white hover:bg-slate-800'
                        }`}
                      >
                        {prof.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Live RPG Life Stats Card */}
            <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 sm:p-6 lg:col-span-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3.5">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-amber-400" />
                    <span className="font-display text-base font-bold text-white">
                      Level {levelInfo.level} Explorer
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-xs font-semibold tabular-nums">
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Flame className="h-3.5 w-3.5" />
                      {state.streakDays}d Streak
                    </span>
                    <span className="text-emerald-400">{state.xp} XP</span>
                  </div>
                </div>

                {/* XP Progress to Next Level */}
                <div className="mt-3">
                  <div className="flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
                    <span>Level {levelInfo.level} Progress</span>
                    <span>
                      {levelInfo.intoLevel}/{levelInfo.needed} XP
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-amber-400 transition-all duration-300"
                      style={{ width: `${Math.round((levelInfo.intoLevel / levelInfo.needed) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* 4 RPG Skill Bars */}
                <div className="mt-4 space-y-2.5">
                  {(
                    [
                      ['Money IQ', state.stats.moneyIq, 'bg-emerald-500'],
                      ['Focus Power', state.stats.focusPower, 'bg-sky-500'],
                      ['Confidence', state.stats.confidence, 'bg-amber-400'],
                      ['Street Smarts', state.stats.streetSmarts, 'bg-rose-400'],
                    ] as const
                  ).map(([label, val, barColor]) => (
                    <div key={label}>
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-300">{label}</span>
                        <span className="font-mono font-bold text-white tabular-nums">{val}/100</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full ${barColor} transition-all duration-300`}
                          style={{ width: `${val}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-xs">
                <span className="text-slate-400 tabular-nums">
                  Daily 4-Zone Quest: {zonesCompleted}/4 complete
                </span>
                <a
                  href="#playbook"
                  className="font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                >
                  Open Playbook
                </a>
              </div>
            </div>
          </div>

          {/* Daily 4-Zone Quest Navigation Strip */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {[
              {
                href: '#zone-3d',
                zone: 'Zone 1',
                title: '3D Visual Lab',
                status: `${state.explored3DModes.length}/3 modes`,
                done: zone1Done,
              },
              {
                href: '#zone-episodes',
                zone: 'Zone 2',
                title: 'Life Episodes',
                status: `${state.completedEpisodeIds.length}/${LIFE_EPISODES.length} played`,
                done: zone2Done,
              },
              {
                href: '#zone-arena',
                zone: 'Zone 3',
                title: 'Rapid Skill Arena',
                status: zone3Done ? 'Completed today' : '60s Blitz ready',
                done: zone3Done,
              },
              {
                href: '#zone-missions',
                zone: 'Zone 4',
                title: 'Aaj Ka Mission',
                status: `${state.completedMissionIds.length}/${DAILY_MISSIONS.length} applied`,
                done: zone4Done,
              },
            ].map((q) => (
              <a
                key={q.zone}
                href={q.href}
                className={`flex items-center justify-between rounded-xl border p-3.5 transition-colors ${
                  q.done
                    ? 'border-emerald-500/40 bg-emerald-950/20'
                    : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="text-[11px] font-mono font-semibold text-slate-400">{q.zone}</div>
                  <div className="text-sm font-bold text-white">{q.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">{q.status}</div>
                </div>
                {q.done && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
              </a>
            ))}
          </div>
        </section>

        {/* Zone 1: 3D Future Simulator */}
        <LifeVerse3DStage
          ageMode={state.ageMode}
          exploredModes={state.explored3DModes}
          onExploreMode={handleExplore3DMode}
        />

        {/* Zone 2: Branching Life Episodes */}
        <LifeEpisodes
          ageMode={state.ageMode}
          completedEpisodeIds={state.completedEpisodeIds}
          onChoiceMade={(xp, delta, lbl) => awardXp(xp, delta, lbl)}
          onEpisodeComplete={handleEpisodeComplete}
        />

        {/* Zone 3: Rapid Skill Arena */}
        <RapidSkillArena
          ageMode={state.ageMode}
          onAwardXp={(xp, delta, lbl) => awardXp(xp, delta, lbl)}
          onArenaComplete={handleArenaComplete}
        />

        {/* Zone 4: Aaj Ka Real-World Mission & My Life Playbook */}
        <MissionsAndPlaybook
          ageMode={state.ageMode}
          completedMissionIds={state.completedMissionIds}
          completedEpisodeIds={state.completedEpisodeIds}
          missionNotes={state.missionNotes}
          xp={state.xp}
          level={levelInfo.level}
          streakDays={state.streakDays}
          savedMoneyTotal={state.savedMoneyTotal}
          onToggleMission={handleToggleMission}
          onSaveMissionNote={handleSaveMissionNote}
          onResetAll={handleResetAll}
        />
      </main>

      <footer className="border-t border-slate-800 bg-[#0A101C]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-semibold text-white">LifeVerse 3D</span> · Khel-Khel Mein Real-Life Growth
          </div>
          <div>100% local progress · Zero login · Sound-free visual feedback</div>
        </div>
      </footer>

      {/* Quick Life Tools Drawer */}
      <QuickToolsDrawer
        open={toolsOpen}
        ageMode={state.ageMode}
        onClose={() => setToolsOpen(false)}
        onAwardXp={(xp, delta, lbl) => awardXp(xp, delta, lbl, true)}
        onLogSavedMoney={handleLogSavedMoney}
      />

      {/* Level-Up Celebratory Banner */}
      {levelBanner !== null && (
        <div className="pointer-events-none fixed top-18 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-amber-400/50 bg-[#111827] px-5 py-3 shadow-2xl">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <Trophy className="h-4 w-4" />
            Level Up! You reached Level {levelBanner} Explorer
          </div>
        </div>
      )}

      {/* Sound-Free Floating XP Toasts */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="animate-xp-toast rounded-xl border border-emerald-500/40 bg-[#111827] px-4 py-2 font-mono text-xs font-bold text-emerald-300 shadow-lg"
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
