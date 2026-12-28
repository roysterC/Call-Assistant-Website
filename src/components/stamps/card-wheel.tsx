"use client";

import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/ssr";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { TRADES, type TradeName } from "@/content/stamp-cards";
import { prefersStill, useFirstSight } from "./hooks";
import { ExampleCard } from "./stamp-card";

/** Round the wheel, starting with the card in the middle. The first two and last two are its neighbours. */
const WHEEL: TradeName[] = ["cafe", "dogs", "hair", "flowers", "barber", "spa", "tattoo", "skin", "fitness", "lashes", "cars", "nails"];
const SIZE = WHEEL.length;

const wrap = (n: number, size = SIZE) => ((n % size) + size) % size;

/** Where card `i` sits when the wheel is turned to `turn`: along an arc, tilting with it. */
function placeOf(i: number, turn: number) {
  const from = wrap(i - turn + SIZE / 2) - SIZE / 2;
  return {
    transform: `translate(${(from * 94 - 50).toFixed(2)}%, ${Math.min(4.6 * from * from, 70).toFixed(2)}%) rotate(${(from * 7.5).toFixed(2)}deg)`,
    zIndex: 20 - Math.round(Math.abs(from) * 2),
  };
}

const WheelCard = memo(function WheelCard({ trade }: { trade: TradeName }) {
  return <ExampleCard trade={trade} className="transition-transform duration-300 ease-out group-hover:-translate-y-2.5" />;
});

/** A card for every trade, held like a hand. Drag or swipe to browse; tap one to start from it. */
export function CardWheel({ onPick }: { onPick: (trade: TradeName) => void }) {
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const turn = useRef(0);
  const target = useRef(0);
  const frame = useRef(0);
  const drag = useRef<{ x: number; turn: number; step: number; moved: boolean; lastX: number; lastTime: number; speed: number } | null>(null);
  const justDragged = useRef(false);
  const [middle, setMiddle] = useState(0);

  // Moved by hand rather than by state: twelve cards a frame is a lot to redraw.
  const show = useCallback((to: number) => {
    turn.current = to;
    cards.current.forEach((card, i) => card && Object.assign(card.style, placeOf(i, to)));
  }, []);

  const spinTo = useCallback(
    (to: number) => {
      target.current = to;
      setMiddle(wrap(Math.round(to)));
      cancelAnimationFrame(frame.current);
      if (prefersStill()) return show(to);
      let last = performance.now();
      const tick = (now: number) => {
        const gap = target.current - turn.current;
        if (Math.abs(gap) < 0.002) return show(target.current);
        show(turn.current + gap * (1 - Math.exp(-(now - last) / 130)));
        last = now;
        frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    },
    [show],
  );
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // It turns a little as it arrives, so it's plain that it turns.
  const stage = useFirstSight<HTMLDivElement>(() => {
    if (turn.current || drag.current || prefersStill()) return;
    show(-2.4);
    spinTo(0);
  }, 0.35);

  /** The short way round to card `i`. */
  const bring = (i: number) => spinTo(target.current + (wrap(i - target.current + SIZE / 2) - SIZE / 2));

  function down(e: React.PointerEvent) {
    justDragged.current = false;
    if (e.button) return;
    cancelAnimationFrame(frame.current);
    drag.current = { x: e.clientX, turn: turn.current, step: (cards.current[0]?.offsetWidth ?? 240) * 0.94, moved: false, lastX: e.clientX, lastTime: e.timeStamp, speed: 0 };
  }
  function move(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x) < 6) return;
      d.moved = true;
      stage.current?.setPointerCapture(e.pointerId);
    }
    const time = Math.max(1, e.timeStamp - d.lastTime);
    d.speed = 0.7 * ((e.clientX - d.lastX) / time) + 0.3 * d.speed;
    d.lastX = e.clientX;
    d.lastTime = e.timeStamp;
    show(d.turn - (e.clientX - d.x) / d.step);
  }
  function up(e: React.PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    justDragged.current = d.moved;
    // Held still before letting go: no throw.
    const throwBy = d.moved && e.timeStamp - d.lastTime < 80 ? (d.speed * 220) / d.step : 0;
    spinTo(Math.round(turn.current - Math.max(-3, Math.min(3, throwBy))));
  }

  const arrow = "grid size-11.5 cursor-pointer place-items-center rounded-full bg-surface text-ink inset-ring-[1.5px] inset-ring-line-strong transition-[box-shadow,transform] hover:inset-ring-ink active:scale-95";

  return (
    <div role="group" aria-label="Example cards">
      <div
        ref={stage}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="relative mt-4 h-[clamp(300px,33vw,460px)] cursor-grab touch-pan-y overflow-x-clip select-none active:cursor-grabbing"
      >
        {WHEEL.map((trade, i) => (
          <button
            key={trade}
            ref={(el) => {
              cards.current[i] = el;
            }}
            type="button"
            aria-label={`Start from the ${TRADES[trade].label.toLowerCase()} card`}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && bring(i)}
            onClick={(e) => {
              if (justDragged.current && e.detail) return; // detail is 0 from the keyboard
              bring(i);
              onPick(trade);
            }}
            className="group absolute top-10 left-1/2 w-[clamp(190px,20vw,280px)] cursor-[inherit] rounded-[13px]"
            style={placeOf(i, 0)}
          >
            <WheelCard trade={trade} />
          </button>
        ))}
      </div>
      <div className="mb-9 flex items-center justify-center gap-4 px-4">
        <button type="button" aria-label="Previous card" onClick={() => spinTo(Math.round(target.current) - 1)} className={arrow}>
          <ArrowLeft size={18} weight="bold" aria-hidden="true" />
        </button>
        <p className="w-52 text-center leading-tight">
          <b className="block text-lg font-semibold">{TRADES[WHEEL[middle]].label}</b>
          <span className="text-[15px] text-muted">Tap a card to start from it</span>
        </p>
        <button type="button" aria-label="Next card" onClick={() => spinTo(Math.round(target.current) + 1)} className={arrow}>
          <ArrowRight size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
