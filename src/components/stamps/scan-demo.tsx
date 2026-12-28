"use client";

import { useState } from "react";
import { TRADES, type TradeName } from "@/content/stamp-cards";
import { startingDesign } from "@/lib/card-design";
import { button, LockScreenClock, Phone, PhoneMessage } from "./parts";
import { StampCard } from "./stamp-card";

const lowerFirst = (s: string) => s[0].toLowerCase() + s.slice(1);

/** Three made-up customers to scan. Each scan is one visit, so it can only be done once. */
export function ScanDemo({ children }: { children: React.ReactNode }) {
  const [shown, setShown] = useState(0);
  const [visits, setVisits] = useState<{ trade: TradeName; filled: number; done: boolean }[]>([
    { trade: "cafe", filled: 9, done: false },
    { trade: "hair", filled: 5, done: false },
    { trade: "dogs", filled: 6, done: false },
  ]);

  const visit = visits[shown];
  const trade = TRADES[visit.trade];
  const left = trade.goal - visit.filled;
  const reward = lowerFirst(trade.rewards[0]);

  function scan(i: number) {
    setShown(i);
    setVisits((all) => all.map((v, j) => (j === i && !v.done ? { ...v, filled: v.filled + 1, done: true } : v)));
  }

  return (
    <div className="grid grid-cols-1 items-center gap-x-[clamp(32px,6vw,96px)] gap-y-12 lg:grid-cols-2">
      <div className="flex flex-col gap-5.5">
        {children}
        <ul className="rounded-3xl bg-surface px-5 py-2 text-ink">
          {visits.map((v, i) => {
            const t = TRADES[v.trade];
            return (
              <li key={v.trade} className="flex items-center gap-3.5 border-t border-line py-3.5 first:border-t-0">
                <span className="min-w-0 flex-1 text-[17px] leading-tight font-semibold">
                  {t.customer}
                  <span className="mt-0.5 block text-sm font-normal text-muted">
                    {t.business}, {v.filled} of {t.goal}
                  </span>
                </span>
                <button type="button" onClick={() => scan(i)} aria-label={v.done ? `${t.customer}: stamped. Show the card` : `Scan ${t.customer}’s card`} className={`${button.base} ${button.md} ${v.done ? "bg-leaf text-on-tint hover:bg-leaf/80" : button.berry}`}>
                  {v.done ? "Stamped" : "Scan"}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="text-[15px] text-on-forest-soft">Try it. The businesses and customers are made up.</p>
      </div>
      <Phone className="mx-auto min-h-[590px] w-full max-w-80 outline-2 outline-forest-line">
        <LockScreenClock />
        <div role="status">
          <PhoneMessage from={trade.business}>
            {!visit.done ? `${visit.filled} of ${trade.goal} stamps so far.` : left ? `Stamp added. ${left} more ${left === 1 ? "visit" : "visits"} until your ${reward}.` : `Your ${reward} is ready.`}
          </PhoneMessage>
        </div>
        <StampCard key={visit.trade} design={startingDesign(visit.trade)} filled={visit.filled} landing={visit.done} className="mt-auto" />
      </Phone>
    </div>
  );
}
