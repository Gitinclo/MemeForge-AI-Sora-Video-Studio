import { MemeSticker } from '../types/meme';

export type MemeEmojiCategory =
  | 'All'
  | 'Reactions'
  | 'Hype & Lit'
  | 'Stonks & Crypto'
  | 'Chaotic & Mascots';

export interface MemeEmojiItem {
  id: string;
  type: MemeSticker['type'];
  emoji: string;
  label: string;
  category: Exclude<MemeEmojiCategory, 'All'>;
  keywords: string[];
}

export const MEME_EMOJI_CATEGORIES: MemeEmojiCategory[] = [
  'All',
  'Reactions',
  'Hype & Lit',
  'Stonks & Crypto',
  'Chaotic & Mascots',
];

export const MEME_EMOJIS: MemeEmojiItem[] = [
  // Reactions
  {
    id: 'skull',
    type: 'skull',
    emoji: '💀',
    label: 'Dead / Skull',
    category: 'Reactions',
    keywords: ['dead', 'bruh', 'rip', 'dying', 'funny', 'skull'],
  },
  {
    id: 'crying_laughing',
    type: 'crying_laughing',
    emoji: '😂',
    label: 'Crying Laughing',
    category: 'Reactions',
    keywords: ['lol', 'lmao', 'haha', 'tears', 'funny', 'joy'],
  },
  {
    id: 'sobbing',
    type: 'custom_emoji',
    emoji: '😭',
    label: 'Heavy Sobbing',
    category: 'Reactions',
    keywords: ['cry', 'sad', 'tears', 'dramatic', 'pain'],
  },
  {
    id: 'clown',
    type: 'clown',
    emoji: '🤡',
    label: 'Clown Mode',
    category: 'Reactions',
    keywords: ['clown', 'fool', 'circus', 'L', 'bozo'],
  },
  {
    id: 'moai',
    type: 'custom_emoji',
    emoji: '🗿',
    label: 'Moai / Gigachad',
    category: 'Reactions',
    keywords: ['chad', 'stoic', 'bruh', 'stone', 'based'],
  },
  {
    id: 'eye_roll',
    type: 'custom_emoji',
    emoji: '🙄',
    label: 'Eye Roll',
    category: 'Reactions',
    keywords: ['sarcastic', 'annoyed', 'whatever', 'ugh'],
  },
  {
    id: 'melting',
    type: 'custom_emoji',
    emoji: '🫠',
    label: 'Melting Inside',
    category: 'Reactions',
    keywords: ['fine', 'awkward', 'stressed', 'melt', 'sarcasm'],
  },
  {
    id: 'grimace',
    type: 'custom_emoji',
    emoji: '😬',
    label: 'Yikes / Awkward',
    category: 'Reactions',
    keywords: ['yikes', 'cringe', 'oof', 'nervous', 'teeth'],
  },
  {
    id: 'salute',
    type: 'custom_emoji',
    emoji: '🫡',
    label: 'Respect Salute',
    category: 'Reactions',
    keywords: ['respect', 'o7', 'sir', 'yes', 'legend'],
  },
  {
    id: 'thinking',
    type: 'custom_emoji',
    emoji: '🤔',
    label: 'Thonk / Suspicious',
    category: 'Reactions',
    keywords: ['hmm', 'sus', 'think', 'wait', 'doubt'],
  },
  {
    id: 'mind_blown',
    type: 'custom_emoji',
    emoji: '🤯',
    label: 'Mind Blown',
    category: 'Reactions',
    keywords: ['woah', 'shocked', 'explosion', 'genius'],
  },
  {
    id: 'nerd',
    type: 'custom_emoji',
    emoji: '🤓',
    label: 'Actually Nerd',
    category: 'Reactions',
    keywords: ['actually', 'nerd', 'glasses', 'well actually'],
  },
  {
    id: 'smirk',
    type: 'custom_emoji',
    emoji: '😏',
    label: 'Smug Smirk',
    category: 'Reactions',
    keywords: ['smug', 'slick', 'rizz', 'knowing'],
  },
  {
    id: 'pleading',
    type: 'custom_emoji',
    emoji: '🥺',
    label: 'Pleading Eyes',
    category: 'Reactions',
    keywords: ['please', 'uwu', 'cute', 'sad', 'beg'],
  },

  // Hype & Lit
  {
    id: 'fire',
    type: 'fire',
    emoji: '🔥',
    label: 'Fire Lit',
    category: 'Hype & Lit',
    keywords: ['lit', 'hot', 'flames', 'roast', 'banger'],
  },
  {
    id: 'hundred',
    type: 'hundred',
    emoji: '💯',
    label: '100 Real',
    category: 'Hype & Lit',
    keywords: ['facts', 'real', 'score', 'perfect', 'true'],
  },
  {
    id: 'sparkle',
    type: 'sparkle',
    emoji: '✨',
    label: 'Sparkles',
    category: 'Hype & Lit',
    keywords: ['magic', 'aesthetic', 'glow', 'clean', 'sarcasm'],
  },
  {
    id: 'explosion',
    type: 'custom_emoji',
    emoji: '💥',
    label: 'Boom Crash',
    category: 'Hype & Lit',
    keywords: ['boom', 'impact', 'vine', 'bang'],
  },
  {
    id: 'bolt',
    type: 'custom_emoji',
    emoji: '⚡',
    label: 'High Voltage',
    category: 'Hype & Lit',
    keywords: ['fast', 'speed', 'energy', 'electric'],
  },
  {
    id: 'crown',
    type: 'custom_emoji',
    emoji: '👑',
    label: 'King / Queen Crown',
    category: 'Hype & Lit',
    keywords: ['king', 'queen', 'goat', 'boss', 'royalty'],
  },
  {
    id: 'trophy',
    type: 'custom_emoji',
    emoji: '🏆',
    label: 'W Trophy',
    category: 'Hype & Lit',
    keywords: ['win', 'dub', 'champion', 'W'],
  },
  {
    id: 'heart_fire',
    type: 'custom_emoji',
    emoji: '❤️‍🔥',
    label: 'Heart on Fire',
    category: 'Hype & Lit',
    keywords: ['passion', 'love', 'hype', 'intense'],
  },
  {
    id: 'thumbs_up',
    type: 'custom_emoji',
    emoji: '👍',
    label: 'Thumbs Up',
    category: 'Hype & Lit',
    keywords: ['ok', 'approved', 'nice', 'good', 'dad'],
  },

  // Stonks & Crypto
  {
    id: 'stonks',
    type: 'stonks',
    emoji: '📈',
    label: 'Stonks Up',
    category: 'Stonks & Crypto',
    keywords: ['profit', 'stocks', 'bull', 'chart', 'gains'],
  },
  {
    id: 'not_stonks',
    type: 'not_stonks',
    emoji: '📉',
    label: 'Not Stonks',
    category: 'Stonks & Crypto',
    keywords: ['crash', 'loss', 'bear', 'dip', 'oof'],
  },
  {
    id: 'rocket',
    type: 'custom_emoji',
    emoji: '🚀',
    label: 'To The Moon',
    category: 'Stonks & Crypto',
    keywords: ['moon', 'crypto', 'launch', 'pump', 'hodl'],
  },
  {
    id: 'diamond',
    type: 'custom_emoji',
    emoji: '💎',
    label: 'Diamond Hands',
    category: 'Stonks & Crypto',
    keywords: ['hodl', 'gem', 'rare', 'wealth', 'crypto'],
  },
  {
    id: 'money_bag',
    type: 'custom_emoji',
    emoji: '💰',
    label: 'Bag Secured',
    category: 'Stonks & Crypto',
    keywords: ['cash', 'rich', 'money', 'salary', 'bag'],
  },
  {
    id: 'big_brain',
    type: 'custom_emoji',
    emoji: '🧠',
    label: 'Big Brain',
    category: 'Stonks & Crypto',
    keywords: ['iq', 'genius', 'smart', 'galaxy', 'strategy'],
  },
  {
    id: 'laser_eyes',
    type: 'laser_eyes',
    emoji: '👀',
    label: 'Side Eye / Looking',
    category: 'Stonks & Crypto',
    keywords: ['eyes', 'watching', 'tea', 'gossip', 'sus'],
  },
  {
    id: 'deal_with_it',
    type: 'deal_with_it',
    emoji: '🕶️',
    label: 'Deal With It',
    category: 'Stonks & Crypto',
    keywords: ['sunglasses', 'cool', 'boss', 'thug life', 'shades'],
  },

  // Chaotic & Mascots
  {
    id: 'frog',
    type: 'pepe_smile',
    emoji: '🐸',
    label: 'Pepe / Tea Frog',
    category: 'Chaotic & Mascots',
    keywords: ['pepe', 'kermit', 'frog', 'kek', 'feels'],
  },
  {
    id: 'doge',
    type: 'custom_emoji',
    emoji: '🐶',
    label: 'Doge / Cheems',
    category: 'Chaotic & Mascots',
    keywords: ['doge', 'bonk', 'cheems', 'much', 'dog'],
  },
  {
    id: 'cat',
    type: 'custom_emoji',
    emoji: '🐱',
    label: 'Vibing Cat',
    category: 'Chaotic & Mascots',
    keywords: ['cat', 'kitty', 'smudge', 'crying cat', 'meow'],
  },
  {
    id: 'red_flag',
    type: 'custom_emoji',
    emoji: '🚩',
    label: 'Red Flag',
    category: 'Chaotic & Mascots',
    keywords: ['warning', 'toxic', 'danger', 'dating', 'flag'],
  },
  {
    id: 'tea',
    type: 'custom_emoji',
    emoji: '☕',
    label: 'Spilling Tea / Fine',
    category: 'Chaotic & Mascots',
    keywords: ['coffee', 'tea', 'kermit', 'fine', 'morning'],
  },
  {
    id: 'popcorn',
    type: 'custom_emoji',
    emoji: '🍿',
    label: 'Drama Popcorn',
    category: 'Chaotic & Mascots',
    keywords: ['drama', 'comments', 'watching', 'movie'],
  },
  {
    id: 'siren',
    type: 'custom_emoji',
    emoji: '🚨',
    label: 'Emergency Siren',
    category: 'Chaotic & Mascots',
    keywords: ['alert', 'police', 'meme police', 'breaking'],
  },
  {
    id: 'verified',
    type: 'verified',
    emoji: '✅',
    label: 'Verified Check',
    category: 'Chaotic & Mascots',
    keywords: ['check', 'verified', 'legit', 'official', 'true'],
  },
  {
    id: 'trash',
    type: 'custom_emoji',
    emoji: '🗑️',
    label: 'Absolute Trash',
    category: 'Chaotic & Mascots',
    keywords: ['garbage', 'bin', 'opinion', 'bad take'],
  },
];

export function filterMemeEmojis(
  category: MemeEmojiCategory,
  query: string
): MemeEmojiItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  return MEME_EMOJIS.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      item.emoji === normalizedQuery ||
      item.label.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      item.keywords.some((kw) => kw.toLowerCase().includes(normalizedQuery))
    );
  });
}

export function updateRecentEmojis(
  recentIds: string[],
  newId: string,
  maxCount = 8
): string[] {
  const deduped = recentIds.filter((id) => id !== newId);
  return [newId, ...deduped].slice(0, Math.max(1, maxCount));
}
