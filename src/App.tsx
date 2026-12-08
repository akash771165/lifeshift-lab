import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, ArrowDownRight } from 'lucide-react';
import {
  AGE_PROFILES,
  AgeMode,
  LIFE_TRACKS,
  LifeTrack,
  SKILL_MODULES,
  SimulatorKind,
} from './data/lifeshiftData';
import { SpatialVisualizer3D } from './components/SpatialVisualizer3D';
import { SkillModuleCard } from './components/SkillModuleCard';
import { PlaybookSection } from './components/PlaybookSection';

interface PersistedState {
  ageMode: AgeMode;
  completedModules: string[];
  twoMinDoneIds: string[];
  notes: Record<string, string>;
  savedMoneyTotal: number;
  toolsUsed: SimulatorKind[];
  streakDays: number;
  lastActiveDate: string;
}

const STORAGE_KEY = 'lifeshift_lab_state_v1';

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function getInitialState(): PersistedState {
  const today = getTodayISO();
  const fallback: PersistedState = {
    ageMode: 'teens',
    completedModules: [],
    twoMinDoneIds: [],
    notes: {},
    savedMoneyTotal: 0,
    toolsUsed: [],
    streakDays: 0,
    lastActiveDate: '',
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ageMode:
        parsed.ageMode === 'teens' || parsed.ageMode === 'college' || parsed.ageMode === 'adults'
          ? parsed.ageMode
          : 'teens',
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
      twoMinDoneIds: Array.isArray(parsed.twoMinDoneIds) ? parsed.twoMinDoneIds : [],
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      savedMoneyTotal: typeof parsed.savedMoneyTotal === 'number' ? parsed.savedMoneyTotal : 0,
      toolsUsed: Array.isArray(parsed.toolsUsed) ? parsed.toolsUsed : [],
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : today,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [activeTrack, setActiveTrack] = useState<LifeTrack>('all');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activeProfile = AGE_PROFILES[state.ageMode];
  const twoMinDone = state.twoMinDoneIds.includes(activeProfile.twoMinAction.id);
  const totalAppliedCount = state.completedModules.length + (twoMinDone ? 1 : 0);
  const maxAppliedCount = SKILL_MODULES.length + 1;

  const filteredModules = useMemo(() => {
    if (activeTrack === 'all') return SKILL_MODULES;
    return SKILL_MODULES.filter((m) => m.track === activeTrack);
  }, [activeTrack]);

  const bumpStreak = (prev: PersistedState): { streakDays: number; lastActiveDate: string } => {
    const today = getTodayISO();
    if (!prev.lastActiveDate) {
      return { streakDays: 1, lastActiveDate: today };
    }
    if (prev.lastActiveDate === today) {
      return {
        streakDays: Math.max(1, prev.streakDays),
        lastActiveDate: today,
      };
    }
    const prevTime = new Date(prev.lastActiveDate).getTime();
    const todayTime = new Date(today).getTime();
    const diffDays = Math.round((todayTime - prevTime) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      return { streakDays: prev.streakDays + 1, lastActiveDate: today };
    }
    return { streakDays: 1, lastActiveDate: today };
  };

  const handleToggleModule = (moduleId: string) => {
    setState((prev) => {
      const exists = prev.completedModules.includes(moduleId);
      const completedModules = exists
        ? prev.completedModules.filter((id) => id !== moduleId)
        : [...prev.completedModules, moduleId];
      const streak = !exists
        ? bumpStreak(prev)
        : { streakDays: prev.streakDays, lastActiveDate: prev.lastActiveDate };
      return {
        ...prev,
        completedModules,
        ...streak,
      };
    });
  };

  const handleToggleTwoMin = () => {
    const actionId = activeProfile.twoMinAction.id;
    setState((prev) => {
      const exists = prev.twoMinDoneIds.includes(actionId);
      const twoMinDoneIds = exists
        ? prev.twoMinDoneIds.filter((id) => id !== actionId)
        : [...prev.twoMinDoneIds, actionId];
      const streak = !exists
        ? bumpStreak(prev)
        : { streakDays: prev.streakDays, lastActiveDate: prev.lastActiveDate };
      return {
        ...prev,
        twoMinDoneIds,
        ...streak,
      };
    });
  };

  const handleSaveNote = (moduleId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      notes: { ...prev.notes, [moduleId]: note },
    }));
  };

  const handleLogSavedMoney = (amount: number) => {
    setState((prev) => ({
      ...prev,
      savedMoneyTotal: prev.savedMoneyTotal + amount,
      ...bumpStreak(prev),
    }));
  };

  const handleToolUsed = (kind: SimulatorKind) => {
    setState((prev) => {
      if (prev.toolsUsed.includes(kind)) return prev;
      return {
        ...prev,
        toolsUsed: [...prev.toolsUsed, kind],
      };
    });
  };

  const handleResetProgress = () => {
    setState((prev) => ({
      ageMode: prev.ageMode,
      completedModules: [],
      twoMinDoneIds: [],
      notes: {},
      savedMoneyTotal: 0,
      toolsUsed: [],
      streakDays: 0,
      lastActiveDate: '',
    }));
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            LifeShift Lab
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#visualizer"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              3D Lab
            </a>
            <a
              href="#modules"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Skill Modules
            </a>
            <a
              href="#tool-money-24h-rule"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Mini-Tools
            </a>
            <a
              href="#playbook"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              My Playbook
            </a>
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="flex items-center shrink-0">
            <a
              href="#playbook"
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              Playbook ({totalAppliedCount}/{maxAppliedCount})
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero + Age/Goal Switcher + 2-Minute Today Action */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Left Column: Headline, Age Switcher & Life Track Filters */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Beyond School Practical Growth · {activeProfile.audienceContext}
                </p>

                <h1
                  className="mt-3 font-display font-extrabold tracking-tight text-slate-900"
                  style={{
                    fontSize: 'clamp(2.25rem, 4vw, 3.35rem)',
                    lineHeight: 1.08,
                    textWrap: 'balance',
                  }}
                >
                  Aaj Sikho, Aaj Use Karo. Real skills, zero ratta.
                </h1>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                  {activeProfile.heroSubline}
                </p>

                {/* Instant Age Mode Switcher */}
                <div className="mt-6">
                  <div className="mb-2 text-xs font-semibold text-slate-700">
                    Choose Your Stage (Adapts all examples & tasks instantly)
                  </div>
                  <div
                    className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/80 p-1"
                    role="group"
                    aria-label="Age Mode Selector"
                  >
                    {(['teens', 'college', 'adults'] as AgeMode[]).map((modeId) => {
                      const prof = AGE_PROFILES[modeId];
                      const active = state.ageMode === modeId;
                      return (
                        <button
                          key={modeId}
                          type="button"
                          onClick={() => setState((prev) => ({ ...prev, ageMode: modeId }))}
                          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white shadow-sm'
                              : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                          }`}
                        >
                          {prof.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Life Tracks Filter Bar */}
              <div className="mt-7 pt-5 border-t border-slate-200">
                <div className="mb-2.5 text-xs font-semibold text-slate-700">
                  Life Tracks
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {LIFE_TRACKS.map((track) => {
                    const active = activeTrack === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => setActiveTrack(track.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-emerald-600 text-white'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {track.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: 2-Minute Today Action Spotlight */}
            <div className="lg:col-span-5 flex">
              <div
                className={`flex w-full flex-col justify-between rounded-2xl border p-6 transition-colors ${
                  twoMinDone
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-emerald-700">2-Minute Today Action</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProfile.twoMinAction.context}</span>
                  </div>

                  <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
                    {activeProfile.twoMinAction.title}
                  </h2>

                  <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700 list-decimal list-inside">
                    {activeProfile.twoMinAction.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>

                  <div className="mt-4 rounded-xl bg-[#F6F7F9] p-3.5 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Why this works: </span>
                    {activeProfile.twoMinAction.expectedWin}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={handleToggleTwoMin}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      twoMinDone
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {twoMinDone ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        2-Min Win Completed
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4" />
                        Mark 2-Min Action Done
                      </>
                    )}
                  </button>

                  <a
                    href="#modules"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0"
                  >
                    Jump to Skill Cards
                    <ArrowDownRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 3D / Spatial Concept Visualizer */}
        <SpatialVisualizer3D ageMode={state.ageMode} />

        {/* "No-Ratta" Practical Skill Modules Section */}
        <section id="modules" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                No-Ratta Practical Modules · {activeProfile.label}
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Learn the Rule, Test the Tool, Apply It Today
              </h2>
            </div>

            <div className="text-xs font-medium text-slate-600 tabular-nums">
              Showing {filteredModules.length} of {SKILL_MODULES.length} modules ·{' '}
              <span className="font-semibold text-emerald-700">
                {state.completedModules.length} done
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredModules.map((mod) => (
              <SkillModuleCard
                key={mod.id}
                module={mod}
                ageMode={state.ageMode}
                completed={state.completedModules.includes(mod.id)}
                reflectionNote={state.notes[mod.id] ?? ''}
                onToggleComplete={handleToggleModule}
                onSaveNote={handleSaveNote}
                onLogSavedMoney={handleLogSavedMoney}
                onToolUsed={handleToolUsed}
              />
            ))}
          </div>
        </section>

        {/* Progress & "My Real-Life Playbook" */}
        <PlaybookSection
          ageMode={state.ageMode}
          completedModules={state.completedModules}
          twoMinDone={twoMinDone}
          notes={state.notes}
          streakDays={state.streakDays}
          savedMoneyTotal={state.savedMoneyTotal}
          toolsUsedCount={state.toolsUsed.length}
          onToggleModule={handleToggleModule}
          onResetProgress={handleResetProgress}
        />
      </main>

      {/* Quiet Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-semibold text-slate-800">LifeShift Lab</span> · Beyond School Practical Growth (Aaj Sikho, Aaj Use Karo)
          </div>
          <div>All progress stays locally on your device — zero login needed.</div>
        </div>
      </footer>
    </div>
  );
}
