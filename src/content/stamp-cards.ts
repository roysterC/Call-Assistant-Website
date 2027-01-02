import type { StampIconName } from "@/components/stamps/stamp-icons";

/**
 * What a stamp card can be made of, for the designer on /stamps. The colours
 * here belong to the customer's own card, so they are data rather than site
 * tokens and don't change in dark mode. Designs are stored by these names, and
 * the app (kikai-loyalty-card) uses the same ones, so never rename or remove one.
 */

/** Card, writing on it, picture band, and the picture's two colours. */
export type Theme = { body: string; ink: string; band: string; first: string; second: string };

const theme = (body: string, ink: string, band: string, first: string, second: string): Theme => ({ body, ink, band, first, second });

export const THEMES = {
  raspberry: theme("#b3264f", "#ffffff", "#8e1739", "#f7a9b9", "#ffd9a0"),
  violet: theme("#4a2378", "#ffffff", "#33145a", "#cdb4e6", "#ff9ec2"),
  cobalt: theme("#1b3a8c", "#ffffff", "#122a6b", "#9dc0ff", "#ffb84d"),
  teal: theme("#0f5e56", "#ffffff", "#0a443e", "#8fd8c4", "#ffe08a"),
  olive: theme("#3f4a26", "#ffffff", "#2c351a", "#c8d49a", "#f2b8a0"),
  ink: theme("#1c1a1e", "#ffffff", "#2b272f", "#e0485a", "#e9dcc6"),
  blossom: theme("#fbdbe1", "#3b0f1e", "#f39db0", "#b3264f", "#ffffff"),
  lilac: theme("#dccbf0", "#2a1742", "#bf9fe0", "#5b2a86", "#fff3c4"),
  mint: theme("#cfe8dc", "#123b33", "#9fd0bd", "#0f5e56", "#fffdf5"),
  sunshine: theme("#ffcf4a", "#2a1d00", "#f5a800", "#b3264f", "#fff6d8"),
  sky: theme("#cfe0fb", "#10245a", "#97b9f2", "#1b3a8c", "#ffffff"),
  clay: theme("#a9431f", "#ffffff", "#86310f", "#ffc79e", "#ffe9c9"),
};

/** The lettering for the business's name. Fonts are loaded in src/components/stamps/fonts.ts; `scale` evens out their widths. */
export const FACES = {
  plain: { label: "Modern", font: "var(--font-geist-sans)", weight: 600, tracking: "-0.02em", scale: 1 },
  classic: { label: "Classic", font: "var(--font-classic)", weight: 600, tracking: "-0.01em", scale: 1 },
  soft: { label: "Soft", font: "var(--font-soft)", weight: 700, tracking: "-0.02em", scale: 1.04 },
  fine: { label: "Elegant", font: "var(--font-fine)", weight: 400, tracking: "0.03em", scale: 1.18 },
  rounded: { label: "Rounded", font: "var(--font-rounded)", weight: 600, tracking: "0", scale: 1.04 },
  grotesk: { label: "Grotesk", font: "var(--font-grotesk)", weight: 700, tracking: "-0.03em", scale: 1.04 },
  typewriter: { label: "Typewriter", font: "var(--font-typewriter)", weight: 400, tracking: "-0.02em", scale: 0.96 },
  handwritten: { label: "Handwritten", font: "var(--font-handwritten)", weight: 700, tracking: "0", scale: 1.34 },
  geometric: { label: "Geometric", font: "var(--font-geometric)", weight: 600, tracking: "-0.01em", scale: 1.08 },
  luxury: { label: "Luxury", font: "var(--font-luxury)", weight: 600, tracking: "0.02em", scale: 0.94 },
  wide: { label: "Statement", font: "var(--font-wide)", weight: 600, tracking: "-0.04em", scale: 0.82 },
  tall: { label: "Bold", font: "var(--font-tall)", weight: 400, tracking: "0.02em", scale: 1.05 },
  chunky: { label: "Retro", font: "var(--font-chunky)", weight: 400, tracking: "-0.01em", scale: 1.02 },
  script: { label: "Script", font: "var(--font-script)", weight: 400, tracking: "0", scale: 0.98 },
};

/** What's behind the stamps. */
export const LOOKS = { art: "Artwork", icons: "Icon pattern", photo: "Your picture", plain: "Plain" };

/** How many stamps can fill a card, and what a new one starts at. */
export const GOAL = { least: 3, most: 20, first: 8 };

/** Every icon that can be a stamp. */
export const STAMPS = [
  "scissors", "dryer", "spray", "polish", "brush", "lash", "eye", "lotus", "leaf", "drop", "sun", "needle", "pen", "paw", "bone", "dog",
  "barbell", "bolt", "tulip", "flower", "cup", "bean", "cookie", "car", "star", "sparkle", "heart", "crown", "diamond", "hand",
] as const satisfies StampIconName[];

export type ThemeName = keyof typeof THEMES;
export type FaceName = keyof typeof FACES;
export type LookName = keyof typeof LOOKS;
export type StampName = (typeof STAMPS)[number];

type Trade = {
  label: string;
  /** Stands for the trade itself, where an owner picks theirs. */
  sign: StampName;
  /** Made up, like the customer. */
  business: string;
  customer: string;
  /** What a new card starts as. */
  theme: ThemeName;
  face: FaceName;
  stamp: StampName;
  /** Rewards to suggest. A new card starts with the first. */
  rewards: [string, string, string];
  /** For the icon pattern, and offered first as stamps. */
  icons: [StampName, StampName, StampName, StampName];
  /** Stamps already on the example card. */
  filled: number;
};

const trades = {
  hair: {
    label: "Hair", sign: "dryer", business: "Willow & Co", customer: "Priya", theme: "raspberry", face: "chunky", stamp: "scissors", filled: 5,
    rewards: ["Free blow dry", "Free treatment", "20% off a cut"], icons: ["scissors", "dryer", "spray", "sparkle"],
  },
  barber: {
    label: "Barber", sign: "scissors", business: "Harlow Barbers", customer: "Tom", theme: "ink", face: "tall", stamp: "scissors", filled: 6,
    rewards: ["Free beard trim", "Free cut", "Free hot towel shave"], icons: ["scissors", "bolt", "crown", "diamond"],
  },
  nails: {
    label: "Nails", sign: "polish", business: "Little Tip", customer: "Megan", theme: "violet", face: "wide", stamp: "polish", filled: 7,
    rewards: ["Free gel set", "Free nail art", "Free soak-off"], icons: ["polish", "heart", "diamond", "brush"],
  },
  lashes: {
    label: "Brows and lashes", sign: "lash", business: "Arch & Lash", customer: "Aisha", theme: "lilac", face: "fine", stamp: "lash", filled: 4,
    rewards: ["Free brow tint", "Free lash lift", "Half-price infills"], icons: ["lash", "eye", "sparkle", "star"],
  },
  spa: {
    label: "Spa", sign: "lotus", business: "The Stillroom", customer: "Helen", theme: "teal", face: "fine", stamp: "lotus", filled: 3,
    rewards: ["Free back massage", "Free mini facial", "30 minutes free"], icons: ["lotus", "leaf", "drop", "sun"],
  },
  skin: {
    label: "Skin clinic", sign: "drop", business: "Dew Clinic", customer: "Chloe", theme: "mint", face: "plain", stamp: "drop", filled: 2,
    rewards: ["Free LED session", "Half-price peel", "Free skin check"], icons: ["drop", "sparkle", "leaf", "sun"],
  },
  tattoo: {
    label: "Tattoo", sign: "needle", business: "Blackbird Ink", customer: "Jude", theme: "clay", face: "tall", stamp: "needle", filled: 4,
    rewards: ["£40 off a sitting", "Free touch-up", "Free small piece"], icons: ["needle", "star", "heart", "pen"],
  },
  dogs: {
    label: "Dog grooming", sign: "paw", business: "Wet Nose", customer: "Biscuit", theme: "sky", face: "chunky", stamp: "paw", filled: 6,
    rewards: ["Free nail clip", "Free groom", "Free teeth clean"], icons: ["paw", "bone", "dog", "heart"],
  },
  fitness: {
    label: "Fitness", sign: "barbell", business: "Lift House", customer: "Sam", theme: "cobalt", face: "tall", stamp: "barbell", filled: 4,
    rewards: ["Free class", "Bring a friend free", "Free PT session"], icons: ["barbell", "bolt", "heart", "star"],
  },
  flowers: {
    label: "Florist", sign: "tulip", business: "Posy Lane", customer: "Ravi", theme: "blossom", face: "chunky", stamp: "tulip", filled: 5,
    rewards: ["Free bunch", "Free wrap and card", "20% off"], icons: ["tulip", "flower", "leaf", "heart"],
  },
  cafe: {
    label: "Café", sign: "cup", business: "Corner Cup", customer: "Leo", theme: "olive", face: "wide", stamp: "cup", filled: 5,
    rewards: ["Free coffee", "Free pastry", "Free extra shot"], icons: ["cup", "bean", "cookie", "heart"],
  },
  cars: {
    label: "Car wash", sign: "car", business: "Gleam", customer: "Nadia", theme: "sunshine", face: "wide", stamp: "car", filled: 1,
    rewards: ["Free full wash", "Free wax", "Free interior clean"], icons: ["car", "drop", "sparkle", "spray"],
  },
  other: {
    label: "Something else", sign: "sparkle", business: "Your business", customer: "Alex", theme: "teal", face: "plain", stamp: "star", filled: 5,
    rewards: ["A free treat", "20% off", "Something on us"], icons: ["star", "heart", "sparkle", "sun"],
  },
} satisfies Record<string, Trade>;

export type TradeName = keyof typeof trades;
export const TRADES: Record<TradeName, Trade> = trades;
