"use client";

import { useId, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { FACES, GOALS, LOOKS, STAMPS, THEMES, TRADES, type FaceName, type LookName, type ThemeName, type TradeName } from "@/content/stamp-cards";
import { NAME_MAX, REWARD_MAX, themeOf } from "@/lib/card-design";
import { shrinkLogo, shrinkPhoto } from "@/lib/shrink-image";
import { useDesign } from "./design-state";
import { button, Choice } from "./parts";
import { ExampleCard, StampCard } from "./stamp-card";

const STEPS = ["Business", "Look", "Stamp", "Reward"];

/** Five very different cards, held like a hand. Pressing one starts the designer from it. */
const FAN: { trade: TradeName; place: string }[] = [
  { trade: "cars", place: "max-md:hidden -translate-x-[234%] translate-y-[24%] -rotate-15" },
  { trade: "nails", place: "z-1 -translate-x-[144%] translate-y-[7%] -rotate-[7.5deg]" },
  { trade: "cafe", place: "z-2 -translate-x-1/2" },
  { trade: "dogs", place: "z-1 translate-x-[44%] translate-y-[7%] rotate-[7.5deg]" },
  { trade: "hair", place: "max-md:hidden translate-x-[134%] translate-y-[24%] rotate-15" },
];

const field = "min-h-13.5 w-full rounded-[14px] border-[1.5px] border-field bg-surface px-4 text-[17px] font-normal text-ink";

function Group({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2.5">
      <span id={id} className="text-[15px] font-semibold">
        {label}
      </span>
      {children}
    </div>
  );
}

/** A file or colour input that looks like the other buttons. */
function PickerButton({ children, ...input }: { children: ReactNode } & React.ComponentProps<"input">) {
  return (
    <label className={`${button.base} ${button.md} ${button.quiet} relative gap-2.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-olive`}>
      {children}
      <input {...input} className="absolute inset-0 size-full cursor-pointer opacity-0" />
    </label>
  );
}

export function Designer() {
  const { design, change, pickTrade } = useDesign();
  const [step, setStep] = useState(0);
  const [filled, setFilled] = useState(7);
  const [landing, setLanding] = useState(false);
  const [problem, setProblem] = useState("");
  const panel = useRef<HTMLDivElement>(null);

  const trade = TRADES[design.trade];
  const theme = themeOf(design.colour);
  const on = Math.min(filled, design.goal);
  const left = design.goal - on;
  const ownColour = design.colour.startsWith("#");
  // Behind the preview: something from the card's own colours that it stands out against.
  const backdrop = theme.ink === "#ffffff" ? theme.first : ownColour ? theme.second : theme.band;

  function start(name: TradeName) {
    pickTrade(name);
    setLanding(false);
    // Leave a couple to go, so there's something left to fill.
    setFilled(Math.min(TRADES[name].filled, TRADES[name].goal - 2));
  }

  function go(to: number) {
    setStep(to);
    setProblem("");
    // On a phone the buttons are a screen below the step's first choice.
    panel.current?.scrollIntoView({ block: "nearest" });
  }

  async function pickImage(e: ChangeEvent<HTMLInputElement>, kind: "logo" | "photo") {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setProblem("");
    try {
      change(kind === "logo" ? { logo: await shrinkLogo(file) } : { look: "photo", photo: await shrinkPhoto(file) });
    } catch {
      setProblem("We couldn’t open that picture. Try a PNG or JPG.");
    }
  }

  // The picked trade's own icons first.
  const stampChoices = [...trade.icons, ...STAMPS.filter((s) => !trade.icons.includes(s))];

  return (
    <>
      <div className="relative mt-4 h-[clamp(320px,35vw,480px)] overflow-clip">
        {FAN.map(({ trade: name, place }) => (
          <button
            key={name}
            type="button"
            aria-label={`Start from the ${TRADES[name].label.toLowerCase()} card`}
            onClick={() => start(name)}
            className={`absolute top-10 left-1/2 w-[clamp(190px,20vw,280px)] group cursor-pointer rounded-[13px] ${place}`}
          >
            <ExampleCard trade={name} className="transition-transform duration-300 ease-out group-hover:-translate-y-2.5" />
          </button>
        ))}
      </div>

      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 overflow-hidden rounded-[36px] bg-surface outline-[1.5px] outline-line lg:grid-cols-2">
          <div className="grid place-items-center px-[clamp(20px,4vw,56px)] py-[clamp(28px,4vw,56px)] transition-colors duration-300" style={{ background: backdrop }}>
            <div className="flex w-full max-w-[370px] flex-col gap-4">
              <p className="rounded-[18px] bg-white px-4 py-3 text-[15px] leading-[1.35] text-on-tint shadow-note">
                <span className="flex justify-between gap-2">
                  <b className="font-semibold wrap-anywhere">{design.name || "Your business"}</b>
                  <span className="text-sm text-on-tint-soft">now</span>
                </span>
                {left ? `Stamp added. ${left} more ${left === 1 ? "visit" : "visits"} until your reward.` : "Your reward is ready."}
              </p>
              <StampCard design={design} filled={on} landing={landing} />
            </div>
          </div>

          <div ref={panel} className="flex min-h-[640px] scroll-mt-4 flex-col gap-6.5 px-[clamp(20px,3.6vw,48px)] py-[clamp(24px,3.4vw,44px)]">
            <div className="grid grid-cols-4 gap-2">
              {STEPS.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => go(i)}
                  className={`min-h-11.5 cursor-pointer border-t-[5px] pt-2.5 text-left text-[13px] leading-tight font-semibold hover:text-ink min-[360px]:text-[15px] ${i <= step ? "border-berry" : "border-line"} ${i === step ? "text-ink" : "text-muted"}`}
                >
                  {name}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-6">
              {step === 0 && (
                <>
                  <label className="flex flex-col gap-2 text-[15px] font-semibold">
                    Name on the card
                    <input value={design.name} onChange={(e) => change({ name: e.target.value })} maxLength={NAME_MAX} autoComplete="organization" className={field} />
                  </label>
                  <Group label="What do you do?">
                    <div className="flex flex-wrap gap-2">
                      {(Object.keys(TRADES) as TradeName[]).map((name) => (
                        <Choice key={name} on={name === design.trade} onClick={() => start(name)}>
                          {TRADES[name].label}
                        </Choice>
                      ))}
                    </div>
                  </Group>
                </>
              )}

              {step === 1 && (
                <>
                  <Group label="Colours">
                    <div className="grid max-w-[340px] grid-cols-[repeat(auto-fill,46px)] gap-2.5">
                      {(Object.keys(THEMES) as ThemeName[]).map((name) => (
                        <button
                          key={name}
                          type="button"
                          aria-label={name}
                          aria-pressed={name === design.colour}
                          onClick={() => change({ colour: name })}
                          className={`size-11.5 cursor-pointer rounded-full ring-offset-3 ring-offset-surface ${name === design.colour ? "ring-3 ring-ink" : "inset-ring inset-ring-black/15"}`}
                          style={{ background: `conic-gradient(${THEMES[name].first} 0 50%, ${THEMES[name].body} 0)` }}
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <PickerButton type="color" value={theme.body} onChange={(e) => change({ colour: e.target.value as `#${string}` })}>
                        <span aria-hidden="true" className="size-5 rounded-full inset-ring inset-ring-black/15" style={{ background: ownColour ? theme.body : "conic-gradient(#b3264f, #ffcf4a, #0f5e56, #1b3a8c, #4a2378, #b3264f)" }} />
                        {ownColour ? "Change my colour" : "Use my brand colour"}
                      </PickerButton>
                    </div>
                  </Group>
                  <Group label="Background">
                    <div className="flex flex-wrap gap-2">
                      {(Object.keys(LOOKS) as LookName[]).map((name) => (
                        <Choice key={name} on={name === design.look} onClick={() => change({ look: name })}>
                          {LOOKS[name]}
                        </Choice>
                      ))}
                    </div>
                    {design.look === "photo" && (
                      <div>
                        <PickerButton type="file" accept="image/*" onChange={(e) => pickImage(e, "photo")}>
                          {design.photo ? "Change the photo" : "Choose a photo"}
                        </PickerButton>
                      </div>
                    )}
                  </Group>
                  <Group label="Lettering">
                    <div className="flex flex-wrap gap-2">
                      {(Object.keys(FACES) as FaceName[]).map((name) => (
                        <Choice
                          key={name}
                          on={name === design.face}
                          aria-label={`${name} lettering`}
                          onClick={() => change({ face: name })}
                          className="min-h-12.5! max-w-full rounded-[14px]! text-lg!"
                          style={{ fontFamily: `${FACES[name].font}, var(--font-geist-sans), sans-serif`, fontWeight: FACES[name].weight }}
                        >
                          <span className="truncate">{design.name || "Your name"}</span>
                        </Choice>
                      ))}
                    </div>
                  </Group>
                  <Group label="Your logo">
                    <div className="flex flex-wrap gap-2">
                      <PickerButton type="file" accept="image/*" onChange={(e) => pickImage(e, "logo")}>
                        {design.logo ? "Change the logo" : "Upload a logo"}
                      </PickerButton>
                      {design.logo && (
                        <button type="button" onClick={() => change({ logo: undefined })} className={`${button.base} ${button.md} text-ink hover:bg-card`}>
                          Remove it
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-muted">Your pictures stay on this device unless you join the list.</p>
                  </Group>
                  {problem && (
                    <p role="alert" className="rounded-part border-[1.5px] border-alert p-4">
                      {problem}
                    </p>
                  )}
                </>
              )}

              {step === 2 && (
                <>
                  <Group label="Choose your stamp">
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(50px,1fr))] gap-2">
                      {stampChoices.map((name) => (
                        <Choice key={name} on={name === design.stamp} aria-label={name} onClick={() => change({ stamp: name })} className="aspect-square min-h-0! rounded-[14px]! px-0!">
                          <svg aria-hidden="true" width="26" height="26" fill="currentColor">
                            <use href={`#stamp-${name}`} width="26" height="26" />
                          </svg>
                        </Choice>
                      ))}
                    </div>
                  </Group>
                  <Group label="Visits to earn the reward">
                    <div className="flex flex-wrap gap-2">
                      {GOALS.map((goal) => (
                        <Choice key={goal} on={goal === design.goal} onClick={() => change({ goal })}>
                          {goal}
                        </Choice>
                      ))}
                    </div>
                  </Group>
                </>
              )}

              {step === 3 && (
                <>
                  <label className="flex flex-col gap-2 text-[15px] font-semibold">
                    What do they get?
                    <input value={design.reward} onChange={(e) => change({ reward: e.target.value })} maxLength={REWARD_MAX} className={field} />
                  </label>
                  <Group label="Ideas for you">
                    <div className="flex flex-wrap gap-2">
                      {trade.rewards.map((reward) => (
                        <Choice key={reward} on={reward === design.reward} onClick={() => change({ reward })}>
                          {reward}
                        </Choice>
                      ))}
                    </div>
                  </Group>
                  <Group label="See it fill up">
                    <button
                      type="button"
                      onClick={() => {
                        setFilled(on < design.goal ? on + 1 : 1);
                        setLanding(true);
                      }}
                      className={`${button.base} ${button.md} ${button.outline} self-start`}
                    >
                      {left ? "Add a stamp" : "Start again"}
                    </button>
                  </Group>
                </>
              )}
            </div>

            <div className="mt-auto flex flex-wrap justify-between gap-2.5">
              {step > 0 ? (
                <button type="button" onClick={() => go(step - 1)} className={`${button.base} ${button.lg} ${button.quiet}`}>
                  Back
                </button>
              ) : (
                <span />
              )}
              {step < 3 ? (
                <button type="button" onClick={() => go(step + 1)} className={`${button.base} ${button.lg} ${button.berry}`}>
                  Next
                </button>
              ) : (
                <a href="#join" className={`${button.base} ${button.lg} ${button.berry}`}>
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
