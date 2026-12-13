import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import type { CoachDropbox } from "../dropbox";

const SAFE_NAME = /^[\w\-]+$/;

type Deps = {
  dbx: CoachDropbox | null;
  knowledgeRoot: string;
};

function summaryFromMarkdown(md: string): string {
  const lines = md.split("\n").map((l) => l.trim());
  // Take the first non-empty, non-heading line.
  for (const line of lines) {
    if (!line) continue;
    if (line.startsWith("#")) continue;
    return line;
  }
  return "";
}

export function makeDocsTools({ dbx, knowledgeRoot }: Deps) {
  return {
    async getAthleteProfile(): Promise<string> {
      if (!dbx) throw new Error("get_athlete_profile is not available on this connection");
      return await dbx.download(`${dbx.coachRoot}/profile.md`);
    },

    async listMethodologies(): Promise<{ name: string; summary: string }[]> {
      const dir = path.join(knowledgeRoot, "methodologies");
      const entries = await readdir(dir, { withFileTypes: true });
      const out: { name: string; summary: string }[] = [];
      for (const entry of entries) {
        if (entry.isDirectory()) continue;
        if (!entry.name.endsWith(".md")) continue;
        const content = await readFile(path.join(dir, entry.name), "utf-8");
        out.push({
          name: entry.name.replace(/\.md$/, ""),
          summary: summaryFromMarkdown(content),
        });
      }
      return out;
    },

    async getMethodology({ name }: { name: string }): Promise<string> {
      if (!SAFE_NAME.test(name)) throw new Error(`invalid methodology name: ${name}`);
      const direct = path.join(knowledgeRoot, "methodologies", `${name}.md`);
      try {
        return await readFile(direct, "utf-8");
      } catch {
        const planVariant = path.join(knowledgeRoot, "methodologies", "plans", `${name}.md`);
        return await readFile(planVariant, "utf-8");
      }
    },

    async getRunnerStrengthProtocol(): Promise<string> {
      return await readFile(path.join(knowledgeRoot, "strength-training", "RUNNERS.md"), "utf-8");
    },

    async getIntervalsSyntax(): Promise<string> {
      return await readFile(path.join(knowledgeRoot, "intervals-syntax", "SYNTAX.md"), "utf-8");
    },

    async listSkills(): Promise<{ name: string; summary: string }[]> {
      const dir = path.join(knowledgeRoot, "skills");
      const entries = await readdir(dir, { withFileTypes: true });
      const out: { name: string; summary: string }[] = [];
      for (const entry of entries) {
        if (entry.isDirectory()) continue;
        if (!entry.name.endsWith(".md") || entry.name === "README.md") continue;
        const content = await readFile(path.join(dir, entry.name), "utf-8");
        out.push({
          name: entry.name.replace(/\.md$/, ""),
          summary: summaryFromMarkdown(content),
        });
      }
      return out;
    },

    async getSkill({ name }: { name: string }): Promise<string> {
      if (!SAFE_NAME.test(name)) throw new Error(`invalid skill name: ${name}`);
      return await readFile(path.join(knowledgeRoot, "skills", `${name}.md`), "utf-8");
    },
  };
}

export type DocsTools = ReturnType<typeof makeDocsTools>;
