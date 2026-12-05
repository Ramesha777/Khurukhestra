import { z } from "zod";

const position = z.coerce.number().int().positive("Finishing position must be 1 or higher.");
const points = z.coerce.number().int().min(0, "Points cannot be negative.");
const kills = z.coerce.number().int().min(0, "Kills cannot be negative.");

export const scoringConfigSchema = z
  .object({
    pointsPerKill: z.coerce.number().int().min(0, "Points per elimination cannot be negative."),
    rules: z.array(z.object({ position, points })).min(1, "Add at least one placement."),
  })
  .superRefine((value, ctx) => {
    const seen = new Set<number>();
    value.rules.forEach((rule, index) => {
      if (seen.has(rule.position)) {
        ctx.addIssue({
          code: "custom",
          path: ["rules", index, "position"],
          message: `Position ${rule.position} is listed twice.`,
        });
      }
      seen.add(rule.position);
    });
  });

export const stageSchema = z.object({
  tournamentId: z.string().min(1),
  name: z.string().trim().min(2, "Enter a stage name.").max(40),
});

export const groupSchema = z.object({
  tournamentId: z.string().min(1),
  stageId: z.string().uuid(),
  name: z.string().trim().min(2, "Enter a group name.").max(40),
});

export const rosterSchema = z.object({
  tournamentId: z.string().min(1),
  groupId: z.string().uuid(),
  teamIds: z.array(z.string().min(1)),
});

export const matchSchema = z.object({
  tournamentId: z.string().min(1),
  groupId: z.string().uuid(),
  matchNumber: z.coerce.number().int().positive("Match number must be 1 or higher."),
  mapName: z.string().trim().max(60).optional(),
  matchDate: z
    .string()
    .trim()
    .refine((value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value), "Choose a match date."),
  matchTime: z.string().trim().max(20, "Keep the time under 20 characters.").optional(),
  roomId: z.string().trim().max(40, "Keep the room ID under 40 characters.").optional(),
});

export const matchResultSchema = z
  .object({
    tournamentId: z.string().min(1),
    matchId: z.string().uuid(),
    rows: z
      .array(z.object({ teamId: z.string().min(1), position, kills }))
      .min(1, "Enter a result for every team in the lobby."),
  })
  .superRefine((value, ctx) => {
    const positions = new Set<number>();
    const teams = new Set<string>();
    value.rows.forEach((row, index) => {
      if (positions.has(row.position)) {
        ctx.addIssue({
          code: "custom",
          path: ["rows", index, "position"],
          message: `Finishing position ${row.position} is used more than once.`,
        });
      }
      if (teams.has(row.teamId)) {
        ctx.addIssue({ code: "custom", path: ["rows", index, "teamId"], message: "A team can only appear once." });
      }
      positions.add(row.position);
      teams.add(row.teamId);
    });
  });

export function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Check the form and try again.";
}
