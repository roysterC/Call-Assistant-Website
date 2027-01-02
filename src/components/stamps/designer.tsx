"use client";

import { useRef, useState } from "react";
import type { TradeName } from "@/content/stamp-cards";
import { NAME_MAX, REWARD_MAX, themeOf } from "@/lib/card-design";
import { CardWheel } from "./card-wheel";
import { useDesign } from "./design-state";
import { Backs, Colours, Goal, Group, Ideas, Lettering, LiveDesign, Pictures, Stamps, TextColour, Trades, usePictures } from "./edit";
import { button } from "./parts";

const STEPS = ["Business", "Colour", "Lettering", "Stamp", "Pictures", "Reward"] as const;
type Step = (typeof STEPS)[number];

const field = "min-h-13.5 w-full rounded-[14px] border-[1.5px] border-field bg-surface px-4 text-[17px] font-normal text-ink";
const labelled = "flex flex-col gap-2 text-[15px] font-semibold";

export function Designer() {
  const { design, change, pickTrade } = useDesign();
  const [step, setStep] = useState<Step>("Business");
  /** Stamps on the card, once they've tried adding one. Until then there are three to go. */
  const [added, setAdded] = useState<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  const edit = { design, change };
  const pictures = usePictures(edit);
  const theme = themeOf(design.colour);
  const filled = Math.min(added ?? Math.max(1, design.goal - 3), design.goal);
  const left = design.goal - filled;
  const at = STEPS.indexOf(step);

  function start(trade: TradeName) {
    pickTrade(trade);
    setAdded(null);
  }

  function go(to: Step) {
    setStep(to);
    // Back to the top of the step, when its buttons were a long way down it.
    if (panel.current && panel.current.getBoundingClientRect().top < 0) panel.current.scrollIntoView();
  }

  return (
    <>
      <CardWheel
        onPick={(trade) => {
          start(trade);
          setStep("Business");
        }}
      />

      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-10">
        <div ref={panel} className="grid scroll-mt-4 grid-cols-1 overflow-clip rounded-[36px] bg-surface outline-[1.5px] outline-line lg:grid-cols-2">
          {/* On a phone it stays in view, so every change can be seen as it's made. Behind it, something from the card's own colours that it stands out against. */}
          <div className="z-[5] grid place-items-center px-5 py-5 transition-colors duration-300 max-lg:[@media(min-height:600px)]:sticky max-lg:[@media(min-height:600px)]:top-0 lg:p-8" style={{ background: theme.ink === "#ffffff" ? theme.first : theme.band }}>
            <div className="flex w-full max-w-[290px] flex-col gap-4 lg:max-w-[370px]">
              <p className="hidden rounded-[18px] bg-white px-4 py-3 text-[15px] leading-[1.35] text-on-tint shadow-note lg:block">
                <span className="flex justify-between gap-2">
                  <b className="font-semibold wrap-anywhere">{design.name || "Your business"}</b>
                  <span className="text-sm text-on-tint-soft">now</span>
                </span>
                {left ? `Stamp added. ${left} more ${left === 1 ? "visit" : "visits"} until your reward.` : "Your reward is ready."}
              </p>
              <LiveDesign {...edit} filled={filled} landing={added !== null} moving={step === "Pictures" && pictures.part === "photo"} />
            </div>
          </div>

          <div className="flex min-h-[470px] min-w-0 flex-col gap-6 px-5 py-6 sm:px-[clamp(20px,3.6vw,48px)] lg:min-h-[680px] lg:gap-7 lg:py-11">
            <div className="flex flex-col">
              <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                {STEPS.map((name, i) => (
                  <button
                    key={name}
                    type="button"
                    aria-current={name === step ? "step" : undefined}
                    onClick={() => go(name)}
                    className={`min-h-11 cursor-pointer border-t-[5px] text-left text-[15px] leading-tight font-semibold hover:text-ink sm:min-h-11.5 sm:pt-2.5 ${i <= at ? "border-berry" : "border-line"} ${name === step ? "text-ink" : "text-muted"}`}
                  >
                    <span className="max-sm:sr-only">{name}</span>
                  </button>
                ))}
              </div>
              {/* Where there's no room for six names. The buttons above reach down behind it. */}
              <p aria-hidden="true" className="pointer-events-none -mt-6.5 flex items-baseline justify-between text-xl leading-tight font-semibold sm:hidden">
                {step}
                <span className="text-[15px] font-normal text-muted">
                  {at + 1} of {STEPS.length}
                </span>
              </p>
            </div>

            {step === "Business" && (
              <>
                <label className={labelled}>
                  Name on the card
                  <input value={design.name} onChange={(e) => change({ name: e.target.value })} maxLength={NAME_MAX} autoComplete="organization" className={field} />
                </label>
                <Trades value={design.trade} onPick={start} />
              </>
            )}
            {step === "Colour" && (
              <>
                <Colours {...edit} />
                <Backs {...edit} />
              </>
            )}
            {step === "Lettering" && (
              <>
                <Lettering {...edit} />
                <TextColour {...edit} />
              </>
            )}
            {step === "Stamp" && (
              <>
                <Goal {...edit} />
                <Stamps {...edit} />
              </>
            )}
            {step === "Pictures" && (
              <>
                <Pictures {...edit} pictures={pictures} />
                <p className="text-sm text-muted">Your pictures stay on this device unless you join the list.</p>
              </>
            )}
            {step === "Reward" && (
              <>
                <label className={labelled}>
                  What do they get?
                  <input value={design.reward} onChange={(e) => change({ reward: e.target.value })} maxLength={REWARD_MAX} className={field} />
                </label>
                <Ideas {...edit} />
                <Group label="See it fill up">
                  <button type="button" onClick={() => setAdded(left ? filled + 1 : 0)} className={`${button.base} ${button.md} ${button.outline}`}>
                    {left ? "Add a stamp" : "Start again"}
                  </button>
                </Group>
              </>
            )}

            <div className="mt-auto flex flex-wrap gap-2.5">
              {at > 0 && (
                <button type="button" onClick={() => go(STEPS[at - 1])} className={`${button.base} ${button.lg} ${button.quiet} max-sm:px-5`}>
                  Back
                </button>
              )}
              {at < STEPS.length - 1 ? (
                <button type="button" onClick={() => go(STEPS[at + 1])} className={`${button.base} ${button.lg} ${button.berry} ml-auto`}>
                  {step === "Pictures" && !design.photo && !design.logo ? "Skip" : "Next"}
                </button>
              ) : (
                <a href="#join" className={`${button.base} ${button.lg} ${button.berry} ml-auto max-sm:px-4.5 max-sm:text-base!`}>
                  Keep it and join the list
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
