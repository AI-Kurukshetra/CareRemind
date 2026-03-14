type ZonedDateParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  weekday: number;
};

const weekdayMap: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6
};

function getFormatter(timezone: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false
  });
}

export function getZonedDateParts(date: Date, timezone: string): ZonedDateParts {
  const parts = getFormatter(timezone).formatToParts(date);
  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
    weekday: weekdayMap[values.weekday] ?? 0
  };
}

export function zonedTimeToUtc(
  day: Pick<ZonedDateParts, "year" | "month" | "day">,
  time: string,
  timezone: string
) {
  const [hour, minute] = time.split(":").map(Number);
  const guess = new Date(
    Date.UTC(day.year, day.month - 1, day.day, hour, minute, 0, 0)
  );
  const actual = getZonedDateParts(guess, timezone);
  const desiredValue = Date.UTC(
    day.year,
    day.month - 1,
    day.day,
    hour,
    minute,
    0,
    0
  );
  const actualValue = Date.UTC(
    actual.year,
    actual.month - 1,
    actual.day,
    actual.hour,
    actual.minute,
    0,
    0
  );

  return new Date(guess.getTime() + (desiredValue - actualValue));
}
