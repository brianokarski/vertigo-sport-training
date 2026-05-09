import type { CoachDropbox } from "../dropbox";
import { writeAuditEntry, type AuditEntry } from "../auditLog";

type Deps = {
  dbx: CoachDropbox;
  now?: () => Date;
};

function audit(tool: string, args: Record<string, unknown>, result: "ok" | "error", err?: string): AuditEntry {
  return { ts: new Date().toISOString(), tool, args, result, error: err };
}

export function replaceMarkdownSection(md: string, sectionTitle: string, newContent: string): string {
  const lines = md.split("\n");
  let startIdx = -1;
  let level = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s+(.*?)\s*$/);
    if (m && m[2] === sectionTitle) {
      startIdx = i;
      level = m[1].length;
      break;
    }
  }
  if (startIdx < 0) throw new Error(`section "${sectionTitle}" not found`);

  // find next heading of same or shallower level
  let endIdx = lines.length;
  for (let i = startIdx + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s+/);
    if (m && m[1].length <= level) {
      endIdx = i;
      break;
    }
  }
  // preserve heading line; replace body between heading and end
  const head = lines.slice(0, startIdx + 1);
  const tail = lines.slice(endIdx);
  // Insert blank line after heading, then new content, then blank line before next section.
  const middle = ["", newContent.trimEnd(), ""];
  return [...head, ...middle, ...tail].join("\n");
}

export function makeProfileWriteTools({ dbx, now = () => new Date() }: Deps) {
  const profilePath = `${dbx.coachRoot}/profile.md`;
  return {
    async propose_update_athlete_profile(
      args:
        | { section: string; new_content: string; full_markdown?: undefined }
        | { full_markdown: string; section?: undefined; new_content?: undefined }
    ) {
      try {
        const ts = Math.floor(now().getTime() / 1000);
        let nextContent: string;
        if (args.full_markdown !== undefined) {
          // back up current then overwrite
          let current = "";
          try {
            current = await dbx.download(profilePath);
          } catch {
            current = "";
          }
          if (current) {
            await dbx.upload(`${dbx.coachRoot}/profile.${ts}.md`, current);
          }
          nextContent = args.full_markdown;
        } else {
          const current = await dbx.download(profilePath);
          await dbx.upload(`${dbx.coachRoot}/profile.${ts}.md`, current);
          nextContent = replaceMarkdownSection(current, args.section, args.new_content);
        }
        await dbx.upload(profilePath, nextContent);
        const auditArgs: Record<string, unknown> = args.full_markdown !== undefined
          ? { mode: "full", chars: args.full_markdown.length }
          : { mode: "section", section: args.section };
        await writeAuditEntry(
          dbx,
          audit("propose_update_athlete_profile", auditArgs, "ok"),
          now()
        );
        return { backup_suffix: ts, mode: args.full_markdown ? "full" : "section" };
      } catch (err: unknown) {
        const msg = (err as Error).message ?? String(err);
        const auditArgs: Record<string, unknown> = args.full_markdown !== undefined
          ? { mode: "full", chars: args.full_markdown.length }
          : { mode: "section", section: (args as { section?: string }).section };
        await writeAuditEntry(
          dbx,
          audit("propose_update_athlete_profile", auditArgs, "error", msg),
          now()
        );
        throw err;
      }
    },
  };
}

export type ProfileWriteTools = ReturnType<typeof makeProfileWriteTools>;
