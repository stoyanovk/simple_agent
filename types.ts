export type ParsedItem = {
  type: "event" | "reminder" | "unknown";
  title: string | null;
  description: string | null;
  date: string | null;
  time: string | null;
  timezone: string | null;
  is_all_day: boolean;
  recurrence: {
    frequency: "daily" | "weekly" | "monthly" | "yearly";
    interval: number | null;
    weekdays:
      | (
          | "monday"
          | "tuesday"
          | "wednesday"
          | "thursday"
          | "friday"
          | "saturday"
          | "sunday"
        )[]
      | null;
    ordinal: number | null;
    month_day: number | null;
    until: string | null;
  } | null;
  confidence: number;
  clarification_question: string | null;
};

export type ContextMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AgentState = {
  context: ContextMessage[];
};
