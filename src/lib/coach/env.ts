import { z } from "zod";

const EnvSchema = z.object({
  INTERVALS_API_KEY: z.string().min(1),
  INTERVALS_ATHLETE_ID: z.string().min(1),
  DROPBOX_REFRESH_TOKEN: z.string().min(1),
  DROPBOX_APP_KEY: z.string().min(1),
  DROPBOX_APP_SECRET: z.string().min(1),
  DROPBOX_COACH_ROOT: z.string().default("/Coach"),
  MCP_SHARED_SECRET: z.string().min(1),
  CRONOMETER_USERNAME: z.string().optional(),
  CRONOMETER_PASSWORD: z.string().optional(),
});

export type CoachEnv = {
  intervalsApiKey: string;
  intervalsAthleteId: string;
  dropboxRefreshToken: string;
  dropboxAppKey: string;
  dropboxAppSecret: string;
  coachRoot: string;
  mcpSharedSecret: string;
  cronometerUsername?: string;
  cronometerPassword?: string;
};

export function getCoachEnv(): CoachEnv {
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Missing or invalid coach env vars: ${missing}`);
  }
  const e = parsed.data;
  return {
    intervalsApiKey: e.INTERVALS_API_KEY,
    intervalsAthleteId: e.INTERVALS_ATHLETE_ID,
    dropboxRefreshToken: e.DROPBOX_REFRESH_TOKEN,
    dropboxAppKey: e.DROPBOX_APP_KEY,
    dropboxAppSecret: e.DROPBOX_APP_SECRET,
    coachRoot: e.DROPBOX_COACH_ROOT,
    mcpSharedSecret: e.MCP_SHARED_SECRET,
    cronometerUsername: e.CRONOMETER_USERNAME,
    cronometerPassword: e.CRONOMETER_PASSWORD,
  };
}
