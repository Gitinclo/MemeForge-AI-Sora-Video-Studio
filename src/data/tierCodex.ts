export interface InstallmentSection {
  id: string;
  title: string;
  body: string;
  cinematicPrompt: string;
}

export interface TierInstallment {
  tier: 1 | 2 | 3 | 4 | 5;
  title: string;
  subtitle: string;
  sections: InstallmentSection[];
}

export interface CosmicSpeciesEntry {
  rank: number;
  tier: 1 | 2 | 3 | 4 | 5;
  tierName: string;
  name: string;
  universe: string;
  summary: string;
}

export const TIER_NAMES: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Tier 1: Omniversal, Cosmic & Reality-Warping Entities',
  2: 'Tier 2: Type IV+ Civilizations & Hyper-Advanced Sci-Fi Races',
  3: 'Tier 3: Divine, Mythic & Metaphysical Pantheons',
  4: 'Tier 4: Planet-Busting Warriors & Biological Powerhouses',
  5: 'Tier 5: Iconic Galactic Empires, Hives & Fantasy Archetypes',
};

export const FIVE_TIER_INSTALLMENTS: readonly TierInstallment[] = [
  {
    tier: 1,
    title: 'Installment One: Tier 1 — Cosmic & Reality-Warping Entities',
    subtitle: 'From the edgeless Overvoid and Azathoth’s dream to the Downstreamers’ Manifold Loop',
    sections: [
      {
        id: 't1-unwritten',
        title: 'The Unwritten Age',
        body: 'Before time had a direction, there was only the Overvoid, a darkness with no edges. At its center, Azathoth dreamed, and the Outer Gods unfolded from his idiot piping as accidents of geometry. Yog-Sothoth became the gate that is also the key. The Great Old Ones were the sleeping consequences, dropped into the dark corners of space like seeds that never sprouted.',
        cinematicPrompt: 'Edgeless Overvoid unfolding non-Euclidean Outer Gods around Azathoth and crystalline spheres of Yog-Sothoth',
      },
      {
        id: 't1-concepts',
        title: 'The Age of Concepts',
        body: 'The first beings who acted with intent were the Endless. Destiny woke first and wrote the book that would hold everything else. Death and Dream followed, then Desire and Despair, who bound minds to wanting and to loss. Delirium came last, and she was once something else. Destruction left his post, and the universe has been oddly fragile ever since. As the Overvoid cooled, it left behind the Monitors, hyper-dimensional scavengers that learned to feed on the multiverse\'s stories. The Gentry arose as their opposite, nightmares that hated being read and tried to hollow stories out from the inside.',
        cinematicPrompt: 'Destiny’s chained book opening above the Endless while Monitor hyper-structures and Gentry shadow-tears clash in void space',
      },
      {
        id: 't1-thrones',
        title: 'The Age of Thrones',
        body: 'Celestials walked between young worlds, seeding life and judging what grew. Far above them, the tiny Zeno sat on a throne of erasure, and the Angels learned to serve him. The Q Continuum grew bored of eternity and built a joke called humanity. Chronovores stalked the Space-Time Vortex, and the Eternals idled outside the universe, steering mortal minds for sport. The Watchers took a vow to record everything and touch nothing, and the Guardians lit the first green flame.',
        cinematicPrompt: 'Towering Celestials forging newborn worlds beneath Oa’s emerald flame while Watchers chronicle timelines from astral terraces',
      },
      {
        id: 't1-defiance',
        title: 'The Age of Defiance',
        body: 'Not everyone accepted the hierarchy. The Spiral Races evolved to refuse it, turning willpower into a force that could break probability. Celestialsapiens settled the matter differently: Alien X\'s three voices argue every decision until the universe rearranges itself to fit the compromise. The Naljians built toys that outclassed mortal weapons, and nobody has asked what they build when serious. The Beyonders, the Ivory Kings from outside the multiverse, treated all of it as a workshop. They were the first to try pruning what they found, and the Endless never forgave them. The Chaos Gods were the youngest and the most ironic. They needed mortals to exist at all, then grew from mortal fear, rage, ambition, and desire until they dwarfed their makers.',
        cinematicPrompt: 'Galaxy-sized Spiral mecha colliding with star-speckled Celestialsapien silhouette while Ivory Beyonders prune reality threads and Chaos Warp storms swirl',
      },
      {
        id: 't1-loop',
        title: 'The Loop',
        body: 'The Downstreamers, far-future post-humans, reconstructed the multiverse into a manifold of infinite possibilities. That means they may be why the Overvoid has the shape it does. The oldest history in the cosmos was written by its latest descendants.',
        cinematicPrompt: 'Post-human Downstreamers folding infinite spacetime manifolds smoothly back into the pristine Overvoid horizon',
      },
    ],
  },
  {
    tier: 2,
    title: 'Installment Two: The Age of Engines (Tier 2)',
    subtitle: 'Type IV+ civilizations rewriting history, stars, and causality itself',
    sections: [
      {
        id: 't2-deep-wars',
        title: 'The Deep Wars',
        body: 'Before stars had names, the Firstborn left black monoliths in the dark to nudge young minds upward. The Old Ones took a colder approach. They built the Webway, seeded the galaxy with the Eldar, and fought a war against the Warp\'s gods that cost them their empire. They also left behind the C\'tan, star-vampires that fed on suns until the Necrons broke them into shards. The Necrons paid with their flesh and have been metal ever since.',
        cinematicPrompt: 'Obsidian Firstborn monolith beside glowing Webway gates as Necron living-metal legions shatter incandescent C\'tan star-gods',
      },
      {
        id: 't2-baryon',
        title: 'The Baryon War',
        body: 'The Xeelee spun cosmic-string rings and fought a war across the whole history of the universe. Their enemies were the Photino Birds, dark-matter minds that aged stars into white dwarfs on purpose. Neither side could win, so each learned to rewrite the other\'s past.',
        cinematicPrompt: 'Xeelee nightfighters screaming around Bolder’s Ring while Photino dark-matter swarms dim red supergiants into white dwarfs',
      },
      {
        id: 't2-makers',
        title: 'The Makers',
        body: 'The Precursors wrote the Mantle of Responsibility, and the Forerunners inherited it. They built the Halo Array and the Shield Worlds, and when the Flood overran the galaxy, they chose to erase all sentient life rather than feed it. The Ancients of Stargate fell to plague and ascended, and the Ori later weaponized worship to feed their own power. The Vex dreamed up a machine-simulated eternity in which every timeline resolves to a single answer.',
        cinematicPrompt: 'Colossal Halo Array and Forerunner Shield World geometry intersecting glowing Vex radiolarian time-lattices and Stargate rings',
      },
      {
        id: 't2-hunger',
        title: 'The Hunger Cycle',
        body: 'The Hive made a god of slaughter and learned that killing makes them stronger. The Reapers harvested the galaxy every 50,000 years, and the Protheans were the last to touch minds before the cycle took them. Cybertronians were born from Primus, and their civil war reached planet-sized titans. Coluan Brainiac bottled cities on his way through. The Qu spent a billion years reshaping humanity into stranger and stranger forms.',
        cinematicPrompt: 'Two-kilometer Reaper dreadnoughts descending beside planet-sized Cybertronian titans and glowing bottled cities inside Brainiac’s ship',
      },
      {
        id: 't2-quiet',
        title: 'The Quiet Powers',
        body: 'The Time Lords anchored the Web of Time and tried to stay above the wars. The Daleks were the answer to that restraint, mutants in shells whose hatred was a perfect engine. In the Time War, each fleet tried to erase the other. Far from all of it, the Culture Minds ran a post-scarcity civilization from four-dimensional hyperspace. They watched, they judged, and they chose not to rule.',
        cinematicPrompt: 'Gallifreyan golden citadel under siege by Dalek temporal saucers while a vast serene Culture Orbital rotates untouched in hyperspace',
      },
    ],
  },
  {
    tier: 3,
    title: 'Installment Three: The Age of Pantheons (Tier 3)',
    subtitle: 'Mythic singers, fractured godworlds, seasonal courts, and mortal monster-slayers',
    sections: [
      {
        id: 't3-songs',
        title: 'The First Songs',
        body: 'The Ainur sang Eä into being, and the Valar and Maiar stayed to shape what they had sung. The Titans of Warcraft did the same work with matter, wandering the Great Dark Beyond and ordering worlds like gardeners. Out of raw chaos, the Fiendcelestials rose before heaven and earth, carrying the three thousand Great Daos inside them. The Glind grew on divine trees and became the Supreme Kais, who watch over the Twelve Universes.',
        cinematicPrompt: 'Luminous Ainur harmonics weaving galaxies while arcane Titans sculpt worlds beside towering Great Dao Fiendcelestials',
      },
      {
        id: 't3-broken',
        title: 'The Broken World',
        body: 'On Urgrund, the Old Gods destroyed each other in a war that tore their world in two. From the halves came New Genesis and Apokolips, and the New Gods inherited the feud: Highfather\'s light against Darkseid\'s ruin. Elsewhere, the Daedra refused to sacrifice themselves at creation and kept their own pocket realms of Oblivion, where the rules bend to whoever rules there.',
        cinematicPrompt: 'Shattered Urgrund splitting into fiery industrial Apokolips below and floating luminous Supertown of New Genesis above',
      },
      {
        id: 't3-thrones',
        title: 'The Thrones of Men',
        body: 'Mortals gave the old powers faces, and the powers wore them. Zeus and Odin shared the habits of kings, Shiva shared the habits of storms, and the Asgardians and Olympians learned that worship is a kind of food. The True Fae ruled their seasonal courts through pacts. Anyone who bound a mortal with a word could hold that mortal for ages.',
        cinematicPrompt: 'Golden Bifrost bridge linking storm-wreathed Olympus and Asgard halls beside mist-shrouded True Fae seasonal courts',
      },
      {
        id: 't3-hungry',
        title: 'The Hungry Ones',
        body: 'The Otsutsuki crossed dimensions planting God Trees, draining each world\'s chakra and calling it ascension. The Soul Reapers kept a quieter balance, guiding the dead with blades shaped from their own souls. Demons and Archfiends drew strength from sin and blood. Vampires learned that the same hunger makes a mortal patient, and they became very patient. Dragons simply slept on their hoards, since nothing else in the world could threaten them.',
        cinematicPrompt: 'Colossal celestial God Tree draining planetary energy across dimensional rifts while Soul Reaper blades shimmer in spirit fog',
      },
      {
        id: 't3-bright',
        title: 'The Bright Things',
        body: 'The Phoenix burned and returned, again and again. The Qilin walked softly through the same worlds, and its appearance meant a sage was coming or a judgment was due. The Anodites, beings of pure mana, saw all of this as play.',
        cinematicPrompt: 'Solar Phoenix wings erupting beside a lightning-crowned Qilin walking calmly through violet Anodite mana streams',
      },
      {
        id: 't3-mortal-answer',
        title: 'The Mortal Answer',
        body: 'The pantheons eventually produced something unexpected. When monsters began preying on the ordinary world, the Witchers were made. They went through the Trial of the Grasses, which most boys did not survive, and learned to hunt gods\' leftovers with silver, Signs, and bad pay.',
        cinematicPrompt: 'Two-sworded Witcher casting a glowing amber Igni Sign in a storm-soaked stone ruin against towering mythic beasts',
      },
    ],
  },
  {
    tier: 4,
    title: 'Installment Four: The Age of Warriors (Tier 4)',
    subtitle: 'Gravity-forged bloodlines, solar titans, smart-atom conquerors, and cosmic anomalies',
    sections: [
      {
        id: 't4-gravity',
        title: 'The Gravity Wars',
        body: 'Some species were shaped by their worlds. The Rognarrs evolved under crushing gravity until their claws could open a Viltrumite. The Saiyans were made by a harsh planet, then by a harsher tyrant, and learned that every defeat leaves them stronger. Frieza\'s race went the other way and was born with so much power that its members built suppression forms just to stay small. Strontians learned that confidence feeds their strength, and arrogance has cost them every war since.',
        cinematicPrompt: 'Golden Saiyan aura colliding with crimson Frieza-race shockwaves over a high-gravity jungle teeming with Rognarr predators',
      },
      {
        id: 't4-sun-eaters',
        title: 'The Sun-Eaters',
        body: 'Krypton\'s cells drank yellow sunlight and gave back godhood. When the planet died, its children were scattered, and the Daxamites, their cousins, became the cautionary tale: the same power with one fatal weakness, lead. The Martians took the other path, trading some raw strength for shapeshifting and minds that reach into others. The Tamaraneans absorbed ultraviolet light and fed it into starbolts, and the Czarnians simply refused to die, regrowing from a single drop of blood.',
        cinematicPrompt: 'Kryptonian crystal spire exploding beside a blazing yellow sun as ultraviolet starbolts and Martian telepathic ripples arc through orbit',
      },
      {
        id: 't4-conquerors',
        title: 'The Empire of Conquerors',
        body: 'The Viltrumites used smart atoms to cross interstellar space unaided and conquered a thousand worlds. Their creed was strength, and their method was patience. They are the only empire in this age that treats a planet as a trophy rather than a resource.',
        cinematicPrompt: 'Squadron of sleek silver-clad Viltrumites slicing through upper planetary atmosphere leaving sonic shock-cones over a ringed world',
      },
      {
        id: 't4-made',
        title: 'The Made and the Mystical',
        body: 'The Celestials engineered the Marvel Eternals as an evolutionary experiment, and the machine-backed resurrection that came with them was a design choice. Namekians gave the multiverse its wish-granting Dragon Balls and the ability to regrow limbs. The Majins woke from a time before records, carrying near-infinite regeneration and a talent for turning anything into anything else. The Gems were made, not born: holographic bodies projected from crystal, fused in combat, and left behind when their makers moved on.',
        cinematicPrompt: 'Golden Eternal uni-mind lattice intersecting seven glowing Namekian Dragon Balls and crystalline Gem fusion light',
      },
      {
        id: 't4-hunger',
        title: 'The Wrong Kind of Hunger',
        body: 'Knull forged the Symbiotes from living darkness, and they have been looking for hosts ever since. The Gourmet Cell Demons were appetites with names, eating ecosystems and then whole planets. The Eleos worked differently from all of them: their power runs through psionic pressure on probability itself, so the world simply fails to resist them.',
        cinematicPrompt: 'Living black Klyntar tendrils coiled beneath towering shadowy Gourmet Cell Demon silhouettes bending light and gravity',
      },
      {
        id: 't4-strange',
        title: 'The Strange Ones',
        body: 'Atomix\'s species carry thermonuclear fire in containment suits. The To\'kustars were born inside cosmic storms and fire planet-ending rays from their arms. The Chronosapiens stand slightly outside time, using it as a tool and, when needed, undoing erasures that should have been permanent.',
        cinematicPrompt: 'Hundred-foot To’kustar firing a cosmic storm beam beside a glowing emerald nuclear Atomix core and clockwork Chronosapien gears',
      },
    ],
  },
  {
    tier: 5,
    title: 'Installment Five: The Age of Empires (Tier 5)',
    subtitle: 'Ancient peoples, fallen psychic heights, galactic hives, and wildcard humanity',
    sections: [
      {
        id: 't5-old-peoples',
        title: 'The Old Peoples',
        body: 'Elves and Dwarves were already ancient when the empires began. The Elves learned archery, sorcery, and patience, and they watched the ages turn over them. The Dwarves dug into mountains, learned that stone resists magic, and spent a thousand years forging runic weapons nobody had the nerve to use. Neither people ever really left.',
        cinematicPrompt: 'Starlit silver Elven canopy cities overlooking deep volcanic Dwarven forge-halls ablaze with carved runic blades',
      },
      {
        id: 't5-fallen-heights',
        title: 'The Fallen Heights',
        body: 'The Aeldari mastered psychic power and built a civilization that outshone the stars. Then their indulgence birthed Slaanesh, and the fall was complete. The survivors still wander the Webway, trying not to repeat it. The Orks arrived in the same galaxy as a joke that turned out to be real, since their collective belief makes their ramshackle machines work.',
        cinematicPrompt: 'Gleaming Aeldari craftworld gliding away from a magenta Eye of Terror storm while Ork scrap-hulks roar past on sheer belief',
      },
      {
        id: 't5-hive-wars',
        title: 'The Hive Wars',
        body: 'The Tyranids came from beyond the galaxy and stripped worlds to bare rock. The Flood did the same with infection, building a Gravemind from every mind it consumed. The Zerg were engineered by the Xel\'Naga and learned to absorb the best traits of anything they beat. Their makers also built the Protoss, psionic philosophers who answered the swarm with warp blades and crystal worldships. The Xenomorphs came later, parasites that inherit the strengths of whatever carries them. The Yautja found them and made a sport of it.',
        cinematicPrompt: 'Golden Protoss carriers unleashing plasma beams into swarming Zerg Leviathans and Tyranid hive-fleets over a shattered frontier planet',
      },
      {
        id: 't5-star-empires',
        title: 'The Star Empires',
        body: 'The Kree, ruled by the Supreme Intelligence, engineered weapons and sub-races, including the Inhumans, who were changed by Terrigen Mist into people nobody had planned. The Skrulls copied everyone\'s powers and never fully trusted their own faces. The Shi\'ar built an empire guarded by the Imperial Guard, and those three powers kept the galaxy\'s balance mostly by fighting each other.',
        cinematicPrompt: 'Three-way interstellar armada clash between green Kree cruisers, golden Shi’ar dreadnoughts, and shape-shifting Skrull stealth wings',
      },
      {
        id: 't5-federation',
        title: 'The Federation Side',
        body: 'The Klingons made honor into a religion, and the Vulcans made logic into one. The two peoples never fully understood each other and never really stopped trying. The Borg ignored both and assimilated whatever was useful. Species 8472 came from fluidic space, shattered their cubes without effort, and showed the Collective something it had no answer for.',
        cinematicPrompt: 'Green-lit Borg cubes fracturing under golden organic Species 8472 tri-beam fire as cloaked Klingon Birds-of-Prey decloak nearby',
      },
      {
        id: 't5-wildcards',
        title: 'The Wildcards',
        body: 'The Mutants arrived with the X-Gene, and at the top of their ranks are Omega-levels who can reshape reality itself. Humans came last and looked least impressive, with no armor, no gene, and no god. Yet again and again, human willpower and stubbornness have beaten species that the rest of fiction would call cosmic.',
        cinematicPrompt: 'Lone defiant human crew aboard an improvised starship confronting colossal cosmic avatars while Omega-level mutant auroras crackle across the sky',
      },
    ],
  },
];

export const SPECIES_CODEX_100: readonly CosmicSpeciesEntry[] = [
  // Tier 1 (1–20)
  { rank: 1, tier: 1, tierName: 'Tier 1', name: 'Outer Gods', universe: 'Cthulhu Mythos', summary: 'Transcendent, formless cosmic entities like Azathoth and Yog-Sothoth beyond space, time, and dimensional mathematics.' },
  { rank: 2, tier: 1, tierName: 'Tier 1', name: 'Beyonders', universe: 'Marvel Comics', summary: 'Linear-time-defying "Ivory Kings" from outside the multiverse capable of slaying abstract cosmic entities at scale.' },
  { rank: 3, tier: 1, tierName: 'Tier 1', name: 'The Endless', universe: 'DC / Vertigo', summary: 'Seven sibling anthropomorphisms of universal concepts (Destiny, Death, Dream, Destruction, Desire, Despair, Delirium).' },
  { rank: 4, tier: 1, tierName: 'Tier 1', name: 'Monitors', universe: 'DC Comics', summary: 'Hyper-dimensional custodians spawned from the Overvoid who oversee, feed upon, and regulate multiversal narrative structure.' },
  { rank: 5, tier: 1, tierName: 'Tier 1', name: 'The Gentry', universe: 'DC Comics', summary: 'Malevolent metafictional nightmares serving the Empty Hand, capable of hollowing out universes and corrupting narrative logic.' },
  { rank: 6, tier: 1, tierName: 'Tier 1', name: 'Celestialsapiens', universe: 'Ben 10', summary: 'Omnipotent, multi-voiced beings like Alien X born in the Forge of Creation who rewrite universes with one unified thought.' },
  { rank: 7, tier: 1, tierName: 'Tier 1', name: "Zeno's Race", universe: 'Dragon Ball Super', summary: 'The diminutive species of the Omni-King, possessing absolute erasure capabilities that wipe out entire timelines effortlessly.' },
  { rank: 8, tier: 1, tierName: 'Tier 1', name: 'Q Continuum', universe: 'Star Trek', summary: 'Immortal, extradimensional beings possessing limitless manipulation over matter, energy, and time across the cosmos.' },
  { rank: 9, tier: 1, tierName: 'Tier 1', name: 'Downstreamers', universe: 'Manifold Trilogy', summary: 'Post-human descendants from the far future who reconstructed the multiverse into a finite manifold of infinite possibilities.' },
  { rank: 10, tier: 1, tierName: 'Tier 1', name: 'Fifth-Dimensional Imps', universe: 'DC Comics', summary: 'Playful entities like Mr. Mxyzptlk and Bat-Mite who view three-dimensional reality as flat comic panels to warp at whim.' },
  { rank: 11, tier: 1, tierName: 'Tier 1', name: 'Celestials', universe: 'Marvel Comics', summary: 'Two-thousand-foot-tall armored space gods who engineer planetary life, judge civilizations, and forge stars.' },
  { rank: 12, tier: 1, tierName: 'Tier 1', name: 'Angels', universe: 'Dragon Ball Super', summary: 'Divine attendants like Whis and Vados possessing autonomous Ultra Instinct, temporal rewinding, and unmatched martial mastery.' },
  { rank: 13, tier: 1, tierName: 'Tier 1', name: 'Chronovores', universe: 'Doctor Who', summary: 'Six-dimensional extra-temporal predators residing in the Space-Time Vortex that devour whole timelines and errant possibilities.' },
  { rank: 14, tier: 1, tierName: 'Tier 1', name: 'Naljians', universe: 'Ben 10', summary: "Higher-dimensional energy beings operating across 26 dimensions whose children's toys outperform mortal reality-warping weapons." },
  { rank: 15, tier: 1, tierName: 'Tier 1', name: 'Great Old Ones', universe: 'Cthulhu Mythos', summary: 'Ancient cosmic entities like Cthulhu composed of non-Euclidean matter whose mere awakening fractures mortal sanity.' },
  { rank: 16, tier: 1, tierName: 'Tier 1', name: 'Spiral Races', universe: 'Gurren Lagann', summary: 'Evolutionary lifeforms harnessing Spiral Power to convert willpower into galaxy-sized mechs that shatter probability.' },
  { rank: 17, tier: 1, tierName: 'Tier 1', name: 'Eternals (Doctor Who)', universe: 'Doctor Who', summary: 'Immortal inhabitants of the timeless wasteland outside the universe who manipulate mortal minds to cure infinite boredom.' },
  { rank: 18, tier: 1, tierName: 'Tier 1', name: 'Watchers', universe: 'Marvel Comics', summary: 'Ancient, nigh-omniscient cosmic observers like Uatu sworn to chronicle every major multiversal event without interfering.' },
  { rank: 19, tier: 1, tierName: 'Tier 1', name: 'Guardians of the Universe', universe: 'DC Comics', summary: 'Immortal Maltusians from Oa who harnessed the green emotional spectrum of willpower to police the cosmos.' },
  { rank: 20, tier: 1, tierName: 'Tier 1', name: 'Chaos Gods', universe: 'Warhammer 40,000', summary: 'Sentient Warp-storms forged from the collective psychic emotions, nightmares, and ambitions of all mortal life.' },

  // Tier 2 (21–40)
  { rank: 21, tier: 2, tierName: 'Tier 2', name: 'Xeelee', universe: 'Xeelee Sequence', summary: 'Baryonic masters of spacetime engineering who construct cosmic-string rings and wage war across cosmic history.' },
  { rank: 22, tier: 2, tierName: 'Tier 2', name: 'Photino Birds', universe: 'Xeelee Sequence', summary: 'Dark-matter organisms that prematurely age stars into white dwarfs to make the universe habitable for their species.' },
  { rank: 23, tier: 2, tierName: 'Tier 2', name: 'Time Lords', universe: 'Doctor Who', summary: 'Gallifreyan masters of regeneration, TARDIS dimensional engineering, and causal laws who anchored the Web of Time.' },
  { rank: 24, tier: 2, tierName: 'Tier 2', name: 'Daleks', universe: 'Doctor Who', summary: 'Genetically engineered Kaled mutants inside polycarbide shells whose Reality Bombs and time fleets rival the Time Lords.' },
  { rank: 25, tier: 2, tierName: 'Tier 2', name: 'Culture Minds', universe: 'The Culture', summary: 'Hyper-intelligent AI consciousnesses inhabiting four-dimensional hyperspace managing a post-scarcity galactic civilization.' },
  { rank: 26, tier: 2, tierName: 'Tier 2', name: 'Precursors', universe: 'Halo', summary: 'Trans-sentient creators of the Mantle of Responsibility who wove indestructible neural-physics star roads across space.' },
  { rank: 27, tier: 2, tierName: 'Tier 2', name: 'Forerunners', universe: 'Halo', summary: 'Architects of the Halo Array and Shield Worlds who mastered slipspace megastructures and planetary genetic indexing.' },
  { rank: 28, tier: 2, tierName: 'Tier 2', name: 'The Qu', universe: 'All Tomorrows', summary: 'Fanatical nomadic geneticists with a billion-year history who conquered humanity and reshaped them into strange subspecies.' },
  { rank: 29, tier: 2, tierName: 'Tier 2', name: 'Necrons', universe: 'Warhammer 40,000', summary: 'Immortal living-metal skeletons who shattered their own star gods and wield celestial weaponry that snuffs out suns.' },
  { rank: 30, tier: 2, tierName: 'Tier 2', name: "C'tan", universe: 'Warhammer 40,000', summary: 'Fundamental star-vampires born at the dawn of creation capable of warping physical laws and devouring stellar energy.' },
  { rank: 31, tier: 2, tierName: 'Tier 2', name: 'Old Ones', universe: 'Warhammer 40,000', summary: 'Cold-blooded interstellar progenitors who constructed the Webway and seeded the galaxy with psychic species like the Eldar.' },
  { rank: 32, tier: 2, tierName: 'Tier 2', name: 'The Vex', universe: 'Destiny', summary: 'Radiolarian cybernetic hive-minds that network across timelines to rewrite reality into a deterministic simulation.' },
  { rank: 33, tier: 2, tierName: 'Tier 2', name: 'The Hive', universe: 'Destiny', summary: 'Ancient alien clades bound to Worm Gods who grow stronger through the ontological Sword Logic of slaughter.' },
  { rank: 34, tier: 2, tierName: 'Tier 2', name: 'The Ancients / Alterans', universe: 'Stargate', summary: 'Builders of the Stargate network who eventually shed their physical bodies to ascend to a higher plane of energy.' },
  { rank: 35, tier: 2, tierName: 'Tier 2', name: 'The Ori', universe: 'Stargate', summary: 'Ascended beings who weaponize the religious devotion of lower-plane mortals to amplify their cosmic energy.' },
  { rank: 36, tier: 2, tierName: 'Tier 2', name: 'Reapers', universe: 'Mass Effect', summary: 'Sentient, two-kilometer synthetic-organic dreadnoughts that harvest advanced galactic civilizations every 50,000 years.' },
  { rank: 37, tier: 2, tierName: 'Tier 2', name: 'Protheans', universe: 'Mass Effect', summary: 'Enigmatic imperial predecessors who unified the Milky Way through mental touch before falling to the Reaper cycle.' },
  { rank: 38, tier: 2, tierName: 'Tier 2', name: 'Cybertronians', universe: 'Transformers', summary: 'Sentient, shape-shifting robotic organisms born from Primus whose forms range from scouts to planet-sized titans.' },
  { rank: 39, tier: 2, tierName: 'Tier 2', name: 'Coluans', universe: 'DC Comics', summary: 'Green-skinned humanoids like Brainiac possessing twelfth-level intellects capable of shrinking and bottling entire cities.' },
  { rank: 40, tier: 2, tierName: 'Tier 2', name: 'Firstborn', universe: 'Space Odyssey', summary: "The universe's earliest spacefaring civilization, who seeded black monoliths across galaxies to uplift nascent intelligence." },

  // Tier 3 (41–60)
  { rank: 41, tier: 3, tierName: 'Tier 3', name: 'Gods / Deities', universe: 'Mythology & Fiction', summary: 'Immortal rulers of cosmic domains—from Zeus and Odin to Shiva—embodying natural laws, war, and fate.' },
  { rank: 42, tier: 3, tierName: 'Tier 3', name: 'Old Gods', universe: 'DC Comics', summary: 'Primordial divine inhabitants of Urgrund whose catastrophic war split their world into New Genesis and Apokolips.' },
  { rank: 43, tier: 3, tierName: 'Tier 3', name: 'New Gods', universe: 'DC Comics', summary: 'Immortal Fourth World platonic archetypes like Darkseid and Highfather whose true forms dwarf standard universes.' },
  { rank: 44, tier: 3, tierName: 'Tier 3', name: 'Asgardians', universe: 'Marvel Comics', summary: 'Godlike warriors of the Nine Realms possessing dense tissue, longevity, and mastery of cosmic runes and Odinforce.' },
  { rank: 45, tier: 3, tierName: 'Tier 3', name: 'Olympians', universe: 'Marvel & DC Comics', summary: 'Immortal extradimensional pantheons infused with divine ambrosia, raw physical might, and elemental authority.' },
  { rank: 46, tier: 3, tierName: 'Tier 3', name: 'Ainur (Valar & Maiar)', universe: 'Tolkien Legendarium', summary: "Angelic spirits born from Eru Ilúvatar's thought who sang the physical universe of Eä into existence." },
  { rank: 47, tier: 3, tierName: 'Tier 3', name: 'Fiendcelestials', universe: 'Xianxia / Cultivation', summary: 'Chaos-born titans existing before heaven and earth who embody the 3,000 Great Daos of creation.' },
  { rank: 48, tier: 3, tierName: 'Tier 3', name: 'Otsutsuki Clan', universe: 'Naruto / Boruto', summary: 'Parasitic celestial aliens who travel dimensions planting God Trees to drain planetary chakra for immortality.' },
  { rank: 49, tier: 3, tierName: 'Tier 3', name: 'Soul Reapers / Shinigami', universe: 'Bleach', summary: 'Spiritual balancers of the afterlife wielding Zanpakuto blades that manifest the metaphysical essence of their souls.' },
  { rank: 50, tier: 3, tierName: 'Tier 3', name: 'Dragons', universe: 'Mythology & Fantasy', summary: 'Apex winged wyrms combining cataclysmic breath weapons, impenetrable scales, ancient sorcery, and vast hoards.' },
  { rank: 51, tier: 3, tierName: 'Tier 3', name: 'Demons / Archfiends', universe: 'Mythology, DOOM, DMC', summary: 'Malevolent infernal entities fueled by sin, hellfire, and blood magic who wage eternal war on creation.' },
  { rank: 52, tier: 3, tierName: 'Tier 3', name: 'Phoenix', universe: 'Mythology & Fantasy', summary: 'Immortal solar birds of cosmic fire that incinerate upon death only to resurrect from their ashes with renewed power.' },
  { rank: 53, tier: 3, tierName: 'Tier 3', name: 'Qilin / Kirin', universe: 'East Asian Mythology', summary: 'Auspicious chimerical beasts of lightning and sacred flame whose appearance heralds sages or divine judgment.' },
  { rank: 54, tier: 3, tierName: 'Tier 3', name: 'Anodites', universe: 'Ben 10', summary: 'Free-spirited, non-physical beings of pure mana from Anodyne capable of warping reality through life-energy manipulation.' },
  { rank: 55, tier: 3, tierName: 'Tier 3', name: 'Glind / Core People', universe: 'Dragon Ball', summary: 'Sacred beings born from divine Kaiju trees who serve as Supreme Kais overseeing creation across the Twelve Universes.' },
  { rank: 56, tier: 3, tierName: 'Tier 3', name: 'Titans', universe: 'Warcraft', summary: 'Colossal, world-soul gods made of arcane matter who wander the Great Dark Beyond shaping and ordering planets.' },
  { rank: 57, tier: 3, tierName: 'Tier 3', name: 'Daedra', universe: 'The Elder Scrolls', summary: 'Immortal spirits of Oblivion who refused to sacrifice themselves during creation and rule mutable pocket realms.' },
  { rank: 58, tier: 3, tierName: 'Tier 3', name: 'Witchers', universe: 'The Witcher', summary: 'Alchemically mutated monster hunters forged through the Trial of the Grasses with superhuman reflexes and Sign magic.' },
  { rank: 59, tier: 3, tierName: 'Tier 3', name: 'Vampires', universe: 'Folklore & Fantasy', summary: 'Undead night-predators sustained by lifeblood who command dark necromancy, shapeshifting, and hypnosis.' },
  { rank: 60, tier: 3, tierName: 'Tier 3', name: 'True Fae / Fair Folk', universe: 'Folklore & Fantasy', summary: 'Immortal lords of the Otherworld who govern seasonal courts and bind mortals with ironclad linguistic pacts.' },

  // Tier 4 (61–80)
  { rank: 61, tier: 4, tierName: 'Tier 4', name: 'Saiyans', universe: 'Dragon Ball', summary: 'Battle-crazed warrior primates whose Zenkai boosts and divine transformations scale from planet-busters to universe-shakers.' },
  { rank: 62, tier: 4, tierName: 'Tier 4', name: 'Kryptonians', universe: 'DC Comics', summary: 'Humanoids whose cellular structure metabolizes yellow stellar radiation to grant godlike strength, speed, and heat vision.' },
  { rank: 63, tier: 4, tierName: 'Tier 4', name: 'Viltrumites', universe: 'Invincible', summary: 'Ruthless galactic conquerors utilizing "smart atoms" to fly at interstellar speeds, survive in space, and shatter worlds.' },
  { rank: 64, tier: 4, tierName: 'Tier 4', name: 'Rognarrs', universe: 'Invincible', summary: 'Hyper-dense, ferocious predators evolved under crushing planetary gravity whose claws tear effortlessly through Viltrumite flesh.' },
  { rank: 65, tier: 4, tierName: 'Tier 4', name: 'Martians (Green & White)', universe: 'DC Comics', summary: 'Telepathic shapeshifters combining Kryptonian-level physical might with phase-shifting, invisibility, and mind control.' },
  { rank: 66, tier: 4, tierName: 'Tier 4', name: "Frieza's Race / Frost Demons", universe: 'Dragon Ball', summary: 'Mutant prodigies born with astronomical combat power who build biological suppression forms to contain their energy.' },
  { rank: 67, tier: 4, tierName: 'Tier 4', name: 'Namekians', universe: 'Dragon Ball', summary: 'Mystical warriors capable of cellular regeneration, assimilation, magic materialization, and crafting wish-granting Dragon Balls.' },
  { rank: 68, tier: 4, tierName: 'Tier 4', name: 'Majins', universe: 'Dragon Ball', summary: 'Magical entities awakened from time immemorial with near-infinite regeneration, absorption, and matter transmutation.' },
  { rank: 69, tier: 4, tierName: 'Tier 4', name: "Atomix's Species", universe: 'Ben 10', summary: 'Walking thermonuclear reactors housed in robotic containment suits generating miniature suns and atomic blasts.' },
  { rank: 70, tier: 4, tierName: 'Tier 4', name: "To'kustars", universe: 'Ben 10', summary: 'Hundred-foot giants like Way Big born inside cosmic storms who fire planet-destroying cosmic rays from their arms.' },
  { rank: 71, tier: 4, tierName: 'Tier 4', name: 'Chronosapiens', universe: 'Ben 10', summary: 'Mechanical time-manipulators like Clockwork capable of firing time rays, slowing perception, and reversing multiversal erasure.' },
  { rank: 72, tier: 4, tierName: 'Tier 4', name: 'Eternals (Marvel)', universe: 'Marvel Comics', summary: 'Genetically engineered offshoots created by the Celestials wielding cosmic energy and machine-backed resurrection.' },
  { rank: 73, tier: 4, tierName: 'Tier 4', name: 'Symbiotes / Klyntar', universe: 'Marvel Comics', summary: 'Amorphous extraterrestrial parasites forged by Knull from living abyssal darkness that bond with hosts to amplify power.' },
  { rank: 74, tier: 4, tierName: 'Tier 4', name: 'Daxamites', universe: 'DC Comics', summary: 'Offshoot descendants of Kryptonians who possess identical yellow-sun godhood but suffer fatal vulnerability to lead.' },
  { rank: 75, tier: 4, tierName: 'Tier 4', name: 'Czarnians', universe: 'DC Comics', summary: 'Practically unkillable humanoids represented by Lobo who can regenerate their entire body from a single spilled drop of blood.' },
  { rank: 76, tier: 4, tierName: 'Tier 4', name: 'Tamaraneans', universe: 'DC Comics', summary: 'Emotion-powered aliens like Starfire who absorb ultraviolet radiation to fly across space and project destructive starbolts.' },
  { rank: 77, tier: 4, tierName: 'Tier 4', name: 'Strontians', universe: 'Marvel Comics', summary: 'Warrior race exemplified by Gladiator whose physical strength, durability, and speed scale directly with self-confidence.' },
  { rank: 78, tier: 4, tierName: 'Tier 4', name: 'Eleos', universe: 'Irredeemable', summary: 'Cosmic probe-entities like the Plutonian who warp physics and probability through unconscious psionic manipulation.' },
  { rank: 79, tier: 4, tierName: 'Tier 4', name: 'Gourmet Cell Demons', universe: 'Toriko', summary: 'Interdimensional appetite-spirits whose manifestations consume entire ecosystems and smash planets larger than Earth.' },
  { rank: 80, tier: 4, tierName: 'Tier 4', name: 'Gems', universe: 'Steven Universe', summary: 'Artificial, immortal holographic beings projected from crystalline gemstones capable of weapon summoning and combat fusion.' },

  // Tier 5 (81–100)
  { rank: 81, tier: 5, tierName: 'Tier 5', name: 'Humans', universe: 'All Fiction', summary: 'The ultimate wildcard species across fiction, repeatedly surpassing cosmic gods through indomitable willpower and adaptability.' },
  { rank: 82, tier: 5, tierName: 'Tier 5', name: 'Mutants / Homo Superior', universe: 'Marvel Comics', summary: 'Humans born with the X-Gene, whose Omega-level members warp reality, control magnetism, and host the Phoenix Force.' },
  { rank: 83, tier: 5, tierName: 'Tier 5', name: 'Inhumans', universe: 'Marvel Comics', summary: 'Kree-modified human subspecies whose latent genetic abilities are unlocked via exposure to mutagenic Terrigen Mist.' },
  { rank: 84, tier: 5, tierName: 'Tier 5', name: 'Aeldari / Eldar', universe: 'Warhammer 40,000', summary: 'Ancient, hyper-psychic space elves whose technological zenith dominated the stars before their fall birthed Slaanesh.' },
  { rank: 85, tier: 5, tierName: 'Tier 5', name: 'Orks / Krorks', universe: 'Warhammer 40,000', summary: 'Fungal warrior-hordes generating a collective psychic gestalt field that makes their ramshackle technology work by belief.' },
  { rank: 86, tier: 5, tierName: 'Tier 5', name: 'Tyranids', universe: 'Warhammer 40,000', summary: 'Extragalactic super-predator swarms controlled by an unstoppable Hive Mind that strips entire sectors of all biomass.' },
  { rank: 87, tier: 5, tierName: 'Tier 5', name: 'The Flood', universe: 'Halo', summary: 'Virulent parasitic superorganisms driven by a compounding Gravemind intelligence that corrupts both biological life and AI.' },
  { rank: 88, tier: 5, tierName: 'Tier 5', name: 'Zerg', universe: 'StarCraft', summary: "Hyper-adaptive insectoid swarm engineered by the Xel'Naga that assimilates genetic traits to overrun planetary defenses." },
  { rank: 89, tier: 5, tierName: 'Tier 5', name: 'Protoss', universe: 'StarCraft', summary: 'Psionically linked warrior-philosophers wielding golden plasma technology, warp blades, and crystal-powered worldships.' },
  { rank: 90, tier: 5, tierName: 'Tier 5', name: 'Xenomorphs', universe: 'Alien', summary: 'Biomechanical endoparasitoids with molecular-acid blood that gestate inside hosts to inherit optimal predatory traits.' },
  { rank: 91, tier: 5, tierName: 'Tier 5', name: 'Yautja / Predators', universe: 'Predator', summary: 'Honor-bound interstellar big-game hunters utilizing active camouflage, plasma casters, and thermal vision to stalk apex prey.' },
  { rank: 92, tier: 5, tierName: 'Tier 5', name: 'Kree', universe: 'Marvel Comics', summary: 'Militaristic blue-skinned imperialists ruled by the Supreme Intelligence who engineered cosmic weapons and genetic sub-races.' },
  { rank: 93, tier: 5, tierName: 'Tier 5', name: 'Skrulls', universe: 'Marvel Comics', summary: 'Reptilian shapeshifters capable of replicating the genetic structure and superpowers of rival heroes.' },
  { rank: 94, tier: 5, tierName: 'Tier 5', name: "Shi'ar", universe: 'Marvel Comics', summary: 'Avian-descended rulers of a vast galactic empire protected by the powerhouse Imperial Guard.' },
  { rank: 95, tier: 5, tierName: 'Tier 5', name: 'The Borg', universe: 'Star Trek', summary: 'Cybernetic hive-mind collective that assimilates the biological and technological distinctiveness of species across the galaxy.' },
  { rank: 96, tier: 5, tierName: 'Tier 5', name: 'Species 8472 / Undine', universe: 'Star Trek', summary: 'Tripedal, telepathic organisms from fluidic space whose bio-ships obliterate Borg cubes and planets in seconds.' },
  { rank: 97, tier: 5, tierName: 'Tier 5', name: 'Klingons', universe: 'Star Trek', summary: 'Fierce, honor-driven warrior humanoids with redundant organ systems and cloaked Bird-of-Prey warships.' },
  { rank: 98, tier: 5, tierName: 'Tier 5', name: 'Vulcans', universe: 'Star Trek', summary: 'Logically disciplined, telepathic humanoids with copper-based blood and three times the physical strength of humans.' },
  { rank: 99, tier: 5, tierName: 'Tier 5', name: 'Elves', universe: 'Fantasy, Tolkien, D&D', summary: 'Ageless, sharp-eyed masters of archery, high sorcery, and nature craft who shape the mythic ages of fantasy worlds.' },
  { rank: 100, tier: 5, tierName: 'Tier 5', name: 'Dwarves', universe: 'Fantasy, Tolkien, Mythology', summary: 'Stout, magic-resistant subterranean master smiths who forge legendary runic weapons and delved mountain kingdoms.' },
];

export function filterSpeciesCodex(
  tierFilter: 'all' | 1 | 2 | 3 | 4 | 5,
  query: string
): CosmicSpeciesEntry[] {
  const q = query.trim().toLowerCase();
  return SPECIES_CODEX_100.filter((entry) => {
    if (tierFilter !== 'all' && entry.tier !== tierFilter) return false;
    if (!q) return true;
    return (
      entry.name.toLowerCase().includes(q) ||
      entry.universe.toLowerCase().includes(q) ||
      entry.summary.toLowerCase().includes(q) ||
      `${entry.rank}`.includes(q)
    );
  });
}

export function buildSpeciesQuantumPrompt(entry: CosmicSpeciesEntry): string {
  return `Tier ${entry.tier} Showcase · ${entry.name} (${entry.universe}) — ${entry.summary} Rendered in 8K continuous spacetime flow with dramatic cosmic scale`;
}
