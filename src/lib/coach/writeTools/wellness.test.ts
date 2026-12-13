import { describe, it, expect, vi } from "vitest";
import { makeWellnessWriteTools } from "./wellness";
import type { CoachDropbox } from "../dropbox";
import type { IntervalsClient } from "../../intervals/client";

const fakeDbx = () =>
  ({ coachRoot: "/Coach", append: vi.fn().mockResolvedValue(undefined) }) as unknown as CoachDropbox;

function setup(before: Record<string, unknown>) {
  const updateWellness = vi.fn().mockImplementation(async ({ fields }) => ({ id: "2026-12-13", ...before, ...fields }));
  const client = {
    getWellnessDay: vi.fn().mockResolvedValue({ id: "2026-12-13", ...before }),
    updateWellness,
  } as unknown as IntervalsClient;
  const tools = makeWellnessWriteTools({ client, dbx: fakeDbx(), athleteId: "i1" });
  return { tools, updateWellness };
}

describe("log_wellness", () => {
  it("maps words to intervals 1–4 scales and sends only those fields", async () => {
    const { tools, updateWellness } = setup({ hrv: 66 });
    const res = await tools.log_wellness({ date: "2026-12-13", soreness: "high", mood: "great", motivation: "low", sleep_quality: "avg" });
    expect(updateWellness).toHaveBeenCalledWith({
      athleteId: "i1",
      date: "2026-12-13",
      fields: { soreness: 3, mood: 1, motivation: 4, sleepQuality: 3 },
    });
    expect(res.after.soreness).toBe("high");
    expect(res.before.soreness).toBeNull();
  });

  it("appends comments by default, replaces on request", async () => {
    const a = setup({ comments: "calf tight" });
    await a.tools.log_wellness({ date: "2026-12-13", comment: "better after foam roll" });
    expect(a.updateWellness.mock.calls[0][0].fields.comments).toBe("calf tight\nbetter after foam roll");

    const b = setup({ comments: "calf tight" });
    await b.tools.log_wellness({ date: "2026-12-13", comment: "fine", replace_comment: true });
    expect(b.updateWellness.mock.calls[0][0].fields.comments).toBe("fine");
  });

  it("converts pounds to kg and rejects empty calls", async () => {
    const { tools, updateWellness } = setup({});
    await tools.log_wellness({ date: "2026-12-13", weight_lb: 161 });
    expect(updateWellness.mock.calls[0][0].fields.weight).toBeCloseTo(73.03, 2);
    await expect(tools.log_wellness({ date: "2026-12-13" })).rejects.toThrow(/Nothing to log/);
  });
});
