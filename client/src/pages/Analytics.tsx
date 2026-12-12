
import { useEffect, useState } from "react";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  getAnalyticsMetrics,
  getAnalyticsActivity,
  getEventData,
} from "../services/analyticsService";

import type {
  AnalyticsMetric,
  AnalyticsActivityData,
  EventData,
} from "../types/metrics";

import { useEvents } from "../context/EventContext";

function Analytics() {
  const [period, setPeriod] = useState("7");
  const [metrics, setMetrics] = useState<AnalyticsMetric[]>([]);
  const [activityData, setActivityData] = useState<AnalyticsActivityData[]>([]);
  const [eventData, setEventData] = useState<EventData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const { events, loading: eventsLoading } = useEvents();

  useEffect(() => {
    let isActive = true;

    async function loadAnalytics() {
      if (eventsLoading) {
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const selectedPeriod = Number(period);

        const [metricsResult, activityResult, eventsResult] =
          await Promise.all([
            getAnalyticsMetrics(events, selectedPeriod),
            getAnalyticsActivity(events, selectedPeriod),
            getEventData(events, selectedPeriod),
          ]);

        if (!isActive) return;

        setMetrics(metricsResult);
        setActivityData(activityResult);
        setEventData(eventsResult);
      } catch (error) {
        if (!isActive) return;

        console.error("Не удалось загрузить данные аналитики:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Не удалось загрузить аналитику"
        );

        setMetrics([]);
        setActivityData([]);
        setEventData([]);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadAnalytics();

    return () => {
      isActive = false;
    };
  }, [events, eventsLoading, period]);

  const hasActivity = activityData.some((item) => item.events > 0);

  return (
    <div className="content">
      <section className="page-heading">
        <div>
          <span className="eyebrow">ЭФФЕКТИВНОСТЬ ПРОДУКТА</span>
          <h1>Аналитика</h1>
          <p>
            Изучайте, как пользователи взаимодействуют с вашим продуктом.
          </p>
        </div>

        <select
          className="date-button"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
        >
          <option value="7">Последние 7 дней</option>
          <option value="30">Последние 30 дней</option>
          <option value="90">Последние 90 дней</option>
        </select>
      </section>

      {error && (
        <div className="chart-card">
          <p>Не удалось загрузить аналитику: {error}</p>
        </div>
      )}

      <section className="metrics-grid">
        {isLoading || eventsLoading ? (
          <p>Загрузка показателей...</p>
        ) : (
          metrics.map((metric) => (
            <div className="metric-card" key={metric.title}>
              <div className="metric-top">
                <span>{metric.title}</span>
              </div>

              <div className="metric-value">{metric.value}</div>

              <div className="metric-footer">
                <span className="change positive">{metric.change}</span>
                <span className="metric-description">
                  {metric.description}
                </span>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="chart-card analytics-chart-card">
        <div className="section-heading">
          <div>
            <h2>Активность пользователей</h2>
            <p>Количество уникальных пользователей по дням</p>
          </div>

          <span className="chart-period">
            Последние {period} дней
          </span>
        </div>

        <div className="chart">
          {isLoading || eventsLoading ? (
            <p>Загрузка графика...</p>
          ) : !hasActivity ? (
            <p>За выбранный период событий пока нет.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient
                    id="analyticsGradient"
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
                  interval={period === "90" ? 6 : period === "30" ? 2 : 0}
                  tick={{ fill: "#8992a5", fontSize: 12 }}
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
                  name="Активные пользователи"
                  stroke="#7664e8"
                  strokeWidth={3}
                  fill="url(#analyticsGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="chart-card analytics-chart-card">
        <div className="section-heading">
          <div>
            <h2>Структура событий</h2>
            <p>Распределение действий пользователей</p>
          </div>
        </div>

        <div className="chart">
          {isLoading || eventsLoading ? (
            <p>Загрузка графика...</p>
          ) : eventData.length === 0 ? (
            <p>За выбранный период событий пока нет.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf0f5"
                />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-10}
                  textAnchor="end"
                  height={65}
                  tick={{ fill: "#8992a5", fontSize: 11 }}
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
                    "Количество событий",
                  ]}
                />

                <Bar
                  dataKey="value"
                  name="События"
                  fill="#7664e8"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <footer className="footer">
        ProductPulse · Платформа продуктовой аналитики
        <span>Данные событий из базы данных</span>
      </footer>
    </div>
  );
}

export default Analytics;
