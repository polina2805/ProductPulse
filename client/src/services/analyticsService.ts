
import type {
  AnalyticsMetric,
  AnalyticsActivityData,
  EventData,
} from "../types/metrics";

import type { ProductEvent } from "./eventService";

function getDateString(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

// Получение событий за выбранный период
function getFilteredEvents(
  events: ProductEvent[],
  period: number
): ProductEvent[] {
  const safePeriod = Math.max(1, Math.floor(period));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - (safePeriod - 1));

  const start = getDateString(startDate);
  const end = getDateString(today);

  return events.filter((event) => {
    const date = event.created_at.slice(0, 10);
    return date >= start && date <= end;
  });
}

// Получение уникальных пользователей
function getUniqueUsers(events: ProductEvent[]): Set<string> {
  return new Set(
    events
      .map((event) => event.user_identifier)
      .filter((id): id is string => Boolean(id))
  );
}

// Расчёт основных показателей аналитики
export async function getAnalyticsMetrics(
  events: ProductEvent[],
  period: number
): Promise<AnalyticsMetric[]> {
  const filtered = getFilteredEvents(events, period);

  const identifiedEvents = filtered.filter(
    (event) => Boolean(event.user_identifier)
  );

  const users = getUniqueUsers(filtered);

  const buyers = new Set(
    filtered
      .filter((event) => event.event_name === "purchase")
      .map((event) => event.user_identifier)
      .filter((id): id is string => Boolean(id))
  );

  const averageEvents =
    users.size > 0
      ? identifiedEvents.length / users.size
      : 0;

  const conversion =
    users.size > 0
      ? (buyers.size / users.size) * 100
      : 0;

  return [
    {
      title: "Активные пользователи",
      value: users.size.toLocaleString("ru-RU"),
      change: "—",
      description: `за последние ${period} дней`,
    },
    {
      title: "Всего событий",
      value: filtered.length.toLocaleString("ru-RU"),
      change: "—",
      description: `за последние ${period} дней`,
    },
    {
      title: "Событий на пользователя",
      value: averageEvents.toFixed(1).replace(".", ","),
      change: "—",
      description: "среднее количество событий",
    },
    {
      title: "Конверсия в покупку",
      value: `${conversion.toFixed(1).replace(".", ",")}%`,
      change: "—",
      description: "доля пользователей с покупкой",
    },
  ];
}

// Расчёт ежедневной активности пользователей
export async function getAnalyticsActivity(
  events: ProductEvent[],
  period: number
): Promise<AnalyticsActivityData[]> {
  const safePeriod = Math.max(1, Math.floor(period));
  const filtered = getFilteredEvents(events, safePeriod);

  const result: AnalyticsActivityData[] = [];

  for (let index = safePeriod - 1; index >= 0; index--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - index);

    const dateString = getDateString(date);

    const dayEvents = filtered.filter(
      (event) => event.created_at.slice(0, 10) === dateString
    );

    result.push({
      day:
        safePeriod === 7
          ? date.toLocaleDateString("ru-RU", {
              weekday: "short",
            })
          : date.toLocaleDateString("ru-RU", {
              day: "2-digit",
              month: "2-digit",
            }),
      users: getUniqueUsers(dayEvents).size,
      events: dayEvents.length,
    });
  }

  return result;
}

// Распределение событий по типам
export async function getEventData(
  events: ProductEvent[],
  period: number
): Promise<EventData[]> {
  const filtered = getFilteredEvents(events, period);

  const eventNames: Record<string, string> = {
    page_view: "Просмотры страниц",
    sign_up: "Регистрации",
    purchase: "Покупки",
    login: "Входы в систему",
    feature_use: "Использование функций",
  };

  const counts = new Map<string, number>();

  filtered.forEach((event) => {
    const name = eventNames[event.event_name] || event.event_name;

    counts.set(name, (counts.get(name) || 0) + 1);
  });

  return Array.from(counts.entries()).map(([name, value]) => ({
    name,
    value,
  }));
}
