import dotenv from "dotenv";
import { ChatOpenAI } from "@langchain/openai";
import {
  AIMessage,
  HumanMessage,
  SystemMessage,
} from "@langchain/core/messages";

import { createAgent, toolStrategy } from "langchain";
import { Annotation, END, START, StateGraph } from "@langchain/langgraph";

import { createInterface } from "node:readline";
import { stdin as input, stdout as output } from "node:process";

import { State, type SupportedLanguage } from "./state.ts";
import type { ContextMessage, ParsedItem } from "./types.ts";
import { parsedItemSchema } from "./schema.ts";
import { buildSystemPrompt } from "./content/buildSystemPromt.ts";
import { withSpinner } from "./utils.ts";
dotenv.config();

const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  model: "gpt-5.4-mini",
});

const parseItemAgent = createAgent({
  model,
  systemPrompt: buildSystemPrompt(),

  responseFormat: toolStrategy(parsedItemSchema),
});

async function requestParsedItemWithAgent(
  userContent: string,
  context: ContextMessage[],
  language: SupportedLanguage | null,
): Promise<ParsedItem> {
  const languageInstruction = language
    ? `Язык текущего intent: ${language}. Все уточняющие вопросы задавай на этом языке.`
    : `Язык текущего intent еще не зафиксирован. Определи language по текущему сообщению пользователя.`;

  const response = await parseItemAgent.invoke({
    messages: [
      new SystemMessage(languageInstruction),
      ...context.map((message) =>
        message.role === "user"
          ? new HumanMessage(message.content)
          : new AIMessage(message.content),
      ),
      new HumanMessage(userContent),
    ],
  });

  if (!response.structuredResponse) {
    console.log({ response });
    throw new Error("Empty agent structured response");
  }

  return response.structuredResponse;
}

const GraphState = Annotation.Root({
  userContent: Annotation<string>(),
  context: Annotation<ContextMessage[]>(),
  language: Annotation<SupportedLanguage | null>(),
  result: Annotation<ParsedItem | null>(),
});

async function parseInputNode(state: typeof GraphState.State) {
  const result = await requestParsedItemWithAgent(
    state.userContent,
    state.context,
    state.language,
  );

  return { result };
}

const parseGraph = new StateGraph(GraphState)
  .addNode("parse_input", parseInputNode)
  .addEdge(START, "parse_input")
  .addEdge("parse_input", END)
  .compile();

async function run() {
  const rl = createInterface({ input, output, prompt: "> " });
  const state = new State();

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
      const { result } = await withSpinner(
        "Модель думает",
        () =>
          parseGraph.invoke({
            userContent: text,
            context: state.context,
            language: state.getLang(),
            result: null,
          }),
        output,
      );

      if (!result) {
        throw new Error("Empty graph result");
      }

      if (result.clarification_question) {
        state.addMessage({ role: "user", content: text });
        state.addMessage({
          role: "assistant",
          content: result.clarification_question,
        });
        state.addLang(result.language);
        console.log(result.clarification_question);
      } else if (
        result.type !== "unknown" &&
        result.clarification_question === null
      ) {
        state.clear();
        console.log(result);
      }
    } catch (error) {
      console.error("Не удалось распарсить сообщение:");
      console.error(error instanceof Error ? error.message : error);
      console.error(error);
      state.clear();
    }

    rl.prompt();
  }

  rl.close();
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
