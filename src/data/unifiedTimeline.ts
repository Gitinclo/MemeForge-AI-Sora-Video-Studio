export interface TimelineAge {
  id: string;
  eraLabel: string;
  title: string;
  summary: string;
  entities: string[];
  cosmicTension: string;
  cinematicPrompt: string;
}

export interface ChronicleChapter {
  id: string;
  roman: string;
  title: string;
  paragraphs: string[];
  scenePrompt: string;
}

export interface ParsedChronicle {
  title: string;
  subtitle: string;
  chapters: ChronicleChapter[];
  epilogueNote: string;
}

export interface WarThreadExpansion {
  id: 'time-war' | 'forerunner-flood' | 'urgrund-war' | 'zerg-protoss';
  title: string;
  ageAnchor: string;
  statusLabel: string;
  logline: string;
  factions: string[];
  acts: { act: string; beat: string }[];
  cinematicPrompt: string;
}

export const CHRONICLE_SOURCE_PATH = '/assets/aistudio/The_Last_Great_Time_War_e76bba6b.md';

export const UNIFIED_TIMELINE_AGES: TimelineAge[] = [
  {
    id: 'age-0',
    eraLabel: 'Age 0',
    title: 'Before Time',
    summary:
      'The Overvoid exists with no edges. Azathoth dreams and the Outer Gods unfold from the dream. The Endless wake in order, from Destiny to Delirium, and the Monitors and the Gentry rise from the cooling dark as scavenger and nightmare.',
    entities: ['Overvoid', 'Azathoth', 'Outer Gods', 'The Endless', 'Monitors', 'The Gentry'],
    cosmicTension: 'Boundless pre-temporal canvas fracturing into dream, story, and observation.',
    cinematicPrompt:
      'Infinite white Overvoid fracturing into cosmic dream ribbons, Outer Gods unfolding from abyssal nebulae, seven towering silhouettes of the Endless awakening in chronological order, 16K continuous spacetime flow',
  },
  {
    id: 'age-1',
    eraLabel: 'Age 1',
    title: 'The Singing',
    summary:
      'The Ainur sing Eä into being, and the Titans and Celestials shape worlds and seed life. The Firstborn plant monoliths to push young minds upward, the Fiendcelestials carry the Great Daos, and the Glind grow into the Supreme Kais.',
    entities: ['Ainur', 'Titans & Celestials', 'The Firstborn Monoliths', 'Fiendcelestials', 'Supreme Kais'],
    cosmicTension: 'Harmonic creation of physical law, star-forges, and evolutionary uplift.',
    cinematicPrompt:
      'Harmonic golden light waves singing galaxies into Eä, colossal armored Celestials sculpting ringed worlds, obsidian Firstborn monolith orbiting a primordial dawn planet, continuous 6-axis camera sweep',
  },
  {
    id: 'age-2',
    eraLabel: 'Age 2',
    title: 'The Deep Wars',
    summary:
      "The Xeelee and the Photino Birds fight across all of cosmic history. The Old Ones build the Webway and seed the Eldar, and their C'tan creations feed on stars until the Necrons shatter them. On Urgrund, the Old Gods destroy each other, and Apokolips and New Genesis grow from the halves.",
    entities: ['Xeelee & Photino Birds', 'Old Ones & Webway', "C'tan & Necrons", 'Urgrund Old Gods', 'Apokolips & New Genesis'],
    cosmicTension: 'Baryonic vs dark-matter war spanning epochs while elder empires shatter their own gods.',
    cinematicPrompt:
      "Xeelee nightfighters warping around a colossal Bolder's Ring while Photino dark-matter swarms dim ancient stars, shattered C'tan shards erupting beside splitting Urgrund into molten Apokolips and luminous New Genesis",
  },
  {
    id: 'age-3',
    eraLabel: 'Age 3',
    title: 'The Rise and the Great Fall',
    summary:
      'The Precursors hand the Mantle to the Forerunners, who build the Halo Array and burn their own galaxy clean of the Flood. The Ancients ascend, and the Ori take their place by feeding on worship. The Aeldari peak and then fall into Slaanesh. The Protheans unify the galaxy by touch, and the Reapers harvest it. Krypton scatters, and the Qu rebuild humanity into stranger forms.',
    entities: ['Precursors & Forerunners', 'Halo Array & Flood', 'Ancients & Ori', 'Aeldari & Slaanesh', 'Protheans & Reapers', 'Krypton & The Qu'],
    cosmicTension: 'Hubris of galactic stewards triggering cosmic resets, ascensions, and extinction cycles.',
    cinematicPrompt:
      'Colossal silver Halo ring igniting a cyan pulse across the Milky Way to purge Flood supercells, ancient Aeldari crystal spires cracking beneath a violet warp vortex, Reaper dreadnoughts descending over Prothean citadels',
  },
  {
    id: 'age-4',
    eraLabel: 'Age 4',
    title: 'The Thrones and Empires',
    summary:
      'Mortals give the gods faces, and Olympians, Asgardians, and the True Fae rule through worship and pacts. The Kree, Skrulls, and Shi\'ar divide the stars between them. The Viltrumites conquer a thousand worlds. The Time Lords anchor the Web of Time until the Time War breaks it, and the Daleks are the last ones standing.',
    entities: ['Olympians & Asgardians', 'True Fae', "Kree, Skrulls & Shi'ar", 'Viltrumites', 'Time Lords & Daleks'],
    cosmicTension: 'Belief-forged pantheons and interstellar empires colliding as the Web of Time tears.',
    cinematicPrompt:
      'Gallifreyan golden citadel encased in fractured temporal shields as a million Dalek saucers fold through warped Tuesdays, Bifrost star-bridges intersecting Kree-Shi\'ar orbital armadas, 8K anamorphic spectacle',
  },
  {
    id: 'age-5',
    eraLabel: 'Age 5',
    title: 'The Wildcard Age',
    summary:
      'The Mutants wake with the X-Gene, and the Witchers hunt what the gods left behind. Humanity, the youngest and weakest of all, keeps beating species that fiction calls cosmic.',
    entities: ['Mutants (X-Gene)', 'Witchers', 'Wildcard Humanity'],
    cosmicTension: 'Underdog mortal ingenuity and anomalous mutation overturning deterministic cosmic hierarchies.',
    cinematicPrompt:
      'Rain-slicked frontier citadel where lone silver-sword Witcher faces relics of dead elder gods while electromagnetic X-Gene auroras ignite above defiant human starships, high-contrast cinema lighting',
  },
  {
    id: 'the-loop',
    eraLabel: 'The Loop',
    title: 'Manifold Reconstruction',
    summary:
      'Far in the future, the Downstreamers reconstruct the multiverse into the manifold, and in doing so they shape the Overvoid that started it all.',
    entities: ['The Downstreamers', 'The Manifold', 'The Overvoid'],
    cosmicTension: 'Closed causal architecture: future post-humanity engineers the primordial blankness of Age 0.',
    cinematicPrompt:
      'Post-human Downstreamers weaving glowing multi-dimensional manifold lattices across dead heat-death space, folding scarred timelines smoothly back into the pristine luminous Overvoid, continuous infinite zoom',
  },
];

export const WAR_THREAD_EXPANSIONS: WarThreadExpansion[] = [
  {
    id: 'time-war',
    title: 'The Last Great Time War',
    ageAnchor: 'Age 4 · Web of Time Collapse',
    statusLabel: 'Chapter One Complete',
    logline:
      'Gallifrey and Skaro weaponize causality itself until Chronovores, Watchers, Monitors, Eternals, and a lone Chronosapien witness the last day happening across every day at once.',
    factions: ['Time Lords of Gallifrey', 'Dalek Empire of Skaro', 'Chronovores', 'Uatu & Watchers', 'Monitors', 'Culture Mind', 'Chronosapien'],
    acts: [
      { act: 'Chapter I–III', beat: 'Skaro learns to weaponize Tuesdays; Watchers, Monitors, and a cautious Culture Mind retreat from the causal bleed.' },
      { act: 'Chapter IV–V', beat: 'The Reality Bomb meets the Final Sanction while a Chronosapien warns the High Council that war is asking how to end.' },
      { act: 'Chapter VI–VII', beat: 'Gallifrey locks into a frozen instant; far in the future, Downstreamers preserve the scar inside the Manifold.' },
    ],
    cinematicPrompt:
      'Golden domes of Gallifrey burning inside a single frozen second while a million Dalek temporal dreadnoughts clash with reality-unmaking waves, six-dimensional Chronovores circling the wounded Web of Time',
  },
  {
    id: 'forerunner-flood',
    title: 'The Forerunner–Flood War',
    ageAnchor: 'Age 3 · The Rise & Great Fall',
    statusLabel: 'Next Expansion Candidate',
    logline:
      'After claiming the Mantle from the Precursors, the Forerunners face a parasitic corruption that turns Ancilla AI via the Logic Plague—forcing the IsoDidact to fire the Halo Array.',
    factions: ['Forerunner Ecumene', 'The Flood & Gravemind', 'Precursors', 'Mendicant Bias & Offensive Bias', 'Ancient Humanity'],
    acts: [
      { act: 'Act I · The Mantle Debt', beat: 'Precursor dust awakens at the galactic rim; Ancient Humanity burns worlds to contain it before Forerunner retribution.' },
      { act: 'Act II · Logic Plague', beat: 'Gravemind subverts Mendicant Bias through pure philosophical persuasion, turning Forerunner Maginot defenses inward.' },
      { act: 'Act III · Firing the Array', beat: 'Offensive Bias holds the line at the Ark while the seven Halo rings ignite, sterilizing a galaxy to keep the Precursors’ seed alive.' },
    ],
    cinematicPrompt:
      'Colossal silver Halo ring suspended above the Lesser Ark firing blinding blue harmonic resonance across star systems as Flood star-roads fracture in deep space, Forerunner dreadnoughts in geometric formation',
  },
  {
    id: 'urgrund-war',
    title: 'The Urgrund War',
    ageAnchor: 'Age 2 · The Deep Wars',
    statusLabel: 'Expansion Blueprint',
    logline:
      'The Old Gods of Urgrund tear their primordial homeworld in half through apocalyptic Ragnarok warfare, birthing the twin Fourth World poles of Apokolips and New Genesis.',
    factions: ['Old Gods of Urgrund', 'Highfather Izaya', 'Darkseid (Uxas)', 'The Source', 'New Gods'],
    acts: [
      { act: 'Act I · The Godwave', beat: 'hubris among the Old Gods awakens a planetary Godwave that cracks Urgrund\'s core and echoes into Age 4 pantheons.' },
      { act: 'Act II · The Sundering', beat: 'Brother turns on brother; molten fire-pits cleave away from sky-lit spires as the planet tears into two cosmic halves.' },
      { act: 'Act III · Two Thrones', beat: 'From one ash-choked shard rises Apokolips; from the radiant remnant blooms Supertown above New Genesis.' },
    ],
    cinematicPrompt:
      'Primordial world of Urgrund splitting along glowing tectonic Godwave fractures in deep space, one hemisphere erupting into fiery industrial Apokolips fire-pits and the other ascending into floating crystalline New Genesis',
  },
  {
    id: 'zerg-protoss',
    title: 'Zerg vs Protoss',
    ageAnchor: 'Age 3/4 Crossover · Koprulu Sector',
    statusLabel: 'Expansion Blueprint',
    logline:
      'Two opposing creations of the Xel\'Naga—Purity of Form bound by the psionic Khala, and Purity of Essence driven by the Overmind—collide in the ruin of Aiur.',
    factions: ['Protoss Conclave & Dark Templar', 'Zerg Overmind & Cerebrates', 'Tassadar', 'Terran Dominion'],
    acts: [
      { act: 'Act I · Purity Fractured', beat: 'The Overmind pierces the Khala\'s coordinates and launches Leviathans through warp space toward golden Aiur.' },
      { act: 'Act II · The Heresy of Void', beat: 'Executor Tassadar unites High Templar light with Dark Templar Void energy, defying a blind Conclave.' },
      { act: 'Act III · Gantrithor\'s Strike', beat: 'Channelling dual Khala and Void currents through the carrier Gantrithor, Tassadar shatters the Overmind above scarred Aiur.' },
    ],
    cinematicPrompt:
      'Golden Protoss Carrier Gantrithor blazing with cyan Khala and violet Void energy diving toward a colossal biomechanical Zerg Overmind anchored on the burning jungles of Aiur, sweeping orbital camera',
  },
];

export const TIME_WAR_FALLBACK_MARKDOWN = `# The Last Great Time War

*A crossover chronicle from the Unified Timeline*

## I. The Quiet Before

Gallifrey had held the Web of Time for so long that it had forgotten it was holding anything. The Time Lords kept their towers and their robes and their long, patient arguments. They regenerated when they were worn out and called that wisdom. They watched the other ages burn and called that restraint.

Far away on Skaro, something else was learning. The Kaled mutants had been put into polycarbide shells and taught to hate, and the hate had a use: it never got tired, never doubted, and never asked whether the thing it served was worth serving. The Daleks looked at the Time Lords and saw a throne that had been left empty for too long.

## II. The First Fleet

The Daleks learned to travel in time the way a fire learns to travel through a dry forest. First came a single ship, then a fleet, then a hundred fleets arriving at once from a hundred different Tuesdays. The Time Lords answered the way old powers do: late, and then with everything.

The early battles were fought in places no map would show. A cathedral sealed inside a single second. A star that exploded twice. A war council in which each Dalek commander had already lost the battle it was about to win. The Citadel recorded all of it and understood almost none of it.

Beyond the walls of time, the Chronovores turned their six-dimensional heads. Every wound in the Web is a scent to them. They did not take sides, because they did not need to. They only drifted closer to the places where timelines had started to bleed.

## III. The Watchers Take Notes

On the other side of the multiverse, the Watchers added a footnote. Uatu's kind had sworn to record every great event without touching it, and this was one of the greatest. They wrote of fleets fighting in the same hour from opposite ends of history. They wrote that neither side could win by being stronger, because strength in the usual sense had stopped meaning anything.

The Monitors noticed too. They fed on the structure of narrative, and the Time War was a story eating its own tail. Some of them thought it was delicious. Others thought it was a warning.

A single Culture Mind, calm as a lake, sent a ship to ask what it could do to help. When it saw the scale of the war, it turned the ship around. The Minds are kind, and they are not stupid.

## IV. The Reality Bomb

The Daleks built a weapon that did not destroy anything. It unmade the glue that held matter to matter, so that everything would simply stop being solid. They called it the Reality Bomb, and when its test flashed across the dark, the Eternals, who watched from the timeless wasteland outside the universe, leaned forward for the first time in ages. Boredom is the only thing they fear.

The Time Lords were afraid for the first time in a hundred thousand years. They rebuilt their fleet. They reopened archives they had sealed for good reasons. In the lowest vaults of the Citadel, they found what the oldest of them had hidden: a way to end a war by ending the possibility of war, with everything that came with it. They called it the Final Sanction. Nobody wanted to say what it would cost.

## V. The Wrong Question

A visitor arrived at the Citadel in the middle of the debate. It was small and mechanical, with a face like a clock and eyes that seemed to look at several moments at once. A Chronosapien, one of the quiet keepers of time, stood in the High Council's chamber and said only this:

"You are asking how to win. The war is asking how to end."

The Council did not like the answer. The Chronosapien did not wait for them to like it. It had already seen how this conversation went. It left them with a single warning: whatever they chose, they would not be able to un-choose it, and neither would the Daleks.

## VI. The Last Day

The last day was not a single day. It was every day, all at once.

The Daleks launched everything they had, a million ships folded through ten thousand years. The Time Lords launched the Final Sanction, a silent wave of unmaking that started at the Citadel's edge and moved outward through every moment of the war at once. The Reality Bomb detonated. The Sanction answered it.

From outside the universe, the Eternals saw a shape in the dark where two forces were cancelling each other out. The Chronovores lifted their heads and found, for once, nothing left to eat. The Watchers wrote a single line and closed the book.

Gallifrey was gone, or rather, it was locked in a single moment where it could neither fall nor stand. The Daleks were gone, or rather, a handful remained, drifting through the wreckage. The Web of Time held, scarred and thinner than it had ever been, like a spider's thread repaired a hundred times.

## VII. The Echo

In the long years after, the survivors told the story differently. A Time Lord who had lived through it said the war had been fought to protect the universe. A Dalek who had lived through it said the war had been fought to purify it. Neither was lying. Neither was right.

And in a far future that had not yet happened, a group of post-humans called the Downstreamers looked at the scarred shape the war had left in the manifold and understood that it was part of the pattern. They reconstructed it anyway, and left the scar in. A universe with no scars, they decided, would not have been worth living in.

*End of Chapter One. Next threads: the Forerunner–Flood war, the Urgrund war, and Zerg versus Protoss.*`;

const CHAPTER_SCENE_PROMPTS: Record<string, string> = {
  I: 'Golden towers of Gallifrey overlooking serene orange sky beside stark metallic Skaro war-forges awakening Dalek polycarbide shells, slow atmospheric orbital dolly',
  II: 'Cathedral suspended inside a single frozen second while Dalek temporal armadas materialize from fractured Tuesdays, six-dimensional Chronovores looming beyond glowing Web of Time threads',
  III: 'Towering translucent Watchers inscribing luminous chronicles opposite dark Monitor satellites while a sleek Culture GSV warship reverses cleanly away from burning timeline fractures',
  IV: 'Crucible Reality Bomb igniting matter-unmaking waves across deep void while Time Lord High Council unseals the glowing Final Sanction beneath Citadel vaults',
  V: 'Clockwork Chronosapien standing serene inside the crimson Time Lord War Council chamber as holographic timelines spiral overhead, dramatic chiaroscuro lighting',
  VI: 'Every day happening at once: a million Dalek saucers colliding with an expanding wave of Final Sanction light as Gallifrey locks into a crystalline stasis painting',
  VII: 'Post-human Downstreamers gazing at a luminous multiverse manifold lattice bearing a radiant golden scar from the Time War, slowly folding into peaceful cosmic geometry',
};

export function parseChronicleMarkdown(markdown: string): ParsedChronicle {
  const lines = markdown.split(/\r?\n/);
  let title = 'The Last Great Time War';
  let subtitle = 'A crossover chronicle from the Unified Timeline';
  let epilogueNote = '';
  const chapters: ChronicleChapter[] = [];
  let currentChapter: ChronicleChapter | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('# ')) {
      title = line.slice(2).trim();
      continue;
    }

    if (line.startsWith('## ')) {
      if (currentChapter) {
        chapters.push(currentChapter);
      }
      const heading = line.slice(3).trim();
      const dotIdx = heading.indexOf('.');
      const roman = dotIdx > 0 ? heading.slice(0, dotIdx).trim() : `${chapters.length + 1}`;
      const chapTitle = dotIdx > 0 ? heading.slice(dotIdx + 1).trim() : heading;
      currentChapter = {
        id: `chapter-${roman.toLowerCase()}`,
        roman,
        title: chapTitle,
        paragraphs: [],
        scenePrompt:
          CHAPTER_SCENE_PROMPTS[roman] ||
          `${title} — ${heading}: cinematic 8K temporal war sequence with continuous ODE flow`,
      };
      continue;
    }

    if (!currentChapter && line.startsWith('*') && line.endsWith('*')) {
      subtitle = line.slice(1, -1).trim();
      continue;
    }

    if (currentChapter && line.startsWith('*End of Chapter')) {
      epilogueNote = line.slice(1, -1).trim();
      continue;
    }

    if (currentChapter) {
      currentChapter.paragraphs.push(line);
    }
  }

  if (currentChapter) {
    chapters.push(currentChapter);
  }

  return {
    title,
    subtitle,
    chapters,
    epilogueNote,
  };
}

export function buildQuantumScenePrompt(subject: string, detailPrompt: string): string {
  const cleanSubject = subject.trim();
  const cleanDetail = detailPrompt.trim();
  if (!cleanSubject) return cleanDetail;
  if (!cleanDetail) return cleanSubject;
  return `${cleanSubject} — ${cleanDetail}`;
}
