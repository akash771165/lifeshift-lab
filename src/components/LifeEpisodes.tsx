import React, { useEffect, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, ArrowRight, KeyRound } from 'lucide-react';
import {
  AgeMode,
  EpisodeChoice,
  LIFE_EPISODES,
  LifeStats,
} from '../data/lifeverseData';

interface LifeEpisodesProps {
  ageMode: AgeMode;
  completedEpisodeIds: string[];
  onChoiceMade: (xp: number, delta: Partial<LifeStats>, label: string) => void;
  onEpisodeComplete: (episodeId: string, bonusXp: number, title: string) => void;
}

function formatStatDeltas(delta: Partial<LifeStats>): string[] {
  const out: string[] = [];
  if (delta.moneyIq) out.push(`${delta.moneyIq > 0 ? '+' : ''}${delta.moneyIq} Money IQ`);
  if (delta.focusPower) out.push(`${delta.focusPower > 0 ? '+' : ''}${delta.focusPower} Focus`);
  if (delta.confidence) out.push(`${delta.confidence > 0 ? '+' : ''}${delta.confidence} Confidence`);
  if (delta.streetSmarts)
    out.push(`${delta.streetSmarts > 0 ? '+' : ''}${delta.streetSmarts} Street Smarts`);
  return out;
}

export const LifeEpisodes: React.FC<LifeEpisodesProps> = ({
  ageMode,
  completedEpisodeIds,
  onChoiceMade,
  onEpisodeComplete,
}) => {
  const [selectedId, setSelectedId] = useState<string>(LIFE_EPISODES[0].id);
  const [step, setStep] = useState<'stage1' | 'stage2' | 'finale'>('stage1');
  const [picked1, setPicked1] = useState<EpisodeChoice | null>(null);
  const [picked2, setPicked2] = useState<EpisodeChoice | null>(null);

  const episode = LIFE_EPISODES.find((e) => e.id === selectedId) ?? LIFE_EPISODES[0];
  const adapted = episode.byAge[ageMode];
  const isCompleted = completedEpisodeIds.includes(episode.id);

  // Reset stage picks if user switches episodes
  const selectEpisode = (id: string) => {
    setSelectedId(id);
    setStep('stage1');
    setPicked1(null);
    setPicked2(null);
  };

  // Keep stage selections clean if ageMode switches mid-scene
  useEffect(() => {
    setStep('stage1');
    setPicked1(null);
    setPicked2(null);
  }, [ageMode]);

  const handlePickStage1 = (choice: EpisodeChoice) => {
    if (picked1) return;
    setPicked1(choice);
    onChoiceMade(choice.xp, choice.statDelta, `${episode.number} Choice ${choice.id}`);
  };

  const handlePickStage2 = (choice: EpisodeChoice) => {
    if (picked2) return;
    setPicked2(choice);
    onChoiceMade(choice.xp, choice.statDelta, `${episode.number} Final Move`);
  };

  const handleFinishEpisode = () => {
    setStep('finale');
    onEpisodeComplete(episode.id, episode.xpReward, episode.hiddenRuleTitle);
  };

  const nextEpisode = () => {
    const idx = LIFE_EPISODES.findIndex((e) => e.id === episode.id);
    const next = LIFE_EPISODES[(idx + 1) % LIFE_EPISODES.length];
    selectEpisode(next.id);
  };

  return (
    <section id="zone-episodes" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-amber-400">
            Zone 2 · Interactive Life Episodes · {completedEpisodeIds.length}/{LIFE_EPISODES.length} Unlocked
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Play Real-Life Choices. Unlock Hidden Rules.
          </h2>
        </div>
        <p className="text-xs text-slate-400">
          Zero lecture — choose Option A / B / C and see instant impact on your Life Stats.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Episode Selector List */}
        <div className="space-y-2.5 lg:col-span-4">
          {LIFE_EPISODES.map((ep) => {
            const active = ep.id === episode.id;
            const done = completedEpisodeIds.includes(ep.id);
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => selectEpisode(ep.id)}
                className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-emerald-500/70 bg-[#152033]'
                    : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>
                    <span className="font-mono font-semibold text-amber-300">{ep.number}</span> ·{' '}
                    {ep.category} · {ep.duration}
                  </span>
                  {done ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Played
                    </span>
                  ) : (
                    <span className="font-mono font-semibold text-slate-300">+{ep.xpReward} XP</span>
                  )}
                </div>
                <div className="mt-1.5 font-display text-sm font-bold text-white">{ep.title}</div>
              </button>
            );
          })}
        </div>

        {/* Active Story Simulator Stage */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-7 lg:col-span-8">
          <div>
            {/* Episode Header Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-amber-300">{episode.number}</span>
                <span aria-hidden="true">·</span>
                <span>{episode.category}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {step === 'stage1'
                    ? 'Scene 1 of 2'
                    : step === 'stage2'
                    ? 'Scene 2 of 2'
                    : 'Hidden Rule Unlocked'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => selectEpisode(episode.id)}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Replay
              </button>
            </div>

            <h3 className="mt-4 font-display text-xl sm:text-2xl font-bold text-white">
              {episode.title}
            </h3>

            {/* Story Hook */}
            <div className="mt-3 rounded-xl bg-[#0B111E] p-4 text-sm leading-relaxed text-slate-200">
              {adapted.hook}
            </div>

            {/* STAGE 1 */}
            {step === 'stage1' && (
              <div className="mt-5 space-y-3">
                <div className="text-sm font-semibold text-emerald-300">
                  {adapted.stage1.prompt}
                </div>

                <div className="space-y-2.5">
                  {adapted.stage1.choices.map((ch) => {
                    const isPicked = picked1?.id === ch.id;
                    const dimmed = Boolean(picked1 && !isPicked);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        disabled={Boolean(picked1)}
                        onClick={() => handlePickStage1(ch)}
                        className={`w-full rounded-xl border p-4 text-left transition-all cursor-pointer ${
                          isPicked
                            ? ch.isOptimal
                              ? 'border-emerald-500 bg-emerald-950/50'
                              : 'border-amber-500 bg-amber-950/30'
                            : dimmed
                            ? 'border-slate-800 bg-[#0D1422] opacity-50'
                            : 'border-slate-800 bg-[#0D1422] hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="text-sm font-medium text-white">
                            <span className="mr-2 font-mono font-bold text-amber-300">
                              Option {ch.id}:
                            </span>
                            {ch.label}
                          </div>
                          {picked1 && (
                            <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-300">
                              {ch.tag}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {picked1 && (
                  <div className="mt-4 rounded-xl border border-slate-700 bg-[#0B111E] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-white">Consequence · {picked1.tag}</span>
                      <div className="flex flex-wrap gap-2 font-mono font-semibold text-emerald-400">
                        <span>+{picked1.xp} XP</span>
                        {formatStatDeltas(picked1.statDelta).map((txt) => (
                          <span
                            key={txt}
                            className={txt.startsWith('-') ? 'text-rose-400' : 'text-emerald-400'}
                          >
                            {txt}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{picked1.outcome}</p>
                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setStep('stage2')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                      >
                        Next Twist
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STAGE 2 */}
            {step === 'stage2' && (
              <div className="mt-5 space-y-3">
                <div className="text-sm font-semibold text-amber-300">
                  {adapted.stage2.prompt}
                </div>

                <div className="space-y-2.5">
                  {adapted.stage2.choices.map((ch) => {
                    const isPicked = picked2?.id === ch.id;
                    const dimmed = Boolean(picked2 && !isPicked);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        disabled={Boolean(picked2)}
                        onClick={() => handlePickStage2(ch)}
                        className={`w-full rounded-xl border p-4 text-left transition-all cursor-pointer ${
                          isPicked
                            ? ch.isOptimal
                              ? 'border-emerald-500 bg-emerald-950/50'
                              : 'border-amber-500 bg-amber-950/30'
                            : dimmed
                            ? 'border-slate-800 bg-[#0D1422] opacity-50'
                            : 'border-slate-800 bg-[#0D1422] hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="text-sm font-medium text-white">
                            <span className="mr-2 font-mono font-bold text-amber-300">
                              Option {ch.id}:
                            </span>
                            {ch.label}
                          </div>
                          {picked2 && (
                            <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-300">
                              {ch.tag}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {picked2 && (
                  <div className="mt-4 rounded-xl border border-slate-700 bg-[#0B111E] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-white">Result · {picked2.tag}</span>
                      <div className="flex flex-wrap gap-2 font-mono font-semibold">
                        <span className="text-emerald-400">+{picked2.xp} XP</span>
                        {formatStatDeltas(picked2.statDelta).map((txt) => (
                          <span
                            key={txt}
                            className={txt.startsWith('-') ? 'text-rose-400' : 'text-emerald-400'}
                          >
                            {txt}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{picked2.outcome}</p>
                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={handleFinishEpisode}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        Unlock Hidden Rule (+{episode.xpReward} XP)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* FINALE: Hidden Rule Unlocked */}
            {step === 'finale' && (
              <div className="mt-5 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-emerald-400">Hidden Rule Unlocked</span>
                  <span className="font-mono font-semibold text-amber-300">
                    Saved to My Playbook
                  </span>
                </div>
                <h4 className="mt-2 font-display text-lg font-bold text-white">
                  {episode.hiddenRuleTitle}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {episode.hiddenRuleBody}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => selectEpisode(episode.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Try Other Choices
                  </button>
                  <button
                    type="button"
                    onClick={nextEpisode}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    Play Next Episode
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Episode Completion Footer Status */}
          <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-400">
            <span>
              {isCompleted
                ? 'Episode completed — Hidden Rule saved in your Playbook.'
                : 'Complete both scenes to unlock this episode’s Hidden Rule.'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
