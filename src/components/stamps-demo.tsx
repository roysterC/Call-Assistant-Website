"use client";

import { Gift, HairDryer, Heart, Scissors, Star } from "@phosphor-icons/react/ssr";
import { createContext, useContext, useEffect, useReducer, useRef, type Dispatch, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { SectionHeading } from "./ui";

/**
 * The clickable stamp card on /stamps: design a card, join as a client, finish
 * visits in the diary, see who is due back. All of it lives in this page's
 * memory, with a made-up salon and clients. Nothing is sent or saved.
 */

const COLOURS = {
  Olive: "bg-pass-olive",
  Navy: "bg-pass-navy",
  Plum: "bg-pass-plum",
  Clay: "bg-pass-clay",
  Black: "bg-pass-black",
} as const;
const STAMPS = { Scissors, "Hair dryer": HairDryer, Heart, Star } as const;
// Written out in full because Tailwind only finds whole class names.
const GOALS = { 6: "grid-cols-3", 8: "grid-cols-4", 10: "grid-cols-5" } as const;
const TABS = { card: "Design the card", client: "Client joins", desk: "Finish a visit", numbers: "See your numbers" } as const;

type Goal = keyof typeof GOALS;
type Tab = keyof typeof TABS;
type Client = { id: number; name: string; visit?: string; time?: string; stamps: number; weeks: number; doneToday?: boolean };
type Snapshot = Pick<State, "clients" | "selected" | "note">;
type State = {
  tab: Tab;
  shop: string;
  reward: string;
  goal: Goal;
  colour: keyof typeof COLOURS;
  stamp: keyof typeof STAMPS;
  logo: string;
  clients: Client[];
  /** Whose card is on the phone. */
  selected: number;
  /** The notification on the phone. */
  note: string;
  joinedMessage: string;
  deskMessage: string;
  /** Counts stamps added, so the newest one animates each time. */
  stamped: number;
  history: Snapshot[];
};
type Action =
  | { type: "set"; values: Partial<Pick<State, "tab" | "shop" | "reward" | "colour" | "stamp" | "logo">> }
  | { type: "goal"; goal: Goal }
  | { type: "join"; name: string }
  | { type: "finish" | "redeem"; id: number }
  | { type: "undo" };

const WALK_IN = 4;

const initial: State = {
  tab: "card",
  shop: "Willow & Co",
  reward: "Free blow dry",
  goal: 8,
  colour: "Olive",
  stamp: "Scissors",
  logo: "",
  clients: [
    { id: 1, name: "Priya", visit: "Cut and finish", time: "13:30", stamps: 5, weeks: 5 },
    { id: 2, name: "Megan", visit: "Root colour", time: "14:00", stamps: 7, weeks: 6 },
    { id: 3, name: "Aisha", visit: "Blow dry", time: "14:15", stamps: 2, weeks: 3 },
    { id: WALK_IN, name: "Tom", stamps: 3, weeks: 4 },
    { id: 5, name: "Chloe", stamps: 6, weeks: 11 },
    { id: 6, name: "Helen", stamps: 4, weeks: 9 },
  ],
  selected: 1,
  note: "Your card is ready. 5 of 8 stamps.",
  joinedMessage: "",
  deskMessage: "",
  stamped: 0,
  history: [],
};

/** A shorter card can't hold more stamps than it has room for. */
const stampsOn = (c: Client, goal: number) => Math.min(c.stamps, goal);

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "set":
      return { ...s, ...a.values };
    case "goal": {
      const client = s.clients.find((c) => c.id === s.selected)!;
      return { ...s, goal: a.goal, note: `${stampsOn(client, a.goal)} of ${a.goal} stamps.` };
    }
    case "join": {
      const id = Math.max(...s.clients.map((c) => c.id)) + 1;
      return {
        ...s,
        clients: [...s.clients, { id, name: a.name, visit: "Cut and finish", time: "14:30", stamps: 0, weeks: 0 }],
        selected: id,
        note: `Welcome, ${a.name}. Your card is ready.`,
        joinedMessage: `${a.name}’s card is on the phone, and they’re in the diary at 14:30. Try finishing their visit.`,
        history: [],
      };
    }
    case "finish":
    case "redeem": {
      const client = s.clients.find((c) => c.id === a.id)!;
      const before = stampsOn(client, s.goal);
      if (a.type === "finish" && client.doneToday) return { ...s, deskMessage: `${client.name} has already been stamped today.` };
      const stamps = a.type === "redeem" ? 0 : before + 1;
      const left = s.goal - stamps;
      const [note, deskMessage] =
        a.type === "redeem"
          ? [`Reward used: ${s.reward}. Your new card has started.`, `${client.name}’s reward is used and a new card has started.`]
          : left
            ? [`Stamp added. ${left} more ${left === 1 ? "visit" : "visits"} until your reward.`, `${client.name} now has ${stamps} of ${s.goal}.`]
            : [`Your reward is ready: ${s.reward}.`, `${client.name} has earned a reward.`];
      return {
        ...s,
        clients: s.clients.map((c) => (c.id === a.id ? { ...c, stamps, weeks: 0, doneToday: true } : c)),
        selected: a.id,
        note,
        deskMessage,
        stamped: a.type === "finish" ? s.stamped + 1 : s.stamped,
        history: [...s.history, { clients: s.clients, selected: s.selected, note: s.note }],
      };
    }
    case "undo": {
      const last = s.history.at(-1);
      return last ? { ...s, ...last, deskMessage: "Undone.", history: s.history.slice(0, -1) } : s;
    }
  }
}

const Demo = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

function useDemo() {
  const demo = useContext(Demo);
  if (!demo) throw new Error("The stamp card needs a StampsProvider above it.");
  return demo;
}

/** Shares one card between the hero and the demo, so designing it changes both. */
export function StampsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  return <Demo value={{ state, dispatch }}>{children}</Demo>;
}

export function StampCard({ className = "" }: { className?: string }) {
  const { shop, reward, goal, colour, stamp, logo, clients, selected, stamped } = useDemo().state;
  const client = clients.find((c) => c.id === selected)!;
  const count = stampsOn(client, goal);
  const Stamp = STAMPS[stamp];
  const initials = shop.split(/\s+/).map((w) => w[0] ?? "").filter((c) => /[\p{L}\p{N}]/u.test(c)).slice(0, 2).join("").toUpperCase();

  return (
    <div className={`grid gap-4 rounded-card p-4.5 text-on-pass transition-colors ${COLOURS[colour]} ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2.5 text-[17px] leading-tight font-semibold">
          <span className="grid size-9 flex-none place-items-center overflow-hidden rounded-full bg-on-pass text-sm text-pass-ink">
            {/* eslint-disable-next-line @next/next/no-img-element -- the visitor's own file, never uploaded */}
            {logo ? <img src={logo} alt="" className="size-full object-cover" /> : initials || "K"}
          </span>
          <span className="min-w-0 break-words">{shop || "Your salon"}</span>
        </span>
        <span className="text-xl whitespace-nowrap tabular-nums">
          {count}/{goal}
        </span>
      </div>
      <div role="img" aria-label={`${count} of ${goal} stamps`} className={`grid gap-2 ${GOALS[goal]}`}>
        {Array.from({ length: goal }, (_, i) => {
          const Icon = i === goal - 1 ? Gift : Stamp;
          const newest = stamped > 0 && i === count - 1;
          return (
            <span
              key={newest ? `new-${stamped}` : i}
              className={`grid aspect-square place-items-center rounded-full border-[1.5px] ${i < count ? "border-on-pass bg-on-pass text-pass-ink" : "border-on-pass/55 text-on-pass/60"} ${newest ? "animate-stamp" : ""}`}
            >
              <Icon aria-hidden="true" className="size-[52%]" />
            </span>
          );
        })}
      </div>
      <div className="flex items-end justify-between gap-3 text-sm leading-tight">
        <span className="min-w-0 break-words">
          Reward
          <br />
          <b className="font-semibold">{reward || "Your reward"}</b>
        </span>
        <span className="text-right">
          Client
          <br />
          <b className="font-semibold">{client.name}</b>
        </span>
      </div>
    </div>
  );
}

const inputCls = "min-h-13 w-full rounded-part border border-field bg-surface px-4 text-base";
const labelCls = "flex flex-col gap-1.5 text-sm font-medium";
const pill = "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-[15px] font-medium transition-[background-color,transform] active:scale-[0.98]";
const primary = `${pill} bg-olive text-on-olive hover:bg-olive-hover`;
const secondary = `${pill} border border-field hover:bg-card`;

/** One row of pills where one is chosen. */
function Choice<T extends string | number>({ legend, options, value, onChange, face }: { legend: string; options: T[]; value: T; onChange: (v: T) => void; face?: (v: T) => { className?: string; label?: ReactNode } }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((o) => {
          const { className = "border border-field", label = o } = face?.(o) ?? {};
          return (
            <button
              key={o}
              type="button"
              aria-pressed={o === value}
              aria-label={String(o)}
              onClick={() => onChange(o)}
              className={`${pill} min-w-12 px-3.5! ${className} ${o === value ? "ring-3 ring-olive ring-offset-2 ring-offset-surface" : ""}`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function DesignPanel() {
  const { state, dispatch } = useDemo();
  // Lets go of the last logo when another replaces it, and on leaving the page.
  useEffect(() => () => URL.revokeObjectURL(state.logo), [state.logo]);

  return (
    <>
      <h3 className="text-xl font-medium">Make it look like your salon</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className={labelCls}>
          Salon name
          <input className={inputCls} maxLength={24} value={state.shop} onChange={(e) => dispatch({ type: "set", values: { shop: e.target.value } })} />
        </label>
        <label className={labelCls}>
          Reward
          <input className={inputCls} maxLength={32} value={state.reward} onChange={(e) => dispatch({ type: "set", values: { reward: e.target.value } })} />
        </label>
      </div>
      <Choice legend="Visits to earn it" options={[6, 8, 10] as Goal[]} value={state.goal} onChange={(goal) => dispatch({ type: "goal", goal })} />
      <Choice
        legend="Card colour"
        options={Object.keys(COLOURS) as State["colour"][]}
        value={state.colour}
        onChange={(colour) => dispatch({ type: "set", values: { colour } })}
        face={(c) => ({ className: `border border-line-strong text-on-pass ${COLOURS[c]}` })}
      />
      <Choice
        legend="Stamp"
        options={Object.keys(STAMPS) as State["stamp"][]}
        value={state.stamp}
        onChange={(stamp) => dispatch({ type: "set", values: { stamp } })}
        face={(s) => {
          const Icon = STAMPS[s];
          return { label: <Icon size={22} aria-hidden="true" /> };
        }}
      />
      <label className={labelCls}>
        Your logo (optional)
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="text-sm font-normal text-muted file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-full file:border file:border-solid file:border-field file:bg-transparent file:px-5 file:text-[15px] file:font-medium file:text-ink"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file && /^image\/(png|jpeg|webp)$/.test(file.type)) dispatch({ type: "set", values: { logo: URL.createObjectURL(file) } });
          }}
        />
      </label>
    </>
  );
}

function ClientPanel() {
  const { state, dispatch } = useDemo();

  function join(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("first") ?? "").trim();
    if (!name) return;
    dispatch({ type: "join", name });
    e.currentTarget.reset();
  }

  return (
    <>
      <h3 className="text-xl font-medium">What a client sees after scanning your counter sign</h3>
      <p className="text-ink-soft">Name and email, one tap, done. No password and no app.</p>
      <form method="post" onSubmit={join} className="flex flex-col items-start gap-4">
        <label className={`${labelCls} w-full`}>
          First name
          <input name="first" className={inputCls} maxLength={18} required autoComplete="off" />
        </label>
        <label className={`${labelCls} w-full`}>
          Email
          <input type="email" className={inputCls} required autoComplete="off" placeholder="Made up is fine" />
        </label>
        <button type="submit" className={primary}>
          Add my card
        </button>
      </form>
      <p role="status" className="min-h-6 font-medium">
        {state.joinedMessage}
      </p>
    </>
  );
}

function DeskPanel() {
  const { state, dispatch } = useDemo();
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-xl font-medium">Today’s diary</h3>
        <p className="text-ink-soft">Finish a visit and the stamp goes on by itself.</p>
      </div>
      <ul className="border-t border-line">
        {state.clients
          .filter((c) => c.time)
          .map((c) => {
            const count = stampsOn(c, state.goal);
            const full = count >= state.goal;
            const done = c.doneToday && !full;
            return (
              <li key={c.id} className="flex items-center gap-3.5 border-b border-line py-3">
                <span className="font-mono text-sm text-muted">{c.time}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-medium break-words">{c.name}</span>
                  <span className="text-sm text-muted">
                    {c.visit}, {count} of {state.goal}
                  </span>
                </span>
                {/* One button throughout, so the keyboard keeps its place when the visit is finished. */}
                <button type="button" onClick={() => dispatch({ type: full ? "redeem" : "finish", id: c.id })} className={done ? `${pill} px-0! text-muted` : primary}>
                  {full ? "Use reward" : done ? "Stamped today" : "Finish"}
                  <span className="sr-only">, {c.name}</span>
                </button>
              </li>
            );
          })}
      </ul>
      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={() => dispatch({ type: "finish", id: WALK_IN })} className={secondary}>
          Scan a walk-in’s card
        </button>
        <button type="button" aria-disabled={!state.history.length} onClick={() => dispatch({ type: "undo" })} className={`${secondary} aria-disabled:opacity-50`}>
          Undo
        </button>
      </div>
      <p role="status" className="min-h-6 font-medium">
        {state.deskMessage}
      </p>
    </>
  );
}

function NumbersPanel() {
  const { clients, goal } = useDemo().state;
  const figures = [
    { value: clients.length, label: "clients with a card" },
    { value: clients.filter((c) => c.doneToday).length, label: "stamped today" },
    { value: clients.filter((c) => c.weeks >= 8).length, label: "not seen for 8 weeks or more" },
  ];
  return (
    <>
      <h3 className="text-xl font-medium">Who’s coming back, and who isn’t</h3>
      <div className="grid grid-cols-3 gap-3">
        {figures.map((f) => (
          <p key={f.label} className="flex flex-col">
            <span className="text-[clamp(2.25rem,4vw,3rem)] leading-none tracking-[-0.04em] tabular-nums">{f.value}</span>
            <span className="mt-1.5 text-sm leading-snug text-muted">{f.label}</span>
          </p>
        ))}
      </div>
      <ul className="border-t border-line">
        {[...clients]
          .sort((a, b) => b.weeks - a.weeks)
          .map((c) => {
            const count = stampsOn(c, goal);
            return (
              <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7.5rem] items-center gap-3 border-b border-line py-2.5 text-[15px]">
                <span className="font-medium break-words">{c.name}</span>
                <span role="img" aria-label={`${count} of ${goal} stamps`} className="h-2.5 overflow-hidden rounded-full bg-line">
                  <span className="block h-full rounded-full bg-olive" style={{ width: `${(count / goal) * 100}%` }} />
                </span>
                <span className={c.weeks >= 8 ? "font-medium text-overdue" : "text-ink-soft"}>{count >= goal ? "Reward ready" : c.weeks ? `${c.weeks} weeks ago` : "Today"}</span>
              </li>
            );
          })}
      </ul>
    </>
  );
}

const panels: Record<Tab, () => ReactNode> = { card: DesignPanel, client: ClientPanel, desk: DeskPanel, numbers: NumbersPanel };

export function StampsDemo() {
  const { state, dispatch } = useDemo();
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const tabs = Object.keys(TABS) as Tab[];
  const Panel = panels[state.tab];

  function onKeyDown(e: KeyboardEvent) {
    const at = tabs.indexOf(state.tab);
    const to = { ArrowRight: (at + 1) % tabs.length, ArrowLeft: (at + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    dispatch({ type: "set", values: { tab: tabs[to] } });
    tabRefs.current[tabs[to]]?.focus();
  }

  return (
    <section id="demo" className="scroll-mt-6 px-4 pt-20">
      <div className="mx-auto flex max-w-[1408px] flex-col gap-8 rounded-panel bg-card px-[clamp(16px,5vw,80px)] py-[clamp(40px,6vw,88px)]">
        <div className="flex max-w-[60ch] flex-col gap-3">
          <SectionHeading>Run a Friday with it</SectionHeading>
          <p className="text-lg text-ink-soft">Design your card, add a client, then finish an appointment and watch the phone.</p>
          <p className="text-sm text-muted">Working demo with a made-up salon and clients. The phone, scan and wallet are simulated, and nothing you type here is sent or saved.</p>
        </div>

        <div role="tablist" aria-label="Demo steps" onKeyDown={onKeyDown} className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t}
              ref={(el) => {
                tabRefs.current[t] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${t}`}
              aria-controls="demo-panel"
              aria-selected={t === state.tab}
              tabIndex={t === state.tab ? 0 : -1}
              onClick={() => dispatch({ type: "set", values: { tab: t } })}
              className={`${pill} ${t === state.tab ? "bg-olive text-on-olive" : "border border-line-strong bg-surface hover:bg-olive-tint"}`}
            >
              {TABS[t]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* The phone comes first on small screens, so a stamp lands where you can see it. */}
          <div className="rounded-card border-bezel lg:order-last lg:rounded-[44px] lg:border-10 lg:shadow-lift">
            <div className="flex flex-col gap-3.5 rounded-card bg-linear-to-b from-wallpaper-from to-wallpaper-to p-3.5 lg:min-h-[560px] lg:rounded-[34px] lg:pt-6">
              <p aria-hidden="true" className="hidden text-center text-[15px] text-on-pass lg:block">
                <span className="block text-[52px] leading-tight font-medium">14:32</span>
                Friday
              </p>
              <div aria-live="polite" className="min-h-16 rounded-part bg-on-pass/95 px-3.5 py-3 text-sm leading-snug text-pass-ink">
                <b className="block font-semibold break-words">{state.shop || "Your salon"}</b>
                {state.note}
              </div>
              <StampCard />
            </div>
          </div>
          <div
            role="tabpanel"
            id="demo-panel"
            aria-labelledby={`tab-${state.tab}`}
            className="flex min-w-0 flex-col gap-6 rounded-card bg-surface p-[clamp(18px,3vw,32px)] lg:min-h-[580px]"
          >
            <Panel />
          </div>
        </div>
      </div>
    </section>
  );
}
