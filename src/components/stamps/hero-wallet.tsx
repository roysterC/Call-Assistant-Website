"use client";

import { useEffect, useRef, useState } from "react";
import type { TradeName } from "@/content/stamp-cards";
import { startingDesign, type CardDesign } from "@/lib/card-design";
import { prefersStill } from "./hooks";
import { Phone, PhoneMessage } from "./parts";
import { StampCard } from "./stamp-card";

type Name = "cafe" | "dogs" | "cars" | "hair" | "nails" | "salon";
const CARDS: Record<Name, { trade: TradeName; design: CardDesign }> = {
  hair: { trade: "hair", design: startingDesign("hair") },
  dogs: { trade: "dogs", design: startingDesign("dogs") },
  nails: { trade: "nails", design: startingDesign("nails") },
  cafe: { trade: "cafe", design: startingDesign("cafe") },
  cars: { trade: "cars", design: startingDesign("cars") },
  salon: { trade: "hair", design: { ...startingDesign("hair"), look: "photo", photo: "/images/stamps/salon.jpg", colour: "violet", face: "fine" } },
};

/** How much of each card shows above the one in front, in pixels. */
const STRIP = 45;

/** The hero's wallet. Any card can be tapped: it comes to the front and gets a stamp. */
export function HeroWallet() {
  const [order, setOrder] = useState<Name[]>(["hair", "dogs", "nails", "cafe"]);
  const [filled, setFilled] = useState<Record<Name, number>>({ hair: 5, dogs: 6, nails: 4, cafe: 9, cars: 4, salon: 5 });
  const [last, setLast] = useState<Name | null>(null);
  const [count, setCount] = useState(0);
  const started = useRef(false);
  const scene = useRef<HTMLDivElement>(null);

  function stamp(name: Name) {
    started.current = true;
    setOrder((o) => (o.includes(name) ? [...o.filter((n) => n !== name), name] : o));
    setFilled((f) => ({ ...f, [name]: f[name] >= CARDS[name].design.goal ? 1 : f[name] + 1 }));
    setLast(name);
    setCount((c) => c + 1);
  }

  // One stamp lands by itself, to show that they do.
  useEffect(() => {
    const timer = setTimeout(() => !started.current && stamp("cafe"), 1600);
    return () => clearTimeout(timer);
  }, []);

  // The cards lean away from the pointer, the side ones most.
  function lean(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || !scene.current || prefersStill()) return;
    const box = scene.current.getBoundingClientRect();
    scene.current.style.setProperty("--lean-x", `${((e.clientX - box.left) / box.width - 0.5).toFixed(3)}`);
    scene.current.style.setProperty("--lean-y", `${((e.clientY - box.top) / box.height - 0.5).toFixed(3)}`);
  }

  const card = (name: Name) => <StampCard design={CARDS[name].design} filled={filled[name]} landing={last === name} />;
  const label = (name: Name) => `Stamp the ${CARDS[name].design.name} card, ${filled[name]} of ${CARDS[name].design.goal}`;
  const side = "absolute w-[clamp(200px,26vw,350px)] animate-deal";
  const leaning = "block w-full cursor-pointer rounded-[16px] transition-transform duration-500 ease-out active:scale-[0.97]";

  const goal = last ? CARDS[last].design.goal : 0;
  const left = last ? goal - filled[last] : 0;

  return (
    <div ref={scene} onPointerMove={lean} className="relative mx-auto h-[684px] max-w-[1408px] overflow-clip rounded-[36px]">
      <div className="absolute inset-x-0 top-35 bottom-0 rounded-[36px] bg-pink" />
      <div className={`${side} top-47 left-[calc(50%-clamp(232px,39vw,560px))] -rotate-9 [--deal-from:60%]`}>
        <button type="button" aria-label={label("cars")} onClick={() => stamp("cars")} className={`${leaning} translate-x-[calc(var(--lean-x,0)*-44px)] translate-y-[calc(var(--lean-y,0)*-34px)] hover:rotate-2`}>
          {card("cars")}
        </button>
      </div>
      <div className={`${side} top-51 right-[calc(50%-clamp(232px,39vw,560px))] rotate-9 [--deal-from:-60%]`}>
        <button type="button" aria-label={label("salon")} onClick={() => stamp("salon")} className={`${leaning} translate-x-[calc(var(--lean-x,0)*-44px)] translate-y-[calc(var(--lean-y,0)*-34px)] hover:-rotate-2`}>
          {card("salon")}
        </button>
      </div>

      <Phone className="absolute inset-x-0 top-0 mx-auto h-[620px] w-[min(290px,76vw)] shadow-lift">
        <div className="flex items-baseline justify-between px-1 pt-1">
          <span className="text-[26px] leading-tight font-bold tracking-[-0.03em]">Wallet</span>
          <span className="text-[15px] font-medium tabular-nums">14:32</span>
        </div>
        <div role="status" className="min-h-[82px]">
          {last && (
            <div key={count} className="animate-note">
              <PhoneMessage from={CARDS[last].design.name}>
                {left ? `Stamp added. ${left} more ${left === 1 ? "visit" : "visits"} to go.` : `Your ${CARDS[last].design.reward[0].toLowerCase()}${CARDS[last].design.reward.slice(1)} is ready.`}
              </PhoneMessage>
            </div>
          )}
        </div>
        <ul className="relative flex-1">
          {/* In a fixed order, so a card slides to its new place instead of being redrawn there. */}
          {(["hair", "dogs", "nails", "cafe"] as const).map((name) => {
            const place = order.indexOf(name);
            return (
              <li key={name} className="absolute inset-x-0 top-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ zIndex: place, transform: `translateY(${place * STRIP}px)` }}>
                <button type="button" aria-label={label(name)} onClick={() => stamp(name)} className="block w-full cursor-pointer rounded-[12px] transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98]">
                  {card(name)}
                </button>
              </li>
            );
          })}
        </ul>
      </Phone>
      <p className="absolute inset-x-0 bottom-4.5 text-center text-[17px] font-medium text-on-tint">Tap a card to stamp it</p>
    </div>
  );
}
