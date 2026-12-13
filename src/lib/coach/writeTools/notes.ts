import type { IntervalsClient } from "../../intervals/client";
import type { CoachDropbox } from "../dropbox";

type Deps = {
  dbx: CoachDropbox | null;
  client: IntervalsClient;
  athleteId: string;
  now?: () => Date;
};

export function makeNotesWriteTools({ dbx, client, athleteId, now = () => new Date() }: Deps) {
  return {
    async create_note(args: { date: string; name: string; description: string }) {
      const event = await client.createEvent({
        athleteId,
        startDateLocal: `${args.date}T00:00:00`,
        name: args.name,
        description: args.description,
        category: "NOTE",
        showOnCtlLine: false,
      });
      return { id: event.id, date: args.date, name: args.name };
    },

    async delete_note(args: { event_id: number }) {
      await client.deleteEvent({ athleteId, eventId: args.event_id });
      return { event_id: args.event_id, deleted: true };
    },

    async append_session_note(args: { date: string; text: string; tags?: string[] }) {
      if (!dbx) throw new Error("append_session_note is not available on this connection");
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
