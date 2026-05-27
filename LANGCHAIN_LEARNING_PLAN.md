# Пошаговый План: Simple Agent -> LangChain

## Summary
- Цель: постепенно переписать текущий CLI-агент на LangChain, сохранив поведение и используя проект как учебный тренажер.
- Формат работы: я даю маленький шаг с объяснением, ты пишешь код руками, затем мы проверяем результат и идем дальше.
- Текущая архитектура: OpenAI Chat Completions + system prompt + JSON schema + ручной context memory + ручные date hints.

## Learning Path
1. **Baseline**
   - Зафиксировать текущее поведение агента на 5-8 ручных примерах.
   - Проверить: события, напоминания, уточнения, дни недели, recurrence.

2. **LangChain Model Layer**
   - Установить `@langchain/openai`, `@langchain/core`, `zod`.
   - Заменить прямой `client.chat.completions.create` на `ChatOpenAI`.
   - Поведение CLI, `AgentState`, `ParsedItem` оставить прежними.

3. **Structured Output**
   - Перенести `parsedItemSchema` в Zod-схему.
   - Использовать LangChain structured output через `withStructuredOutput`.
   - `ParsedItem` выводить из Zod-схемы, чтобы не поддерживать тип и схему отдельно.
   - Опора: LangChain JS structured output docs поддерживают Zod и JSON Schema: https://docs.langchain.com/oss/javascript/langchain/structured-output

4. **Prompt Layer**
   - Перенести сборку сообщений в `ChatPromptTemplate`.
   - Сохранить текущую бизнес-логику промпта без смысловых изменений.
   - Контекст уточнений передавать как отдельные chat messages.
   - Опора: `ChatPromptTemplate` в LangChain JS reference: https://reference.langchain.com/javascript/classes/_langchain_core.prompts.ChatPromptTemplate.html

5. **Memory / State**
   - Сначала оставить текущий `AgentState` руками.
   - Затем обсудить, стоит ли заменить его на LangChain memory-подход или оставить явным, потому что для обучения и контроля текущий вариант проще.

6. **Tools Stage**
   - Вернуться к `buildWeekdayDateHints`.
   - Сначала оставить как preprocessing.
   - Затем переделать в LangChain tool, чтобы модель могла явно запрашивать календарную подсказку.
   - Опора: LangChain JS tools docs: https://docs.langchain.com/oss/javascript/langchain-tools

7. **Agent Stage**
   - Только после понимания model + prompt + structured output + tools.
   - Собрать агентный цикл, где tools вызываются явно.
   - Сравнить: где агент полезен, а где текущий deterministic preprocessing проще и надежнее.

8. **Possible LangGraph Stage**
   - Вынести flow уточнений в граф:
     - parse input
     - check missing fields
     - ask clarification
     - merge context
     - return final item
   - Делать только после того, как LangChain basics стали понятны.

## Public Interfaces / Types
- `ParsedItem` должен сохранить текущую форму ответа.
- CLI-команды `exit` и `quit` остаются.
- Поведение уточняющих вопросов остается прежним.
- `timezone`, `date`, `time`, `recurrence`, `confidence`, `clarification_question` не меняют смысл.
- Возможное изменение: `types.ts` может начать импортировать тип из Zod-схемы вместо ручного объявления.

## Test Plan
- Перед миграцией создать набор ручных regression cases:
  - `"Купить продукты"` -> `unknown` + уточнение.
  - `"Напомни купить продукты завтра"` -> уточнение времени.
  - `"Встреча с Иваном в пятницу в 15:00"` -> `event` с точной датой.
  - `"Тренировка каждую среду в 19:00"` -> weekly recurrence.
  - Диалог с уточнением: дата -> месяц -> время не важно.
- После каждого шага запускать `npm start` и прогонять эти же фразы.
- Если добавим test runner позже, первым делом покрыть `utils.ts` и schema validation.

## Assumptions
- Мы идем от простого к сложному, не переписывая весь проект сразу.
- Ты пишешь код руками; я объясняю, проверяю, подсказываю и помогаю исправлять.
- Версии LangChain лучше уточнить в момент установки, потому что API библиотек меняется.
