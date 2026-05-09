import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("node:fs/promises");

import { makeDocsTools } from "./docs";
import * as fsModule from "node:fs/promises";
import type { CoachDropbox } from "../dropbox";

const fsMock = vi.mocked(fsModule);

function fakeDropbox(profile: string | null) {
  return {
    coachRoot: "/Coach",
    download: vi.fn().mockImplementation(async (path: string) => {
      if (profile == null) throw new Error("not found");
      return profile;
    }),
  } as unknown as CoachDropbox;
}

describe("docs tools", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getAthleteProfile reads from Dropbox /Coach/profile.md", async () => {
    const dbx = fakeDropbox("# Profile\n\nMax HR: 185");
    const tools = makeDocsTools({ dbx, knowledgeRoot: "/k" });
    const result = await tools.getAthleteProfile();
    expect(result).toBe("# Profile\n\nMax HR: 185");
    expect(dbx.download).toHaveBeenCalledWith("/Coach/profile.md");
  });

  it("listMethodologies returns names + summaries from frontmatter", async () => {
    fsMock.readdir.mockResolvedValue([
      { name: "PFITZ.md", isDirectory: () => false } as never,
      { name: "DANIELS.md", isDirectory: () => false } as never,
      { name: "plans", isDirectory: () => true } as never,
    ]);
    fsMock.readFile.mockImplementation(async (path) => {
      const p = path.toString();
      if (p.endsWith("PFITZ.md")) return "# Pfitzinger\n\nHR-based road racing methodology.\n";
      if (p.endsWith("DANIELS.md")) return "# Daniels\n\nVDOT/pace based methodology.\n";
      throw new Error("nope");
    });
    const tools = makeDocsTools({ dbx: fakeDropbox(null), knowledgeRoot: "/k" });
    const result = await tools.listMethodologies();
    expect(result).toEqual([
      { name: "PFITZ", summary: "HR-based road racing methodology." },
      { name: "DANIELS", summary: "VDOT/pace based methodology." },
    ]);
  });

  it("getMethodology returns markdown content by name", async () => {
    fsMock.readFile.mockResolvedValue("# Pfitz\nFull plan content");
    const tools = makeDocsTools({ dbx: fakeDropbox(null), knowledgeRoot: "/k" });
    const result = await tools.getMethodology({ name: "PFITZ" });
    expect(result).toBe("# Pfitz\nFull plan content");
    expect(fsMock.readFile).toHaveBeenCalledWith("/k/methodologies/PFITZ.md", "utf-8");
  });

  it("getMethodology supports plan templates under plans/", async () => {
    fsMock.readFile.mockImplementation(async (path) => {
      const p = path.toString();
      if (p === "/k/methodologies/PFITZ-BASE-60.md") throw new Error("ENOENT");
      if (p === "/k/methodologies/plans/PFITZ-BASE-60.md") return "plan content";
      throw new Error("nope");
    });
    const tools = makeDocsTools({ dbx: fakeDropbox(null), knowledgeRoot: "/k" });
    const result = await tools.getMethodology({ name: "PFITZ-BASE-60" });
    expect(result).toBe("plan content");
  });

  it("getRunnerStrengthProtocol reads RUNNERS.md", async () => {
    fsMock.readFile.mockResolvedValue("# Runners strength protocol");
    const tools = makeDocsTools({ dbx: fakeDropbox(null), knowledgeRoot: "/k" });
    const result = await tools.getRunnerStrengthProtocol();
    expect(result).toBe("# Runners strength protocol");
    expect(fsMock.readFile).toHaveBeenCalledWith("/k/strength-training/RUNNERS.md", "utf-8");
  });

  it("getIntervalsSyntax reads SYNTAX.md", async () => {
    fsMock.readFile.mockResolvedValue("# Intervals syntax");
    const tools = makeDocsTools({ dbx: fakeDropbox(null), knowledgeRoot: "/k" });
    const result = await tools.getIntervalsSyntax();
    expect(result).toBe("# Intervals syntax");
    expect(fsMock.readFile).toHaveBeenCalledWith("/k/intervals-syntax/SYNTAX.md", "utf-8");
  });

  it("getMethodology rejects path-traversal name", async () => {
    const tools = makeDocsTools({ dbx: fakeDropbox(null), knowledgeRoot: "/k" });
    await expect(tools.getMethodology({ name: "../../etc/passwd" })).rejects.toThrow(/invalid methodology name/);
  });

  it("getSkill rejects path-traversal name", async () => {
    const tools = makeDocsTools({ dbx: fakeDropbox(null), knowledgeRoot: "/k" });
    await expect(tools.getSkill({ name: "../../etc/passwd" })).rejects.toThrow(/invalid skill name/);
  });
});
