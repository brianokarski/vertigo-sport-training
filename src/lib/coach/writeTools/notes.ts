import type { CoachDropbox } from "../dropbox";

type Deps = {
  dbx: CoachDropbox;
  now?: () => Date;
};

export function makeNotesWriteTools({ dbx, now = () => new Date() }: Deps) {
  return {
    async append_session_note(args: { date: string; text: string; tags?: string[] }) {
      const at = now();
      const hh = String(at.getUTCHours()).padStart(2, "0");
      const mm = String(at.getUTCMinutes()).padStart(2, "0");
      const tagsLine = args.tags && args.tags.length > 0 ? `\n${args.tags.map((t) => `#${t}`).join(" ")}` : "";
      const entry = `\n## ${hh}:${mm} UTC\n\n${args.text}${tagsLine}\n`;
      const path = `${dbx.coachRoot}/data/session-notes/${args.date}.md`;
      await dbx.append(path, entry);
      return { appended_to: path };
    },
  };
}

export type NotesWriteTools = ReturnType<typeof makeNotesWriteTools>;
