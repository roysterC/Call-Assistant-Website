import type { LookName, StampName, Theme, TradeName } from "@/content/stamp-cards";
import { TRADES } from "@/content/stamp-cards";
import type { CardDesign } from "@/lib/card-design";
import type { StampIconName } from "./stamp-icons";

/**
 * The pictures on the cards, in the shape Apple's wallet gives a store card:
 * one wide band, 375 by 144. Each is a list of shapes, painted in order.
 */
export type Shape = { fill?: string; stroke?: string; width?: number; opacity?: number; transform?: string } & (
  | { d: string }
  | { icon: StampIconName; x: number; y: number; size: number; turn?: number }
  /** The shop's own logo, in a circle. */
  | { logo: true; x: number; y: number; r: number }
);

const f = (v: number) => +v.toFixed(1);
const circle = (x: number, y: number, r: number) => `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const fill = (d: string, colour: string, opacity = 1, transform?: string): Shape => ({ d, fill: colour, opacity, transform });
const line = (d: string, colour: string, width: number, opacity = 1, transform?: string): Shape => ({ d, stroke: colour, width, opacity, transform });
const icon = (name: StampIconName, x: number, y: number, size: number, colour: string, opacity = 1, turn = 0): Shape => ({ icon: name, x: f(x), y: f(y), size: f(size), fill: colour, opacity, turn });
const times = <T,>(length: number, make: (i: number) => T) => Array.from({ length }, (_, i) => make(i));

const WHITE = "#ffffff";

const ARTWORK: Record<TradeName, (t: Theme) => Shape[]> = {
  // Waves of hair.
  hair: ({ body, first, second }) =>
    times(11, (i) => {
      const y = i * 17 - 14;
      return line(`M-10 ${y}C60 ${y - 46} 110 ${y + 52} 190 ${y + 4}S320 ${y - 44} 390 ${y + 14}`, [first, body, second, body, first, body][i % 6], i % 2 ? 9 : 6, i % 2 ? 1 : 0.9);
    }),
  // A barber's pole.
  barber: ({ first, second }) => times(12, (i) => fill(`M${i * 40 - 70} 150l60 -156h${i % 2 ? 12 : 20}l-60 156Z`, i % 2 ? second : first)),
  // Painted nails.
  nails: ({ body, first, second }) =>
    times(22, (i) => {
      const row = i < 11 ? 0 : 1;
      const x = (i % 11) * 37 - 8 + row * 18;
      const y = row ? 78 : -8;
      return fill(`M${x} ${y + 74}V${y + 26}a14 20 0 0 1 28 0V${y + 74}Z`, [first, second, body, first][(i + row) % 4], 0.92);
    }),
  // Closed eyes.
  lashes: ({ first, second }) =>
    times(15, (i) => {
      const row = Math.floor(i / 5);
      const x = (i % 5) * 80 + (row % 2 ? -8 : 32);
      const y = row * 50 + 8;
      const colour = i % 2 ? second : first;
      return [line(`M${x - 30} ${y}Q${x} ${y + 26} ${x + 30} ${y}`, colour, 4), line(`M${x - 22} ${y + 8}l-7 10M${x - 9} ${y + 13}l-3 13M${x + 9} ${y + 13}l3 13M${x + 22} ${y + 8}l7 10`, colour, 3)];
    }).flat(),
  // Ripples on water.
  spa: ({ first, second }) =>
    ([[70, 150, first], [310, -6, second]] as const).flatMap(([x, y, colour]) => [150, 128, 106, 84, 62, 40, 18].map((r, i) => line(circle(x, y, r), colour, i % 2 ? 5 : 10, i % 2 ? 0.85 : 0.4))),
  // Dewdrops.
  skin: ({ first, second }) =>
    (
      [
        [20, 20, 54, second, 0.8], [110, 130, 62, first, 0.28], [196, 20, 46, second, 0.65], [270, 118, 70, second, 0.8], [350, 24, 50, first, 0.3],
        [70, 74, 12, WHITE, 0.9], [238, 60, 9, WHITE, 0.9], [330, 92, 14, WHITE, 0.9], [160, 88, 7, WHITE, 0.9],
      ] as const
    ).map(([x, y, r, colour, opacity]) => fill(circle(x, y, r), colour, opacity)),
  // A flash sheet.
  tattoo: ({ first, second }) =>
    times(24, (i) => {
      const row = Math.floor(i / 8);
      return icon((["star", "heart", "pen", "diamond"] as const)[(i + row) % 4], (i % 8) * 52 + (row % 2) * 26 - 6, row * 52 + 20, 38, i % 2 ? first : second, 0.95, ((i % 3) - 1) * 14);
    }),
  dogs: ({ first, second }) =>
    times(21, (i) => {
      const row = Math.floor(i / 7);
      const bone = i % 3 === 2;
      return icon(bone ? "bone" : "paw", (i % 7) * 60 + (row % 2) * 30 - 4, row * 54 + 18, 44, bone ? second : first, 0.92, ((i * 37) % 60) - 30);
    }),
  fitness: ({ body, first, second }) => times(13, (i) => fill(`M${i * 38 - 74} -4h16l38 76l-38 76h-16l38 -76Z`, [first, body, second, body][i % 4])),
  flowers: ({ first, second }) =>
    (
      [
        [34, 34, 32, first, second], [128, 118, 38, second, first], [212, 26, 34, first, second], [300, 104, 40, first, second], [364, 14, 28, second, first],
      ] as const
    ).flatMap(([x, y, r, petal, middle]) => [
      ...times(6, (i) => fill(circle(x + Math.cos((i * Math.PI) / 3) * r * 0.72, y + Math.sin((i * Math.PI) / 3) * r * 0.72, f(r * 0.5)), petal, 0.95)),
      fill(circle(x, y, f(r * 0.42)), middle),
    ]),
  // Rings left by cups.
  cafe: ({ first, second }) =>
    ([[48, 40, 44], [160, 118, 54], [262, 30, 48], [350, 116, 46]] as const).flatMap(([x, y, r], i) => {
      const [ring, spill] = i % 2 ? [second, first] : [first, second];
      return [line(circle(x, y, r), ring, 9, 0.9), line(circle(x, y, r - 14), ring, 3, 0.6), fill(circle(x, y, r - 22), spill, 0.9)];
    }),
  // Suds.
  cars: ({ first, second }) =>
    (
      [
        [24, 104, 34, second], [84, 40, 22, second], [146, 116, 28, first], [196, 30, 32, second], [262, 92, 38, second],
        [324, 26, 24, first], [360, 112, 30, second], [118, 12, 12, first], [232, 132, 10, second], [300, 62, 9, second],
      ] as const
    ).flatMap(([x, y, r, colour]) => [
      fill(circle(x, y, r), colour, 0.5),
      line(circle(x, y, r), colour, 3.5),
      line(`M${f(x - r * 0.6)} ${f(y - r * 0.2)}a${f(r * 0.62)} ${f(r * 0.62)} 0 0 1 ${f(r * 0.44)} ${f(-r * 0.46)}`, WHITE, 3.5, 0.95),
    ]),
  // Overlapping circles.
  other: ({ body, first, second }) =>
    ([[10, 30, 58], [96, 128, 50], [176, 20, 44], [262, 116, 62], [352, 26, 54]] as const).flatMap(([x, y, r], i) => [
      fill(circle(x, y, r), i % 2 ? second : first, 0.9),
      fill(circle(x + r * 0.45, y + r * 0.3, f(r * 0.55)), i % 2 ? first : body, 0.85),
    ]),
};

/** What's behind the stamps. A photo is drawn by the card itself. */
export function background(trade: TradeName, look: LookName, theme: Theme): Shape[] {
  if (look === "art") return ARTWORK[trade](theme);
  if (look !== "icons") return [];
  return times(28, (i) => {
    const row = Math.floor(i / 7);
    return icon(TRADES[trade].icons[(i + row) % 4], (i % 7) * 58 + (row % 2) * 29 + 2, row * 42 + 10, 25, i % 3 ? theme.first : theme.second, theme.ink === WHITE ? 0.5 : 0.6, ((i * 47) % 50) - 25);
  });
}

/** Where the stamps go: `wide` is the card's band, `tall` the almost square picture on Google's card (375 by 295). */
type Layout = "wide" | "tall";
const spots: Record<Layout, (goal: number) => { r: number; at: [number, number][] }> = {
  wide: (goal) => {
    const rows = goal <= 5 ? 1 : goal <= 12 ? 2 : 3;
    const columns = Math.ceil(goal / rows);
    const [r, gap] = rows === 1 ? [30, 70] : rows === 3 ? [19, 49] : ({ 3: [27, 74], 4: [27, 70], 5: [25, 64], 6: [23, 56] } as Record<number, [number, number]>)[columns];
    // A short last row sits in the middle.
    return place({ r, gap, down: rows === 3 ? 45 : 66, middle: 72, rows: times(rows, (row) => Math.min(columns, goal - row * columns)) });
  },
  tall: (goal) => {
    const count = goal <= 3 ? 1 : goal <= 6 ? 2 : goal <= 12 ? 3 : 4;
    const [each, over] = [Math.floor(goal / count), goal % count];
    // The rows that take one more, so the picture looks even.
    const longer = ({ 3: [[], [1], [0, 2]], 4: [[], [0], [1, 2], [0, 1, 2]] } as Record<number, number[][]>)[count]?.[over] ?? [0].slice(0, over);
    const gap = Math.min(112, 350 / Math.ceil(goal / count));
    const down = Math.min(116, 272 / count);
    return place({ r: Math.min(gap, down) * 0.41, gap, down, middle: 147.5, rows: times(count, (row) => each + (longer.includes(row) ? 1 : 0)) });
  },
};
const place = ({ r, gap, down, middle, rows }: { r: number; gap: number; down: number; middle: number; rows: number[] }) => ({
  r: f(r),
  at: rows.flatMap((n, row) => times(n, (i): [number, number] => [f(187.5 + (i - (n - 1) / 2) * gap), f(middle + (row - (rows.length - 1) / 2) * down)])),
});

/** One entry per stamp, so each can move by itself when it lands. The last is the reward. */
export function stamps({ goal, stamp, logo, logoStamp }: Pick<CardDesign, "goal" | "stamp" | "logo" | "logoStamp">, filled: number, theme: Theme, layout: Layout = "wide"): Shape[][] {
  const { r, at } = spots[layout](goal);
  return at.map(([x, y], i) => {
    const on = i < filled;
    const last = i === goal - 1;
    return [
      fill(circle(x, y, r), on ? theme.ink : theme.band, on ? 1 : 0.9),
      logo && logoStamp && !last ? { logo: true, x, y, r, opacity: on ? 1 : 0.35 } : icon(last ? "gift" : stamp, x, y, r * 1.12, on ? theme.body : theme.ink, on ? 1 : 0.6),
      line(circle(x, y, on ? r + 1.5 : r), on ? theme.band : theme.ink, on ? 4 : 1.6, on ? 1 : 0.65),
    ];
  });
}

export type IdeaKind = "pack" | "member" | "balance";

/** The pictures that change as a card is used: `left` of `full` remaining. */
export function ideaPicture(kind: IdeaKind, left: number, full: number, stamp: StampName, theme: Theme): Shape[] {
  const { body, ink, band, first, second } = theme;
  const spot = fill(circle(92, 72, 92), body, 0.75);

  // A candle that burns down.
  if (kind === "pack") {
    const tall = 16 + (70 * left) / full;
    const top = 126 - tall;
    return [
      spot,
      fill("M36 122h112l-10 16H46Z", first),
      fill(`M62 126V${f(top + 8)}q0 -8 8 -8h44q8 0 8 8V126Z`, "#fff6e6"),
      fill(`M62 ${f(top + 8)}q0 -8 8 -8h44q8 0 8 8v${f(Math.min(tall - 10, 16))}q-5 6 -10 0v-6q-4 -5 -8 0v10q-5 6 -10 0v-12q-5 -5 -10 0v4q-7 6 -10 0Z`, second),
      line(`M92 ${f(top)}v-9`, ink, 2.5),
      ...(left
        ? [
            fill(`M92 ${f(top - 34)}c10 11 12 17 9 24a9.5 9.5 0 0 1 -18 0c-2 -8 5 -12 9 -24Z`, "#ff9d2e"),
            fill(`M92 ${f(top - 19)}c5 6 5 9 4 12a4.5 4.5 0 0 1 -8 0c-1 -4 2 -6 4 -12Z`, "#fff1b8"),
          ]
        : [line(`M92 ${f(top - 14)}q-8 -9 0 -18t0 -18`, ink, 2.5, 0.6)]),
    ];
  }

  // Scissors that close.
  if (kind === "member") {
    const angle = left ? 24 : 3;
    return [
      spot,
      ...[1, -1].flatMap((side) => {
        const turn = `translate(84 72) rotate(${side * angle})`;
        return [
          fill("M-6 -5L88 -3Q95 0 88 4L-6 6Z", side > 0 ? WHITE : second, 1, turn),
          line(`M-2 0Q-18 0 -28 ${-side * 9}`, first, 9, 1, turn),
          line(circle(-42, -side * 17, 15), first, 8, 1, turn),
        ];
      }),
      fill(circle(84, 72, 4.5), band),
    ];
  }

  // A bottle that empties.
  const level = Math.max(0.03, Math.min(1, left / full)) * 70;
  return [
    spot,
    fill("M58 58q0 -14 14 -14h40q14 0 14 14v66q0 14 -14 14H72q-14 0 -14 -14Z", WHITE, 0.95),
    fill(`M65 ${f(131 - level)}q7 -5 13.5 0t13.5 0t13.5 0t13.5 0V122q0 9 -9 9H74q-9 0 -9 -9Z`, second === WHITE ? "#ffd9a0" : second),
    fill("M80 34h24v11H80Z", first),
    line("M92 34V20H62q-6 0 -6 7", first, 8),
    icon(stamp, 92, 88, 26, body),
  ];
}
