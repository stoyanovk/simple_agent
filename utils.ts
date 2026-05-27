const DEFAULT_TIMEZONE = "Europe/Kiev";
const DAY_IN_MS = 24 * 60 * 60 * 1000;

const WEEKDAYS = [
  {
    name: "воскресенье",
    day: 0,
    terms: ["воскресенье", "воскресенья", "воскресеньям"],
  },
  {
    name: "понедельник",
    day: 1,
    terms: ["понедельник", "понедельникам"],
  },
  {
    name: "вторник",
    day: 2,
    terms: ["вторник", "вторникам"],
  },
  {
    name: "среда",
    day: 3,
    terms: ["среда", "среду", "средам", "среды"],
  },
  {
    name: "четверг",
    day: 4,
    terms: ["четверг", "четвергам"],
  },
  {
    name: "пятница",
    day: 5,
    terms: ["пятница", "пятницу", "пятницам", "пятницы"],
  },
  {
    name: "суббота",
    day: 6,
    terms: ["суббота", "субботу", "субботам", "субботы"],
  },
];

function formatDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function parseDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

function getNearestWeekdayDate(currentDate: string, day: number): string {
  const date = parseDate(currentDate);
  const daysUntilWeekday = (day - date.getUTCDay() + 7) % 7;
  return formatDate(
    new Date(date.getTime() + daysUntilWeekday * DAY_IN_MS),
    "UTC",
  );
}

export function getDateContext(timeZone = DEFAULT_TIMEZONE) {
  return {
    timeZone,
    currentDate: formatDate(new Date(), timeZone),
    tomorrowDate: formatDate(new Date(Date.now() + DAY_IN_MS), timeZone),
  };
}

export function buildWeekdayDateHints(text: string): string | null {
  const lowerText = text.toLowerCase();
  const { currentDate } = getDateContext();
  const hints = WEEKDAYS.filter((weekday) =>
    weekday.terms.some((term) => lowerText.includes(term)),
  ).map(
    (weekday) =>
      `- ближайшее ${weekday.name}: ${getNearestWeekdayDate(
        currentDate,
        weekday.day,
      )}`,
  );

  if (hints.length === 0) {
    return null;
  }

  return `Календарный контекст для текущего сообщения:
${hints.join("\n")}

Сообщение пользователя:
${JSON.stringify(text)}`;
}
