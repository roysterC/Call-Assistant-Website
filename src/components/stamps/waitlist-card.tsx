"use client";

import { useEffect, useRef, useState } from "react";
import type { StampName } from "@/content/stamp-cards";

/** Decoration, in no one's order: people on the list agreed to be contacted, not to be shown. */
const PICTURES: StampName[] = ["scissors", "cup", "polish", "scissors", "paw", "star", "cup", "lash", "car", "scissors", "tulip", "barbell", "polish", "cup", "lotus", "star", "needle", "paw", "drop", "cup"];

/** A stamp card with a stamp for each business waiting, and the next space for the visitor. Past 19 the last space stays theirs. */
export function WaitlistCard({ count }: { count: number }) {
  const filled = Math.min(count, PICTURES.length - 1);

  // The stamps are on the card already, and lifted off while it's out of sight so they can land.
  const [landing, setLanding] = useState<"done" | "waiting" | "now">("done");
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const seen = new IntersectionObserver(
      ([entry]) => {
        setLanding(entry.isIntersecting ? "now" : "waiting");
        if (entry.isIntersecting) seen.disconnect();
      },
      { threshold: 0.35 },
    );
    if (card.current) seen.observe(card.current);
    return () => seen.disconnect();
  }, []);

  return (
    <div ref={card} className="w-full max-w-[600px] justify-self-center rounded-panel bg-berry p-[clamp(18px,2.4vw,32px)] text-on-berry shadow-card">
      <div className="mb-[clamp(16px,2vw,26px)] flex items-center justify-between gap-4">
        <span className="text-[clamp(20px,2vw,26px)] font-bold tracking-[-0.03em]">Kikai Stamps</span>
        <span className="text-right text-[15px] leading-tight">
          {count ? "On the list" : "Waitlist"}
          <b className="block text-xl font-semibold tabular-nums">{count || "Now open"}</b>
        </span>
      </div>
      <div className="grid grid-cols-5 gap-[clamp(8px,1vw,14px)] rounded-card bg-berry-band p-[clamp(14px,1.8vw,24px)]">
        {PICTURES.map((picture, i) =>
          i < filled ? (
            <span
              key={i}
              aria-hidden="true"
              className={`grid aspect-square place-items-center rounded-full bg-white text-berry ${landing === "waiting" ? "opacity-0 motion-reduce:opacity-100" : landing === "now" ? "animate-land" : ""}`}
              style={{ animationDelay: `${i * 110}ms` }}
            >
              <svg className="size-[56%] fill-current">
                <use href={`#stamp-${picture}`} />
              </svg>
            </span>
          ) : i === filled ? (
            <a key={i} href="#join" className="grid aspect-square place-items-center rounded-full border-[2.5px] border-dashed border-white text-xs font-bold tracking-tight sm:text-base transition-colors hover:bg-white hover:text-berry">
              Yours
            </a>
          ) : (
            <span key={i} aria-hidden="true" className="aspect-square rounded-full border-[1.5px] border-white/45" />
          ),
        )}
      </div>
    </div>
  );
}
