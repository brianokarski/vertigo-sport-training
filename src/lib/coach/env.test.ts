import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getCoachEnv } from "./env";

describe("getCoachEnv", () => {
  const original = { ...process.env };
  beforeEach(() => {
    Object.keys(process.env).forEach((k) => {
      if (k.startsWith("INTERVALS_") || k.startsWith("DROPBOX_") || k === "MCP_SHARED_SECRET") delete process.env[k];
    });
  });
  afterEach(() => {
    process.env = { ...original };
  });

  it("returns parsed env when all required vars present", () => {
    process.env.INTERVALS_API_KEY = "k";
    process.env.INTERVALS_ATHLETE_ID = "i424446";
    process.env.DROPBOX_REFRESH_TOKEN = "rt";
    process.env.DROPBOX_APP_KEY = "ak";
    process.env.DROPBOX_APP_SECRET = "as";
    process.env.MCP_SHARED_SECRET = "ms";

    const env = getCoachEnv();
    expect(env.intervalsApiKey).toBe("k");
    expect(env.intervalsAthleteId).toBe("i424446");
    expect(env.dropboxRefreshToken).toBe("rt");
    expect(env.coachRoot).toBe("/Coach");
    expect(env.mcpSharedSecret).toBe("ms");
  });

  it("respects DROPBOX_COACH_ROOT override", () => {
    process.env.INTERVALS_API_KEY = "k";
    process.env.INTERVALS_ATHLETE_ID = "i424446";
    process.env.DROPBOX_REFRESH_TOKEN = "rt";
    process.env.DROPBOX_APP_KEY = "ak";
    process.env.DROPBOX_APP_SECRET = "as";
    process.env.MCP_SHARED_SECRET = "ms";
    process.env.DROPBOX_COACH_ROOT = "/CoachDev";

    expect(getCoachEnv().coachRoot).toBe("/CoachDev");
  });

  it("throws with named missing vars", () => {
    process.env.INTERVALS_API_KEY = "k";
    expect(() => getCoachEnv()).toThrow(/INTERVALS_ATHLETE_ID/);
  });
});
