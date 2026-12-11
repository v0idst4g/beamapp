/**
 * One made-up working day, shared by every product preview on the marketing
 * pages so the note, the todos and the assistant's reply all tell the same
 * story. Beam's reply only draws on what is in this note and these todos,
 * because that is all the real assistant is given.
 */

export const DAY_LABEL = "Thursday, 29 May";

/** Most recent first, the way the app's date strip lists them. */
export const DAY_STRIP = [
  { weekday: "Th", day: 29 },
  { weekday: "We", day: 28 },
  { weekday: "Tu", day: 27 },
  { weekday: "Mo", day: 26 },
  { weekday: "Su", day: 25 },
  { weekday: "Sa", day: 24 },
  { weekday: "Fr", day: 23 },
];

export const NOTE_PARAGRAPHS = [
  "The Harbor proposal is the one that matters today. Ben says the scope doc is fine, it only needs the timeline section.",
  "Send Maya the revised figures before the 3pm call.",
  "Keep the afternoon clear after that.",
];

export type DemoTodo = { text: string; done: boolean; due?: string };

export const TODOS: DemoTodo[] = [
  { text: "Write the Harbor proposal", done: false },
  { text: "Send Maya the figures", done: false, due: "29 May" },
  { text: "Add the timeline to the scope doc", done: false },
  { text: "Book the team lunch", done: true },
];

export const QUESTION = "What should I start with?";

export const REPLY =
  "Start with the figures for Maya. Your note says she needs them before the 3pm call, and it is the only todo with a date on it. Then give the rest of the morning to the Harbor proposal, since you wrote that it is the one that matters today.";
