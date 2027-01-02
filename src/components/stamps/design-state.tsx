"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { TradeName } from "@/content/stamp-cards";
import { parseDesign, startingDesign, type CardDesign } from "@/lib/card-design";
import type { IdeaKind } from "./card-art";

/** The visitor's card and the ideas they asked for, shared by the designer, the ideas and the form. */
type DesignState = {
  design: CardDesign;
  /** False until they change something: we don't store our own example as their design. */
  touched: boolean;
  /** The business name, once they've typed one. */
  ownName: string;
  change: (changes: Partial<CardDesign>) => void;
  /** Starts again from a trade's card, keeping anything that's theirs. */
  pickTrade: (trade: TradeName) => void;
  wants: IdeaKind[];
  toggleWant: (kind: IdeaKind) => void;
};

const Context = createContext<DesignState | null>(null);

export function useDesign() {
  const state = useContext(Context);
  if (!state) throw new Error("useDesign needs a DesignProvider");
  return state;
}

export function DesignProvider({ children }: { children: ReactNode }) {
  const [design, setDesign] = useState(() => startingDesign("cafe"));
  const [touched, setTouched] = useState(false);
  const [named, setNamed] = useState(false);
  const [wants, setWants] = useState<IdeaKind[]>([]);

  // The owner's list links to a design as /stamps#card=…. After the #, so it never reaches a server or its logs.
  useEffect(() => {
    function open() {
      if (!location.hash.startsWith("#card=")) return;
      let linked: CardDesign | null = null;
      try {
        linked = parseDesign(JSON.parse(decodeURIComponent(location.hash.slice(6))));
      } catch {}
      if (!linked) return;
      setDesign(linked);
      setTouched(true);
      setNamed(true);
      document.getElementById("design")?.scrollIntoView();
    }
    const frame = requestAnimationFrame(open);
    window.addEventListener("hashchange", open);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", open);
    };
  }, []);

  const change = (changes: Partial<CardDesign>) => {
    setDesign((d) => ({ ...d, ...changes }));
    setTouched(true);
    if (changes.name !== undefined) setNamed(true);
  };

  const pickTrade = (trade: TradeName) => {
    setDesign((d) => ({
      ...startingDesign(trade),
      ...(named && { name: d.name }),
      goal: d.goal,
      ...(d.colour.startsWith("#") && { colour: d.colour, text: d.text }),
      ...(d.logo && { logo: d.logo, logoAt: d.logoAt, logoStamp: d.logoStamp }),
      ...(d.photo && { photo: d.photo, photoAt: d.photoAt, look: d.look }),
    }));
    setTouched(true);
  };

  const toggleWant = (kind: IdeaKind) => setWants((w) => (w.includes(kind) ? w.filter((k) => k !== kind) : [...w, kind]));

  return <Context value={{ design, touched, ownName: named ? design.name : "", change, pickTrade, wants, toggleWant }}>{children}</Context>;
}
