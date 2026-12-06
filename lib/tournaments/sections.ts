import { z } from "zod";

export const adminSections = [
  { value: "overview", label: "Overview" },
  { value: "rules", label: "Rules" },
  { value: "participants", label: "Participants" },
  { value: "schedule", label: "Schedule" },
  { value: "results", label: "Results" },
  { value: "media", label: "Media" },
  { value: "livestream", label: "Live Stream" },
  { value: "updates", label: "Updates" },
] as const;

export type AdminSection = (typeof adminSections)[number]["value"];

export function isAdminSection(value: string | undefined): value is AdminSection {
  return adminSections.some((section) => section.value === value);
}

export const ruleSections = [
  ["general", "General Rules"],
  ["registration", "Registration Rules"],
  ["gameplay", "Gameplay Rules"],
  ["disqualification", "Disqualification Rules"],
  ["conduct", "Code of Conduct"],
  ["anticheat", "Anti-cheat Rules"],
] as const;

export const mediaTypes = ["photo", "video", "poster"] as const;
export const mediaCategories = ["Gallery", "Highlights", "Posters", "Moments"] as const;
export const matchStatuses = ["upcoming", "live", "completed"] as const;
export const teamStatuses = ["confirmed", "pending", "checked-in", "disqualified"] as const;

const date = /^\d{4}-\d{2}-\d{2}$/;
const count = z.coerce.number().int("Use whole numbers.").min(0, "Numbers cannot be negative.");
const id = z.string().min(1).max(80);
const lines = z.array(z.string().trim().min(1).max(400, "Keep each rule under 400 characters.")).max(30, "Keep each list to 30 rules.");

function isLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export const prizesSchema = z
  .array(
    z.object({
      place: z.string().trim().min(1, "Every prize needs a place, like Champion.").max(40),
      reward: z.string().trim().max(60),
      amount: count,
    }),
  )
  .max(20);

export const rulesSchema = z.object({
  general: lines,
  registration: lines,
  gameplay: lines,
  disqualification: lines,
  conduct: lines,
  anticheat: lines,
});

export const scheduleSchema = z
  .array(
    z.object({
      name: z.string().trim().min(1, "Every group needs a name.").max(40),
      matches: z
        .array(
          z.object({
            id,
            label: z.string().trim().min(1, "Every match needs a label.").max(60),
            date: z.string().regex(date, "Choose a date for every match."),
            time: z.string().trim().max(20),
            map: z.string().trim().max(40),
            roomId: z.string().trim().max(40),
            status: z.enum(matchStatuses),
          }),
        )
        .max(40),
    }),
  )
  .max(20);

export const standingsSchema = z
  .array(z.object({ teamId: id, played: count, wins: count, losses: count, draws: count, points: count }))
  .max(256);

export const placementsSchema = z
  .array(
    z.object({
      place: z.string().trim().min(1, "Every place needs a name, like Champion.").max(40),
      teamId: z.string().trim().max(80),
    }),
  )
  .max(12);

export const scoresSchema = z
  .array(z.object({ matchId: id, scoreA: z.string().trim().max(4, "Keep scores to 4 characters."), scoreB: z.string().trim().max(4, "Keep scores to 4 characters.") }))
  .max(256);

export const mediaSchema = z
  .array(
    z.object({
      id,
      type: z.enum(mediaTypes),
      title: z.string().trim().min(1, "Every media item needs a title.").max(80),
      caption: z.string().trim().max(200),
      category: z.enum(mediaCategories),
      url: z
        .string()
        .trim()
        .max(600)
        .refine((value) => !value || isLink(value), "Media links must start with https://."),
    }),
  )
  .max(60);

export const updatesSchema = z
  .array(
    z.object({
      id,
      title: z.string().trim().min(1, "Every update needs a title.").max(80),
      date: z.string().regex(date, "Choose a date for every update."),
      tag: z.string().trim().min(1, "Every update needs a tag, like Schedule.").max(30),
      body: z.string().trim().min(1, "Every update needs some text.").max(800),
    }),
  )
  .max(60);

export function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Check the form and try again.";
}
