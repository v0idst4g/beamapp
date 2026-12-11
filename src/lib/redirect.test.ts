import { describe, expect, it } from "vitest";
import { safeNext } from "./redirect";

describe("where to go after signing in", () => {
  it("follows paths on this site", () => {
    expect(safeNext("/app")).toBe("/app");
    expect(safeNext("/pricing?plan=gbp-12-1")).toBe("/pricing?plan=gbp-12-1");
    expect(safeNext("/reset-password")).toBe("/reset-password");
  });

  it("falls back when there is nothing to follow", () => {
    expect(safeNext(null)).toBe("/app");
    expect(safeNext(undefined)).toBe("/app");
    expect(safeNext("")).toBe("/app");
    expect(safeNext(null, "/pricing")).toBe("/pricing");
  });

  it("never leaves the site", () => {
    const hostile = [
      "https://evil.example",
      "http://evil.example/app",
      "//evil.example",
      "/\\evil.example",
      "\\\\evil.example",
      "javascript:alert(1)",
      "app", // not a path from the root
      "/app\nSet-Cookie: x=1",
      "/app\\..\\evil",
    ];
    for (const next of hostile) expect(safeNext(next)).toBe("/app");
  });

  it("stays on this site when resolved the way the routes resolve it", () => {
    const base = "https://beamday.app/auth/confirm";
    for (const next of ["https://evil.example", "//evil.example", "/\\evil.example"]) {
      expect(new URL(safeNext(next), base).origin).toBe("https://beamday.app");
    }
  });
});
