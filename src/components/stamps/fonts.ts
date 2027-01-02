import { Anton, Bricolage_Grotesque, Caprasimo, Caveat, Cinzel, Fredoka, Italiana, Josefin_Sans, Lora, Pacifico, Quicksand, Special_Elite, Unbounded } from "next/font/google";

// Lettering for the cards (FACES in src/content/stamp-cards.ts). Not preloaded: the app's own words are in Geist.
const classic = Lora({ weight: "600", subsets: ["latin"], variable: "--font-classic", preload: false });
const soft = Quicksand({ weight: "700", subsets: ["latin"], variable: "--font-soft", preload: false });
const fine = Italiana({ weight: "400", subsets: ["latin"], variable: "--font-fine", preload: false });
const rounded = Fredoka({ weight: "600", subsets: ["latin"], variable: "--font-rounded", preload: false });
const grotesk = Bricolage_Grotesque({ weight: "700", subsets: ["latin"], variable: "--font-grotesk", preload: false });
const typewriter = Special_Elite({ weight: "400", subsets: ["latin"], variable: "--font-typewriter", preload: false });
const handwritten = Caveat({ weight: "700", subsets: ["latin"], variable: "--font-handwritten", preload: false });
const geometric = Josefin_Sans({ weight: "600", subsets: ["latin"], variable: "--font-geometric", preload: false });
const luxury = Cinzel({ weight: "600", subsets: ["latin"], variable: "--font-luxury", preload: false });
const wide = Unbounded({ weight: "600", subsets: ["latin"], variable: "--font-wide", preload: false });
const tall = Anton({ weight: "400", subsets: ["latin"], variable: "--font-tall", preload: false });
const chunky = Caprasimo({ weight: "400", subsets: ["latin"], variable: "--font-chunky", preload: false });
const script = Pacifico({ weight: "400", subsets: ["latin"], variable: "--font-script", preload: false });

/** Goes on an element around any stamp card. */
export const cardFonts = [classic, soft, fine, rounded, grotesk, typewriter, handwritten, geometric, luxury, wide, tall, chunky, script].map((f) => f.variable).join(" ");
