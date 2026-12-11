/**
 * Made-up days for the product previews on the marketing pages. Each
 * preview gets its own day, so the same note doesn't repeat down a page,
 * and each day is consistent with itself: the note, the todos, the date and
 * (where there is one) the assistant's reply all tell one story.
 *
 * Beam's replies here only draw on what is in that day's note and todos,
 * because that is all the real assistant is given.
 */

export type DemoTodo = { text: string; done: boolean; due?: string };

export type SampleDay = {
  /** ISO date. The weekday in `label` must match it (there is a test). */
  date: string;
  /** As the app heads the page: "Tuesday, 3 March". */
  label: string;
  paragraphs: string[];
  todos: DemoTodo[];
  /** Only the day used for the assistant preview has these. */
  question?: string;
  reply?: string;
};

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function utc(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** The day strip for a sample: that day and the six before it, newest first. */
export function stripFor(day: SampleDay, count = 7) {
  const start = utc(day.date);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start.getTime() - i * 24 * 60 * 60 * 1000);
    return { weekday: WEEKDAYS[d.getUTCDay()], day: d.getUTCDate() };
  });
}

/** The pieces of a sample's date, for the tear-off calendar. */
export function dateParts(day: SampleDay) {
  const d = utc(day.date);
  return {
    month: MONTHS[d.getUTCMonth()],
    day: d.getUTCDate(),
    weekday: WEEKDAY_NAMES[d.getUTCDay()],
  };
}

/** The home page hero: someone running a small shop. */
const hero: SampleDay = {
  date: "2026-03-03",
  label: "Tuesday, 3 March",
  paragraphs: [
    "The lease renewal is the big one today. Priya wants an answer on the two-year option by Friday, and I still haven't read the service charges properly.",
    "Dentist at 2.",
    "Start the March newsletter if there's time, but not before the lease.",
  ],
  todos: [
    { text: "Read the lease, service charges first", done: false },
    { text: "Reply to Priya about two years", done: false, due: "6 Mar" },
    { text: "Draft the March newsletter", done: false },
    { text: "Order printer paper", done: true },
  ],
};

/** "Write the day down": a student finishing a thesis chapter. */
const write: SampleDay = {
  date: "2026-10-21",
  label: "Wednesday, 21 October",
  paragraphs: [
    "Chapter three is nearly there. The methods section reads fine now, but the second table still doesn't match the numbers in the appendix. Fix that before anything goes to Dr Okafor.",
  ],
  todos: [],
};

/** "Ask an assistant that has read it": someone shipping a release. */
const ask: SampleDay = {
  date: "2026-09-14",
  label: "Monday, 14 September",
  paragraphs: [
    "Release goes out on Thursday. Two things can still sink it: the login bug Sam found on Friday, and the migration nobody has tried on a copy of real data.",
    "One-to-one with Leila at 11.",
    "The hiring write-up can wait until Wednesday.",
  ],
  todos: [
    { text: "Reproduce Sam's login bug", done: false },
    { text: "Try the migration on real data", done: false, due: "16 Sep" },
    { text: "Write up the hiring decision", done: false },
    { text: "Book the release review", done: true },
  ],
  question: "What should I start with?",
  reply:
    "Start with Sam's login bug. Your note names it and the untried migration as the two things that could sink Thursday's release, and the migration isn't due until the 16th, so the bug comes first. You also wrote that the hiring write-up can wait until Wednesday.",
};

/** "Keep the todos beside the note": a week with a birthday in it. */
const todos: SampleDay = {
  date: "2026-06-11",
  label: "Thursday, 11 June",
  paragraphs: [
    "Mum's birthday is on Saturday. The cake is ordered; still need a card, and to tell Dan what time.",
    "The car goes in for its MOT at 8:30 tomorrow, so no early calls.",
    "Finish the budget numbers today and Friday is clear.",
  ],
  todos: [
    { text: "Finish the budget numbers", done: false },
    { text: "Buy a card for Mum", done: false, due: "13 Jun" },
    { text: "Tell Dan what time on Saturday", done: false },
    { text: "Order the cake", done: true },
  ],
};

/** Beside the sign-up and log-in forms: a slow Saturday. */
const signIn: SampleDay = {
  date: "2026-02-07",
  label: "Saturday, 7 February",
  paragraphs: [
    "Slow morning. Market before it gets busy: eggs, bread, something for Sunday lunch.",
    "Call the plumber back about Tuesday. Then nothing, on purpose.",
  ],
  todos: [
    { text: "Go to the market", done: false },
    { text: "Call the plumber back", done: false },
    { text: "Pick up the dry cleaning", done: true },
  ],
};

/** The features page header: a teacher at the end of term. */
const features: SampleDay = {
  date: "2026-12-11",
  label: "Friday, 11 December",
  paragraphs: [
    "Year 9 reports are due on Monday and there are eleven left. Six today, five on Sunday evening.",
    "Parents' evening slots go out at lunch.",
    "The science block is locked after five, so collect the lab coats before then.",
  ],
  todos: [
    { text: "Write six Year 9 reports", done: false },
    { text: "Send the parents' evening slots", done: false, due: "11 Dec" },
    { text: "Collect the lab coats", done: false },
    { text: "Mark 9B's quiz", done: true },
  ],
};

export const DAYS = { hero, write, ask, todos, signIn, features };
