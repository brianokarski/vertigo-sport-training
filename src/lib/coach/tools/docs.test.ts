import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("node:fs/promises");

import { makeDocsTools } from "./docs";
import * as fsModule from "node:fs/promises";

const fsMock = fsModule as {
  readFile: ReturnType<typeof vi.fn>;
  readdir: ReturnType<typeof vi.fn>;
};

function fakeDropbox(profile: string | null) {
  return {
    coachRoot: "/Coach",
    download: vi.fn().mockImplementation(async (path: string) => {
      if (profile == null) throw new Error("not found");
      return profile;
    }),
  } as never;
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
    vi.mocked(fsMock.readdir).mockResolvedValue([
      { name: "PFITZ.md", isDirectory: () => false } as never,
      { name: "DANIELS.md", isDirectory: () => false } as never,
      { name: "plans", isDirectory: () => true } as never,
    ]);
    vi.mocked(fsMock.readFile).mockImplementation(async (path: string) => {
      if (path.endsWith("PFITZ.md")) return "# Pfitzinger\n\nHR-based road racing methodology.\n";
      if (path.endsWith("DANIELS.md")) return "# Daniels\n\nVDOT/pace based methodology.\n";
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
    vi.mocked(fsMock.readFile).mockResolvedValue("# Pfitz\nFull plan content");
    const tools = makeDocsTools({ dbx: fakeDropbox(null), knowledgeRoot: "/k" });
    const result = await tools.getMethodology({ name: "PFITZ" });
    expect(result).toBe("# Pfitz\nFull plan content");
    expect(vi.mocked(fsMock.readFile)).toHaveBeenCalledWith("/k/methodologies/PFITZ.md", "utf-8");
  });

  it("getMethodology supports plan templates under plans/", async () => {
    vi.mocked(fsMock.readFile).mockImplementation(async (path: string) => {
      if (path === "/k/methodologies/PFITZ-BASE-60.md") throw new Error("ENOENT");
      if (path === "/k/methodologies/plans/PFITZ-BASE-60.md") return "plan content";
      throw new Error("nope");
    });
    const tools = makeDocsTools({ dbx: fakeDropbox(null), knowledgeRoot: "/k" });
    const result = await tools.getMethodology({ name: "PFITZ-BASE-60" });
    expect(result).toBe("plan content");
  });

  it("getRunnerStrengthProtocol reads RUNNERS.md", async () => {
    vi.mocked(fsMock.readFile).mockResolvedValue("# Runners strength protocol");
    const tools = makeDocsTools({ dbx: fakeDropbox(null), knowledgeRoot: "/k" });
    const result = await tools.getRunnerStrengthProtocol();
    expect(result).toBe("# Runners strength protocol");
    expect(vi.mocked(fsMock.readFile)).toHaveBeenCalledWith("/k/strength-training/RUNNERS.md", "utf-8");
  });

  it("getIntervalsSyntax reads SYNTAX.md", async () => {
    vi.mocked(fsMock.readFile).mockResolvedValue("# Intervals syntax");
    const tools = makeDocsTools({ dbx: fakeDropbox(null), knowledgeRoot: "/k" });
    const result = await tools.getIntervalsSyntax();
    expect(result).toBe("# Intervals syntax");
    expect(vi.mocked(fsMock.readFile)).toHaveBeenCalledWith("/k/intervals-syntax/SYNTAX.md", "utf-8");
  });
});
