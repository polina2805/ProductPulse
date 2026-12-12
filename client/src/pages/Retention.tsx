
import { useEffect, useState } from "react";
import { getRetentionData } from "../services/retentionService";
import type { RetentionData } from "../types/retention";
import { useEvents } from "../context/EventContext";

function getRetentionClass(value: number | null) {
  if (value === null) return "retention-empty";
  if (value >= 70) return "retention-high";
  if (value >= 40) return "retention-medium";
  return "retention-low";
}

function RetentionPage() {
  const [retentionData, setRetentionData] =
    useState<RetentionData | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const { events, loading: eventsLoading } = useEvents();

  useEffect(() => {
    async function loadRetentionData() {
      if (eventsLoading) return;

      setIsLoading(true);

      try {
        const data = await getRetentionData(events);
        setRetentionData(data);
      } catch (error) {
        console.error("Ошибка загрузки данных удержания:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadRetentionData();
  }, [events, eventsLoading]);

  if (isLoading || eventsLoading) {
    return (
      <div className="content">
        <p>Загрузка данных удержания...</p>
      </div>
    );
  }

  if (!retentionData) {
    return (
      <div className="content">
        <p>Не удалось загрузить данные удержания.</p>
      </div>
    );
  }

  const { metrics, cohorts, weekLabels } = retentionData;

  return (
    <div className="content">
      <section className="page-heading">
        <div>
          <span className="eyebrow">
            ВОВЛЕЧЁННОСТЬ ПОЛЬЗОВАТЕЛЕЙ
          </span>

          <h1>Удержание пользователей</h1>

          <p>
            Анализируйте, насколько успешно продукт возвращает пользователей.
          </p>
        </div>

        <button className="date-button">
          За всё время
        </button>
      </section>

      <section className="retention-metrics">
        {metrics.map((metric) => (
          <div
            className="retention-metric-card"
            key={metric.title}
          >
            <span>{metric.title}</span>

            <h2>{metric.value}</h2>

            <p className="retention-positive">
              {metric.change === "—"
                ? "По данным событий продукта"
                : `${metric.positive ? "↑" : "↓"} ${metric.change}`}
            </p>
          </div>
        ))}
      </section>

      <section className="chart-card retention-table-card">
        <div className="retention-table-heading">
          <div>
            <h2>Когортный анализ удержания</h2>

            <p>
              Доля пользователей, вернувшихся в продукт после первого появления
            </p>
          </div>

          <span className="retention-demo-label">
            Данные из базы данных
          </span>
        </div>

        <div className="retention-table-wrapper">
          <table className="retention-table">
            <thead>
              <tr>
                <th>Когорта</th>
                <th>Пользователи</th>

                {weekLabels.map((week) => (
                  <th key={week}>{week}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {cohorts.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    Пока недостаточно данных для формирования когорт.
                  </td>
                </tr>
              ) : (
                cohorts.map((cohort) => (
                  <tr key={cohort.cohort}>
                    <td>{cohort.cohort}</td>

                    <td>
                      {cohort.users.toLocaleString("ru-RU")}
                    </td>

                    {cohort.weeks.map((value, index) => (
                      <td key={index}>
                        <span
                          className={`retention-cell ${getRetentionClass(value)}`}
                        >
                          {value === null
                            ? "—"
                            : `${value.toLocaleString("ru-RU")}%`}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="retention-legend">
          <span>
            <i className="legend-high" /> Высокое удержание
          </span>

          <span>
            <i className="legend-medium" /> Среднее удержание
          </span>

          <span>
            <i className="legend-low" /> Низкое удержание
          </span>
        </div>
      </section>

      <footer className="page-footer">
        ProductPulse · Платформа продуктовой аналитики
        <span>Данные событий из базы данных</span>
      </footer>
    </div>
  );
}

export default RetentionPage;
