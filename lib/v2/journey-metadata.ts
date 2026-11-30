import {
  ALL_STAGES,
  RegionTheme,
  getStageThemeForUnit,
} from "@/lib/theme-registry";
import {
  getLevelForUnitOrder,
  getUnitRangeForLevel,
} from "@/lib/v2/lesson-helpers";

export type JourneyLevelId = 1 | 2 | 3;

export type JourneyLevelMeta = {
  level: JourneyLevelId;
  title: string;
  name: string;
  croatianName: string;
  cefrBand: string;
  unitRange: [number, number];
  unitLabel: string;
  worldRangeLabel: string;
  emoji: string;
  summary: string;
};

export const JOURNEY_LEVELS: readonly JourneyLevelMeta[] = [
  {
    level: 1,
    title: "Level 1",
    name: "First Steps",
    croatianName: "Prvi koraci",
    cefrBand: "Pre-A1 → A1.1",
    unitRange: getUnitRangeForLevel(1),
    unitLabel: "Units 1–20",
    worldRangeLabel: "W1–W4",
    emoji: "🌱",
    summary: "Greetings, family, food, colors & everyday Croatian basics",
  },
  {
    level: 2,
    title: "Level 2",
    name: "Young Explorer",
    croatianName: "Mali istraživač",
    cefrBand: "A1.2 → A2.1",
    unitRange: getUnitRangeForLevel(2),
    unitLabel: "Units 21–40",
    worldRangeLabel: "W5–W8",
    emoji: "🧭",
    summary: "Travel, castles, science, past & future sentences",
  },
  {
    level: 3,
    title: "Level 3",
    name: "Grand Adventurer",
    croatianName: "Veliki pustolov",
    cefrBand: "A2.2",
    unitRange: getUnitRangeForLevel(3),
    unitLabel: "Units 41–60",
    worldRangeLabel: "W9–W12",
    emoji: "🏔️",
    summary: "Croatian heritage, nature, music & real conversations",
  },
];

export type JourneyUnitSummary = {
  order: number;
  title: string;
  croatianTitle: string;
  englishTitle: string;
  grammarTopic: string;
};

export type WorldMetadata = {
  id: string;
  worldNumber: number;
  level: JourneyLevelId;
  stageName: string;
  stageCroatianName: string;
  stageBadgeLabel: string;
  regionTheme: string;
  accentEmoji: string;
  unitRange: [number, number];
  unitRangeLabel: string;
  cefrBand: string;
  grammarFocus: readonly string[];
  dinnerTablePrompt: string;
  units: readonly JourneyUnitSummary[];
  theme: RegionTheme;
};

type WorldCurriculumExtra = {
  cefrBand: string;
  grammarFocus: readonly string[];
  dinnerTablePrompt: string;
  units: readonly JourneyUnitSummary[];
};

/**
 * Curriculum enrichment per World (1–12), sourced from:
 * - `curriculum/grammar-ladder.yaml` (`cefrBand`, `grammarFocus`; note W9 uses canonical `A2.2` per `grammar-ladder.yaml`)
 * - `curriculum/worlds/world-01..12*.yaml` (exact 60 unit titles & bilingual descriptions)
 */
const WORLD_CURRICULUM_EXTRAS: Record<number, WorldCurriculumExtra> = {
  1: {
    cefrBand: "Pre-A1",
    grammarFocus: [
      "Nominative nouns",
      "Greetings",
      "Present 1sg",
    ],
    dinnerTablePrompt:
      'Greet everyone at dinner with "Dobar dan!" or "Bok!" and say "Hvala!" when passing food.',
    units: [
      {
        order: 1,
        title: "Unit 1",
        croatianTitle: "Prve riječi i pozdravi",
        englishTitle: "First Words & Greetings",
        grammarTopic: "Polite greetings, introductions & yes/no basics (Bok, Hvala, Molim)",
      },
      {
        order: 2,
        title: "Unit 2",
        croatianTitle: "Obitelj i ljudi",
        englishTitle: "Family & People",
        grammarTopic: "Nominative family nouns & possessive intro (moj/moja)",
      },
      {
        order: 3,
        title: "Unit 3",
        croatianTitle: "Slatke životinje",
        englishTitle: "Cute Animals",
        grammarTopic: "Singular animal nouns & natural grammatical gender",
      },
      {
        order: 4,
        title: "Unit 4",
        croatianTitle: "Boje i brojevi",
        englishTitle: "Colors & Numbers",
        grammarTopic: "Counting 1–10 & basic color adjectives",
      },
      {
        order: 5,
        title: "Unit 5",
        croatianTitle: "Ukusna hrana i poslastice",
        englishTitle: "Yummy Food & Drinks",
        grammarTopic: 'Present 1sg wants & likes ("Volim...", "Želim...")',
      },
    ],
  },
  2: {
    cefrBand: "Pre-A1",
    grammarFocus: [
      "Adjective-noun gender agreement",
      "Present singular",
    ],
    dinnerTablePrompt:
      'Point to items on the table and describe them with a color or size (e.g., "bijeli tanjur" or "velika čaša").',
    units: [
      {
        order: 6,
        title: "Unit 6",
        croatianTitle: "Moja soba i kuća",
        englishTitle: "My Room & Home",
        grammarTopic: "Household nouns & gender agreement (velik / velika / veliko)",
      },
      {
        order: 7,
        title: "Unit 7",
        croatianTitle: "Tijelo i pokret",
        englishTitle: "Body & Movement",
        grammarTopic: "Body part vocabulary & present singular action verbs",
      },
      {
        order: 8,
        title: "Unit 8",
        croatianTitle: "More i ljeto",
        englishTitle: "The Adriatic Coast & Summer",
        grammarTopic: "Coastal nouns & adjective-noun agreement by gender",
      },
      {
        order: 9,
        title: "Unit 9",
        croatianTitle: "Odjeća",
        englishTitle: "Clothes & Dressing Up",
        grammarTopic: 'Present singular wearing/choosing phrases ("Nosim...")',
      },
      {
        order: 10,
        title: "Unit 10",
        croatianTitle: "Vrijeme i osjećaji",
        englishTitle: "Weather & Feelings",
        grammarTopic: 'Impersonal weather phrases & 1sg feelings ("Sretan sam")',
      },
    ],
  },
  3: {
    cefrBand: "A1.1",
    grammarFocus: [
      "Spatial prepositions (u/na/ispod) with visual diagrams",
      "Locative vs Accusative intro",
    ],
    dinnerTablePrompt:
      'Play a quick table game: ask "Gdje je žlica? Na stolu ili ispod stola?" (Where is the spoon? On or under the table?)',
    units: [
      {
        order: 11,
        title: "Unit 11",
        croatianTitle: "Moji dnevni pokreti i radnje",
        englishTitle: "Daily Actions & Verbs",
        grammarTopic: "Everyday present-tense verbs in 1st & 3rd person singular",
      },
      {
        order: 12,
        title: "Unit 12",
        croatianTitle: "U gradu i parku",
        englishTitle: "Out in the Town & Park",
        grammarTopic: "Static location in town with Locative (u gradu, u parku)",
      },
      {
        order: 13,
        title: "Unit 13",
        croatianTitle: "Gdje je to? Prostor i smjer",
        englishTitle: "Where is it? Positions & Prepositions",
        grammarTopic: "Spatial prepositions (u, na, ispod, blizu)",
      },
      {
        order: 14,
        title: "Unit 14",
        croatianTitle: "U pekari i na tržnici",
        englishTitle: "At the Bakery & Farmer's Market",
        grammarTopic: "Static place vs direct request intro (na tržnici, kruh)",
      },
      {
        order: 15,
        title: "Unit 15",
        croatianTitle: "Igra, sport i zabava",
        englishTitle: "Sports, Games & Celebration",
        grammarTopic: "Locative vs Accusative intro with play & movement phrases",
      },
    ],
  },
  4: {
    cefrBand: "A1.1",
    grammarFocus: [
      "Present plural",
      "Simple SVO sentences",
      "Accusative direct objects",
    ],
    dinnerTablePrompt:
      'Practice making a full sentence together: "Mi jedemo večeru!" (We eat dinner!) or "Vidim kruh!" (I see bread!).',
    units: [
      {
        order: 16,
        title: "Unit 16",
        croatianTitle: "U školi i učionici",
        englishTitle: "At School & Learning",
        grammarTopic: "Present plural verbs (-mo, -te, -ju) & classroom objects",
      },
      {
        order: 17,
        title: "Unit 17",
        croatianTitle: "Priroda i divlje životinje",
        englishTitle: "Wild Nature & Animals",
        grammarTopic: "Simple Subject-Verb-Object sentences with nature nouns",
      },
      {
        order: 18,
        title: "Unit 18",
        croatianTitle: "Putovanje i prijevoz",
        englishTitle: "Travel, Ferries & Adventure",
        grammarTopic: "Accusative direct objects & travel verbs in present plural",
      },
      {
        order: 19,
        title: "Unit 19",
        croatianTitle: "U kuhinji: Kuhanje i obitelj",
        englishTitle: "Cooking & Family Kitchen",
        grammarTopic: "Accusative feminine -a → -u endings with food & utensils",
      },
      {
        order: 20,
        title: "Unit 20",
        croatianTitle: "Hrvatski blagdani i rođendan",
        englishTitle: "Birthdays & Celebrations",
        grammarTopic: "Level 1 synthesis: SVO sentences, plural verbs & Accusative",
      },
    ],
  },
  5: {
    cefrBand: "A1.2",
    grammarFocus: [
      "Days/time expressions",
      "Ordering & polite requests",
      "Accusative & Locative contrast",
    ],
    dinnerTablePrompt:
      'Ask what day it is in Croatian ("Koji je danas dan?") and practice ordering dessert politely with "Molim sladoled!"',
    units: [
      {
        order: 21,
        title: "Unit 21",
        croatianTitle: "Dani u tjednu i kalendar",
        englishTitle: "Days of the Week & Calendar",
        grammarTopic: "Days of the week & time expressions (u ponedjeljak, danas)",
      },
      {
        order: 22,
        title: "Unit 22",
        croatianTitle: "U slastičarnici",
        englishTitle: "At the Ice Cream & Pastry Shop",
        grammarTopic: 'Polite ordering requests ("Molim...", "Želio bih...") & Accusative',
      },
      {
        order: 23,
        title: "Unit 23",
        croatianTitle: "Rimska arena i legende",
        englishTitle: "The Roman Arena & Ancient Legends",
        grammarTopic: "Accusative motion vs Locative location in Pula's Arena",
      },
      {
        order: 24,
        title: "Unit 24",
        croatianTitle: "Moj dan i sat",
        englishTitle: "My Daily Routine & Telling Time",
        grammarTopic: "Telling time (u koliko sati) & sequential daily routines",
      },
      {
        order: 25,
        title: "Unit 25",
        croatianTitle: "Ljetne morske radosti",
        englishTitle: "Summer Sea Adventures & Diving",
        grammarTopic: "Accusative & Locative contrast at sea (u more vs u moru)",
      },
    ],
  },
  6: {
    cefrBand: "A1.2",
    grammarFocus: [
      "Genitive of quantity/origin",
      "Instrumental with s/sa",
      "Daily household verbs",
    ],
    dinnerTablePrompt:
      'Practice "with" using s/sa at the table: "Kruh sa sirom" (bread with cheese) or "Čaj s medom" (tea with honey)!',
    units: [
      {
        order: 26,
        title: "Unit 26",
        croatianTitle: "Na tržnici i seoskom imanju",
        englishTitle: "At the Farmers Market & Village Farm",
        grammarTopic: "Genitive of quantity & origin (puno jabuka, s imanja)",
      },
      {
        order: 27,
        title: "Unit 27",
        croatianTitle: "Divlje životinje Kopačkog rita",
        englishTitle: "Wetland Wildlife & Bird Sanctuary",
        grammarTopic: "Genitive plural & prepositions (blizu rijeke, bez buke)",
      },
      {
        order: 28,
        title: "Unit 28",
        croatianTitle: "U tradicionalnoj kuhinji kod bake",
        englishTitle: "Grandma's Kitchen & Baking",
        grammarTopic: "Instrumental with s/sa for ingredients & household verbs",
      },
      {
        order: 29,
        title: "Unit 29",
        croatianTitle: "Riječna plovidba Dunavom i Dravom",
        englishTitle: "River Navigation & Life on Water",
        grammarTopic: "Instrumental means & accompaniment along the rivers",
      },
      {
        order: 30,
        title: "Unit 30",
        croatianTitle: "Velika tamburica i seoska proslava",
        englishTitle: "Folk Music, Costumes & Grand Festival",
        grammarTopic: "Genitive & Instrumental festival synthesis (s prijateljima)",
      },
    ],
  },
  7: {
    cefrBand: "A2.1",
    grammarFocus: [
      "Past tense (Perfekt)",
      "Spatial directions",
      "Storytelling phrases",
    ],
    dinnerTablePrompt:
      'Ask your child what they did today using the past tense: "Što si danas radio/radila?" ("Igrao sam..." / "Učila sam...").',
    units: [
      {
        order: 31,
        title: "Unit 31",
        croatianTitle: "Vrata dvorca",
        englishTitle: "The Castle Gates",
        grammarTopic: "Past tense (Perfekt) intro & spatial motion (kroz, prema)",
      },
      {
        order: 32,
        title: "Unit 32",
        croatianTitle: "Vitezovi i legende",
        englishTitle: "Knights & Legends",
        grammarTopic: "Perfekt storytelling with causal & time clauses (jer, dok)",
      },
      {
        order: 33,
        title: "Unit 33",
        croatianTitle: "Kroz dvorac: Lijevo i desno",
        englishTitle: "Directions & Castle Halls",
        grammarTopic: "Imperative directions (skreni lijevo/desno) & Dative/Locative",
      },
      {
        order: 34,
        title: "Unit 34",
        croatianTitle: "Drvene igračke i licitari",
        englishTitle: "UNESCO Folk Crafts",
        grammarTopic: "Perfekt with relative clauses (koji) & craft descriptions",
      },
      {
        order: 35,
        title: "Unit 35",
        croatianTitle: "Kraljevska gozba",
        englishTitle: "Past Tense Capstone & Banquet",
        grammarTopic: "Perfekt narrative capstone across Zagorje stories",
      },
    ],
  },
  8: {
    cefrBand: "A2.1",
    grammarFocus: [
      "Future tense (Futur I)",
      "Perfekt spiral retention",
      "Cause & discovery clauses",
    ],
    dinnerTablePrompt:
      'Share one plan for tomorrow using Croatian Futur I: "Sutra ćemo..." (Tomorrow we will...)!',
    units: [
      {
        order: 36,
        title: "Unit 36",
        croatianTitle: "Nikola Tesla i svjetlost",
        englishTitle: "The Spark of Invention",
        grammarTopic: "Future tense (Futur I: ću/ćeš/će) & Perfekt contrast",
      },
      {
        order: 37,
        title: "Unit 37",
        croatianTitle: "Noćno nebo i zvijezde",
        englishTitle: "The Night Sky & Stars",
        grammarTopic: "Futur I predictions with Genitive & Locative sky nouns",
      },
      {
        order: 38,
        title: "Unit 38",
        croatianTitle: "Zvjezdarnica i planeti",
        englishTitle: "The Observatory & Planets",
        grammarTopic: "Futur I with reflexive verbs (se) & past comparisons",
      },
      {
        order: 39,
        title: "Unit 39",
        croatianTitle: "Grom, munja i snaga prirode",
        englishTitle: "Thunder & Lightning",
        grammarTopic: "Cause & discovery clauses (jer) linking Perfekt and Futur I",
      },
      {
        order: 40,
        title: "Unit 40",
        croatianTitle: "Izumitelji budućnosti",
        englishTitle: "The Future of Inventions",
        grammarTopic: "Level 2 synthesis: Futur I, Conditional intro & Instrumental",
      },
    ],
  },
  9: {
    cefrBand: "A2.2",
    grammarFocus: [
      "Reflexive verbs (se)",
      "Perfekt + Futur I spiral",
      "Dative & Locative contrast",
    ],
    dinnerTablePrompt:
      'Ask what makes your child happy or proud using a reflexive verb: "Čemu se veseliš sutra?" (What are you looking forward to tomorrow?)',
    units: [
      {
        order: 41,
        title: "Unit 41",
        croatianTitle: "Sinjski vitezovi i konji",
        englishTitle: "The Knights & Noble Steeds",
        grammarTopic: "Perfekt & Futur I spiral with Locative & Genitive",
      },
      {
        order: 42,
        title: "Unit 42",
        croatianTitle: "Alka i koplje",
        englishTitle: "The Tournament & Ring Target",
        grammarTopic: "Dative & Instrumental tournament actions with jer/kada",
      },
      {
        order: 43,
        title: "Unit 43",
        croatianTitle: "Kanjon rijeke Cetine",
        englishTitle: "The Emerald Canyon & River",
        grammarTopic: "Reflexive verbs (se) & motion Accusative along the canyon",
      },
      {
        order: 44,
        title: "Unit 44",
        croatianTitle: "Stari mlin i kruh ispod peke",
        englishTitle: "Traditional Hearth & Watermill",
        grammarTopic: "Conditional polite phrases & Genitive kitchen traditions",
      },
      {
        order: 45,
        title: "Unit 45",
        croatianTitle: "Slavlje slavodobitnika",
        englishTitle: "The Champion's Celebration Capstone",
        grammarTopic: "Reflexive verbs, Dative & Locative celebration synthesis",
      },
    ],
  },
  10: {
    cefrBand: "A2.2",
    grammarFocus: [
      "Maritime motion Accusative vs static Locative",
      "Compound clauses (jer/ali/dok)",
    ],
    dinnerTablePrompt:
      'Build a two-part sentence together using "jer" (because) or "dok" (while) about your favorite family trip!',
    units: [
      {
        order: 46,
        title: "Unit 46",
        croatianTitle: "Luka Rijeka i brodovi",
        englishTitle: "Rijeka Port & Ships",
        grammarTopic: "Maritime motion Accusative vs static Locative in the port",
      },
      {
        order: 47,
        title: "Unit 47",
        croatianTitle: "Trsatska gradina i stube",
        englishTitle: "Trsat Castle & Historic Staircase",
        grammarTopic: "Compound & relative clauses (jer, koji) with Perfekt",
      },
      {
        order: 48,
        title: "Unit 48",
        croatianTitle: "Opatijska rivijera i kamelije",
        englishTitle: "Opatija Riviera & Camellias",
        grammarTopic: "Compound clauses with dok & Futur I coastal descriptions",
      },
      {
        order: 49,
        title: "Unit 49",
        croatianTitle: "Otok Krk i glagoljica",
        englishTitle: "Krk Island & Glagolitic Script",
        grammarTopic: "Locative island settings & relative clauses (koji) in Perfekt",
      },
      {
        order: 50,
        title: "Unit 50",
        croatianTitle: "Riječki karneval i Korzo",
        englishTitle: "Rijeka Carnival & Korzo Capstone",
        grammarTopic: "Multi-clause narrative (jer/ali/dok) across all tenses",
      },
    ],
  },
  11: {
    cefrBand: "A2.2",
    grammarFocus: [
      "Instrumental without prepositions",
      "Conditional I intro (bih/bi/bismo)",
      "Cultural narrative sentences",
    ],
    dinnerTablePrompt:
      'Ask a fun "what would you do" question with Conditional I: "Što bi volio svirati ili posjetiti u Varaždinu?"',
    units: [
      {
        order: 51,
        title: "Unit 51",
        croatianTitle: "Barokni Varaždin i glazba",
        englishTitle: "Baroque Varaždin & Music",
        grammarTopic: "Perfekt & Futur I cultural narratives in concert halls",
      },
      {
        order: 52,
        title: "Unit 52",
        croatianTitle: "Špancirfest i ulice",
        englishTitle: "Špancirfest Festival & Streets",
        grammarTopic: "Time clauses (kada) & past festival storytelling",
      },
      {
        order: 53,
        title: "Unit 53",
        croatianTitle: "Stari grad i anđeli",
        englishTitle: "Varaždin Old Town & Angels",
        grammarTopic: "Instrumental without prepositions (instrument/means) & dok",
      },
      {
        order: 54,
        title: "Unit 54",
        croatianTitle: "Rijeke Mura i Drava",
        englishTitle: "Mura & Drava Rivers",
        grammarTopic: "Conditional I intro (bih/bi/bismo) & Locative river scenes",
      },
      {
        order: 55,
        title: "Unit 55",
        croatianTitle: "Međimurski vinogradi i baština",
        englishTitle: "Međimurje Vineyards & Folk Heritage",
        grammarTopic: "Conditional I & Futur I heritage synthesis",
      },
    ],
  },
  12: {
    cefrBand: "A2.2",
    grammarFocus: [
      "All 7 Croatian cases in context",
      "Subordinate clauses (kada/koji)",
      "Level 3 Capstone synthesis",
    ],
    dinnerTablePrompt:
      'Celebrate reaching the summit! Ask your child to share their favorite Croatian word or sentence from all 12 Worlds.',
    units: [
      {
        order: 56,
        title: "Unit 56",
        croatianTitle: "Velebit i alpsko bilje",
        englishTitle: "Alpine Velebit Peaks & Endemic Flora",
        grammarTopic: "Motion Accusative, Instrumental & koji clauses in the mountains",
      },
      {
        order: 57,
        title: "Unit 57",
        croatianTitle: "Kanjoni Paklenice i penjanje",
        englishTitle: "Paklenica Canyons & Climbing",
        grammarTopic: "Genitive & Perfekt adventure storytelling",
      },
      {
        order: 58,
        title: "Unit 58",
        croatianTitle: "Utočište za medvjede u Kuterevu",
        englishTitle: "Kuterevo Bear Sanctuary & Forest Wildlife",
        grammarTopic: "Conditional I care phrases & causal clauses (jer)",
      },
      {
        order: 59,
        title: "Unit 59",
        croatianTitle: "Izvori Gacke i pastrve",
        englishTitle: "Gacka Crystal Springs & Trout River",
        grammarTopic: "Conditional I & relative clauses (koji) by the springs",
      },
      {
        order: 60,
        title: "Unit 60",
        croatianTitle: "Lička baština i gorštaci",
        englishTitle: "Lika Highlander Heritage Capstone",
        grammarTopic: "Level 3 Capstone: all 7 cases, reflexive verbs & dok clauses",
      },
    ],
  },
};

function parseRegionTheme(stageBadgeLabel: string, fallbackName: string): string {
  const parts = stageBadgeLabel.split("•");
  if (parts.length > 1) {
    const parsed = parts.slice(1).join("•").trim();
    if (parsed.length > 0) return parsed;
  }
  return fallbackName;
}

export const WORLDS_METADATA: readonly WorldMetadata[] = ALL_STAGES.map((stage) => {
  const curriculum = WORLD_CURRICULUM_EXTRAS[stage.stage];
  const [startUnit, endUnit] = stage.unitRange;
  return {
    id: stage.id,
    worldNumber: stage.stage,
    level: getLevelForUnitOrder(startUnit) as JourneyLevelId,
    stageName: stage.stageName,
    stageCroatianName: stage.stageCroatianName,
    stageBadgeLabel: stage.stageBadgeLabel,
    regionTheme: parseRegionTheme(stage.stageBadgeLabel, stage.stageName),
    accentEmoji: stage.accentEmoji,
    unitRange: stage.unitRange,
    unitRangeLabel: `U${startUnit}–U${endUnit}`,
    cefrBand: curriculum.cefrBand,
    grammarFocus: curriculum.grammarFocus,
    dinnerTablePrompt: curriculum.dinnerTablePrompt,
    units: curriculum.units,
    theme: stage,
  };
});

export type LessonRhythmStep = {
  step: number;
  name: string;
  subtitle: string;
  description: string;
  emoji: string;
};

export const FIVE_LESSON_RHYTHM: readonly LessonRhythmStep[] = [
  {
    step: 1,
    name: "See & Hear",
    subtitle: "Visual Discovery",
    description: "Illustrated flashcards paired with native Croatian audio.",
    emoji: "👀",
  },
  {
    step: 2,
    name: "Listen",
    subtitle: "Ear Training",
    description: "Audio-only listening comprehension without English hints.",
    emoji: "🎧",
  },
  {
    step: 3,
    name: "Build Sentences",
    subtitle: "Active Production",
    description: "Tap-tile Croatian sentence assembly and grammar drills.",
    emoji: "🧩",
  },
  {
    step: 4,
    name: "Spiral Review",
    subtitle: "Memory Reinforcement",
    description: "Spaced cross-world repetition of earlier words and cases.",
    emoji: "🔁",
  },
  {
    step: 5,
    name: "Super Izazov",
    subtitle: "Unit Trophy & +3 ❤️",
    description: "Mixed-mechanic capstone challenge that awards 3 bonus hearts.",
    emoji: "👑",
  },
];

export type WorldStatus = "completed" | "current" | "upcoming";

export type WorldProgressItem = {
  world: WorldMetadata;
  status: WorldStatus;
  completedUnitsInWorld: number;
  totalUnitsInWorld: number;
  progressPercent: number;
  href: string | null;
};

const MAX_UNIT_ORDER = 60;
const TOTAL_WORLDS = WORLDS_METADATA.length;

function clampUnitOrder(unitOrder: number): number {
  if (!Number.isFinite(unitOrder) || unitOrder <= 0) {
    return 1;
  }
  return Math.min(MAX_UNIT_ORDER, Math.max(1, Math.floor(unitOrder)));
}

export function getWorldsByLevel(): Array<{
  levelMeta: JourneyLevelMeta;
  worlds: WorldMetadata[];
}> {
  return JOURNEY_LEVELS.map((levelMeta) => ({
    levelMeta,
    worlds: WORLDS_METADATA.filter((world) => world.level === levelMeta.level),
  }));
}

export function getWorldForUnitOrder(unitOrder: number): WorldMetadata {
  const safeOrder = clampUnitOrder(unitOrder);
  const stageTheme = getStageThemeForUnit(safeOrder);
  return (
    WORLDS_METADATA.find((world) => world.worldNumber === stageTheme.stage) ??
    WORLDS_METADATA[0]
  );
}

export function getActiveWorldNumber(activeUnitOrder?: number | null): number {
  if (
    activeUnitOrder === null ||
    activeUnitOrder === undefined ||
    !Number.isFinite(activeUnitOrder) ||
    activeUnitOrder <= 0
  ) {
    return 1;
  }
  const safeOrder = clampUnitOrder(activeUnitOrder);
  return Math.min(TOTAL_WORLDS, Math.max(1, Math.ceil(safeOrder / 5)));
}

export function computeJourneyProgress(
  activeUnitOrder: number,
  completedUnitOrders?: number[]
): WorldProgressItem[] {
  const isBeyondCourse =
    Number.isFinite(activeUnitOrder) && Math.floor(activeUnitOrder) > MAX_UNIT_ORDER;
  const safeActiveUnit = clampUnitOrder(activeUnitOrder);
  const activeWorldNumber = getActiveWorldNumber(safeActiveUnit);

  const completedSet =
    completedUnitOrders !== undefined
      ? new Set(
          completedUnitOrders.filter(
            (order) => Number.isFinite(order) && order >= 1 && order <= MAX_UNIT_ORDER
          ).map((order) => Math.floor(order))
        )
      : null;

  return WORLDS_METADATA.map((world) => {
    const [startUnit, endUnit] = world.unitRange;
    const totalUnitsInWorld = endUnit - startUnit + 1;

    if (isBeyondCourse) {
      return {
        world,
        status: "completed",
        completedUnitsInWorld: totalUnitsInWorld,
        totalUnitsInWorld,
        progressPercent: 100,
        href: `/learn?level=${world.level}#unit-${startUnit}`,
      };
    }

    let completedUnitsInWorld = 0;
    let status: WorldStatus;

    if (completedSet !== null) {
      for (let u = startUnit; u <= endUnit; u++) {
        if (completedSet.has(u)) {
          completedUnitsInWorld++;
        }
      }

      if (completedUnitsInWorld >= totalUnitsInWorld || world.worldNumber < activeWorldNumber) {
        completedUnitsInWorld = totalUnitsInWorld;
        status = "completed";
      } else if (world.worldNumber === activeWorldNumber) {
        status = "current";
      } else {
        status = "upcoming";
      }
    } else {
      if (world.worldNumber < activeWorldNumber) {
        completedUnitsInWorld = totalUnitsInWorld;
        status = "completed";
      } else if (world.worldNumber === activeWorldNumber) {
        completedUnitsInWorld = Math.max(
          0,
          Math.min(totalUnitsInWorld, safeActiveUnit - startUnit)
        );
        status = "current";
      } else {
        completedUnitsInWorld = 0;
        status = "upcoming";
      }
    }

    const progressPercent = Math.round((completedUnitsInWorld / totalUnitsInWorld) * 100);
    const href =
      status === "upcoming" ? null : `/learn?level=${world.level}#unit-${startUnit}`;

    return {
      world,
      status,
      completedUnitsInWorld,
      totalUnitsInWorld,
      progressPercent,
      href,
    };
  });
}
