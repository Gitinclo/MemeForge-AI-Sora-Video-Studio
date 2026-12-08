import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Clapperboard,
  Clock,
  Cpu,
  Film,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  CHRONICLE_SOURCE_PATH,
  TIME_WAR_FALLBACK_MARKDOWN,
  UNIFIED_TIMELINE_AGES,
  WAR_THREAD_EXPANSIONS,
  buildQuantumScenePrompt,
  parseChronicleMarkdown,
} from '../data/unifiedTimeline';
import { TierCodexView } from './TierCodexView';

interface UnifiedTimelineTabProps {
  onSendToQuantum: (prompt: string) => void;
  onAnimateStory?: (prompt?: string, presetId?: string) => void;
  onSendToDirectors?: () => void;
}

export const UnifiedTimelineTab: React.FC<UnifiedTimelineTabProps> = ({
  onSendToQuantum,
  onAnimateStory,
  onSendToDirectors,
}) => {
  const [subView, setSubView] = useState<'timeline' | 'installments' | 'species'>('timeline');
  const [selectedAgeId, setSelectedAgeId] = useState<string>(UNIFIED_TIMELINE_AGES[4].id);
  const [chronicleRaw, setChronicleRaw] = useState<string>(TIME_WAR_FALLBACK_MARKDOWN);
  const [selectedChapterId, setSelectedChapterId] = useState<string>('chapter-i');
  const [selectedThreadId, setSelectedThreadId] = useState<string>(WAR_THREAD_EXPANSIONS[0].id);

  useEffect(() => {
    let active = true;
    fetch(CHRONICLE_SOURCE_PATH)
      .then((res) => (res.ok ? res.text() : null))
      .then((text) => {
        if (active && text && text.includes('# The Last Great Time War')) {
          setChronicleRaw(text);
        }
      })
      .catch(() => {
        // Keep bundled fallback chronicle text
      });
    return () => {
      active = false;
    };
  }, []);

  const parsedChronicle = useMemo(
    () => parseChronicleMarkdown(chronicleRaw),
    [chronicleRaw]
  );

  const selectedAge =
    UNIFIED_TIMELINE_AGES.find((a) => a.id === selectedAgeId) ||
    UNIFIED_TIMELINE_AGES[0];

  const selectedChapter =
    parsedChronicle.chapters.find((c) => c.id === selectedChapterId) ||
    parsedChronicle.chapters[0];

  const selectedThread =
    WAR_THREAD_EXPANSIONS.find((t) => t.id === selectedThreadId) ||
    WAR_THREAD_EXPANSIONS[0];

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto py-3 sm:py-6 px-3 sm:px-4">
      {/* Studio Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-cyan-400 mb-1.5">
            <span>UNIFIED TIMELINE ARCHIVE</span>
            <span aria-hidden="true">·</span>
            <span>AGES 0–5 &amp; MANIFOLD LOOP</span>
            <span aria-hidden="true">·</span>
            <span className="text-indigo-300">CHAPTER ONE: TIME WAR</span>
          </div>
          <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5 text-balance">
            <BookOpen className="w-6 h-6 text-cyan-400 shrink-0" />
            <span>The Unified Timeline &amp; Crossover Chronicles</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
            Scrub from the Overvoid before time to the Downstreamers&apos; Manifold Loop, read Chapter One of{' '}
            <span className="text-slate-200 font-medium">{parsedChronicle.title}</span>, and dispatch any cosmic beat directly into Quantum DiT.
          </p>
        </div>

        {subView === 'timeline' && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onAnimateStory && (
              <button
                type="button"
                onClick={() => onAnimateStory(undefined, 'master-timeline')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Clapperboard className="w-4 h-4 shrink-0" />
                <span>Animate 5-Age Spine</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onSendToQuantum(
                  buildQuantumScenePrompt(
                    `${selectedAge.eraLabel}: ${selectedAge.title}`,
                    selectedAge.cinematicPrompt
                  )
                )
              }
              className="min-h-[42px] px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-md shadow-cyan-500/20"
            >
              <Cpu className="w-4 h-4 shrink-0" />
              <span>Synthesize {selectedAge.eraLabel} in Quantum DiT</span>
            </button>
          </div>
        )}
      </div>

      {/* Chronicles Sub-View Switcher */}
      <div className="overflow-x-auto touch-pan-x no-scrollbar">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800"
          role="tablist"
          aria-label="Chronicles Studio Sub-Views"
        >
          {(
            [
              { id: 'timeline', label: 'Timeline & Time War' },
              { id: 'installments', label: '5-Tier Installments' },
              { id: 'species', label: '100-Species Codex' },
            ] as const
          ).map((tab) => {
            const isActive = subView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSubView(tab.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {subView !== 'timeline' ? (
        <TierCodexView mode={subView} onSendToQuantum={onSendToQuantum} />
      ) : (
        <>
      {/* Horizontal Cosmic Era Rail */}
      <div className="overflow-x-auto touch-pan-x no-scrollbar pb-1">
        <div
          className="inline-flex sm:grid sm:grid-cols-7 gap-2 min-w-full"
          role="tablist"
          aria-label="Unified Timeline Cosmic Ages"
        >
          {UNIFIED_TIMELINE_AGES.map((age) => {
            const isActive = age.id === selectedAge.id;
            return (
              <button
                key={age.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedAgeId(age.id)}
                className={`min-w-[140px] sm:min-w-0 text-left p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                  isActive
                    ? 'border-cyan-500 bg-cyan-950/35 text-white shadow-sm shadow-cyan-500/10'
                    : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <span
                  className={`text-[11px] font-mono font-semibold whitespace-nowrap ${
                    isActive ? 'text-cyan-300' : 'text-slate-500'
                  }`}
                >
                  {age.eraLabel}
                </span>
                <span className="text-xs font-semibold text-white leading-snug line-clamp-2">
                  {age.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Asymmetric 2-Column Editorial Canvas & War Thread Blueprints */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left / Center (8 cols): Active Age Dossier + Full Time War Chronicle Reader */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Selected Cosmic Age Dossier */}
          <section
            aria-label="Selected Cosmic Age"
            className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/40 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div>
                <div className="text-[11px] font-mono text-cyan-400">
                  {selectedAge.eraLabel} · COSMIC STRATUM
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                  {selectedAge.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSendToQuantum(
                    buildQuantumScenePrompt(
                      `${selectedAge.eraLabel}: ${selectedAge.title}`,
                      selectedAge.cinematicPrompt
                    )
                  )
                }
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-cyan-700/60 text-xs font-semibold text-cyan-300 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Send Era Scene</span>
              </button>
            </div>

            <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed max-w-prose">
              {selectedAge.summary}
            </p>

            <div className="pt-2 border-t border-slate-800/80 flex flex-col gap-2 text-xs">
              <div className="text-slate-400">
                <span className="text-slate-500 font-medium mr-2">Principal Factions &amp; Beings:</span>
                <span className="text-slate-200">{selectedAge.entities.join(' · ')}</span>
              </div>
              <div className="text-slate-400">
                <span className="text-slate-500 font-medium mr-2">Causal Dynamic:</span>
                <span className="text-indigo-300">{selectedAge.cosmicTension}</span>
              </div>
            </div>
          </section>

          {/* Chronicle Reader: The Last Great Time War (from /assets/aistudio/The_Last_Great_Time_War_e76bba6b.md) */}
          <section
            aria-label="The Last Great Time War Chronicle"
            className="p-5 sm:p-7 rounded-2xl border border-slate-800 bg-[#080C14]/90 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="text-[11px] font-mono text-indigo-400">
                  CHAPTER ONE CHRONICLE · {CHRONICLE_SOURCE_PATH}
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mt-1">
                  {parsedChronicle.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 italic mt-0.5">
                  {parsedChronicle.subtitle}
                </p>
              </div>

              {selectedChapter && (
                <button
                  type="button"
                  onClick={() =>
                    onSendToQuantum(
                      buildQuantumScenePrompt(
                        `${parsedChronicle.title} — ${selectedChapter.roman}. ${selectedChapter.title}`,
                        selectedChapter.scenePrompt
                      )
                    )
                  }
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/70 text-xs font-semibold text-indigo-200 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
                  <span>Synthesize Chapter {selectedChapter.roman}</span>
                </button>
              )}
            </div>

            {/* Chapter Tabs (Single-line horizontal strip) */}
            <div className="overflow-x-auto touch-pan-x no-scrollbar">
              <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/90 border border-slate-800">
                {parsedChronicle.chapters.map((chapter) => {
                  const isActive = chapter.id === selectedChapter?.id;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => setSelectedChapterId(chapter.id)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {chapter.roman}. {chapter.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editorial Reading Column (65ch optimal measure) */}
            {selectedChapter && (
              <article className="space-y-4 max-w-prose pt-1">
                <h4 className="text-lg font-serif font-semibold text-cyan-200 tracking-tight">
                  {selectedChapter.roman}. {selectedChapter.title}
                </h4>

                <div className="space-y-4 text-[15px] leading-relaxed text-slate-200 font-serif">
                  {selectedChapter.paragraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className={
                        idx === 0
                          ? 'first-letter:text-4xl first-letter:font-bold first-letter:text-cyan-300 first-letter:float-left first-letter:mr-2.5 first-letter:leading-none'
                          : ''
                      }
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {parsedChronicle.epilogueNote && (
                  <div className="pt-4 mt-4 border-t border-slate-800/80 text-xs text-slate-400 italic">
                    {parsedChronicle.epilogueNote}
                  </div>
                )}
              </article>
            )}
          </section>
        </div>

        {/* Right Margin Rail (4 cols): Next War Thread Expansions */}
        <aside className="lg:col-span-4 flex flex-col gap-4">
          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <div className="text-[11px] font-mono text-amber-400">
                EXPANDABLE WAR THREADS
              </div>
              <h3 className="text-base font-bold text-white mt-0.5 flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Chronicle Thread Blueprints</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Select a major war thread to inspect its three-act structure or generate a DiT sequence.
              </p>
            </div>

            {/* Thread Selector List */}
            <div className="flex flex-col gap-2">
              {WAR_THREAD_EXPANSIONS.map((thread) => {
                const isSelected = thread.id === selectedThread.id;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setSelectedThreadId(thread.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'border-amber-500/70 bg-amber-950/20 text-white'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {thread.title}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {thread.ageAnchor} · {thread.statusLabel}
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Selected Thread Detail */}
            <div className="pt-3 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>{selectedThread.ageAnchor}</span>
                <span className="text-emerald-400">{selectedThread.statusLabel}</span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedThread.logline}
              </p>

              <div className="space-y-2 pt-1">
                {selectedThread.acts.map((act, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80 space-y-1"
                  >
                    <div className="text-[11px] font-mono text-cyan-300 font-semibold">
                      {act.act}
                    </div>
                    <div className="text-xs text-slate-300 leading-relaxed">
                      {act.beat}
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-[11px] text-slate-400 pt-1">
                <span className="text-slate-500">Key Factions: </span>
                <span className="text-slate-300">{selectedThread.factions.join(' · ')}</span>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onSendToQuantum(
                      buildQuantumScenePrompt(selectedThread.title, selectedThread.cinematicPrompt)
                    )
                  }
                  className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Cpu className="w-4 h-4 shrink-0" />
                  <span>Synthesize Thread in Quantum DiT</span>
                </button>

                {onSendToDirectors && (
                  <button
                    type="button"
                    onClick={onSendToDirectors}
                    className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Open Multi-Agent AI Directors</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
        </>
      )}
    </div>
  );
};
