import { describe, it, expect, vi } from "vitest";
import { makeProfileWriteTools, replaceMarkdownSection } from "./profile";
import type { CoachDropbox } from "../dropbox";

describe("replaceMarkdownSection", () => {
  it("replaces content under a heading with same level (## section)", () => {
    const md = "# Title\n\n## Section A\n\nold A content\n\n## Section B\n\nB content\n";
    const out = replaceMarkdownSection(md, "Section A", "new A content");
    expect(out).toBe("# Title\n\n## Section A\n\nnew A content\n\n## Section B\n\nB content\n");
  });

  it("works for ### subsections without consuming sibling sections", () => {
    const md = "## Outer\n\n### Sub A\n\nold sub a\n\n### Sub B\n\nsub b\n";
    const out = replaceMarkdownSection(md, "Sub A", "new sub a");
    expect(out).toBe("## Outer\n\n### Sub A\n\nnew sub a\n\n### Sub B\n\nsub b\n");
  });

  it("throws when section is missing", () => {
    expect(() => replaceMarkdownSection("# Title\n", "Missing", "x")).toThrow(/section "Missing" not found/i);
  });
});

describe("profile write tools", () => {
  const fakeDbx = () =>
    ({
      coachRoot: "/Coach",
      download: vi.fn().mockResolvedValue("# Profile\n\n## Current state\n\nold state\n"),
      upload: vi.fn().mockResolvedValue(undefined),
      append: vi.fn().mockResolvedValue(undefined),
    }) as unknown as CoachDropbox;

  it("propose_update_athlete_profile section path patches and backs up", async () => {
    const dbx = fakeDbx();
    const tools = makeProfileWriteTools({ dbx, now: () => new Date("2026-05-09T18:00:00Z") });
    await tools.propose_update_athlete_profile({
      section: "Current state",
      new_content: "stuck at 35-40 mpw, life stress high",
    });
    expect(dbx.upload).toHaveBeenCalledTimes(2);
    // backup first
    expect(dbx.upload).toHaveBeenNthCalledWith(
      1,
      expect.stringMatching(/^\/Coach\/profile\.\d+\.md$/),
      "# Profile\n\n## Current state\n\nold state\n"
    );
    // then new version
    expect(dbx.upload).toHaveBeenNthCalledWith(
      2,
      "/Coach/profile.md",
      expect.stringContaining("stuck at 35-40 mpw")
    );
    expect(dbx.append).toHaveBeenCalledTimes(1);
  });

  it("propose_update_athlete_profile full_markdown path replaces entire file", async () => {
    const dbx = fakeDbx();
    const tools = makeProfileWriteTools({ dbx, now: () => new Date("2026-05-09T18:00:00Z") });
    await tools.propose_update_athlete_profile({ full_markdown: "# Brand new profile\n" });
    expect(dbx.upload).toHaveBeenLastCalledWith("/Coach/profile.md", "# Brand new profile\n");
  });
});
