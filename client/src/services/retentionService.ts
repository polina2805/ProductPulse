
import type { RetentionData } from "../types/retention";
import type { ProductEvent } from "./eventService";

function parseDate(dateString: string): Date {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function getWeekStart(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);

  const day = result.getDay();
  const difference = day === 0 ? 6 : day - 1;

  result.setDate(result.getDate() - difference);
  return result;
}

function formatCohort(dateString: string): string {
  const start = parseDate(dateString);
  const end = addDays(start, 6);

  const formatter = (date: Date) =>
    date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
    });

  return `${formatter(start)} – ${formatter(end)}`;
}

export async function getRetentionData(
  events: ProductEvent[]
): Promise<RetentionData> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Собираем даты активности каждого пользователя.
  const userActivity = new Map<string, Set<string>>();

  events.forEach((event) => {
    if (!event.user_identifier) return;

    const date = event.created_at.slice(0, 10);

    if (!userActivity.has(event.user_identifier)) {
      userActivity.set(event.user_identifier, new Set());
    }

    userActivity.get(event.user_identifier)!.add(date);
  });

  // Определяем дату первого появления пользователя.
  const users = Array.from(userActivity.entries()).map(
    ([id, activityDates]) => {
      const dates = Array.from(activityDates).sort();

      return {
        id,
        dates,
        firstDate: dates[0],
      };
    }
  );

  // Расчёт удержания на конкретный день.
  function calculateRetention(day: number): string {
    const eligibleUsers = users.filter((user) => {
      const firstDate = parseDate(user.firstDate);

      // Учитываем только пользователей,
      // у которых целевой день уже полностью завершился.
      return addDays(firstDate, day) < today;
    });

    if (eligibleUsers.length === 0) {
      return "—";
    }

    const returnedUsers = eligibleUsers.filter((user) => {
      const targetDate = formatDate(
        addDays(parseDate(user.firstDate), day)
      );

      return user.dates.includes(targetDate);
    });

    const percentage =
      (returnedUsers.length / eligibleUsers.length) * 100;

    return `${percentage.toFixed(1).replace(".", ",")}%`;
  }

  // Количество пользователей, которые возвращались после первого дня.
  const returningUsers = users.filter((user) =>
    user.dates.some((date) => date > user.firstDate)
  ).length;

  // Формируем когорты по неделям первого появления.
  const cohortMap = new Map<string, { users: string[] }>();

  users.forEach((user) => {
    const cohortDate = formatDate(
      getWeekStart(parseDate(user.firstDate))
    );

    if (!cohortMap.has(cohortDate)) {
      cohortMap.set(cohortDate, { users: [] });
    }

    cohortMap.get(cohortDate)!.users.push(user.id);
  });

  const currentWeek = getWeekStart(today);

  const weekLabels = Array.from(
    { length: 6 },
    (_, index) => `Неделя ${index}`
  );

  const cohorts = Array.from(cohortMap.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .filter(([date]) => {
      const difference =
        (currentWeek.getTime() - parseDate(date).getTime()) /
        (7 * 24 * 60 * 60 * 1000);

      return difference >= 0 && difference < 6;
    })
    .map(([cohortDate, cohort]) => {
      const cohortStart = parseDate(cohortDate);

      const weeks = Array.from({ length: 6 }, (_, index) => {
        const periodStart = addDays(cohortStart, index * 7);
        const periodEnd = addDays(periodStart, 7);

        // Не показываем незавершённые недели.
        if (periodEnd > today) {
          return null;
        }

        const activeUsers = cohort.users.filter((id) => {
          const activityDates = userActivity.get(id);

          return Array.from(activityDates ?? []).some((date) => {
            const activityDate = parseDate(date);

            return (
              activityDate >= periodStart &&
              activityDate < periodEnd
            );
          });
        });

        return cohort.users.length > 0
          ? Number(
              (
                (activeUsers.length / cohort.users.length) *
                100
              ).toFixed(1)
            )
          : null;
      });

      return {
        cohort: formatCohort(cohortDate),
        users: cohort.users.length,
        weeks,
      };
    });

  return {
    metrics: [
      {
        title: "Удержание на 1-й день",
        value: calculateRetention(1),
        change: "—",
        positive: true,
      },
      {
        title: "Удержание на 7-й день",
        value: calculateRetention(7),
        change: "—",
        positive: true,
      },
      {
        title: "Удержание на 30-й день",
        value: calculateRetention(30),
        change: "—",
        positive: true,
      },
      {
        title: "Вернувшиеся пользователи",
        value: returningUsers.toLocaleString("ru-RU"),
        change: "—",
        positive: true,
      },
    ],
    cohorts,
    weekLabels,
  };
}
