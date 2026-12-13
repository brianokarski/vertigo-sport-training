import { describe, it, expect } from "vitest";
import { getStarted } from "./getStarted";

const deps = {
  hasNutrition: true,
  listSkills: async () => [{ name: "workout-debrief", summary: "**Trigger:** Brian says \"just did X\"" }],
  listMethodologies: async () => [{ name: "HIGDON", summary: "The most widely used plans." }],
};

describe("get_started", () => {
  it("brief owner rundown includes plans and owner extras", async () => {
    const t = await getStarted({ ...deps, guest: false, format: "brief" });
    expect(t).toContain("Hal Higdon");
    expect(t).toContain("Stronglifts");
    expect(t.split("\n").length).toBeLessThan(14);
  });

  it("full guest overview hides owner-only features and depersonalizes skills", async () => {
    const t = await getStarted({ ...deps, guest: true });
    expect(t).toContain("Novice 1, Novice 2, Intermediate 1, Intermediate 2, Advanced 1, Advanced 2");
    expect(t).not.toMatch(/Stronglifts|Cronometer|Brian/);
    expect(t).toContain("when you say");
  });
});
