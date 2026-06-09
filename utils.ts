import { clearLine, cursorTo } from "node:readline";

const DEFAULT_TIMEZONE = "Europe/Kiev";
const DAY_IN_MS = 24 * 60 * 60 * 1000;

function formatDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getDateContext(timeZone = DEFAULT_TIMEZONE) {
  return {
    timeZone,
    currentDate: formatDate(new Date(), timeZone),
    tomorrowDate: formatDate(new Date(Date.now() + DAY_IN_MS), timeZone),
  };
}

export async function withSpinner<T>(
  message: string,
  action: () => Promise<T>,
  output: NodeJS.WritableStream,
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
