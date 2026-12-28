import { FACES, GOALS, LOOKS, STAMPS, THEMES, TRADES, type FaceName, type Goal, type LookName, type StampName, type Theme, type ThemeName, type TradeName } from "@/content/stamp-cards";

/** A card someone has designed on /stamps. This is also what the waitlist stores. */
export type CardDesign = {
  trade: TradeName;
  /** One of ours, or their own brand colour as #rrggbb. */
  colour: ThemeName | `#${string}`;
  look: LookName;
  face: FaceName;
  stamp: StampName;
  goal: Goal;
  name: string;
  reward: string;
  /** Small JPEGs as data URLs, already shrunk in the browser (src/lib/shrink-image.ts). */
  logo?: string;
  photo?: string;
};

export const NAME_MAX = 22;
export const REWARD_MAX = 28;
export const LOGO_MAX = 80_000;
export const PHOTO_MAX = 250_000;

/** The finished card a trade starts from. */
export function startingDesign(trade: TradeName): CardDesign {
  const t = TRADES[trade];
  return { trade, colour: t.theme, look: "art", face: t.face, stamp: t.stamp, goal: t.goal, name: t.business, reward: t.rewards[0] };
}

const has = <T extends object>(set: T, key: unknown): key is keyof T => typeof key === "string" && Object.hasOwn(set, key);

/** A design from outside (the form's JSON, or a link), or null if any of it isn't one the designer can make. */
export function parseDesign(value: unknown): CardDesign | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  // Cutting to length can halve an emoji, and Postgres refuses half of one.
  const words = (x: unknown, max: number) => (typeof x === "string" ? x.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max).replace(/\p{Surrogate}/gu, "") : "");
  const picture = (x: unknown, max: number) => (typeof x === "string" && x.length <= max && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(x) ? x : undefined);
  const stamp = STAMPS.find((s) => s === v.stamp);
  const goal = GOALS.find((g) => g === v.goal);
  const colour = has(THEMES, v.colour) ? v.colour : typeof v.colour === "string" && /^#[0-9a-f]{6}$/i.test(v.colour) ? (v.colour as `#${string}`) : null;
  if (!has(TRADES, v.trade) || !has(LOOKS, v.look) || !has(FACES, v.face) || !stamp || !goal || !colour) return null;
  const logo = picture(v.logo, LOGO_MAX);
  const photo = picture(v.photo, PHOTO_MAX);
  return {
    trade: v.trade, colour, look: v.look, face: v.face, stamp, goal,
    name: words(v.name, NAME_MAX),
    reward: words(v.reward, REWARD_MAX),
    ...(logo && { logo }),
    ...(photo && { photo }),
  };
}

/** The design in a line, for the owner's email and list. */
export function describeDesign(d: CardDesign): string {
  return [
    TRADES[d.trade].label,
    d.name && `“${d.name}”`,
    `${d.goal} visits for ${d.reward ? `“${d.reward}”` : "a reward"}`,
    `${d.colour.startsWith("#") ? `own colour ${d.colour}` : d.colour}, ${d.look === "photo" ? "photo" : LOOKS[d.look].toLowerCase()} background, ${d.stamp} stamp`,
    d.logo && "own logo",
    d.photo && "photo added",
  ]
    .filter(Boolean)
    .join(" · ");
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, amount: number) =>
  `#${channels(a).map((c, i) => Math.round(c + (channels(b)[i] - c) * amount).toString(16).padStart(2, "0")).join("")}`;

/** WCAG relative luminance. */
function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Any colour works as a card: the writing goes white or black, whichever reads better on it (4.5:1 or more). */
export function themeOf(colour: CardDesign["colour"]): Theme {
  if (!colour.startsWith("#")) return THEMES[colour as ThemeName];
  const light = luminance(colour) > 0.18;
  return light
    ? { body: colour, ink: "#000000", band: mix(colour, "#000000", 0.14), first: mix(colour, "#000000", 0.5), second: mix(colour, "#ffffff", 0.75) }
    : { body: colour, ink: "#ffffff", band: mix(colour, "#000000", 0.28), first: mix(colour, "#ffffff", 0.6), second: "#ffd9a0" };
}
