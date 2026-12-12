
import type { FunnelStage } from "../types/metrics";
import type { ProductEvent } from "./eventService";

function getDateString(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export async function getFunnelData(
  events: ProductEvent[]
): Promise<FunnelStage[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - 6);

  const start = getDateString(startDate);
  const end = getDateString(today);

  const filteredEvents = events.filter((event) => {
    const date = event.created_at.slice(0, 10);
    return date >= start && date <= end;
  });

  const usersByEvent = (eventName: string): Set<string> => {
    return new Set(
      filteredEvents
        .filter((event) => event.event_name === eventName)
        .map((event) => event.user_identifier)
        .filter((id): id is string => Boolean(id))
    );
  };

  const pageViewUsers = usersByEvent("page_view");
  const signUpUsers = usersByEvent("sign_up");
  const featureUsers = usersByEvent("feature_use");
  const purchaseUsers = usersByEvent("purchase");

  const registrations = new Set(
    [...pageViewUsers].filter((id) => signUpUsers.has(id))
  );

  const firstActions = new Set(
    [...registrations].filter((id) => featureUsers.has(id))
  );

  const purchases = new Set(
    [...firstActions].filter((id) => purchaseUsers.has(id))
  );

  return [
    {
      name: "Посещения сайта",
      description: "Уникальные пользователи, просмотревшие страницу",
      value: pageViewUsers.size,
      color: "#7664e8",
    },
    {
      name: "Регистрации",
      description: "Посетители, создавшие аккаунт",
      value: registrations.size,
      color: "#8b7bea",
    },
    {
      name: "Первое действие",
      description: "Зарегистрированные пользователи, использовавшие функцию",
      value: firstActions.size,
      color: "#a394ed",
    },
    {
      name: "Покупки",
      description: "Пользователи, дошедшие до покупки",
      value: purchases.size,
      color: "#b9acf5",
    },
  ];
}
