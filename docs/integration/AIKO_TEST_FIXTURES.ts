// HUMAN DESIGN MAPA — Testovací fixtures pro AIKO SOUL ENGINE
// Read-only, bez osobních údajů. Symbolická data pouze.

export const HD_TYPES_FIXTURE = [
  {
    key: "generator",
    nameCs: "Generátor",
    nameEn: "Generator",
    strategy: "Reagovat",
    signature: "Uspokojení",
    notSelfTheme: "Frustrace",
  },
  {
    key: "manifesting-generator",
    nameCs: "Manifestující Generátor",
    nameEn: "Manifesting Generator",
    strategy: "Reagovat a informovat",
    signature: "Klid",
    notSelfTheme: "Hněv",
  },
  {
    key: "projector",
    nameCs: "Projektor",
    nameEn: "Projector",
    strategy: "Čekat na pozvání",
    signature: "Úspěch",
    notSelfTheme: "Hořkost",
  },
  {
    key: "manifestor",
    nameCs: "Manifestor",
    nameEn: "Manifestor",
    strategy: "Informovat a iniciovat",
    signature: "Mír",
    notSelfTheme: "Zlost",
  },
  {
    key: "reflector",
    nameCs: "Reflektor",
    nameEn: "Reflector",
    strategy: "Čekat na lunární cyklus",
    signature: "Div",
    notSelfTheme: "Zklamání",
  },
] as const;

export const HD_PROFILES_FIXTURE = [
  { line1: 1, line2: 3, nameCs: "1/3 - Badatel", nameEn: "1/3 - Investigator" },
  { line1: 1, line2: 4, nameCs: "1/4 - Badatel-Objevitel", nameEn: "1/4 - Investigator-Opportunist" },
  { line1: 2, line2: 4, nameCs: "2/4 - Poustevník-Objevitel", nameEn: "2/4 - Hermit-Opportunist" },
  { line1: 2, line2: 5, nameCs: "2/5 - Poustevník-Heretik", nameEn: "2/5 - Hermit-Heretic" },
  { line1: 3, line2: 5, nameCs: "3/5 - Badatel-Heretik", nameEn: "3/5 - Investigator-Heretic" },
  { line1: 3, line2: 6, nameCs: "3/6 - Badatel-Role Model", nameEn: "3/6 - Investigator-Role Model" },
  { line1: 4, line2: 6, nameCs: "4/6 - Objevitel-Role Model", nameEn: "4/6 - Opportunist-Role Model" },
  { line1: 4, line2: 1, nameCs: "4/1 - Objevitel-Badatel", nameEn: "4/1 - Opportunist-Investigator" },
  { line1: 5, line2: 1, nameCs: "5/1 - Heretik-Badatel", nameEn: "5/1 - Heretic-Investigator" },
  { line1: 5, line2: 2, nameCs: "5/2 - Heretik-Poustevník", nameEn: "5/2 - Heretic-Hermit" },
  { line1: 6, line2: 2, nameCs: "6/2 - Role Model-Poustevník", nameEn: "6/2 - Role Model-Hermit" },
  { line1: 6, line2: 3, nameCs: "6/3 - Role Model-Badatel", nameEn: "6/3 - Role Model-Investigator" },
] as const;

export const HD_AUTHORITIES_FIXTURE = [
  { key: "sacral", nameCs: "Sakrální", nameEn: "Sacral" },
  { key: "emotional", nameCs: "Emocionální", nameEn: "Emotional" },
  { key: "self-projected", nameCs: "Sebe-projektovaná", nameEn: "Self-Projected" },
  { key: "mental-projected", nameCs: "Mentální projektované", nameEn: "Mental-Projected" },
  { key: "intuition", nameCs: "Intuice", nameEn: "Intuition" },
  { key: "lunar", nameCs: "Měsíční cykly", nameEn: "Lunar Cycles" },
  { key: "ego", nameCs: "Ego / Sebe-vědomí", nameEn: "Ego / Self" },
] as const;

export const HD_DAILY_TRANSIT_FIXTURE = {
  date: "2026-12-14",
  planets: {
    Sun: { gate: 17, line: 3 },
    Moon: { gate: 58, line: 1 },
    Mercury: { gate: 7, line: 4 },
    Venus: { gate: 13, line: 2 },
    Mars: { gate: 21, line: 5 },
    Jupiter: { gate: 42, line: 3 },
    Saturn: { gate: 22, line: 1 },
    Uranus: { gate: 7, line: 1 },
    Neptune: { gate: 23, line: 4 },
    Pluto: { gate: 47, line: 2 },
    NorthNode: { gate: 11, line: 5 },
    SouthNode: { gate: 59, line: 6 },
  },
  activatedNatalGates: [17, 7, 42],
  completedChannels: [{ gate1: 7, gate2: 31 }],
  reinforcedGates: [17],
} as const;

export const HD_AI_CONTEXT_FIXTURE = {
  type: "generator",
  profile: "3/5",
  authority: "sacral",
  definition: "single",
  strategy: "Reagovat",
  incarnationCross: { name: "Kříž zónové logiky" },
  definedCenters: ["Sakrální centrum", "Hlavní centrum"],
  channels: [{ gate1: 7, gate2: 31 }, { gate1: 17, gate2: 62 }],
  activatedGates: [7, 17, 31, 62],
  birthInfo: { date: "1985-06-15", time: "14:30", place: "Praha" },
  transitAnalysis: {
    activatedNatalGates: ["Brána 17 - Slunce aktivuje vaši natální bránu"],
    completedChannels: ["Kanál 7-31 - tranzit doplňuje vaši natální bránu"],
    reinforcedGates: ["Brána 17 (Slunce)"],
  },
} as const;
