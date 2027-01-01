"use client";

import { Check, Pause, Play } from "@phosphor-icons/react/ssr";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FACES, THEMES, TRADES } from "@/content/stamp-cards";
import { themeOf } from "@/lib/card-design";
import { useDesign } from "./design-state";
import { prefersStill, useFirstSight } from "./hooks";
import { button, Heading, PhoneMessage } from "./parts";
import { FakeQr, StampCard } from "./stamp-card";

/** `from` is when the step starts, in seconds, and `still` the moment that shows it best without movement. */
const STEPS = [
  { title: "Scan", body: "They point their camera at the sign on your counter.", tint: "bg-petal", from: 0, still: 1.9 },
  { title: "Join", body: "First name and email. No app, no password.", tint: "bg-leaf", from: 3.4, still: 6.45 },
  { title: "Keep", body: "The card goes in the wallet already on their phone.", tint: "bg-haze", from: 7, still: 8.2 },
  { title: "Collect", body: "They hold it up by the till. The stamp lands by itself.", tint: "bg-lilac-soft", from: 9.9, still: 15 },
];
const END = 15;

/** When each thing happens, in seconds. */
const AT = {
  phoneIn: 0.35, signRead: 1.9, tapLink: 2.9, form: 3.4, typeName: 4.1, typeEmail: 4.8, tapAdd: 6.5,
  card: 7, wallet: 8.2, till: 9.9, holdUp: 11, stamp: 11.8, stamped: 12.2,
};
/** Every moment the picture changes. Between them only the typing and the progress bars move. */
const MOMENTS = Object.values(AT);
const momentAt = (t: number) => MOMENTS.findLast((m) => m <= t) ?? 0;
const typed = (t: number, from: number, perLetter: number) => Math.max(0, Math.floor((t - from) / perLetter));
const letters = (t: number) => ({ name: typed(t, AT.typeName, 0.16), email: typed(t, AT.typeEmail + 0.1, 0.085) });

const GLIDE = "ease-[cubic-bezier(0.16,1,0.3,1)]";

/** How a customer gets their card: one scene that plays through, with whatever card the visitor has designed further up. */
export function GettingACard() {
  const { design, touched } = useDesign();
  // Rests on the finished picture, which is also what shows without JavaScript.
  const [scene, setScene] = useState({ now: momentAt(END), name: 99, email: 99 });
  const [state, setState] = useState<"playing" | "paused" | "ended">("ended");
  const time = useRef(END);
  const frame = useRef(0);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function show(t: number) {
    time.current = t;
    const next = { now: momentAt(t), ...letters(t) };
    setScene((s) => (s.now === next.now && s.name === next.name && s.email === next.email ? s : next));
    bars.current.forEach((bar, i) => {
      const { from } = STEPS[i];
      const to = STEPS[i + 1]?.from ?? END;
      if (bar) bar.style.scale = `${Math.min(1, Math.max(0, (t - from) / (to - from)))} 1`;
    });
  }

  function play(from: number) {
    cancelAnimationFrame(frame.current);
    show(from);
    setState("playing");
    let last = performance.now();
    const tick = (at: number) => {
      // A slow frame, or a tab left in the background, mustn't skip ahead.
      const t = prefersStill() ? END : time.current + Math.min(0.1, Math.max(0, at - last) / 1000);
      last = at;
      show(Math.min(t, END));
      if (t >= END) setState("ended");
      else frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  function toggle() {
    if (state === "playing") {
      cancelAnimationFrame(frame.current);
      setState("paused");
    } else play(state === "ended" ? 0 : time.current);
  }

  const stage = useFirstSight<HTMLDivElement>(() => {
    // Not if they've already pressed something.
    if (time.current === END && !prefersStill()) play(0);
  }, 0.5);

  // The scene is drawn at one size and shrunk or grown to fit.
  const drawing = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fit = new ResizeObserver(() => {
      if (stage.current && drawing.current) drawing.current.style.scale = `${stage.current.clientWidth / drawing.current.offsetWidth}`;
    });
    if (stage.current) fit.observe(stage.current);
    return () => fit.disconnect();
  }, [stage]);

  const { now } = scene;
  const current = STEPS.findLastIndex((s) => s.from <= now);

  const theme = themeOf(design.colour);
  const face = FACES[design.face];
  const name = design.name || "Your business";
  const reward = design.reward || "a reward";
  const customer = TRADES[design.trade].customer;
  const email = `${customer.toLowerCase()}@example.com`;
  const paint = { background: theme.body, color: theme.ink };
  const signWords = touched ? `${design.goal} stamps, then ${reward[0].toLowerCase()}${reward.slice(1)}` : "Your 10th coffee is on us";

  const signOut = now >= AT.form;
  const tillIn = now >= AT.till;
  const stamped = now >= AT.stamped;
  const place =
    now < AT.phoneIn
      ? "translate-x-[460px] translate-y-[60px] rotate-12 sm:translate-x-[760px] sm:translate-y-[70px]"
      : now < AT.form
        ? "translate-x-[172px] translate-y-[10px] -rotate-5 scale-86 sm:translate-x-[356px] sm:translate-y-[44px] sm:-rotate-6 sm:scale-100"
        : now < AT.till
          ? "translate-x-[79px] translate-y-[10px] sm:translate-x-[219px] sm:translate-y-[40px]"
          : now < AT.holdUp
            ? "translate-x-[192px] translate-y-[10px] scale-84 sm:translate-x-[400px] sm:translate-y-[44px] sm:scale-100"
            : "translate-x-[184px] translate-y-[6px] -rotate-5 scale-84 sm:translate-x-[338px] sm:translate-y-[44px] sm:-rotate-6 sm:scale-100";
  const standing = `absolute -left-3.5 origin-bottom scale-80 transition-transform duration-800 sm:left-[78px] sm:scale-100 ${GLIDE}`;
  const screen = "absolute inset-0 transition-[opacity,translate] duration-500";
  const walletCard = `absolute inset-x-3.5 h-[90px] rounded-[15px] px-4 py-3 text-[15px] font-semibold text-white transition-transform duration-700 ${GLIDE} ${now === AT.wallet ? "" : "-translate-y-[260px]"}`;

  return (
    <>
      <div className="flex flex-col items-center gap-4.5 text-center">
        <Heading>How a customer gets their card.</Heading>
        {touched && <p className="max-w-[34em] text-[19px] text-pretty text-ink-soft">Here’s how it goes with the card you’ve designed.</p>}
      </div>
      <div className="mt-11 grid grid-cols-1 items-center gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="order-last flex flex-col gap-5 lg:order-none">
          <ol className="grid grid-cols-4 gap-x-2.5 lg:grid-cols-1">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  aria-current={i === current ? "step" : undefined}
                  onClick={() => {
                    if (!prefersStill()) return play(s.from);
                    cancelAnimationFrame(frame.current);
                    setState("ended");
                    show(s.still);
                  }}
                  className={`block min-h-12 w-full cursor-pointer pb-1 text-left transition-colors duration-300 lg:pb-6.5 ${i === current ? "text-ink" : "text-muted hover:text-ink"}`}
                >
                  <span aria-hidden="true" className="block h-[3px] overflow-hidden rounded-full bg-line-strong">
                    <span
                      ref={(el) => {
                        bars.current[i] = el;
                      }}
                      className="block h-full origin-left bg-berry-text"
                    />
                  </span>
                  <span className="mt-3 block text-[clamp(15px,4.4vw,17px)] leading-tight font-bold tracking-[-0.03em] sm:text-xl lg:mt-4.5 lg:text-[30px]">
                    {i + 1}. {s.title}
                  </span>
                  <span className="sr-only lg:not-sr-only lg:mt-2 lg:block lg:text-lg lg:leading-[1.45]">{s.body}</span>
                </button>
              </li>
            ))}
          </ol>
          <p aria-hidden="true" className="min-h-[2lh] text-lg leading-[1.45] text-ink-soft sm:min-h-0 lg:hidden">
            {STEPS[current].body}
          </p>
          <button type="button" onClick={toggle} className={`${button.base} ${button.md} ${button.quiet} gap-2 self-start motion-reduce:hidden`}>
            {state === "playing" ? <Pause size={17} weight="fill" aria-hidden="true" /> : <Play size={17} weight="fill" aria-hidden="true" />}
            {{ playing: "Pause", paused: "Play", ended: "Play again" }[state]}
          </button>
        </div>

        <div ref={stage} aria-hidden="true" className={`relative mx-auto aspect-[420/560] w-full max-w-[756px] overflow-hidden rounded-panel transition-colors duration-700 sm:aspect-[700/620] sm:rounded-[36px] ${STEPS[current].tint}`}>
          <div ref={drawing} className="absolute top-0 left-0 h-[560px] w-[420px] origin-top-left text-on-tint sm:h-[620px] sm:w-[700px]">
            <div className={`absolute inset-x-0 -bottom-1 h-[88px] bg-forest transition-transform duration-800 sm:h-[108px] ${GLIDE} ${signOut && !tillIn ? "translate-y-[105%]" : ""}`} />

            {/* The sign on the counter. */}
            <div className={`${standing} bottom-[74px] w-[208px] sm:bottom-[94px] ${signOut ? "-translate-x-[420px] -rotate-8" : ""}`}>
              <div className="flex h-[292px] flex-col items-center justify-between rounded-2xl px-4.5 pt-6 pb-4.5 text-center shadow-card" style={paint}>
                <span className="line-clamp-4 text-[25px] leading-[1.04] font-bold tracking-[-0.03em] wrap-anywhere">{signWords}</span>
                <FakeQr className="size-[118px] flex-none rounded-[10px]" />
                <span className="line-clamp-1 text-sm wrap-anywhere" style={{ fontFamily: `${face.font}, var(--font-geist-sans), sans-serif`, fontWeight: face.weight }}>
                  {name}
                </span>
              </div>
              <div className="-mx-3 -mt-1 h-3.5 rounded-[5px] bg-phone" />
            </div>

            {/* The owner's tablet by the till. */}
            <div className={`${standing} bottom-[74px] w-[230px] sm:bottom-[94px] ${tillIn ? "" : "-translate-x-[440px]"}`}>
              <div className="h-[306px] rounded-[26px] bg-phone p-[9px] shadow-card">
                <div className={`flex h-full flex-col items-center justify-center gap-4 rounded-[18px] text-center ${stamped ? "bg-leaf" : "bg-forest text-white"}`}>
                  {stamped ? (
                    <>
                      <span className="grid size-[104px] place-items-center rounded-full bg-on-tint text-white">
                        <Check size={54} weight="bold" />
                      </span>
                      <span className="text-[23px] leading-tight font-bold tracking-[-0.03em]">{customer} is stamped</span>
                    </>
                  ) : (
                    <>
                      <span className="relative size-32">
                        <Corners />
                        <span className={`absolute inset-x-2.5 h-[3px] rounded-full bg-pink transition-[top,opacity] duration-600 ${now >= AT.stamp ? "top-28" : now >= AT.holdUp ? "top-15" : "top-3 opacity-0"}`} />
                      </span>
                      <span className="max-w-[9em] text-[19px] leading-tight font-semibold tracking-[-0.02em]">Hold your card up to the camera</span>
                    </>
                  )}
                </div>
              </div>
              <div className="mx-auto -mt-0.5 h-[34px] w-16 bg-phone" />
              <div className="mx-auto h-3 w-[150px] rounded-t-md bg-phone" />
            </div>

            {/* The customer's phone. */}
            <div className={`absolute top-0 left-0 h-[540px] w-[262px] rounded-[46px] bg-phone p-[9px] shadow-lift ${now < AT.phoneIn ? "" : `transition-transform duration-950 ${GLIDE}`} ${place}`}>
              <div className="relative h-full overflow-hidden rounded-[37px] bg-forest">
                <div className={`${screen} bg-forest-line ${now < AT.form ? "" : "opacity-0"}`}>
                  <div
                    className={`absolute top-[62px] left-[22px] flex h-[300px] w-[200px] flex-col items-center justify-between rounded-[14px] px-3.5 py-5 text-center transition-transform duration-900 ${GLIDE} ${now < AT.phoneIn ? "-translate-x-[70px] translate-y-[30px] scale-80" : now < AT.signRead ? "-translate-x-3 translate-y-2 scale-92" : ""}`}
                    style={paint}
                  >
                    <span className="line-clamp-4 text-[23px] leading-[1.04] font-bold tracking-[-0.03em] wrap-anywhere">{signWords}</span>
                    <FakeQr className="size-[126px] flex-none rounded-[10px]" />
                  </div>
                  <span className={`absolute top-[201px] left-[44px] size-[156px] transition-transform duration-500 ${GLIDE} ${now < AT.signRead ? "scale-128" : ""}`}>
                    <Corners />
                  </span>
                  <ScreenButton pressed={now === AT.tapLink} className={`absolute inset-x-5.5 bottom-[64px] bg-white ${now < AT.signRead ? "translate-y-6 opacity-0" : ""}`}>
                    Get your card
                  </ScreenButton>
                </div>

                <div className={`${screen} flex flex-col gap-4 bg-white px-5 pt-11.5 ${GLIDE} ${now < AT.form ? "translate-y-15 opacity-0" : now < AT.card ? "" : "opacity-0"}`}>
                  <span className="line-clamp-3 text-[25px] leading-[1.08] font-bold tracking-[-0.03em] wrap-anywhere">Get your card for {name}</span>
                  <Field label="First name" active={now === AT.typeName}>
                    {customer.slice(0, scene.name)}
                  </Field>
                  <Field label="Email" active={now === AT.typeEmail}>
                    {email.slice(0, scene.email)}
                  </Field>
                  <ScreenButton pressed={now === AT.tapAdd} className="mt-1.5 inset-ring-1 inset-ring-black/10" style={paint}>
                    Add my card
                  </ScreenButton>
                </div>

                <div className={`${screen} bg-forest ${now < AT.card ? "opacity-0" : ""}`}>
                  <span className={`absolute top-8 left-4.5 text-[23px] font-bold tracking-[-0.03em] text-white transition-opacity duration-300 ${now === AT.wallet ? "" : "opacity-0"}`}>Wallet</span>
                  <div className={`${walletCard} top-[78px]`} style={{ background: THEMES.cobalt.body }}>
                    Bank card
                  </div>
                  <div className={`${walletCard} top-[122px] shadow-[0_-3px_8px_rgb(0_0_0/0.18)]`} style={{ background: THEMES.teal.body }}>
                    Train ticket
                  </div>
                </div>

                <div
                  className={`absolute top-0 left-3.5 w-[216px] transition-transform duration-800 ${GLIDE} ${now < AT.card ? "translate-y-[560px] scale-90" : now < AT.wallet ? "translate-y-[130px] scale-103" : now < AT.till ? "translate-y-[166px]" : "translate-y-[124px]"}`}
                >
                  <StampCard design={design} filled={now < AT.stamp ? 0 : 1} landing />
                </div>

                <div className={`absolute inset-x-2.5 top-6.5 transition-[opacity,translate,scale] duration-500 ${GLIDE} ${stamped ? "" : "-translate-y-12 scale-96 opacity-0"}`}>
                  <PhoneMessage from={name} className="bg-white wrap-anywhere">
                    Stamp added. {design.goal - 1} more to go.
                  </PhoneMessage>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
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
