
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  CalendarDays,
  Send,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { getDashboardMetrics } from "../services/dashboardService";
import { createEvent } from "../services/eventService";
import type { Metric } from "../types/metrics";
import { useEvents } from "../context/EventContext";
import { useProducts } from "../context/ProductContext";

function Dashboard() {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [eventName, setEventName] = useState("page_view");
  const [userIdentifier, setUserIdentifier] = useState("visitor_test");
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState("");
  const [messageStatus, setMessageStatus] = useState<
    "success" | "error" | ""
  >("");

  const {
    events,
    loading: eventsLoading,
    refreshEvents,
  } = useEvents();

  const { selectedProduct } = useProducts();

  // Данные активности пользователей за последние 7 дней
  const activityData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const targetDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    const uniqueUsers = new Set(
      events
        .filter((event) => event.created_at.slice(0, 10) === targetDate)
        .map((event) => event.user_identifier)
        .filter((id): id is string => Boolean(id))
    );

    return {
      day: date.toLocaleDateString("ru-RU", {
        weekday: "short",
      }),
      users: uniqueUsers.size,
    };
  });

  // Загрузка показателей
  useEffect(() => {
    async function loadDashboard() {
      if (eventsLoading) return;

      try {
        const metricsResult = await getDashboardMetrics(events);
        setMetrics(metricsResult);
      } catch (error) {
        console.error(
          "Не удалось загрузить данные главной панели:",
          error
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboard();
  }, [events, eventsLoading]);

  // Отправка события на backend
  async function handleCreateEvent() {
    if (!selectedProduct) {
      setMessage("Сначала выберите цифровой продукт");
      setMessageStatus("error");
      return;
    }

    if (!userIdentifier.trim()) {
      setMessage("Укажите идентификатор пользователя");
      setMessageStatus("error");
      return;
    }

    setIsSending(true);
    setMessage("");
    setMessageStatus("");

    try {
      const result = await createEvent(
        selectedProduct.id,
        eventName,
        userIdentifier.trim()
      );

      await refreshEvents();

      setMessage(result.message);
      setMessageStatus("success");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Не удалось отправить событие"
      );
      setMessageStatus("error");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="content">
      {/* Заголовок страницы */}
      <section className="page-heading">
        <div>
          <span className="eyebrow">ОБЗОР ПРОДУКТА</span>
          <h1>Главная панель</h1>
          <p>
            Добро пожаловать! Здесь представлена сводка показателей
            вашего продукта.
          </p>
        </div>

        <button className="date-button" type="button">
          <CalendarDays size={17} />
          Последние 7 дней
        </button>
      </section>

      {/* Форма отправки событий */}
      <section className="event-card">
        <div className="event-card-heading">
          <div className="event-card-icon">
            <Send size={20} />
          </div>

          <div>
          <h2>Регистрация события</h2>
          <p>
             Добавьте событие для выбранного продукта и обновите аналитические показатели
          </p>
          </div>
        </div>

        <div className="event-form">
          <div className="event-field">
            <label htmlFor="event-type">Тип события</label>

            <select
              id="event-type"
              value={eventName}
              onChange={(event) => {
                setEventName(event.target.value);
                setMessage("");
                setMessageStatus("");
              }}
            >
              <option value="page_view">Просмотр страницы</option>
              <option value="sign_up">Регистрация</option>
              <option value="feature_use">
                Использование функции
              </option>
              <option value="purchase">Покупка</option>
            </select>
          </div>

          <div className="event-field">
            <label htmlFor="event-user">
              Идентификатор пользователя
            </label>

            <input
              id="event-user"
              value={userIdentifier}
              onChange={(event) => {
                setUserIdentifier(event.target.value);
                setMessage("");
                setMessageStatus("");
              }}
              placeholder="Например, visitor_001"
            />
          </div>

          <button
            className="event-submit"
            type="button"
            onClick={handleCreateEvent}
            disabled={
              isSending || eventsLoading || !selectedProduct
            }
          >
            <Send size={17} />
            {isSending ? "Отправка..." : "Отправить событие"}
          </button>
        </div>

        {message && (
          <div
            className={`event-message ${messageStatus}`}
            role="status"
          >
            {message}
          </div>
        )}
      </section>

      {/* Карточки показателей */}
      <section className="metrics-grid">
        {isLoading || eventsLoading ? (
          <p>Загрузка показателей...</p>
        ) : (
          metrics.map((metric) => (
            <div className="metric-card" key={metric.title}>
              <div className="metric-top">
                <span>{metric.title}</span>
                <Activity size={18} />
              </div>

              <div className="metric-value">
                {metric.value}
              </div>

              <div className="metric-footer">
                <span
                  className={
                    metric.positive
                      ? "change positive"
                      : "change negative"
                  }
                >
                  {metric.positive ? (
                    <ArrowUpRight size={15} />
                  ) : (
                    <ArrowDownRight size={15} />
                  )}

                  {metric.change}
                </span>

                <span className="metric-description">
                  {metric.description}
                </span>
              </div>
            </div>
          ))
        )}
      </section>

      {/* График активности */}
      <section className="chart-card">
        <div className="section-heading">
          <div>
            <h2>Активность пользователей</h2>
            <p>
              Количество уникальных активных пользователей по дням
              за последние 7 дней
            </p>
          </div>

          <span className="chart-period">
            Последние 7 дней
          </span>
        </div>

        <div className="chart">
          {eventsLoading ? (
            <p>Загрузка графика...</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient
                    id="userGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#7664e8"
                      stopOpacity={0.25}
                    />
                    <stop
                      offset="95%"
                      stopColor="#7664e8"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf0f5"
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8992a5", fontSize: 12 }}
                  dy={10}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8992a5", fontSize: 12 }}
                />

                <Tooltip
                  formatter={(value) => [
                    Number(value).toLocaleString("ru-RU"),
                    "Активные пользователи",
                  ]}
                />

                <Area
                  type="monotone"
                  dataKey="users"
                  stroke="#7664e8"
                  strokeWidth={3}
                  fill="url(#userGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Дополнительные информационные блоки */}
      <section className="bottom-grid">
        <div className="info-card">
          <div className="section-heading">
            <div>
              <h2>Состояние продукта</h2>
              <p>Основные показатели эффективности</p>
            </div>

            <Activity size={19} />
          </div>

          <div className="health-row">
            <span>Активные пользователи</span>
            <strong>В норме</strong>
          </div>

          <div className="health-row">
            <span>Вовлечённость пользователей</span>
            <strong>Хорошая</strong>
          </div>

          <div className="health-row">
            <span>Конверсия</span>
            <strong className="warning">
              Требует внимания
            </strong>
          </div>
        </div>

        <div className="info-card">
          <div className="section-heading">
            <div>
              <h2>Ключевые наблюдения</h2>
              <p>Основные изменения показателей продукта</p>
            </div>
          </div>

          <div className="insight">
            <div className="insight-icon">↗</div>

            <div>
              <strong>Активность пользователей</strong>
              <p>
                Данные активности рассчитываются на основе событий
                продукта.
              </p>
            </div>
          </div>

          <div className="insight">
            <div className="insight-icon purple">!</div>

            <div>
              <strong>Конверсия</strong>
              <p>
                Рассчитывается по событиям покупок за последние
                30 дней.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Подвал */}
      <footer className="footer">
        ProductPulse · Платформа продуктовой аналитики
        <span>Данные событий из базы данных</span>
      </footer>
    </div>
  );
}

export default Dashboard;
