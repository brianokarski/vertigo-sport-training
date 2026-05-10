import { describe, it, expect, vi } from "vitest";
import { listAllToolNames } from "./tools-registry";

describe("tools-registry", () => {
  it("listAllToolNames returns expected MCP tool names", () => {
    const names = listAllToolNames();
    expect(names).toEqual(
      expect.arrayContaining([
        "get_recent_activities",
        "get_activity_detail",
        "get_wellness",
        "get_fitness_form",
        "get_planned_workouts",
        "get_athlete_zones",
        "search_activities",
        "get_recent_lifts",
        "get_pr_history",
        "get_program_summary",
        "get_athlete_profile",
        "list_methodologies",
        "get_methodology",
        "get_runner_strength_protocol",
        "get_intervals_syntax",
        "list_skills",
        "get_skill",
        "propose_create_workout",
        "propose_update_workout",
        "propose_delete_workout",
        "propose_replace_week",
        "propose_update_athlete_profile",
        "append_session_note",
        "propose_update_activity",
      ])
    );
  });
});
