
import type { Metric } from "../types/metrics";
import type { ProductEvent } from "./eventService";

function getDateString(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getMetricsForPeriod(
  events: ProductEvent[],
  days: number
) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - (days - 1));

  const startDateString = getDateString(startDate);
  const endDateString = getDateString(today);

  const periodEvents = events.filter((event) => {
    const eventDate = event.created_at.slice(0, 10);

    return (
      eventDate >= startDateString &&
      eventDate <= endDateString
    );
  });

  const users = new Set(
    periodEvents
      .map((event) => event.user_identifier)
      .filter((id): id is string => Boolean(id))
  );

  return {
    users: users.size,
    events: periodEvents,
  };
}

export async function getDashboardMetrics(
  events: ProductEvent[]
): Promise<Metric[]> {
  const day = getMetricsForPeriod(events, 1);
  const week = getMetricsForPeriod(events, 7);
  const month = getMetricsForPeriod(events, 30);

  const monthlyUsers = new Set(
    month.events
      .filter((event) => event.event_name === "purchase")
      .map((event) => event.user_identifier)
      .filter((id): id is string => Boolean(id))
  );

  const conversion =
    month.users > 0
      ? (monthlyUsers.size / month.users) * 100
      : 0;

  return [
    {
      title: "Активные пользователи за день",
      value: day.users.toLocaleString("ru-RU"),
      change: "—",
      positive: true,
      description: "уникальные пользователи за сегодня",
    },
    {
      title: "Активные пользователи за неделю",
      value: week.users.toLocaleString("ru-RU"),
      change: "—",
      positive: true,
      description: "уникальные пользователи за 7 дней",
    },
    {
      title: "Активные пользователи за месяц",
      value: month.users.toLocaleString("ru-RU"),
      change: "—",
      positive: true,
      description: "уникальные пользователи за 30 дней",
    },
    {
      title: "Коэффициент конверсии",
      value: `${conversion.toFixed(1).replace(".", ",")}%`,
      change: "—",
      positive: true,
      description: "пользователи с покупкой за 30 дней",
    },
  ];
}
