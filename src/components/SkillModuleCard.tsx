import React, { useState } from 'react';
import { CheckCircle2, Circle, ChevronDown, ChevronUp } from 'lucide-react';
import { AgeMode, SimulatorKind, SkillModule } from '../data/lifeshiftData';
import { MiniSimulator } from './MiniSimulator';

interface SkillModuleCardProps {
  module: SkillModule;
  ageMode: AgeMode;
  completed: boolean;
  reflectionNote: string;
  onToggleComplete: (moduleId: string) => void;
  onSaveNote: (moduleId: string, note: string) => void;
  onLogSavedMoney: (amount: number) => void;
  onToolUsed: (kind: SimulatorKind) => void;
}

export const SkillModuleCard: React.FC<SkillModuleCardProps> = ({
  module,
  ageMode,
  completed,
  reflectionNote,
  onToggleComplete,
  onSaveNote,
  onLogSavedMoney,
  onToolUsed,
}) => {
  const adapted = module.byAge[ageMode];
  const [noteOpen, setNoteOpen] = useState(false);

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border bg-white p-6 transition-colors ${
        completed ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200'
      }`}
    >
      <div>
        {/* Quiet 1-line metadata kicker (zero pill boxes) */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-mono font-semibold text-slate-700">{module.indexLabel}.</span>
            <span>{module.trackName}</span>
            <span aria-hidden="true">·</span>
            <span>{module.durationLabel}</span>
          </div>
          {completed && (
            <span className="font-semibold text-emerald-700">Applied Today</span>
          )}
        </div>

        <h3 className="mt-2.5 font-display text-xl font-bold tracking-tight text-slate-900">
          {module.title}
        </h3>

        {/* Real-Life Trap vs Simple Rule (clean surface contrast, no thick left borders) */}
        <div className="mt-4 space-y-3">
          <div className="rounded-xl bg-[#F6F7F9] p-4">
            <div className="text-xs font-semibold text-rose-700">Real-Life Trap</div>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">{adapted.trap}</p>
          </div>

          <div className="rounded-xl bg-emerald-50/70 p-4">
            <div className="text-xs font-semibold text-emerald-800">Simple Rule (No Ratta)</div>
            <p className="mt-1 text-sm leading-relaxed text-slate-800">{adapted.rule}</p>
          </div>
        </div>

        {/* Embedded Interactive Mini-Simulator */}
        <div id={`tool-${module.id}`} className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">
              Try Right Now: {module.simulatorTitle}
            </span>
          </div>
          <div className="rounded-xl bg-[#F6F7F9] p-3.5">
            <MiniSimulator
              kind={module.simulatorKind}
              ageMode={ageMode}
              onLogSavedMoney={onLogSavedMoney}
              onToolUsed={onToolUsed}
            />
          </div>
        </div>
      </div>

      {/* Concrete "Do This Today" Action + Checkbox */}
      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-slate-900">
              Do This Today · {adapted.doTodayTitle}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {adapted.doTodaySteps}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-slate-500">
              Example: {adapted.exampleScenario}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onToggleComplete(module.id)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              completed
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {completed ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Done Today
              </>
            ) : (
              <>
                <Circle className="h-4 w-4" />
                Mark Applied Today
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setNoteOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0"
          >
            {reflectionNote ? 'Edit Note' : 'Add Quick Note'}
            {noteOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {noteOpen && (
          <div className="mt-3">
            <textarea
              rows={2}
              value={reflectionNote}
              onChange={(e) => onSaveNote(module.id, e.target.value)}
              placeholder="Write 1 line about what happened when you tried this today..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        )}
      </div>
    </article>
  );
};
