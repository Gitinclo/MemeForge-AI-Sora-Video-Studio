import React, { useMemo, useState } from 'react';
import { MemeSticker } from '../types/meme';
import {
  MEME_EMOJIS,
  MEME_EMOJI_CATEGORIES,
  MemeEmojiCategory,
  MemeEmojiItem,
  filterMemeEmojis,
  updateRecentEmojis,
} from '../data/memeEmojis';
import { Search, Smile, X, Clock } from 'lucide-react';

export interface EmojiPaletteProps {
  onSelectEmoji: (
    type: MemeSticker['type'],
    emoji: string,
    label: string,
    scale?: number
  ) => void;
  activeStickerCount?: number;
}

const STICKER_SCALE_OPTIONS: Array<{ id: 'sm' | 'md' | 'lg'; label: string; scale: number }> = [
  { id: 'sm', label: 'S', scale: 0.75 },
  { id: 'md', label: 'M', scale: 1 },
  { id: 'lg', label: 'L', scale: 1.4 },
];

export const EmojiPalette: React.FC<EmojiPaletteProps> = ({
  onSelectEmoji,
  activeStickerCount = 0,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MemeEmojiCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedScale, setSelectedScale] = useState<number>(1);
  const [recentIds, setRecentIds] = useState<string[]>([
    'skull',
    'crying_laughing',
    'fire',
    'clown',
    'hundred',
  ]);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);

  const filteredEmojis = useMemo(
    () => filterMemeEmojis(selectedCategory, searchQuery),
    [selectedCategory, searchQuery]
  );

  const recentEmojis = useMemo(
    () =>
      recentIds
        .map((id) => MEME_EMOJIS.find((item) => item.id === id))
        .filter((item): item is MemeEmojiItem => Boolean(item)),
    [recentIds]
  );

  const handleInsertEmoji = (item: MemeEmojiItem) => {
    onSelectEmoji(item.type, item.emoji, item.label, selectedScale);
    setRecentIds((prev) => updateRecentEmojis(prev, item.id, 6));
    setLastAddedId(item.id);
    window.setTimeout(() => {
      setLastAddedId((current) => (current === item.id ? null : current));
    }, 650);
  };

  return (
    <section
      aria-label="Emoji Palette"
      className="space-y-3 p-3.5 bg-slate-950/80 border border-slate-800/80 rounded-2xl"
    >
      {/* Header Row: Title + Sticker Size Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Smile className="w-4 h-4 text-amber-400 shrink-0" />
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider truncate">
            Emoji Palette
          </h3>
          {activeStickerCount > 0 && (
            <span className="text-[11px] font-medium text-slate-400 tabular-nums">
              · {activeStickerCount} on canvas
            </span>
          )}
        </div>

        {/* Insert Size Control */}
        <div
          role="group"
          aria-label="Sticker insert size"
          className="flex items-center gap-1 p-0.5 bg-slate-900 border border-slate-800 rounded-lg"
        >
          <span className="text-[10px] font-semibold text-slate-400 px-1.5">Size</span>
          {STICKER_SCALE_OPTIONS.map((opt) => {
            const isActive = selectedScale === opt.scale;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedScale(opt.scale)}
                aria-pressed={isActive}
                title={`Insert size ${opt.scale}x`}
                className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isActive
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search meme emojis (skull, stonks, chad, cat)..."
          aria-label="Search meme emojis"
          className="w-full pl-8 pr-8 py-2 text-xs bg-slate-900 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400 focus-visible:ring-2 focus-visible:ring-amber-400/50"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear emoji search"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Quick Recent Strip */}
      {!searchQuery && recentEmojis.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Clock className="w-3 h-3 text-purple-400" />
            <span>Quick Insert</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
            {recentEmojis.map((item) => (
              <button
                key={`recent-${item.id}`}
                type="button"
                onClick={() => handleInsertEmoji(item)}
                title={`Quick insert ${item.label}`}
                aria-label={`Quick insert ${item.label} ${item.emoji}`}
                className="min-w-[40px] h-10 px-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-400/80 hover:bg-slate-800 flex items-center justify-center text-lg transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <span aria-hidden="true">{item.emoji}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Category Filter Buttons */}
      <div
        role="tablist"
        aria-label="Emoji categories"
        className="flex flex-wrap items-center gap-1.5"
      >
        {MEME_EMOJI_CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedCategory(category)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                isSelected
                  ? 'bg-purple-600 text-white shadow-sm shadow-purple-600/20'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-100 hover:bg-slate-800 border border-slate-800/80'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Emoji Sticker Grid */}
      {filteredEmojis.length > 0 ? (
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
          {filteredEmojis.map((item) => {
            const justAdded = lastAddedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleInsertEmoji(item)}
                title={`${item.label} (${item.category})`}
                aria-label={`Insert ${item.label} emoji ${item.emoji}`}
                className={`min-h-[46px] p-1.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-0.5 group active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  justAdded
                    ? 'bg-amber-500/20 border-amber-400'
                    : 'bg-slate-900/90 border-slate-800 hover:border-amber-400/70 hover:bg-slate-800/90'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="text-xl leading-none group-hover:scale-110 transition-transform"
                >
                  {item.emoji}
                </span>
                <span className="text-[9px] leading-tight text-slate-400 group-hover:text-slate-200 truncate w-full font-medium">
                  {justAdded ? 'Added' : item.label.split(' / ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="py-6 text-center space-y-2 border border-dashed border-slate-800 rounded-xl">
          <p className="text-xs text-slate-400">
            No meme emojis match &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
};
