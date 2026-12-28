/** The Kikai Stamps waitlist page (/stamps): the form's wording and the page's copy. */

export const LOYALTY_OPTIONS = ["Paper stamp cards", "An app or booking system", "We don’t have one"] as const;

export const consent = {
  /** Under the form's button. Everyone who joins agrees to this. */
  notice: "We’ll use these details only to contact you about Kikai Stamps.",
  /** Beside the tick box. */
  pilot: "I’d like to be a pilot salon. Contact me to arrange a call.",
};

/** What this person saw and agreed to, as stored with their signup. */
export const consentWording = (pilot: boolean) => (pilot ? `${consent.notice} [Ticked] ${consent.pilot}` : consent.notice);

export const reasons = [
  { title: "Nobody has to remember", body: "The visit is already in your diary. Finishing it adds the stamp, even when the desk is busy." },
  { title: "No stamps for no-shows", body: "A card moves on when a visit happens, and only once per visit." },
  { title: "You can see who’s slipping away", body: "Regulars who are overdue show up by name, so you know who to invite back." },
  { title: "Not using Kikai’s diary?", body: "We plan to let you scan the client’s card from any phone at the desk instead." },
];
