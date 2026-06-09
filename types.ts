export type { ParsedItem } from "./schema.ts";

export type ContextMessage = {
  role: "user" | "assistant";
  content: string;
};
