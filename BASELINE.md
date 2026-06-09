# Baseline: Current Agent Behavior

Дата прогона: 2026-05-28
Часовой пояс: Europe/Kiev

Цель: зафиксировать текущее поведение агента перед миграцией на LangChain.

Статус: пройдено.

## Cases

### Reminder clarification result

Пользователь:

```text
на 12:00  когда я буду ехать к родителям
```

Результат:

```ts
{
  type: 'reminder',
  title: 'Купить продукты',
  description: 'Напоминание купить продукты перед поездкой к родителям.',
  date: '2026-05-29',
  time: '12:00',
  timezone: 'Europe/Kiev',
  is_all_day: false,
  recurrence: null,
  confidence: 0.98,
  clarification_question: null
}
```

### Event with weekday and time

Пользователь:

```text
Встреча с Иваном в пятницу в 15:00
```

Результат:

```ts
{
  type: 'event',
  title: 'Встреча с Иваном',
  description: null,
  date: '2026-05-29',
  time: '15:00',
  timezone: 'Europe/Kiev',
  is_all_day: false,
  recurrence: null,
  confidence: 0.99,
  clarification_question: null
}
```

### Weekly recurring event

Пользователь:

```text
Тренировка каждую среду в 19:00
```

Результат:

```ts
{
  type: 'event',
  title: 'Тренировка',
  description: null,
  date: '2026-06-03',
  time: '19:00',
  timezone: 'Europe/Kiev',
  is_all_day: false,
  recurrence: {
    frequency: 'weekly',
    interval: 1,
    weekdays: [ 'wednesday' ],
    ordinal: null,
    month_day: null,
    until: null
  },
  confidence: 0.99,
  clarification_question: null
}
```
