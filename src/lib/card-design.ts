import { FACES, GOAL, LOOKS, STAMPS, THEMES, TRADES, type FaceName, type LookName, type StampName, type Theme, type ThemeName, type TradeName } from "@/content/stamp-cards";

/**
 * A card someone has designed on /stamps. This is also what the waitlist stores,
 * and the app (kikai-loyalty-card) reads the same shape: change both together.
 */
export type CardDesign = {
  trade: TradeName;
  /** One of ours, or their own brand colour as #rrggbb. */
  colour: ThemeName | `#${string}`;
  look: LookName;
  face: FaceName;
  stamp: StampName;
  goal: number;
  name: string;
  reward: string;
  /** The writing on the card. Left out, it's whichever reads best on the colour. */
  text?: "light" | "dark" | `#${string}`;
  /** Small pictures as data URLs, already shrunk in the browser (src/lib/shrink-image.ts). */
  logo?: string;
  logoAt?: LogoAt;
  /** The logo is the stamp too. */
  logoStamp?: true;
  photo?: string;
  photoAt?: PhotoAt;
};

/** Where the logo sits in its circle: moved by a share of the circle, and how big. `back` is the circle behind it. */
export type LogoAt = { x: number; y: number; zoom: number; back: `#${string}` };
/** Which part of the picture shows, as CSS would place it, and how much it's darkened. `shape` is its width over its height. */
export type PhotoAt = { x: number; y: number; zoom: number; dark: number; shape: number };

/** How pictures sat before they could be moved. */
export const LOGO_AT: LogoAt = { x: 0, y: 0, zoom: 1, back: "#ffffff" };
export const PHOTO_AT: PhotoAt = { x: 50, y: 50, zoom: 1, dark: 30, shape: 750 / 288 };
/** How far each can go: [least, most]. */
export const LOGO_RANGE = { x: [-60, 60], y: [-60, 60], zoom: [0.4, 3] } as const;
export const PHOTO_RANGE = { x: [0, 100], y: [0, 100], zoom: [1, 3], dark: [0, 70], shape: [0.2, 6] } as const;

export const NAME_MAX = 22;
export const REWARD_MAX = 28;
export const LOGO_MAX = 80_000;
export const PHOTO_MAX = 250_000;

/** The finished card a trade starts from. */
export function startingDesign(trade: TradeName): CardDesign {
  const t = TRADES[trade];
  return { trade, colour: t.theme, look: "art", face: t.face, stamp: t.stamp, goal: GOAL.first, name: t.business, reward: t.rewards[0] };
}

const has = <T extends object>(set: T, key: unknown): key is keyof T => typeof key === "string" && Object.hasOwn(set, key);

/** A design from outside (the form's JSON, or a link), or null if any of it isn't one the designer can make. */
export function parseDesign(value: unknown): CardDesign | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  // Cutting to length can halve an emoji, and Postgres refuses half of one.
  const words = (x: unknown, max: number) => (typeof x === "string" ? x.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max).replace(/\p{Surrogate}/gu, "") : "");
  const picture = (x: unknown, max: number) => (typeof x === "string" && x.length <= max && /^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(x) ? x : undefined);
  const stamp = STAMPS.find((s) => s === v.stamp);
  const goal = Number.isInteger(v.goal) && Number(v.goal) >= GOAL.least && Number(v.goal) <= GOAL.most ? Number(v.goal) : null;
  const colour = has(THEMES, v.colour) ? v.colour : isHex(v.colour) ? v.colour : null;
  if (!has(TRADES, v.trade) || !has(LOOKS, v.look) || !has(FACES, v.face) || !stamp || !goal || !colour) return null;
  const logo = picture(v.logo, LOGO_MAX);
  const photo = picture(v.photo, PHOTO_MAX);
  const text = v.text === "light" || v.text === "dark" || isHex(v.text) ? v.text : undefined;
  const logoAt = v.logoAt as Record<string, unknown> | undefined;
  return {
    trade: v.trade, colour, look: v.look, face: v.face, stamp, goal,
    name: words(v.name, NAME_MAX),
    reward: words(v.reward, REWARD_MAX),
    ...(text && { text }),
    ...(logo && { logo }),
    ...(logo && logoAt && { logoAt: { ...within(logoAt, LOGO_RANGE, LOGO_AT), back: isHex(logoAt.back) ? logoAt.back : LOGO_AT.back } }),
    ...(logo && v.logoStamp === true && { logoStamp: true }),
    ...(photo && { photo }),
    ...(photo && v.photoAt !== undefined && { photoAt: within(v.photoAt, PHOTO_RANGE, PHOTO_AT) }),
  };
}

const isHex = (v: unknown): v is `#${string}` => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);

/** Numbers kept inside their range, and the usual one for any that isn't a number. */
function within<K extends string>(value: unknown, range: Record<K, readonly [number, number]>, usual: Record<NoInfer<K>, number>): Record<K, number> {
  const given = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(
    Object.entries<readonly [number, number]>(range).map(([key, [least, most]]) => {
      const n = given[key];
      // Rounded so dragging doesn't store a dozen decimals.
      return [key, typeof n === "number" && Number.isFinite(n) ? +Math.min(most, Math.max(least, n)).toFixed(3) : usual[key as K]];
    }),
  ) as Record<K, number>;
}

/** The design in a line, for the owner's email and list. */
export function describeDesign(d: CardDesign): string {
  return [
    TRADES[d.trade].label,
    d.name && `“${d.name}”`,
    `${d.goal} visits for ${d.reward ? `“${d.reward}”` : "a reward"}`,
    `${d.colour.startsWith("#") ? `own colour ${d.colour}` : d.colour}, ${d.look === "photo" ? "own" : LOOKS[d.look].toLowerCase()} background, ${FACES[d.face].label.toLowerCase()} lettering, ${d.logoStamp ? "own icon as the" : d.stamp} stamp`,
    d.logo && !d.logoStamp && "own icon",
    d.photo && "picture added",
  ]
    .filter(Boolean)
    .join(" · ");
}

/** "Free coffee" reads as "free coffee" mid-sentence; "VIP day" keeps its capitals. */
export const midSentence = (reward: string) => (/^([A-Z][a-z]|[AI] )/.test(reward) ? reward[0].toLowerCase() + reward.slice(1) : reward);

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

/** The colour of the writing on a card. */
export function inkOf({ text, colour }: Pick<CardDesign, "text" | "colour">): string {
  if (!text) return themeOf(colour).ink;
  return text === "light" ? "#ffffff" : text === "dark" ? "#191a17" : text;
}

/** Whether the writing stands out enough to read: 4.5:1, as WCAG asks. */
export function readable(design: Pick<CardDesign, "text" | "colour">): boolean {
  const [dark, light] = [inkOf(design), themeOf(design.colour).body].map(luminance).sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05) >= 4.5;
}

/** Where a picture goes to fill a frame, given the part of it they chose. The frame cuts off the rest. */
export function photoBox({ x, y, zoom, shape }: PhotoAt, width: number, height: number) {
  const w = Math.max(width, height * shape) * zoom;
  const h = w / shape;
  return { x: ((width - w) * x) / 100, y: ((height - h) * y) / 100, width: w, height: h };
}
