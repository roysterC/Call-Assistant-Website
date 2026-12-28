"use client";

import { useState } from "react";
import { ideas } from "@/content/stamps";
import { useDesign } from "./design-state";
import { button } from "./parts";
import { IdeaCard } from "./stamp-card";

/** Kinds of card we haven't built or promised. "I want this" ticks the same choice on the form. */
export function Ideas() {
  const { wants, toggleWant } = useDesign();
  const [left, setLeft] = useState(() => ideas.map((i) => i.example.from));

  return (
    <ul className="mt-12 grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {ideas.map(({ kind, title, body, action, example }, i) => {
        const wanted = wants.includes(kind);
        const use = () => setLeft((all) => all.map((n, j) => (j !== i ? n : n > 0 ? n - example.step : example.from)));
        return (
          <li key={kind} className="flex flex-col gap-4.5">
            <IdeaCard kind={kind} trade={example.trade} note={example.note} title={example.title} left={left[i]} full={example.full} />
            <div className="text-[17px] leading-[1.45] text-ink-soft">
              <h3 className="mb-1.5 text-[26px] leading-tight font-bold tracking-[-0.03em] text-ink">{title}</h3>
              <p>{body}</p>
            </div>
            <div className="mt-auto flex flex-wrap gap-2">
              <button type="button" onClick={use} className={`${button.base} ${button.md} ${button.outline}`}>
                {left[i] > 0 ? action : "Start again"}
              </button>
              <button
                type="button"
                aria-pressed={wanted}
                aria-label={`${wanted ? "Added to your form" : "I want this"}: ${title}`}
                onClick={() => toggleWant(kind)}
                className={`${button.base} ${button.md} ${wanted ? "bg-brand text-on-brand" : button.berry}`}
              >
                {wanted ? "Added to your form" : "I want this"}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
