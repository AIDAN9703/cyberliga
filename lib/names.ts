import { pick, type RNG } from "./rng";
import type { NationSeed } from "./nations";

type Lang = NationSeed["lang"];

const GIVEN: Record<Lang, string[]> = {
  solar: ["Rael", "Caspian", "Soren", "Ardan", "Helio", "Cyrus", "Dario", "Eron", "Sol", "Tavi"],
  nordic: ["Bjorn", "Erik", "Lars", "Sven", "Tor", "Halden", "Ivar", "Magnus", "Odin", "Frej"],
  latin: ["Mateo", "Luca", "Renzo", "Dante", "Enzo", "Salvo", "Nico", "Vito", "Marco", "Aldo"],
  slavic: ["Vlad", "Milos", "Dragan", "Boris", "Anton", "Yuri", "Kazi", "Stipe", "Radek", "Nemanja"],
  coastal: ["Kai", "Reef", "Marlo", "Coral", "Finn", "Tide", "Selo", "Pax", "Marin", "Delmar"],
  highland: ["Bram", "Corwin", "Aodh", "Tarran", "Finlo", "Garr", "Eamon", "Kade", "Rorik", "Brennan"],
};

const SURNAME: Record<Lang, string[]> = {
  solar: ["Vael", "Solano", "Ferro", "Ardent", "Mireval", "Caldera", "Sandoval", "Aurelio", "Pyre", "Lumen"],
  nordic: ["Holm", "Stride", "Frostgard", "Vinter", "Bjornsen", "Halberg", "Kjell", "Norsk", "Ulfsson", "Dahl"],
  latin: ["Marchetti", "Valverde", "Rosso", "Bellanti", "Castellan", "Romano", "Verdi", "Salvatori", "Lucano", "Moret"],
  slavic: ["Kovac", "Drazic", "Belov", "Markovic", "Petrov", "Volkov", "Stanic", "Radic", "Mraz", "Zoric"],
  coastal: ["Saltmere", "Delgado", "Costa", "Marrow", "Brightwater", "Sealan", "Marisol", "Hale", "Calder", "Reyne"],
  highland: ["Carrock", "Glenmar", "Ironwood", "Storrick", "Calloway", "Brackin", "Dunmore", "Fellgard", "Vance", "Kerrin"],
};

const NICK = [
  "The Cannon", "El Tornado", "Ghost", "The Wall", "Lightning", "The Maestro", "Iceman",
  "The Fox", "Hurricane", "The Surgeon", "Bullet", "The Oracle", "Thunderboot", "Shadow",
  "The Magician", "Voltage", "The Hammer", "Sniper", "The Wizard", "Comet",
];

export function makeName(rng: RNG, lang: Lang): string {
  return `${pick(rng, GIVEN[lang])} ${pick(rng, SURNAME[lang])}`;
}

export function maybeNickname(rng: RNG): string | null {
  return rng() < 0.32 ? pick(rng, NICK) : null;
}

// ── lore fragments ──

export const PERSONALITIES = [
  "ice-cold under pressure",
  "a hot-headed firework",
  "a quiet leader who lets football talk",
  "a flamboyant showman who lives for the crowd",
  "a ruthless competitor allergic to losing",
  "a cerebral tactician on the pitch",
  "a fan favourite with a heart of gold",
  "a brooding loner with a point to prove",
  "an unshakeable optimist",
  "a fierce protector of his teammates",
];

export const TRAITS = [
  "clutch", "playmaker", "aerial threat", "set-piece specialist", "engine",
  "wall", "dribble king", "long-shot menace", "captain material", "wonderkid",
  "iron stamina", "press resistant", "two-footed", "fearless tackler", "vision",
];

export const BACKSTORY_TEMPLATES = [
  (n: string, t: string) => `${n} grew up kicking a ball against the walls of ${t}, dreaming of one thing.`,
  (n: string, t: string) => `Discovered in a back-alley tournament, ${n} now carries the hopes of all ${t}.`,
  (n: string, t: string) => `Once told he was too small to make it, ${n} silenced every doubter in ${t}.`,
  (n: string, t: string) => `A prodigy from the academy, ${n} is the crown jewel of ${t}.`,
  (n: string, t: string) => `${n} rose from the lower leagues to become a cult hero of ${t}.`,
  (n: string, t: string) => `They say ${n} hasn't missed a sunrise training session since arriving in ${t}.`,
];

export const ARC_BEATS = [
  "chasing a maiden title",
  "haunted by last season's final",
  "in the form of his life",
  "fighting to win back the captaincy",
  "weighing a shock transfer",
  "out to prove the critics wrong",
  "carrying a nation on his back",
  "one goal from a club record",
];

export const TEAM_ARCS = [
  "manager under quiet pressure after a slow start",
  "a golden generation hunting their first trophy",
  "rebuilding around a teenage sensation",
  "desperate to end a decade without silverware",
  "favourites carrying the weight of expectation",
  "dark horses nobody saw coming",
];
