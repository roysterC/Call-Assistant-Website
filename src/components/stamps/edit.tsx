"use client";

import { useId, useRef, useState, type ComponentProps, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { DotsNine, Image as ImageIcon, Minus, PaintBrush, Plus, Square, Storefront } from "@phosphor-icons/react/ssr";
import { FACES, GOAL, LOOKS, STAMPS, THEMES, TRADES, type FaceName, type StampName, type ThemeName, type TradeName } from "@/content/stamp-cards";
import { inkOf, LOGO_AT, LOGO_RANGE, PHOTO_AT, PHOTO_RANGE, readable, themeOf, type CardDesign, type LogoAt, type PhotoAt } from "@/lib/card-design";
import { shrinkLogo, shrinkPhoto } from "@/lib/shrink-image";
import { button, Choice } from "./parts";
import { StampCard } from "./stamp-card";

/** The pieces the designer changes a card with. The app has the same ones, in its own look. */
type Edit = { design: CardDesign; change: (changes: Partial<CardDesign>) => void };

const StampIcon = ({ name, size = 24 }: { name: StampName; size?: number }) => (
  <svg aria-hidden="true" width={size} height={size} fill="currentColor" className="flex-none">
    <use href={`#stamp-${name}`} width={size} height={size} />
  </svg>
);

const chosen = (on: boolean) => (on ? "bg-ink text-paper inset-ring-ink" : "bg-surface text-ink inset-ring-line-strong hover:inset-ring-ink");

/** One of a set of equal boxes: a picture over a word or two. */
function Tile({ on, picture, children, className = "", ...props }: { on: boolean; picture: ReactNode } & ComponentProps<"button">) {
  return (
    <button type="button" aria-pressed={on} className={`flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-[14px] px-1 py-1.5 text-[13px] leading-[1.15] font-semibold inset-ring-[1.5px] transition-[background-color,box-shadow] duration-200 sm:text-sm sm:leading-[1.15] ${chosen(on)} ${className}`} {...props}>
      {picture}
      <span className="grid min-h-[2.3em] place-items-center text-balance">{children}</span>
    </button>
  );
}

// Every grid here is w-full. Without its own width, Safari makes one a single column when its tab opens.

export function Trades({ value, onPick }: { value: TradeName; onPick: (trade: TradeName) => void }) {
  return (
    <Group label="What do you do?">
      <div className="grid w-full auto-rows-[78px] grid-cols-4 gap-2 max-[359px]:grid-cols-3 sm:grid-cols-5">
        {(Object.keys(TRADES) as TradeName[]).map((trade) => (
          <Tile key={trade} on={trade === value} picture={<StampIcon name={TRADES[trade].sign} />} onClick={() => onPick(trade)}>
            {TRADES[trade].label}
          </Tile>
        ))}
      </div>
    </Group>
  );
}

const ring = (on: boolean) => (on ? "shadow-[0_0_0_3px_var(--color-surface),0_0_0_5px_var(--color-ink)]" : "inset-ring inset-ring-black/10");

export function Colours({ design, change }: Edit) {
  return (
    <div role="group" aria-label="Colour" className="grid w-full max-w-[420px] grid-cols-7 justify-items-center max-[359px]:grid-cols-5 gap-y-3.5 px-0.5 py-1">
      {(Object.keys(THEMES) as ThemeName[]).map((name) => (
        <button key={name} type="button" aria-label={name} aria-pressed={name === design.colour} onClick={() => change({ colour: name })} className={`size-10 cursor-pointer rounded-full sm:size-11 ${ring(name === design.colour)}`} style={{ background: `linear-gradient(90deg, ${THEMES[name].body} 50%, ${THEMES[name].first} 50%)` }} />
      ))}
      <OwnColour label="Choose your own colour" value={themeOf(design.colour).body} mine={design.colour.startsWith("#")} onPick={(colour) => change({ colour })} />
    </div>
  );
}

/** Every colour there is, behind a plus. */
function OwnColour({ label, value, mine, onPick }: { label: string; value: string; mine: boolean; onPick: (colour: `#${string}`) => void }) {
  return (
    <span className={`relative grid size-10 flex-none sm:size-11 place-items-center rounded-full bg-[conic-gradient(#e5484d,#f5b43c,#6fbf73,#2f9fb5,#4a63d8,#a24bc4,#e5484d)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${mine ? ring(true) : ""}`}>
      <span className="grid size-[27px] place-items-center rounded-full" style={mine ? { background: value, color: themeOf(value as `#${string}`).ink } : { background: "#ffffff", color: "#1f2414" }}>
        <Plus aria-hidden="true" size={17} />
      </span>
      <input type="color" aria-label={label} title={label} value={value} onChange={(e) => onPick(e.target.value as `#${string}`)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
    </span>
  );
}

export function Backs({ design, change }: Edit) {
  const backs = [
    { look: "art", Icon: PaintBrush },
    { look: "icons", Icon: DotsNine },
    { look: "plain", Icon: Square },
  ] as const;
  return (
    <Group label="Behind the stamps" hint="Or add your own, in Pictures.">
      <div className="grid w-full auto-rows-[72px] grid-cols-3 gap-2">
        {backs.map(({ look, Icon }) => (
          <Tile key={look} on={look === design.look} picture={<Icon aria-hidden="true" size={24} />} onClick={() => change({ look })}>
            {LOOKS[look]}
          </Tile>
        ))}
      </div>
    </Group>
  );
}

export function Lettering({ design, change }: Edit) {
  return (
    <div role="group" aria-label="Lettering" className="grid w-full auto-rows-[68px] grid-cols-4 gap-1.5 sm:gap-2 max-[359px]:grid-cols-3 sm:grid-cols-5">
      {(Object.keys(FACES) as FaceName[]).map((name) => {
        const { label, font, weight, scale } = FACES[name];
        return (
          <button key={name} type="button" aria-pressed={name === design.face} onClick={() => change({ face: name })} className={`flex min-w-0 flex-col items-center justify-center cursor-pointer gap-0.5 rounded-[14px] text-[11.5px] leading-tight font-semibold inset-ring-[1.5px] transition-[background-color,box-shadow] duration-200 tracking-[-0.01em] sm:text-[13px] ${chosen(name === design.face)}`}>
            <span aria-hidden="true" className="h-8 leading-8" style={{ fontFamily: `${font}, var(--font-geist-sans), sans-serif`, fontWeight: weight, fontSize: Math.round(25 * scale) }}>
              Aa
            </span>
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function TextColour({ design, change }: Edit) {
  const id = useId();
  const own = design.text?.startsWith("#") ?? false;
  return (
    <>
      <div role="group" aria-labelledby={id} className="flex flex-wrap items-center justify-between gap-2.5">
        <span id={id} className="text-[15px] font-semibold">
          Text colour
        </span>
        <div className="flex items-center gap-2.5">
          <div className="flex rounded-[14px] bg-line p-[3px]">
            {([undefined, "light", "dark"] as const).map((text) => (
              <button
                key={text ?? "auto"}
                type="button"
                aria-pressed={design.text === text}
                onClick={() => change({ text })}
                className={`min-h-11 cursor-pointer rounded-[11px] px-2.5 text-[15px] font-semibold transition-colors ${design.text === text ? "bg-surface text-ink shadow-[0_1px_3px_rgb(31_36_20/0.16)]" : "text-muted hover:text-ink"}`}
              >
                {text === "light" ? "Light" : text === "dark" ? "Dark" : "Auto"}
              </button>
            ))}
          </div>
          <OwnColour label="Choose your own text colour" value={inkOf(design)} mine={own} onPick={(text) => change({ text })} />
        </div>
      </div>
      <div role="status" className="empty:hidden">
        {!readable(design) && <p className="rounded-[14px] bg-card px-4 py-3 text-[15px]">Hard to read on this colour. Auto always shows up.</p>}
      </div>
    </>
  );
}

export function Stamps({ design, change }: Edit) {
  // The ones that suit the trade first.
  const fitting: StampName[] = TRADES[design.trade].icons;
  return (
    <div role="group" aria-label="Stamp" className="grid w-full grid-cols-[repeat(auto-fill,minmax(46px,1fr))] gap-2 sm:grid-cols-8">
      {[...fitting, ...STAMPS.filter((s) => !fitting.includes(s))].map((name) => (
        <Choice key={name} on={name === design.stamp && !design.logoStamp} aria-label={name} onClick={() => change({ stamp: name, logoStamp: undefined })} className="aspect-square min-h-0! rounded-[14px]! px-0!">
          <StampIcon name={name} size={27} />
        </Choice>
      ))}
    </div>
  );
}

export function Goal({ design, change }: Edit) {
  const id = useId();
  const step = (by: 1 | -1) => {
    const goal = design.goal + by;
    const Icon = by === 1 ? Plus : Minus;
    return (
      <button type="button" aria-label={by === 1 ? "One more" : "One fewer"} disabled={goal < GOAL.least || goal > GOAL.most} onClick={() => change({ goal })} className="grid size-[46px] cursor-pointer place-items-center rounded-[13px] bg-surface text-ink hover:bg-paper disabled:cursor-default disabled:opacity-35">
        <Icon aria-hidden="true" size={20} />
      </button>
    );
  };
  return (
    <div role="group" aria-labelledby={id} className="flex items-center justify-between gap-3">
      <span id={id} className="text-[15px] font-semibold">
        Stamps to fill the card
      </span>
      <div className="flex items-center gap-1 rounded-2xl bg-line p-[3px]">
        {step(-1)}
        <span role="status" className="min-w-[46px] text-center text-2xl font-semibold tabular-nums">
          {design.goal}
        </span>
        {step(1)}
      </div>
    </div>
  );
}

export function Ideas({ design, change }: Edit) {
  return (
    <Group label="Ideas for you">
      <div className="flex flex-wrap gap-2">
        {TRADES[design.trade].rewards.map((reward) => (
          <Choice key={reward} on={reward === design.reward} onClick={() => change({ reward })}>
            {reward}
          </Choice>
        ))}
      </div>
    </Group>
  );
}

export function Group({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col items-start gap-2.5">
      <span id={id} className="text-[15px] font-semibold">
        {label}
      </span>
      {children}
      {hint && <span className="text-sm text-muted">{hint}</span>}
    </div>
  );
}

// ---- The owner's own pictures

type Part = "photo" | "logo";

const keep = (v: number, [least, most]: readonly [number, number]) => Math.min(most, Math.max(least, v));

/** Moves the background by a share of its frame. How far that takes it depends on how much of it is cut off. */
function movePhoto(from: PhotoAt, dx: number, dy: number): PhotoAt {
  const frame = 375 / 144;
  const spare = { x: Math.max(1, from.shape / frame) * from.zoom - 1, y: Math.max(1, frame / from.shape) * from.zoom - 1 };
  return {
    ...from,
    x: spare.x > 0.01 ? keep(from.x - (dx / spare.x) * 100, PHOTO_RANGE.x) : from.x,
    y: spare.y > 0.01 ? keep(from.y - (dy / spare.y) * 100, PHOTO_RANGE.y) : from.y,
  };
}
const moveLogo = (from: LogoAt, dx: number, dy: number): LogoAt => ({ ...from, x: keep(from.x + dx * 100, LOGO_RANGE.x), y: keep(from.y + dy * 100, LOGO_RANGE.y) });

/** Which picture is being changed. Kept by the page, as the background is moved on the card itself. */
export function usePictures({ design, change }: Edit) {
  const [picked, setPicked] = useState<Part | null>(null);
  const [problem, setProblem] = useState(false);
  const has = { photo: !!design.photo && design.look === "photo", logo: !!design.logo };
  const part = picked && has[picked] ? picked : has.photo ? "photo" : has.logo ? "logo" : null;
  return {
    part,
    problem,
    pick(next: Part) {
      setPicked(next);
      if (next === "photo") change({ look: "photo" });
    },
    async choose(next: Part, file: File) {
      try {
        const made = next === "photo" ? { ...(await shrinkPhoto(file)), look: "photo" as const } : await shrinkLogo(file);
        setPicked(next);
        setProblem(false);
        change(made);
      } catch {
        setProblem(true);
      }
    },
  };
}
type PicturesState = ReturnType<typeof usePictures>;

export function Pictures({ design, change, pictures: { part, problem, pick, choose } }: Edit & { pictures: PicturesState }) {
  const photoAt = design.photoAt ?? PHOTO_AT;
  const logoAt = design.logoAt ?? LOGO_AT;
  const stampToo = useId();
  return (
    <>
      <div className="grid w-full grid-cols-2 gap-2.5 max-[359px]:grid-cols-1">
        {(["photo", "logo"] as const).map((key) => {
          const [name, Icon, round] = key === "photo" ? (["Background", ImageIcon, "rounded-[11px]"] as const) : (["Your icon", Storefront, "rounded-full"] as const);
          const picture = design[key];
          const state = part === key ? "Adjusting" : key === "photo" && design.look !== "photo" ? "Not in use" : "Adjust";
          if (!picture)
            return (
              <FileButton key={key} label={`Upload: ${name}`} onFile={(file) => choose(key, file)} className="min-h-[76px] gap-2.5 rounded-2xl border-[1.5px] border-dashed border-field px-2.5 hover:bg-card sm:px-3">
                <span className={`grid size-10 flex-none place-items-center bg-card ${round}`}>
                  <Icon aria-hidden="true" size={23} />
                </span>
                <span className="min-w-0 text-[15px] leading-tight font-semibold sm:text-base sm:leading-tight">
                  {name}
                  <span className="mt-0.5 block text-sm font-normal text-muted">Upload</span>
                </span>
              </FileButton>
            );
          return (
            <button key={key} type="button" aria-pressed={part === key} onClick={() => pick(key)} className={`flex min-h-[76px] cursor-pointer items-center gap-2.5 rounded-2xl px-2.5 text-left sm:px-3 ${part === key ? "bg-card inset-ring-2 inset-ring-ink" : "bg-surface inset-ring-[1.5px] inset-ring-line-strong hover:inset-ring-ink"}`}>
              <span aria-hidden="true" className={`size-10 flex-none bg-cover bg-center ${round}`} style={{ backgroundImage: `url("${picture}")`, backgroundColor: key === "logo" ? logoAt.back : undefined }} />
              <span className="min-w-0 text-[15px] leading-tight font-semibold sm:text-base sm:leading-tight">
                {name}
                <span className="mt-0.5 block text-sm font-normal text-muted">{state}</span>
              </span>
            </button>
          );
        })}
      </div>

      {problem && (
        <p role="alert" className="rounded-part border-[1.5px] border-alert p-4">
          We couldn’t open that picture. Try a PNG or JPG.
        </p>
      )}

      {part === "photo" && (
        <div className="flex flex-col">
          <p className="mb-1 text-[15px] text-muted">Drag it on the card to move it.</p>
          <Slider label="Size" range={PHOTO_RANGE.zoom} step={0.05} value={photoAt.zoom} onChange={(zoom) => change({ photoAt: { ...photoAt, zoom } })} />
          <Slider label="Darken" range={PHOTO_RANGE.dark} step={1} value={photoAt.dark} onChange={(dark) => change({ photoAt: { ...photoAt, dark } })} />
        </div>
      )}
      {part === "logo" && (
        <div className="flex items-center gap-4 max-[359px]:flex-col max-[359px]:items-stretch">
          <Mover label="Move your icon. Drag it, or use the arrow keys." from={logoAt} onMove={(from, dx, dy) => change({ logoAt: moveLogo(from, dx, dy) })} className="relative size-[104px] flex-none overflow-hidden max-[359px]:self-center rounded-full shadow-[0_0_0_3px_var(--color-surface),0_0_0_5px_var(--color-ink)]" style={{ background: logoAt.back }}>
            <span className="absolute inset-0 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${design.logo}")`, transform: `translate(${logoAt.x}%, ${logoAt.y}%) scale(${logoAt.zoom})` }} />
          </Mover>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-[15px] text-muted">Drag it in the circle to move it.</span>
            <Slider label="Size" range={LOGO_RANGE.zoom} step={0.05} value={logoAt.zoom} onChange={(zoom) => change({ logoAt: { ...logoAt, zoom } })} />
            <div className="flex items-center justify-between gap-2.5">
              <span id={stampToo} className="text-[15px] font-semibold">
                Use it as the stamp too
              </span>
              <Switch aria-labelledby={stampToo} on={!!design.logoStamp} onClick={() => change({ logoStamp: design.logoStamp ? undefined : true })} />
            </div>
          </div>
        </div>
      )}
      {part && (
        <div className="grid w-full grid-cols-2 gap-2.5">
          <FileButton label="Choose a different picture" onFile={(file) => choose(part, file)} className={small}>
            Change it
          </FileButton>
          <button type="button" onClick={() => change(part === "photo" ? { photo: undefined, photoAt: undefined, look: "art" } : { logo: undefined, logoAt: undefined, logoStamp: undefined })} className={small}>
            Take it off
          </button>
        </div>
      )}
    </>
  );
}
const small = `${button.base} ${button.md} ${button.quiet}`;

/** On or off, and it happens straight away. */
function Switch({ on, ...props }: { on: boolean } & ComponentProps<"button">) {
  return (
    <button type="button" role="switch" aria-checked={on} className="flex h-11 w-13.5 flex-none cursor-pointer items-center" {...props}>
      <span className={`flex h-8 w-full rounded-full p-[3px] transition-colors ${on ? "justify-end bg-ink" : "bg-field"}`}>
        <span className="size-6.5 rounded-full bg-surface" />
      </span>
    </button>
  );
}

function FileButton({ label, onFile, children, className }: { label: string; onFile: (file: File) => void; children: ReactNode; className: string }) {
  return (
    <label className={`relative flex cursor-pointer items-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${className}`}>
      {children}
      <input
        type="file"
        accept="image/*"
        aria-label={label}
        onChange={(e) => {
          const file = e.target.files?.[0];
          // Cleared so choosing the same one again counts.
          e.target.value = "";
          if (file) onFile(file);
        }}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </label>
  );
}

function Slider({ label, range: [min, max], step, value, onChange }: { label: string; range: readonly [number, number]; step: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="grid min-h-11 grid-cols-[62px_minmax(0,1fr)] items-center text-[15px] font-semibold">
      {label}
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full cursor-pointer accent-ink" />
    </label>
  );
}

/** Something that can be dragged about. `onMove` is given where it was when the drag began, and how far it's gone since as a share of the frame. */
function Mover<T>({ label, from, onMove, className = "", ...props }: { label: string; from: T; onMove: (from: T, dx: number, dy: number) => void } & Omit<ComponentProps<"div">, "onPointerMove">) {
  const held = useRef<{ x: number; y: number; width: number; height: number; from: T } | null>(null);
  const drop = () => void (held.current = null);
  return (
    <div
      role="group"
      tabIndex={0}
      aria-label={label}
      onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
        const { width, height } = e.currentTarget.getBoundingClientRect();
        e.currentTarget.setPointerCapture(e.pointerId);
        held.current = { x: e.clientX, y: e.clientY, width, height, from };
      }}
      onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
        const h = held.current;
        if (h) onMove(h.from, (e.clientX - h.x) / h.width, (e.clientY - h.y) / h.height);
      }}
      onPointerUp={drop}
      onPointerCancel={drop}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!way) return;
        e.preventDefault();
        onMove(from, way[0] * 0.03, way[1] * 0.03);
      }}
      className={`cursor-move touch-none select-none ${className}`}
      {...props}
    />
  );
}

/** The card as it's being changed. While the background is being adjusted, it can be dragged. */
export function LiveDesign({ design, change, filled, landing, moving, className = "" }: Edit & { filled: number; landing: boolean; moving: boolean; className?: string }) {
  return (
    <div className={`@container relative ${className}`}>
      <StampCard design={design.name ? design : { ...design, name: "Your business" }} filled={filled} landing={landing} codeClass="max-lg:hidden" />
      {moving && (
        <Mover
          label="Move the background. Drag it, or use the arrow keys."
          from={design.photoAt ?? PHOTO_AT}
          onMove={(from, dx, dy) => change({ photoAt: movePhoto(from, dx, dy) })}
          className="absolute inset-x-0 top-[18cqw] aspect-[375/144] shadow-[inset_0_0_0_3px_#ffffff,0_0_0_2px_#1f2414]"
        />
      )}
    </div>
  );
}
