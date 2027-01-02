import { useId, type ReactNode } from "react";
import { FACES, TRADES, type Theme, type TradeName } from "@/content/stamp-cards";
import { inkOf, LOGO_AT, PHOTO_AT, photoBox, startingDesign, themeOf, type CardDesign } from "@/lib/card-design";
import { background, ideaPicture, stamps, type IdeaKind, type Shape } from "./card-art";

/** A made-up QR code: the right look, but it doesn't scan as anything. */
const FAKE_QR = (() => {
  const eyes = [[0, 0], [14, 0], [0, 14]];
  let d = "";
  let seed = 7;
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      seed = (seed * 73 + 41) % 1009;
      if (seed % 2 && !eyes.some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7)) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  for (const [a, b] of eyes) d += `M${a} ${b}h7v1h-7zM${a} ${b + 6}h7v1h-7zM${a} ${b + 1}h1v5h-1zM${a + 6} ${b + 1}h1v5h-1zM${a + 2} ${b + 2}h3v3h-3z`;
  return d;
})();

export function FakeQr({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-2 -2 25 25" shapeRendering="crispEdges" className={`bg-white ${className}`}>
      <path d={FAKE_QR} fill="#1f2414" />
    </svg>
  );
}

/** `logo` is the id of the shop's own icon, drawn once by <Logo /> and reused. */
function Drawing({ shapes, logo }: { shapes: Shape[]; logo?: string }) {
  return shapes.map((s, i) => {
    const paint = { fill: s.fill ?? "none", stroke: s.stroke, strokeWidth: s.width, opacity: s.opacity === 1 ? undefined : s.opacity };
    if ("d" in s) return <path key={i} d={s.d} transform={s.transform} {...paint} />;
    if ("logo" in s) return <use key={i} href={`#${logo}`} transform={`translate(${s.x - s.r} ${s.y - s.r}) scale(${s.r / 50})`} opacity={s.opacity} />;
    return <use key={i} href={`#stamp-${s.icon}`} x={-s.size / 2} y={-s.size / 2} width={s.size} height={s.size} transform={`translate(${s.x} ${s.y})${s.turn ? ` rotate(${s.turn})` : ""}`} {...paint} />;
  });
}

/** The shop's icon where they put it, in a circle 100 across. */
function Logo({ logo, at = LOGO_AT, id }: { logo: string; at?: CardDesign["logoAt"]; id: string }) {
  return (
    <>
      <clipPath id={`${id}-circle`}>
        <circle cx="50" cy="50" r="50" />
      </clipPath>
      <g id={id} clipPath={`url(#${id}-circle)`}>
        <rect width="100" height="100" fill={at.back} />
        <image href={logo} width="100" height="100" transform={`translate(${50 + at.x} ${50 + at.y}) scale(${at.zoom}) translate(-50 -50)`} />
      </g>
    </>
  );
}

/**
 * The card itself, laid out as a phone's wallet lays one out: name and count,
 * one picture, two lines of writing and a code. Everything is sized from the
 * card's own width, so it can be any size.
 */
function Pass({
  design,
  theme,
  corner,
  picture,
  left,
  right,
  className = "",
  codeClass = "",
}: {
  design: CardDesign;
  theme: Theme;
  corner: [label: string, value: string];
  picture: ReactNode;
  left: [label: string, value: string];
  right: [label: string, value: string];
  className?: string;
  codeClass?: string;
}) {
  const face = FACES[design.face];
  const badge = useId();
  return (
    <div className={`@container text-left ${className}`}>
      <div className="overflow-hidden rounded-[4.6cqw] shadow-card" style={{ background: theme.body, color: inkOf(design) }}>
        <div className="flex h-[18cqw] items-center justify-between gap-[3cqw] px-[4.5cqw]">
          <span className="flex min-w-0 items-center gap-[2.8cqw]">
            <svg aria-hidden="true" viewBox="0 0 100 100" className="size-[10.6cqw] flex-none rounded-full" style={{ background: theme.ink, fill: theme.body }}>
              {design.logo ? <Logo logo={design.logo} at={design.logoAt} id={badge} /> : <use href={`#stamp-${design.stamp}`} x="19" y="19" width="62" height="62" />}
            </svg>
            <span
              className="line-clamp-2 min-w-0 leading-[1.08] wrap-anywhere"
              style={{ fontFamily: `${face.font}, var(--font-geist-sans), sans-serif`, fontWeight: face.weight, letterSpacing: face.tracking, fontSize: `${(6.2 * face.scale * (design.name.length > 13 ? 0.86 : 1)).toFixed(2)}cqw` }}
            >
              {design.name}
            </span>
          </span>
          <span className="flex-none text-right text-[3.7cqw] leading-[1.2]">
            {corner[0]}
            <span className="block text-[5.6cqw] tabular-nums">{corner[1]}</span>
          </span>
        </div>
        <div className="relative aspect-[375/144] overflow-hidden" style={{ background: theme.band }}>
          {picture}
        </div>
        <div className="flex flex-col gap-[5cqw] px-[4.5cqw] pt-[4cqw] pb-[5cqw]">
          <div className="flex justify-between gap-[4cqw] text-[3.7cqw] leading-tight">
            {[left, right].map(([label, value], i) => (
              <span key={i} className={i ? "flex-none text-right" : "min-w-0"}>
                {label}
                <span className="block min-h-[1lh] text-[4.9cqw] font-medium wrap-anywhere">{value}</span>
              </span>
            ))}
          </div>
          <FakeQr className={`size-[27cqw] self-center rounded-[2.4cqw] ${codeClass}`} />
        </div>
      </div>
    </div>
  );
}

const BAND = { "aria-hidden": true, viewBox: "0 0 375 144", className: "absolute inset-0 size-full", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** `landing` plays the newest stamp's animation; leave it off for a card nobody has just stamped. `codeClass` can hide the code where there's no room. */
export function StampCard({ design, filled, landing = false, className, codeClass }: { design: CardDesign; filled: number; landing?: boolean; className?: string; codeClass?: string }) {
  const theme = themeOf(design.colour);
  const on = Math.min(filled, design.goal);
  const left = design.goal - on;
  const photo = design.look === "photo";
  const at = design.photoAt ?? PHOTO_AT;
  const logo = useId();
  return (
    <Pass
      className={className}
      codeClass={codeClass}
      design={design}
      theme={theme}
      corner={["Stamps", `${on}/${design.goal}`]}
      left={[left ? `${left} more ${left === 1 ? "visit" : "visits"} for` : "Ready to use", design.reward]}
      right={["Customer", TRADES[design.trade].customer]}
      picture={
        <svg {...BAND}>
          {design.logo && design.logoStamp && (
            <defs>
              <Logo logo={design.logo} at={design.logoAt} id={logo} />
            </defs>
          )}
          {photo && design.photo && (
            <>
              <image href={design.photo} {...photoBox(at, 375, 144)} preserveAspectRatio="none" />
              <rect width="375" height="144" fill="#000000" opacity={at.dark / 100} />
            </>
          )}
          {photo && !design.photo && <use href="#stamp-image" x="142" y="27" width="90" height="90" fill={theme.first} opacity="0.6" />}
          <Drawing shapes={background(design.trade, design.look, theme)} />
          {stamps(design, on, theme).map((shapes, i) => (
            // The key changes when a stamp lands, so the animation starts.
            <g key={`${i}-${i < on}`} className={landing && i === on - 1 ? "origin-center animate-stamp [transform-box:fill-box]" : undefined}>
              <Drawing shapes={shapes} logo={logo} />
            </g>
          ))}
        </svg>
      }
    />
  );
}

/** One of the example cards, optionally with something changed. */
export function ExampleCard({ trade, filled, className, ...changes }: { trade: TradeName; filled?: number; className?: string } & Partial<CardDesign>) {
  return <StampCard design={{ ...startingDesign(trade), ...changes }} filled={filled ?? TRADES[trade].filled} className={className} />;
}

/** The kinds of card we haven't promised: see `ideas` in src/content/stamps.ts. */
export function IdeaCard({ kind, trade, note, title, left, full }: { kind: IdeaKind; trade: TradeName; note: string; title: string; left: number; full: number }) {
  const t = TRADES[trade];
  const design = startingDesign(trade);
  const theme = themeOf(design.colour);
  const { corner, big, small } = {
    pack: { corner: ["Pack", `${left} of ${full}`] as [string, string], big: `${left}`, small: left === 1 ? "visit left" : "visits left" },
    member: { corner: ["Member", "Active"] as [string, string], big: `${left}`, small: left ? "cut left this month" : "New cut next month" },
    balance: { corner: ["Balance", `£${left}`] as [string, string], big: `£${left}`, small: "to spend" },
  }[kind];
  return (
    <Pass
      design={design}
      theme={theme}
      corner={corner}
      left={[note, title]}
      right={["Customer", t.customer]}
      picture={
        <>
          <svg {...BAND}>
            <Drawing shapes={ideaPicture(kind, left, full, design.stamp, theme)} />
          </svg>
          <span className="absolute inset-y-0 right-[4%] left-[54%] flex flex-col justify-center gap-[1cqw]">
            <span className="text-[17cqw] leading-[0.95] font-semibold tracking-[-0.04em] tabular-nums">{big}</span>
            <span className="text-[4.6cqw] leading-tight">{small}</span>
          </span>
        </>
      }
    />
  );
}
