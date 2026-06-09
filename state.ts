import type { ContextMessage } from "./types.ts";

export type SupportedLanguage = "ru" | "uk" | "en";
const MAX_CONTEXT_MESSAGES = 10;

export class State {
  private messages: ContextMessage[] = [];

  private language: SupportedLanguage | null = null;

  get context(): ContextMessage[] {
    return this.messages;
  }

  getLang() {
    return this.language;
  }

  addLang(lang: SupportedLanguage) {
    this.language = lang;
  }

  addMessage(message: ContextMessage): void {
    this.messages.push(message);
    if (this.messages.length > MAX_CONTEXT_MESSAGES) {
      this.messages.shift();
    }
  }

  clear(): void {
    this.messages = [];
    this.language = null;
  }
}
