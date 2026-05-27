import dotenv from "dotenv";
import OpenAI from "openai";
import { clearLine, createInterface, cursorTo } from "node:readline";
import { stdin as input, stdout as output } from "node:process";

import type { AgentState, ContextMessage, ParsedItem } from "./types.ts";
import { parsedItemSchema } from "./schema.ts";
import { buildSystemPrompt } from "./content/buildSystemPromt.ts";
import { buildWeekdayDateHints } from "./utils.ts";
dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function parseText(text: string, state: AgentState): Promise<ParsedItem> {
  const content = await requestParsedItem(
    buildWeekdayDateHints(text) ?? text,
    state.context,
  );

  return JSON.parse(content) as ParsedItem;
}

function addContextMessage(state: AgentState, message: ContextMessage): void {
  state.context.push(message);

  if (state.context.length > 10) {
    state.context.shift();
  }
}

function clearContext(state: AgentState): void {
  state.context = [];
}

function isIntentResolved(result: ParsedItem): boolean {
  return result.type !== "unknown" && result.clarification_question === null;
}

async function withSpinner<T>(
  message: string,
  action: () => Promise<T>,
): Promise<T> {
  const frames = ["-", "\\", "|", "/"];
  let index = 0;

  const interval = setInterval(() => {
    cursorTo(output, 0);
    output.write(`${message} ${frames[index]}`);
    index = (index + 1) % frames.length;
  }, 100);

  try {
    return await action();
  } finally {
    clearInterval(interval);
    cursorTo(output, 0);
    clearLine(output, 0);
  }
}

async function requestParsedItem(
  userContent: string,
  context: ContextMessage[],
): Promise<string> {
  const response = await client.chat.completions.create({
    model: "gpt-5.4-mini",

    messages: [
      {
        role: "system",
        content: buildSystemPrompt(),
      },
      ...context,
      {
        role: "user",
        content: userContent,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "parsed_item",
        strict: true,
        schema: parsedItemSchema,
      },
    },
  });

  const content = response.choices[0]?.message?.content;

  if (!content) {
    console.log({ response });
    throw new Error(`Empty model response`);
  }

  return content;
}

async function run() {
  const rl = createInterface({ input, output, prompt: "> " });
  const state: AgentState = { context: [] };

  console.log("Введите сообщение для парсинга. Для выхода: exit или quit.");
  rl.prompt();

  for await (const line of rl) {
    const text = line.trim();

    if (
      !text ||
      text.toLowerCase() === "exit" ||
      text.toLowerCase() === "quit"
    ) {
      break;
    }

    try {
      const result = await withSpinner("Модель думает", () =>
        parseText(text, state),
      );

      if (result.clarification_question) {
        addContextMessage(state, { role: "user", content: text });
        addContextMessage(state, {
          role: "assistant",
          content: result.clarification_question,
        });
        console.log(result.clarification_question);
      } else if (isIntentResolved(result)) {
        clearContext(state);
        console.log(result);
      }
    } catch (error) {
      console.error("Не удалось распарсить сообщение:");
      console.error(error instanceof Error ? error.message : error);
      console.error(error);
      clearContext(state);
    }

    rl.prompt();
  }

  rl.close();
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
