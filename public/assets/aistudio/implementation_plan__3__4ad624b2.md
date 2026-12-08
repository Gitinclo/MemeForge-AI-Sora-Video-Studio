# 10-Species / Race Character Creation & Admin-Authorized Rebirth Plan

## 1. Overview & Objectives
Expand the **Character Creation Centre** and **3D Voxel Hero Engine** with **10 selectable Species / Races** spanning Classic Fantasy, Immortal Xianxia Bloodlines, and Primordial Cosmic Lineages. Each species features bespoke **3D procedural mesh geometry** (horns, ears, wings, tails, tusks, crystal reactors, and body stature scaling), **innate racial passive buffs** (troop combat, resource gathering, and cultivation path multipliers), and an **Admin-Authorized Species Switch Gate** controlled by **`creatergame31@gmail.com`**.

---

## 2. The 10 Selectable Species / Races (`src/game/species.ts`)

### Lineage I — Mortal & Kingdom Fantasy Races
1. **`human` — Terran Sovereign (人族)**
   - **3D Traits**: Balanced `1.0x` heroic stature, imperial golden brow diadem.
   - **Racial Passives**: `+10%` Castle Upgrade Speed, `+10%` Mind Path Enlightenment speed, `+5%` All-Troop Morale.
2. **`sylvan_elf` — Sylvan High Elf (灵族)**
   - **3D Traits**: Elongated pointed elven ears, luminous emerald/cyan eyes, agile `1.04x` tall slender frame.
   - **Racial Passives**: `+15%` Shooter Troop Attack, `+12%` Qi Path Spiritual Gathering rate, `+10%` Wood & Grain harvest speed.
3. **`ironforge_dwarf` — Ironforge Runic Dwarf (矮人神匠)**
   - **3D Traits**: Stocky `0.86x` height / `1.18x` broad muscular build, braided runic beard/crest, heavy forge pauldrons.
   - **Racial Passives**: `+15%` Bomber & Siege Engine Attack, `+15%` Steel & Diamond mining yield, `+10%` Castle Wall Defense.
4. **`warborn_orc` — Warborn Goliath / Orc (蛮荒巨灵)**
   - **3D Traits**: Towering `1.16x` muscular stature, prominent lower ivory tusks, spiked war-totem pauldrons.
   - **Racial Passives**: `+15%` Shieldbearer Troop Defense & HP, `+15%` Body Path Physical Constitution.

### Lineage II — Immortal Xianxia Bloodlines
5. **`azure_dragonkin` — Azure Dragonkin (太古龙族)**
   - **3D Traits**: Curved crystalline azure/gold dragon horns on crown, articulated draconic tail, glowing scale shoulder accents.
   - **Racial Passives**: `+20%` Max Rally Capacity, `+15%` Heavenly Tribulation Lightning resistance, `+12%` All-Path Cultivation Resonance.
6. **`celestial_kitsune` — Celestial Nine-Tailed Kitsune (九尾天狐)**
   - **3D Traits**: Upright fox spirit ears on head, swept multi-strand luminous spirit tails, mystic violet/gold eyes.
   - **Racial Passives**: `+20%` Soul Path Divine Sense, `+15%` Hero Summon & Manual Discovery Luck, `+10%` Spirit Stone yield.
7. **`asura_demon` — Asura Blood Fiend (修罗魔族)**
   - **3D Traits**: Swept obsidian demon horns, crimson eyes, dark-flame infernal shoulder spikes and tail barb.
   - **Racial Passives**: `+18%` Troop & World Boss Attack Power, `-25%` Red-Name Karma penalty decay time, `+12%` Body & Soul Path synergy.
8. **`empyrean_angelic` — Empyrean Winged Celestial (九天羽族)**
   - **3D Traits**: Radiant dual feathered wings on back, floating golden celestial halo sigil above brow.
   - **Racial Passives**: `+15%` Citadel Garrison Defense, `+15%` Disciple Cultivation Speed aura, `+10%` Daily Login & VIP Stipend bonus.

### Lineage III — Primordial Cosmic Species
9. **`void_walker` — Void Walker / Astral Ethereal (虚空神族)**
   - **3D Traits**: Translucent starlight/indigo void skin sheen, floating astral octahedron crystals orbiting shoulders.
   - **Racial Passives**: `+25%` Troop March Speed across Clan Territory Sectors, `+15%` Mind & Soul Path comprehension.
10. **`crystalline_golem` — Crystalline Ancient Automaton (古神机关族)**
    - **3D Traits**: `1.14x` broad faceted jadestone-and-obsidian chassis, glowing cyan/gold chest core reactor, angular crystal crest.
    - **Racial Passives**: `+25%` Castle Fortification HP, `+20%` Siege Casualty Reduction, `+15%` Oil & Copper extraction.

---

## 3. 3D Procedural Character Mesh Upgrades (`src/game/proceduralWorld.ts`)
Update `createPlayerMesh(appearance, cultivationContext)` so selecting any of the 10 species dynamically builds and attaches its 3D voxel geometry in both the **Character Creation 3D Turntable** and the live **Open-World 3D Viewport**:
- **Body Proportions**: Dynamic `[scaleX, scaleY, scaleZ]` adjustments (e.g., compact broad Dwarf, towering Warborn Orc & Crystalline Golem, slender Sylvan Elf).
- **Head Attachments**: Pointed Elven ears (`sylvan_elf`), upright Kitsune fox ears (`celestial_kitsune`), curved Azure Dragon horns (`azure_dragonkin`), obsidian Asura horns (`asura_demon`), lower ivory tusks (`warborn_orc`), and braided runic beard (`ironforge_dwarf`).
- **Back & Torso Attachments**: Dual feathered celestial wings (`empyrean_angelic`), draconic/kitsune/fiend tails (`azure_dragonkin`, `celestial_kitsune`, `asura_demon`), orbiting void crystals (`void_walker`), and a luminous chest reactor (`crystalline_golem`).

---

## 4. Admin-Authorized Species Switching (`src/game/adminModeration.ts` & UI Modals)
- **Initial Creation vs. Post-Creation Lock**:
  - Players can select their initial species once when forging their Lord identity.
  - Once confirmed (`speciesLocked: true`), changing species requires **Admin Permission (`creatergame31@gmail.com`)**.
- **Two Seamless Admin Approval Flows**:
  1. **Direct Root/Admin Override**: When logged in as **`creatergame31@gmail.com`** (or when Admin Species Permission is granted), the Character Creation Centre displays an `ADMIN AUTHORIZED (creatergame31@gmail.com)` badge and allows immediate species switching.
  2. **Player Request & Admin Console Approval**: If species switching is locked, the player can click **"Request Admin Permission to Switch Species"** in `CharacterCreationModal.tsx` (which creates a live `[SPECIES REBIRTH]` request in the Admin Console) or toggle the **Admin Species Rebirth Authorization** directly inside `AdminConsoleModal.tsx`.

---

## 5. Unit Tests & Verification (`src/game/species.test.ts`)
- Add unit tests verifying all 10 species definitions, lineage classifications, passive stat multipliers, 3D scene-graph attachment nodes (`speciesAttachmentGroup`), and the Admin Permission gate for switching species after initial lock.
