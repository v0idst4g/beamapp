import { describe, expect, it } from "vitest";
import { DAYS, dateParts, stripFor } from "./day";

describe("the sample days in the previews", () => {
  const days = Object.entries(DAYS);

  it("each label names the weekday and date its ISO date really falls on", () => {
    for (const [name, day] of days) {
      const { weekday, day: number, month } = dateParts(day);
      expect(day.label, name).toBe(`${weekday}, ${number} ${month}`);
    }
  });

  it("each day strip starts on that day and counts back a week", () => {
    for (const [name, day] of days) {
      const strip = stripFor(day);
      expect(strip, name).toHaveLength(7);
      expect(strip[0].day, name).toBe(dateParts(day).day);
      expect(strip[0].weekday, name).toBe(dateParts(day).weekday.slice(0, 2));
      // seven different weekdays, one of each
      expect(new Set(strip.map((s) => s.weekday)).size, name).toBe(7);
    }
  });

  it("no two previews share a note or a todo", () => {
    const paragraphs = days.flatMap(([, d]) => d.paragraphs);
    expect(new Set(paragraphs).size).toBe(paragraphs.length);
    const todos = days.flatMap(([, d]) => d.todos.map((t) => t.text));
    expect(new Set(todos).size).toBe(todos.length);
  });

  it("the assistant's reply only quotes things that are on its page", () => {
    const { paragraphs, todos, reply, question } = DAYS.ask;
    expect(question).toBeTruthy();
    const page = [...paragraphs, ...todos.map((t) => `${t.text} ${t.due ?? ""}`)]
      .join(" ")
      .toLowerCase();
    // every name and date the reply relies on appears in the note or todos
    for (const fact of ["sam", "login bug", "migration", "thursday", "16", "hiring", "wednesday"]) {
      expect(reply!.toLowerCase(), fact).toContain(fact);
      expect(page, fact).toContain(fact);
    }
  });

  it("the todos demo has an open second todo to tick off", () => {
    expect(DAYS.todos.todos[1].done).toBe(false);
  });
});
