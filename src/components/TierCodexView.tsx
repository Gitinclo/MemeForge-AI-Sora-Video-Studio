import React, { useMemo, useState } from 'react';
import { Cpu, Film, RotateCcw, Search, X } from 'lucide-react';
import {
  FIVE_TIER_INSTALLMENTS,
  TIER_NAMES,
  buildSpeciesQuantumPrompt,
  filterSpeciesCodex,
} from '../data/tierCodex';
import { buildQuantumScenePrompt } from '../data/unifiedTimeline';

interface TierCodexViewProps {
  mode: 'installments' | 'species';
  onSendToQuantum: (prompt: string) => void;
}

type TierNumber = 1 | 2 | 3 | 4 | 5;
type TierFilter = 'all' | TierNumber;

const TIER_SHORT_LABELS: Record<TierNumber, string> = {
  1: 'Omniversal & Reality',
  2: 'Type IV+ Engines',
  3: 'Pantheons & Mythic',
  4: 'Planet-Busters',
  5: 'Empires & Wildcards',
};

export const TierCodexView: React.FC<TierCodexViewProps> = ({
  mode,
  onSendToQuantum,
}) => {
  const [selectedTier, setSelectedTier] = useState<TierNumber>(1);
  const [activeSectionId, setActiveSectionId] = useState<string>(
    FIVE_TIER_INSTALLMENTS[0].sections[0].id
  );
  const [speciesTierFilter, setSpeciesTierFilter] = useState<TierFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const activeInstallment =
    FIVE_TIER_INSTALLMENTS.find((item) => item.tier === selectedTier) ||
    FIVE_TIER_INSTALLMENTS[0];

  const activeSection =
    activeInstallment.sections.find((sec) => sec.id === activeSectionId) ||
    activeInstallment.sections[0];

  const filteredSpecies = useMemo(
    () => filterSpeciesCodex(speciesTierFilter, searchQuery),
    [speciesTierFilter, searchQuery]
  );

  const handleSelectTier = (tier: TierNumber) => {
    setSelectedTier(tier);
    const nextInst = FIVE_TIER_INSTALLMENTS.find((i) => i.tier === tier);
    if (nextInst && nextInst.sections.length > 0) {
      setActiveSectionId(nextInst.sections[0].id);
    }
  };

  if (mode === 'installments') {
    return (
      <div className="flex flex-col gap-6">
        {/* Tier 1–5 Selector Strip */}
        <div className="overflow-x-auto touch-pan-x no-scrollbar pb-1">
          <div
            className="inline-flex sm:grid sm:grid-cols-5 gap-2 min-w-full"
            role="tablist"
            aria-label="Five Cosmic Tier Installments"
          >
            {FIVE_TIER_INSTALLMENTS.map((inst) => {
              const isSelected = inst.tier === selectedTier;
              return (
                <button
                  key={inst.tier}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectTier(inst.tier)}
                  className={`min-w-[160px] sm:min-w-0 min-h-[56px] text-left p-3 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-1 ${
                    isSelected
                      ? 'border-cyan-500 bg-cyan-950/35 text-white'
                      : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <span
                    className={`text-[11px] font-mono font-semibold tabular-nums whitespace-nowrap ${
                      isSelected ? 'text-cyan-300' : 'text-slate-500'
                    }`}
                  >
                    Tier {inst.tier}
                  </span>
                  <span className="text-xs font-semibold text-white leading-snug whitespace-nowrap truncate">
                    {TIER_SHORT_LABELS[inst.tier]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Reading Layout: Left Index + Right Editorial Prose */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Index Column */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-4">
            <div className="border-b border-slate-800 pb-3 space-y-1">
              <div className="text-xs font-mono text-cyan-400">
                Tier {activeInstallment.tier} · Installment Index
              </div>
              <h3 className="text-base font-bold text-white text-balance">
                {TIER_NAMES[activeInstallment.tier]}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {activeInstallment.subtitle}
              </p>
            </div>

            <nav aria-label="Installment Sections" className="flex flex-col gap-1.5">
              {activeInstallment.sections.map((section, idx) => {
                const isActive = section.id === activeSection.id;
                const indexLabel = String(idx + 1).padStart(2, '0');
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSectionId(section.id)}
                    className={`w-full min-h-[42px] text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isActive
                        ? 'border-cyan-500/70 bg-cyan-950/30 text-white'
                        : 'border-slate-800/80 bg-slate-950/60 text-slate-300 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-medium truncate">
                      <span className="font-mono tabular-nums text-slate-400 mr-2">
                        {indexLabel}.
                      </span>
                      {section.title}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Editorial Reading Column */}
          <section
            aria-label={activeInstallment.title}
            className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#080C14]/90 p-5 sm:p-7 space-y-6"
          >
            <div className="border-b border-slate-800 pb-4 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono">
                <span className="text-cyan-400">
                  Installment {activeInstallment.tier} of 5
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {activeInstallment.sections.length} Sections
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white text-balance">
                {activeInstallment.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 italic">
                {activeInstallment.subtitle}
              </p>
            </div>

            {/* Active Section Spotlight */}
            <article className="max-w-prose space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h4 className="text-lg font-serif font-semibold text-cyan-200 tracking-tight">
                  {activeSection.title}
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    onSendToQuantum(
                      buildQuantumScenePrompt(
                        `${activeInstallment.title} — ${activeSection.title}`,
                        activeSection.cinematicPrompt
                      )
                    )
                  }
                  className="min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-cyan-700/60 text-xs font-semibold text-cyan-300 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5 shrink-0" />
                  <span>Synthesize Section in Quantum DiT</span>
                </button>
              </div>

              <p className="text-[15px] leading-relaxed text-slate-200 font-serif first-letter:text-4xl first-letter:font-bold first-letter:text-cyan-300 first-letter:float-left first-letter:mr-2.5 first-letter:leading-none">
                {activeSection.body}
              </p>
            </article>

            {/* Complete Tier Section Digest */}
            <div className="pt-5 border-t border-slate-800 space-y-4">
              <div className="text-xs font-mono text-slate-400">
                Complete Tier {activeInstallment.tier} Sequence
              </div>
              <div className="divide-y divide-slate-800/80">
                {activeInstallment.sections.map((sec, idx) => {
                  const isFocused = sec.id === activeSection.id;
                  return (
                    <div key={sec.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveSectionId(sec.id)}
                          className={`text-left text-sm font-semibold transition-colors cursor-pointer ${
                            isFocused
                              ? 'text-cyan-300'
                              : 'text-white hover:text-cyan-300'
                          }`}
                        >
                          <span className="font-mono tabular-nums text-slate-500 mr-2">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          {sec.title}
                        </button>
                        <button
                          type="button"
                          aria-label={`Synthesize ${sec.title} in Quantum DiT`}
                          onClick={() =>
                            onSendToQuantum(
                              buildQuantumScenePrompt(
                                `${activeInstallment.title} — ${sec.title}`,
                                sec.cinematicPrompt
                              )
                            )
                          }
                          className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 hover:border-cyan-600/60 text-xs text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Send Scene
                        </button>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-prose">
                        {sec.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // mode === 'species'
  return (
    <div className="flex flex-col gap-5">
      {/* Search + Tier Filter Toolbar */}
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-800 bg-slate-900/40 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xl">
            <label htmlFor="species-codex-search" className="sr-only">
              Search 100 species
            </label>
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="species-codex-search"
              type="text"
              aria-label="Search 100 species"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search species, franchise, rank (e.g. Dalek, Xeelee, Halo, 81)..."
              className="w-full min-h-[42px] pl-10 pr-9 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear species search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Tier Filter Segmented Control */}
          <div className="overflow-x-auto touch-pan-x no-scrollbar">
            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800"
              role="group"
              aria-label="Filter species by tier"
            >
              {(
                [
                  { id: 'all', label: 'All (100)' },
                  { id: 1, label: 'Tier 1' },
                  { id: 2, label: 'Tier 2' },
                  { id: 3, label: 'Tier 3' },
                  { id: 4, label: 'Tier 4' },
                  { id: 5, label: 'Tier 5' },
                ] as const
              ).map((tab) => {
                const isActive = speciesTierFilter === tab.id;
                return (
                  <button
                    key={String(tab.id)}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSpeciesTierFilter(tab.id)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clean Unboxed Status Readout */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 border-t border-slate-800/80 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono tabular-nums text-slate-200">
              Showing {filteredSpecies.length} of 100 cosmic species
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {speciesTierFilter === 'all'
                ? 'All 5 Compendium Tiers'
                : TIER_NAMES[speciesTierFilter]}
            </span>
          </div>
          {(speciesTierFilter !== 'all' || searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={() => {
                setSpeciesTierFilter('all');
                setSearchQuery('');
              }}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty State or 100-Species Grid */}
      {filteredSpecies.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center space-y-3">
          <h3 className="text-base font-semibold text-white">
            No cosmic species matched your filter
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            Try searching another species name, universe (e.g. Halo, Doctor Who, DC Comics), or reset filters to inspect all 100 ranked entries.
          </p>
          <button
            type="button"
            onClick={() => {
              setSpeciesTierFilter('all');
              setSearchQuery('');
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredSpecies.map((entry) => (
            <article
              key={entry.rank}
              className="p-4 sm:p-5 rounded-xl border border-slate-800 bg-slate-900/45 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                  <span className="font-mono tabular-nums text-cyan-300 font-semibold">
                    #{entry.rank}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Tier {entry.tier}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-300">{entry.universe}</span>
                </div>

                <h4 className="text-base font-bold text-white leading-snug">
                  {entry.name}
                </h4>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {entry.summary}
                </p>
              </div>

              <button
                type="button"
                aria-label={`Cast ${entry.name} in Quantum DiT`}
                onClick={() => onSendToQuantum(buildSpeciesQuantumPrompt(entry))}
                className="w-full min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-cyan-700/60 hover:border-cyan-500 text-xs font-semibold text-cyan-300 flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Cpu className="w-3.5 h-3.5 shrink-0" />
                <span>Cast in Quantum DiT</span>
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
