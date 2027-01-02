import type { IdeaKind } from "@/components/stamps/card-art";
import type { TradeName } from "./stamp-cards";

/** The Kikai Stamps page (/stamps): the waitlist form's wording and the page's copy. */

export const LOYALTY_OPTIONS = ["Paper stamp cards", "An app or booking system", "We don’t have one"] as const;

/** What a phone number may look like. The form's `pattern`, and checked again on the server. */
export const PHONE_PATTERN = "[0-9+\\(\\) \\-]{7,30}";

export const consent = {
  /** Under the phone box, which is optional. */
  phone: "Only if you’re happy for us to ring you.",
  /** Under the form's button. Everyone who joins agrees to this. */
  notice: "We’ll use these details, and the card you designed, only to contact you about Kikai Stamps.",
  /** Beside the tick box. */
  pilot: "I’d like to try it early. You can contact me to help me set up.",
};

/** What this person saw and agreed to, as stored with their signup. */
export const consentWording = (pilot: boolean) => (pilot ? `${consent.notice} [Ticked] ${consent.pilot}` : consent.notice);

/** Other kinds of card we might build. The page shows them as ideas, and the form counts who wants which. */
export const ideas: {
  kind: IdeaKind;
  title: string;
  body: string;
  /** The button that uses the card up. */
  action: string;
  example: { trade: TradeName; note: string; title: string; full: number; from: number; step: number };
}[] = [
  {
    kind: "pack",
    title: "Visit pack",
    body: "They pay up front and use visits one by one. The candle burns lower each time.",
    action: "Use a visit",
    example: { trade: "spa", note: "Course", title: "6 back massages", full: 6, from: 5, step: 1 },
  },
  {
    kind: "member",
    title: "Membership",
    body: "Something every month. Scissors open means it’s waiting, closed means it’s used.",
    action: "Use this month’s cut",
    example: { trade: "barber", note: "Membership", title: "A cut every month", full: 1, from: 1, step: 1 },
  },
  {
    kind: "balance",
    title: "Balance",
    body: "Money already on the card. The bottle empties as they spend it.",
    action: "Spend £20",
    example: { trade: "dogs", note: "Prepaid", title: "Any groom", full: 80, from: 60, step: 20 },
  },
];

export const comparison = {
  paper: ["It gets lost, or left at home.", "Someone has to remember to stamp it.", "An extra stamp is easy to slip in.", "You can’t tell who has stopped coming.", "It looks like everyone else’s."],
  stamps: ["It’s on the phone they always carry.", "One quick scan and it’s stamped.", "Every stamp is recorded, with its date.", "Overdue regulars show up by name.", "Your colours, your logo, your reward."],
};

/** Made up, for the picture of the owner's list. Two are overdue. */
export const regulars = [
  { name: "Chloe", stamps: 6, weeks: 11, overdue: true },
  { name: "Helen", stamps: 4, weeks: 9, overdue: true },
  { name: "Megan", stamps: 7, weeks: 6, overdue: false },
  { name: "Priya", stamps: 5, weeks: 5, overdue: false },
  { name: "Aisha", stamps: 2, weeks: 3, overdue: false },
];

/** Beside the waitlist count. Each is something the app does, or a promise we keep. */
export const promises = [
  { title: "Your customer list is yours.", body: "Download it whenever you like, and take it with you if you leave." },
  { title: "Their details stay private.", body: "We never sell them, and one shop never sees another’s customers." },
  { title: "Offers only if they say yes.", body: "Each customer chooses whether to hear from you, and can stop whenever they like." },
];

export const questions = [
  { q: "Do my customers need an app?", a: "No. On Android the card goes into Google Wallet. On an iPhone it opens in the browser for now, while we set up Apple Wallet." },
  { q: "What kind of business is it for?", a: "Any business people come back to, like a café, a salon, a dog groomer, a gym or a car wash. If a paper stamp card would work for you, so will this." },
  { q: "Do I need any other Kikai product?", a: "No. Kikai Stamps works on its own." },
  { q: "Can I set it up myself?", a: "Yes. Design your card, print your sign and start stamping. If you’re one of the first and want a hand, we’ll help." },
  { q: "What will it cost?", a: "We haven’t set the price yet. Joining the list is free, and you’ll see the price before you agree to anything." },
  { q: "When can I have it?", a: "It works now, and we’re starting with a few shops. People on the list come first, and we’ll email you when there’s a place for you." },
  { q: "What happens to my details?", a: "We use them only to contact you about Kikai Stamps. We also keep the card you designed, so it’s ready for you. Ask and we’ll delete everything." },
];
