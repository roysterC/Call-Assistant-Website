"use client";

import { ArrowClockwise, Check, Pause, Play } from "@phosphor-icons/react/ssr";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FACES, THEMES, TRADES } from "@/content/stamp-cards";
import { inkOf, midSentence, themeOf } from "@/lib/card-design";
import { useDesign } from "./design-state";
import { prefersStill, useFirstSight } from "./hooks";
import { button, Heading, PhoneMessage } from "./parts";
import { FakeQr, StampCard } from "./stamp-card";

/** `from` is when the step starts, in seconds, and `changes` the moments after that when its picture changes. */
const STEPS = [
  { title: "Scan", body: "They point their camera at the sign on your counter.", tint: "bg-petal", from: 0, changes: [0.6, 2.1, 3, 3.5] },
  { title: "Join", body: "First name and email. No app, no password.", tint: "bg-leaf", from: 3.8, changes: [0.6, 1.3, 3, 3.5] },
  { title: "Keep", body: "The card goes in the wallet already on their phone.", tint: "bg-haze", from: 7.6, changes: [0.5, 1.5] },
  { title: "Collect", body: "They hold it up by the till. The stamp lands by itself.", tint: "bg-lilac-soft", from: 10.4, changes: [0.5, 1.4, 2.2, 2.6] },
];
const END = 15;
const endOf = (step: number) => STEPS[step + 1]?.from ?? END;
const stepAt = (t: number) => STEPS.findLastIndex((s) => s.from <= t);

const typed = (t: number, from: number, perLetter: number) => Math.max(0, Math.floor((t - from) / perLetter));
/** How far each step's picture has got, and how many letters of the form are filled in. */
const sceneAt = (t: number) => ({
  stages: STEPS.map((s) => s.changes.filter((c) => s.from + c <= t).length),
  name: typed(t, STEPS[1].from + 0.6, 0.14),
  email: typed(t, STEPS[1].from + 1.4, 0.085),
});

const GLIDE = "ease-[cubic-bezier(0.16,1,0.3,1)]";

/** On a phone the steps are a row to swipe. Wider than that they all fit. */
const swipes = (row: HTMLElement) => row.scrollWidth > row.clientWidth + 1;
const places = (row: HTMLElement) => [...row.children].map((el) => (el as HTMLElement).offsetLeft - (row.children[0] as HTMLElement).offsetLeft);
function nearest(row: HTMLElement) {
  const x = row.scrollLeft;
  // The last step can't reach the left edge.
  if (x > 0 && x >= row.scrollWidth - row.clientWidth - 2) return STEPS.length - 1;
  return places(row).reduce((best, place, i, all) => (Math.abs(place - x) < Math.abs(all[best] - x) ? i : best), 0);
}

/** How a customer gets their card: four steps that play one after another, with whatever card the visitor has designed further up. */
export function GettingACard() {
  const { design, touched } = useDesign();
  // Rests on the finished pictures, which is also what shows without JavaScript.
  const [scene, setScene] = useState(() => sceneAt(END));
  const [state, setState] = useState<"playing" | "paused" | "ended">("ended");
  const [showing, setShowing] = useState(0);
  const time = useRef(END);
  /** Where to stop: the very end, or the end of a step someone swiped to. */
  const until = useRef(END);
  const step = useRef(-1);
  const frame = useRef(0);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const row = useRef<HTMLOListElement>(null);
  const byHand = useRef(false);
  const settling = useRef(0);
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(settling.current);
    },
    [],
  );

  function show(t: number) {
    time.current = t;
    const next = sceneAt(t);
    setScene((s) => (`${s.stages}` === `${next.stages}` && s.name === next.name && s.email === next.email ? s : next));
    bars.current.forEach((bar, i) => {
      const { from } = STEPS[i];
      if (bar) bar.style.scale = `${Math.min(1, Math.max(0, (t - from) / (endOf(i) - from)))} 1`;
    });
  }

  function slideTo(i: number) {
    byHand.current = false;
    if (row.current && swipes(row.current)) row.current.scrollTo({ left: places(row.current)[i], behavior: prefersStill() ? "auto" : "smooth" });
  }

  function play(from: number) {
    cancelAnimationFrame(frame.current);
    step.current = stepAt(from);
    show(from);
    setState("playing");
    let last = performance.now();
    const tick = (at: number) => {
      // A slow frame, or a tab left in the background, mustn't skip ahead.
      const t = prefersStill() ? END : Math.min(until.current, time.current + Math.min(0.1, Math.max(0, at - last) / 1000));
      last = at;
      show(t);
      if (t >= until.current) return setState("ended");
      if (stepAt(t) !== step.current) {
        step.current = stepAt(t);
        slideTo(step.current);
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  /** Plays from this step to the end, the row sliding along with it. */
  function go(i: number) {
    slideTo(i);
    if (prefersStill()) return;
    until.current = END;
    play(STEPS[i].from);
  }

  function toggle() {
    if (state === "playing") {
      cancelAnimationFrame(frame.current);
      setState("paused");
    } else if (state === "paused") play(time.current);
    else go(0);
  }

  const touch = () => {
    byHand.current = true;
  };

  function scrolled() {
    if (!row.current) return;
    const at = nearest(row.current);
    setShowing(at);
    clearTimeout(settling.current);
    settling.current = window.setTimeout(() => {
      // Once someone swipes, the row is theirs: the step they land on plays, and it stops there.
      if (!byHand.current) return;
      byHand.current = false;
      if (at === step.current || prefersStill()) return;
      until.current = endOf(at);
      play(STEPS[at].from);
    }, 140);
  }

  const first = useFirstSight<HTMLLIElement>(() => {
    // Not if they've already pressed something.
    if (step.current < 0 && !prefersStill()) go(0);
  }, 0.6);

  // The pictures are drawn at one size and shrunk to fit.
  useEffect(() => {
    const fit = new ResizeObserver(([entry]) => row.current?.style.setProperty("--fit", `${Math.min(1, entry.contentRect.width / 300)}`));
    if (first.current) fit.observe(first.current);
    return () => fit.disconnect();
  }, [first]);

  const [scan, join, keep, collect] = scene.stages;

  const theme = themeOf(design.colour);
  const face = FACES[design.face];
  const name = design.name || "Your business";
  const reward = design.reward || "a reward";
  const customer = TRADES[design.trade].customer;
  const email = `${customer.toLowerCase()}@example.com`;
  const paint = { background: theme.body, color: inkOf(design) };
  const signWords = `${design.goal} stamps, then ${midSentence(reward)}`;
  const counter = <div className="absolute -inset-x-50 -bottom-1 h-[68px] bg-forest" />;
  const walletCard = "absolute inset-x-3.5 h-[90px] rounded-[15px] px-4 py-3 text-[15px] font-semibold text-white shadow-[0_-3px_8px_rgb(0_0_0/0.18)]";

  const pictures = [
    <>
      {counter}
      {/* The sign on the counter. */}
      <div className={`absolute top-[42px] left-0 w-[208px] origin-bottom transition-transform duration-900 ${GLIDE} ${scan < 1 ? "translate-x-[46px] scale-98" : "-translate-x-[31px] scale-[0.645]"}`}>
        <div className="flex h-[292px] flex-col items-center justify-between rounded-2xl px-4.5 pt-6 pb-4.5 text-center shadow-card" style={paint}>
          <span className="line-clamp-4 text-[25px] leading-[1.04] font-bold tracking-[-0.03em] wrap-anywhere">{signWords}</span>
          <FakeQr className="size-[118px] flex-none rounded-[10px]" />
          <span className="line-clamp-1 text-sm wrap-anywhere" style={{ fontFamily: `${face.font}, var(--font-geist-sans), sans-serif`, fontWeight: face.weight }}>
            {name}
          </span>
        </div>
        <div className="-mx-3 -mt-1 h-3.5 rounded-[5px] bg-phone" />
      </div>
      <Handset className={scan < 1 ? "translate-x-[330px] translate-y-[110px] rotate-12 scale-68" : "translate-x-[123px] translate-y-[46px] -rotate-4 scale-68"}>
        <div className="absolute inset-0 bg-forest-line">
          <div
            className={`absolute top-[62px] left-[22px] flex h-[300px] w-[200px] flex-col items-center justify-between rounded-[14px] px-3.5 py-5 text-center transition-transform duration-900 ${GLIDE} ${scan < 1 ? "-translate-x-[70px] translate-y-[30px] scale-80" : scan < 2 ? "-translate-x-3 translate-y-2 scale-92" : ""}`}
            style={paint}
          >
            <span className="line-clamp-4 text-[23px] leading-[1.04] font-bold tracking-[-0.03em] wrap-anywhere">{signWords}</span>
            <FakeQr className="size-[126px] flex-none rounded-[10px]" />
          </div>
          <span className={`absolute top-[201px] left-[44px] size-[156px] transition-transform duration-500 ${GLIDE} ${scan < 2 ? "scale-128" : ""}`}>
            <Corners />
          </span>
          <ScreenButton pressed={scan === 3} className={`absolute inset-x-5.5 bottom-[64px] bg-white ${scan < 2 ? "translate-y-6 opacity-0" : ""}`}>
            Get your card
          </ScreenButton>
        </div>
      </Handset>
    </>,

    <Handset key="join" className="translate-x-[35px] translate-y-3 scale-88">
      <div className="absolute inset-0 flex flex-col gap-4 bg-white px-5 pt-11.5">
        <span className="line-clamp-3 text-[25px] leading-[1.08] font-bold tracking-[-0.03em] wrap-anywhere">Get your card for {name}</span>
        <Field label="First name" active={join === 1}>
          {customer.slice(0, scene.name)}
        </Field>
        <Field label="Email" active={join === 2}>
          {email.slice(0, scene.email)}
        </Field>
        <ScreenButton pressed={join === 3} className="mt-1.5 inset-ring-1 inset-ring-black/10" style={paint}>
          Add my card
        </ScreenButton>
      </div>
    </Handset>,

    <Handset key="keep" className="translate-x-[35px] translate-y-3 scale-88">
      <span className="absolute top-8 left-4.5 text-[23px] font-bold tracking-[-0.03em] text-white">Wallet</span>
      <div className={`${walletCard} top-[78px]`} style={{ background: THEMES.cobalt.body }}>
        Bank card
      </div>
      <div className={`${walletCard} top-[122px]`} style={{ background: THEMES.teal.body }}>
        Train ticket
      </div>
      <div className={`absolute top-0 left-3.5 w-[216px] transition-transform duration-900 ${GLIDE} ${keep < 1 ? "translate-y-[560px] scale-90" : keep < 2 ? "translate-y-[112px] scale-104" : "translate-y-[166px]"}`}>
        <StampCard design={design} filled={0} />
      </div>
    </Handset>,

    <>
      {counter}
      {/* The owner's tablet by the till. */}
      <div className="absolute -top-1.5 left-[35px] w-[230px] origin-bottom scale-90">
        <div className="h-[306px] rounded-[26px] bg-phone p-[9px] shadow-card">
          <div className={`h-full rounded-[18px] pt-5.5 ${collect < 4 ? "bg-forest text-white" : "bg-leaf"}`}>
            <div className={`flex flex-col items-center gap-3 text-center transition-transform duration-900 ${GLIDE} ${collect < 1 ? "translate-y-[46px]" : ""}`}>
              {collect < 4 ? (
                <>
                  <span className="relative size-24">
                    <Corners />
                    <span className={`absolute inset-x-2 h-[3px] rounded-full bg-pink transition-[top,opacity] duration-600 ${collect < 2 ? "top-2.5 opacity-0" : collect < 3 ? "top-11.5" : "top-21"}`} />
                  </span>
                  <span className="max-w-[9em] text-[19px] leading-tight font-semibold tracking-[-0.02em]">Hold your card up to the camera</span>
                </>
              ) : (
                <>
                  <span className="grid size-[88px] place-items-center rounded-full bg-on-tint text-white">
                    <Check size={46} weight="bold" />
                  </span>
                  <span className="text-[23px] leading-tight font-bold tracking-[-0.03em]">{customer} is stamped</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="mx-auto -mt-0.5 h-[34px] w-16 bg-phone" />
        <div className="mx-auto h-3 w-[150px] rounded-t-md bg-phone" />
      </div>
      <Handset className={collect < 1 ? "translate-x-[60px] translate-y-[430px] rotate-8 scale-86" : collect < 2 ? "translate-x-[38px] translate-y-[206px] scale-86" : "translate-x-[34px] translate-y-[192px] -rotate-3 scale-86"}>
        <div className="absolute top-[104px] left-3.5 w-[216px]">
          <StampCard design={design} filled={collect < 3 ? 0 : 1} landing />
        </div>
        <div className={`absolute inset-x-2.5 top-6 transition-[opacity,translate,scale] duration-500 ${GLIDE} ${collect < 4 ? "-translate-y-12 scale-96 opacity-0" : ""}`}>
          <PhoneMessage from={name} className="bg-white wrap-anywhere">
            Stamp added. {design.goal - 1} more to go.
          </PhoneMessage>
        </div>
      </Handset>
    </>,
  ];

  return (
    <>
      <div className="flex flex-col items-center gap-4.5 text-center">
        <Heading>How a customer gets their card.</Heading>
        {touched && <p className="max-w-[34em] text-[19px] text-pretty text-ink-soft">Here’s how it goes with the card you’ve designed.</p>}
      </div>
      <ol
        ref={row}
        onScroll={scrolled}
        onPointerDown={touch}
        onTouchMove={touch}
        onWheel={touch}
        className="-mx-4 mt-9 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 text-on-tint [scrollbar-width:none] sm:mx-0 sm:mt-11 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4"
      >
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            ref={i ? undefined : first}
            className={`@container relative flex w-[min(300px,78vw)] flex-none snap-start flex-col overflow-hidden rounded-panel sm:w-auto sm:min-w-0 ${s.tint}`}
          >
            <span aria-hidden="true" className="mx-6 mt-6 block h-[3px] flex-none overflow-hidden rounded-full bg-on-tint/14">
              <span
                ref={(el) => {
                  bars.current[i] = el;
                }}
                className="block h-full origin-left bg-berry"
              />
            </span>
            <div className="flex flex-col gap-2 px-6 pt-4.5">
              <h3 className="text-[26px] leading-[1.15] font-bold tracking-[-0.03em]">
                {i + 1}. {s.title}
              </h3>
              <p className="text-[17px] leading-[1.45] text-on-tint-soft">{s.body}</p>
            </div>
            <div aria-hidden="true" className="relative mt-auto h-[min(420px,140cqw)]">
              <div className="absolute bottom-0 left-1/2 -ml-[150px] h-[400px] w-[300px] origin-bottom [scale:var(--fit,1)]">{pictures[i]}</div>
            </div>
            <button
              type="button"
              aria-label={`Play step ${i + 1}, ${s.title}`}
              onClick={() => go(i)}
              className="absolute inset-0 cursor-pointer rounded-panel -outline-offset-6 outline-on-tint motion-reduce:hidden"
            >
              <span className="absolute top-10 right-4.5 grid size-10 place-items-center rounded-full bg-white/70 sm:hidden">
                <ArrowClockwise size={19} aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-2 flex justify-center sm:hidden">
        {STEPS.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-label={`Step ${i + 1}, ${s.title}`}
            aria-current={i === showing ? "step" : undefined}
            onClick={() => go(i)}
            className={`grid h-11 cursor-pointer place-items-center transition-[width] duration-300 ${i === showing ? "w-10" : "w-6"}`}
          >
            <span className={`h-2 rounded-full transition-[width,background-color] duration-300 ${i === showing ? "w-6 bg-berry-text" : "w-2 bg-field"}`} />
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-center sm:mt-8">
        <button type="button" onClick={toggle} className={`${button.base} ${button.md} ${button.quiet} gap-2 motion-reduce:hidden`}>
          {state === "playing" ? <Pause size={17} weight="fill" aria-hidden="true" /> : <Play size={17} weight="fill" aria-hidden="true" />}
          {{ playing: "Pause", paused: "Play", ended: "Play again" }[state]}
        </button>
      </div>
    </>
  );
}

/** The customer's phone, 262 by 540. */
function Handset({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={`absolute top-0 left-0 h-[540px] w-[262px] origin-top-left rounded-[46px] bg-phone p-[9px] shadow-lift transition-transform duration-900 ${GLIDE} ${className}`}>
      <div className="relative h-full overflow-hidden rounded-[37px] bg-forest">{children}</div>
    </div>
  );
}

/** The corners a camera puts round what it's reading. */
function Corners() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 size-full fill-none stroke-white stroke-[3.5]" strokeLinecap="round">
      <path d="M3 22V13A10 10 0 0 1 13 3H22M78 3H87A10 10 0 0 1 97 13V22M97 78V87A10 10 0 0 1 87 97H78M22 97H13A10 10 0 0 1 3 87V78" />
    </svg>
  );
}

function Field({ label, active, children }: { label: string; active: boolean; children: ReactNode }) {
  return (
    <span className="flex flex-col gap-1.5 text-[13px] font-semibold">
      {label}
      <span className={`h-11 rounded-[11px] border-2 px-3 py-2.5 text-[15px] leading-5 font-normal transition-colors duration-200 ${active ? "border-berry" : "border-forest-line"}`}>{children}</span>
    </span>
  );
}

/** A button on the drawn phone, with the mark of a thumb when it's pressed. */
function ScreenButton({ pressed, className, style, children }: { pressed: boolean; className: string; style?: React.CSSProperties; children: ReactNode }) {
  return (
    <span className={`grid h-12 place-items-center rounded-full text-[15px] font-semibold transition-[opacity,translate,scale] duration-300 ${pressed ? "scale-95" : ""} ${className}`} style={style}>
      {children}
      <span className={`absolute size-11.5 rounded-full bg-on-tint/30 outline-2 outline-white/70 transition-[opacity,scale] duration-200 ${pressed ? "" : "scale-170 opacity-0"}`} />
    </span>
  );
}
