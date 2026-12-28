"use client";

import { useState, type ReactNode } from "react";
import { FACES, THEMES, TRADES } from "@/content/stamp-cards";
import { themeOf } from "@/lib/card-design";
import { useDesign } from "./design-state";
import { useFirstSight } from "./hooks";
import { Heading, PhoneMessage } from "./parts";
import { FakeQr, StampCard } from "./stamp-card";

/** How a customer gets their card, shown with whatever card the visitor has designed further up. */
export function GettingACard() {
  const { design, touched } = useDesign();
  const [arrived, setArrived] = useState(false);
  const list = useFirstSight<HTMLOListElement>(() => setArrived(true), 0.4);

  const theme = themeOf(design.colour);
  const face = FACES[design.face];
  const name = design.name || "Your business";
  const reward = design.reward || "a reward";
  const customer = TRADES[design.trade].customer;
  const paint = { background: theme.body, color: theme.ink };

  const mock = "mt-1 block rounded-[10px] border-[1.5px] border-forest-line px-2.5 py-2 text-sm font-normal";
  const wallet = "rounded-[14px] px-3 pt-2.5 pb-8.5 text-sm font-semibold shadow-[0_-3px_8px_rgb(0_0_0/0.18)]";
  const steps: { title: string; body: string; tint: string; picture: ReactNode }[] = [
    {
      title: "Scan",
      body: "They scan the sign on your counter.",
      tint: "bg-petal",
      picture: (
        <div className="flex h-80 w-[210px] translate-y-2 -rotate-4 flex-col items-center gap-4 rounded-t-[18px] px-4.5 py-5.5 text-center shadow-card transition-colors duration-300" style={paint}>
          <span className="text-[25px] leading-[1.02] font-bold tracking-[-0.03em] wrap-anywhere">{touched ? `${design.goal} stamps, then ${reward[0].toLowerCase()}${reward.slice(1)}` : "Your 10th coffee is on us"}</span>
          <FakeQr className="size-28 flex-none rounded-[10px]" />
          <span className="line-clamp-1 text-sm wrap-anywhere" style={{ fontFamily: `${face.font}, var(--font-geist-sans), sans-serif`, fontWeight: face.weight }}>
            {name}
          </span>
        </div>
      ),
    },
    {
      title: "Join",
      body: "First name and email. No password.",
      tint: "bg-leaf",
      picture: (
        <SmallPhone className="bg-white text-on-tint">
          <span className="text-[19px] font-bold tracking-[-0.02em]">Get your card</span>
          <span className="text-xs font-semibold">
            First name <span className={mock}>{customer}</span>
          </span>
          <span className="text-xs font-semibold">
            Email <span className={mock}>{customer.toLowerCase()}@example.com</span>
          </span>
          <span className="rounded-full p-3 text-center text-sm font-semibold inset-ring-1 inset-ring-black/10 transition-colors duration-300" style={paint}>
            Add my card
          </span>
        </SmallPhone>
      ),
    },
    {
      title: "Keep",
      body: "The card goes in the wallet already on their phone.",
      tint: "bg-haze",
      picture: (
        <SmallPhone className="bg-forest text-white">
          <span className="text-[19px] font-bold tracking-[-0.02em]">Wallet</span>
          <div>
            <div className={wallet} style={{ background: THEMES.cobalt.body }}>
              Bank card
            </div>
            <div className={`${wallet} -mt-5.5`} style={{ background: THEMES.teal.body }}>
              Train ticket
            </div>
            <div className={`-mt-5.5 transition-transform delay-300 duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${arrived ? "" : "translate-y-44"}`}>
              <StampCard design={design} filled={0} />
            </div>
          </div>
        </SmallPhone>
      ),
    },
    {
      title: "Collect",
      body: "You scan their card. The stamp appears.",
      tint: "bg-lilac-soft",
      picture: (
        <SmallPhone className="bg-white text-on-tint">
          <PhoneMessage from={name} className="bg-leaf wrap-anywhere">
            Stamp added. {design.goal - 1} more to go.
          </PhoneMessage>
          <StampCard design={design} filled={1} landing={arrived} />
        </SmallPhone>
      ),
    },
  ];
  return (
    <>
      <div className="flex flex-col items-center gap-4.5 text-center">
        <Heading>How a customer gets their card.</Heading>
        {touched && <p className="max-w-[34em] text-[19px] text-pretty text-ink-soft">Here’s how it goes with the card you’ve designed.</p>}
      </div>
      <ol ref={list} className="mt-11 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className={`flex flex-col overflow-hidden rounded-panel text-on-tint ${s.tint}`}>
            <div className="flex flex-col gap-2 px-6 pt-7">
              <h3 className="text-[26px] leading-tight font-bold tracking-[-0.03em]">
                {i + 1}. {s.title}
              </h3>
              <p className="leading-[1.45] text-on-tint-soft">{s.body}</p>
            </div>
            <div aria-hidden="true" className="mt-auto flex h-[330px] justify-center overflow-hidden px-5 pt-7">
              {s.picture}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

/** The top of a phone, cut off by the panel it sits in. */
function SmallPhone({ children, className }: { children: ReactNode; className: string }) {
  return (
    <div className="h-90 w-[230px] rounded-t-[34px] bg-phone px-2 pt-2">
      <div className={`flex h-full flex-col gap-2.5 overflow-hidden rounded-t-[27px] px-3.5 py-6 ${className}`}>{children}</div>
    </div>
  );
}
