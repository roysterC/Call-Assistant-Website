"use client";

import { Check } from "@phosphor-icons/react/ssr";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { TRADES, type TradeName } from "@/content/stamp-cards";
import { startingDesign } from "@/lib/card-design";
import { prefersStill, useFirstSight } from "./hooks";
import { Phone } from "./parts";
import { StampCard } from "./stamp-card";

const lowerFirst = (s: string) => s[0].toLowerCase() + s.slice(1);

/** Three made-up customers, each with their card open on their phone. */
const PEOPLE: { trade: TradeName; from: number }[] = [
  { trade: "cafe", from: 8 },
  { trade: "hair", from: 5 },
  { trade: "dogs", from: 6 },
];

/**
 * Hold a customer's phone up to the camera (drag it there, or tap it) and the
 * stamp lands by itself, as it will at a real counter: the camera stays open
 * and there's nothing to press for each customer.
 */
export function ScanDemo({ children }: { children: ReactNode }) {
  const [filled, setFilled] = useState(PEOPLE.map((p) => p.from));
  /** Whose phone is away from the row, and how far. */
  const [away, setAway] = useState<{ who: number; x: number; y: number; scale: number; dragging: boolean } | null>(null);
  const [phase, setPhase] = useState<"ready" | "reading" | "stamped">("ready");
  const [last, setLast] = useState<number | null>(null);

  const homes = useRef<(HTMLLIElement | null)[]>([]);
  const target = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const used = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const grab = useRef<{ who: number; x: number; y: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /** From a phone's place in the row to the middle of the camera's view, filling most of it. */
  function toCamera(who: number) {
    const home = homes.current[who]!.getBoundingClientRect();
    const camera = target.current!.getBoundingClientRect();
    return { x: camera.left + camera.width / 2 - home.left - home.width / 2, y: camera.top + camera.height / 2 - home.top - home.height / 2, scale: (camera.width * 0.86) / home.width };
  }

  function holdUp(who: number) {
    if (busy.current) return;
    busy.current = used.current = true;
    grab.current = null;
    const later = (ms: number, action: () => void) => timers.current.push(setTimeout(action, ms));
    setAway({ who, ...toCamera(who), dragging: false });
    setLast(who);
    setPhase("reading");
    later(950, () => {
      const goal = TRADES[PEOPLE[who].trade].goal;
      setFilled((all) => all.map((n, i) => (i !== who ? n : n >= goal ? 0 : n + 1)));
      setPhase("stamped");
    });
    later(2700, () => setAway(null));
    later(3150, () => {
      setPhase("ready");
      busy.current = false;
    });
  }

  // The first customer goes by themselves.
  const scene = useFirstSight<HTMLDivElement>(() => {
    if (!used.current && !prefersStill()) holdUp(0);
  }, 0.6);

  // Dragging is for a mouse or pen. On a touch screen the same movement scrolls the page, so there it's a tap.
  function down(e: React.PointerEvent<HTMLButtonElement>, who: number) {
    justDragged.current = false;
    if (e.pointerType === "touch" || e.button || busy.current) return;
    grab.current = { who, x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: React.PointerEvent) {
    const g = grab.current;
    if (!g) return;
    const x = e.clientX - g.x;
    const y = e.clientY - g.y;
    if (!g.moved && Math.hypot(x, y) < 6) return;
    g.moved = justDragged.current = true;
    const camera = toCamera(g.who);
    // Like a real camera, it reads the card as soon as it's in view, without waiting for them to let go.
    if (Math.hypot(camera.x - x, camera.y - y) < 95) return holdUp(g.who);
    setAway({ who: g.who, x, y, scale: 1.1, dragging: true });
  }
  function up() {
    if (grab.current?.moved) setAway(null);
    grab.current = null;
  }

  const person = last === null ? null : TRADES[PEOPLE[last].trade];
  const count = last === null ? 0 : filled[last];
  const said =
    phase === "reading" || !person
      ? null
      : count === 0
        ? { title: `${person.customer}’s reward is used`, body: "Their next card has started." }
        : count === person.goal
          ? { title: `${person.customer}’s card is full`, body: `${person.rewards[0]} is ready.` }
          : { title: `${person.customer} is stamped`, body: `${person.goal - count} more until ${lowerFirst(person.rewards[0])}.` };

  return (
    <div ref={scene} className="grid grid-cols-1 items-center gap-x-[clamp(32px,6vw,96px)] gap-y-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5.5">
        {children}
        <ul className="relative z-10 mt-3 grid max-w-[540px] grid-cols-3 gap-[clamp(10px,1.6vw,22px)]">
          {PEOPLE.map(({ trade }, i) => {
            const t = TRADES[trade];
            const moved = away?.who === i ? away : null;
            return (
              <li
                key={trade}
                ref={(el) => {
                  homes.current[i] = el;
                }}
                className={moved || last === i ? "relative z-10" : "relative"}
              >
                <button
                  type="button"
                  aria-label={`Hold ${t.customer}’s phone up to the camera. ${t.business}, ${filled[i]} of ${t.goal} stamps`}
                  onClick={(e) => (!justDragged.current || !e.detail) && holdUp(i)} // detail is 0 from the keyboard
                  onPointerDown={(e) => down(e, i)}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={up}
                  className={`block w-full cursor-grab rounded-[20px] bg-phone p-1.5 pb-3 select-none outline-2 outline-forest-line active:cursor-grabbing ${moved?.dragging ? "" : "transition-transform duration-500 ease-[cubic-bezier(0.3,0.9,0.3,1)]"} ${moved ? "shadow-lift" : "hover:-translate-y-1.5"}`}
                  style={moved ? { transform: `translate(${moved.x}px, ${moved.y}px) scale(${moved.scale})` } : undefined}
                >
                  <StampCard design={startingDesign(trade)} filled={filled[i]} landing={last === i && phase !== "reading"} />
                </button>
                <span className="mt-2.5 block text-center text-[15px] leading-tight font-semibold">
                  {t.customer}
                  <span className="block font-normal text-on-forest-soft tabular-nums">
                    {filled[i]} of {t.goal}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="text-[15px] text-on-forest-soft">
          <span className="pointer-coarse:hidden">Drag a phone to the camera, or click it.</span>
          <span className="hidden pointer-coarse:inline">Tap a phone to hold it up.</span> The businesses and customers are made up.
        </p>
      </div>

      <Phone className="mx-auto min-h-[560px] w-full max-w-80 outline-2 outline-forest-line" inside="relative bg-linear-170 from-[#33352a] to-[#14160f]">
        <div className="flex items-center justify-between px-1.5 text-[15px] font-medium">
          <span>Your camera</span>
          <span className="tabular-nums">14:32</span>
        </div>
        <div ref={target} aria-hidden="true" className="relative mx-auto my-auto aspect-[4/5] w-full max-w-[250px]">
          {["top-0 left-0 rounded-tl-[26px] border-t-4 border-l-4", "top-0 right-0 rounded-tr-[26px] border-t-4 border-r-4", "bottom-0 left-0 rounded-bl-[26px] border-b-4 border-l-4", "right-0 bottom-0 rounded-br-[26px] border-r-4 border-b-4"].map((corner) => (
            <span key={corner} className={`absolute size-12 transition-colors duration-200 ${phase === "stamped" ? "border-leaf" : "border-white"} ${corner}`} />
          ))}
          <span className={`absolute inset-x-8 top-1/2 -translate-y-1/2 text-center text-[17px] leading-snug font-medium text-white/75 transition-opacity duration-200 ${phase === "ready" ? "" : "opacity-0"}`}>Hold up the next card</span>
        </div>
        <div role="status" className="min-h-[74px]">
          {said ? (
            <p key={`${last}-${count}`} className="flex animate-note items-center gap-3 rounded-[18px] bg-white px-3.5 py-3 text-sm leading-[1.35] text-on-tint">
              <span className="grid size-9 flex-none place-items-center rounded-full bg-leaf">
                <Check size={18} weight="bold" aria-hidden="true" />
              </span>
              <span>
                <b className="block font-semibold">{said.title}</b>
                {said.body}
              </span>
            </p>
          ) : (
            <p className="pt-6 text-center text-[15px] text-white/75">{phase === "reading" ? "Reading the card" : "Ready"}</p>
          )}
        </div>
      </Phone>
    </div>
  );
}
