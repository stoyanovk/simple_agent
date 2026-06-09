import { z } from "zod";

const weekdaySchema = z.enum([
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]);

const recurrenceSchema = z
  .object({
    frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
    interval: z.number().nullable(),
    weekdays: z.array(weekdaySchema).nullable(),
    ordinal: z.number().nullable(),
    month_day: z.number().nullable(),
    until: z.string().nullable(),
  })
  .strict();

export const parsedItemSchema = z
  .object({
    type: z.enum(["event", "reminder", "unknown"]),
    title: z.string().nullable(),
    description: z.string().nullable(),
    date: z.string().nullable(),
    time: z.string().nullable(),
    timezone: z.string().nullable(),
    is_all_day: z.boolean(),
    recurrence: recurrenceSchema.nullable(),
    confidence: z.number().min(0).max(1),
    clarification_question: z.string().nullable(),
    language: z.enum(["ru", "uk", "en"]),
  })
  .strict();

export type ParsedItem = z.infer<typeof parsedItemSchema>;
