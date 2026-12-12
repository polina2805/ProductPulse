
import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  MousePointerClick,
  ShoppingCart,
} from "lucide-react";

import type { FunnelStage } from "../types/metrics";
import { getFunnelData } from "../services/funnelService";
import { useEvents } from "../context/EventContext";

function FunnelPage() {
  const [funnelData, setFunnelData] = useState<FunnelStage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const { events, loading: eventsLoading } = useEvents();

  useEffect(() => {
    let isActive = true;

    async function loadFunnelData() {
      if (eventsLoading) return;

      setIsLoading(true);
      setError("");

      try {
        const data = await getFunnelData(events);

        if (isActive) {
          setFunnelData(data);
        }
      } catch (error) {
        if (!isActive) return;

        console.error("Ошибка загрузки данных воронки:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Не удалось загрузить данные воронки"
        );

        setFunnelData([]);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadFunnelData();

    return () => {
      isActive = false;
    };
  }, [events, eventsLoading]);

  const stageIcons = [
    Users,
    UserPlus,
    MousePointerClick,
    ShoppingCart,
  ];

  if (isLoading || eventsLoading) {
    return (
      <div className="content">
        <p>Загрузка данных воронки...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="content">
        <section className="page-heading">
          <div>
            <h1>Воронка конверсии</h1>
          </div>
        </section>
        <div className="chart-card">
          <p>Не удалось загрузить воронку: {error}</p>
        </div>
      </div>
    );
  }

  if (funnelData.length === 0) {
    return (
      <div className="content">
        <p>Данные воронки пока недоступны.</p>
      </div>
    );
  }

  const firstValue = funnelData[0].value;
  const lastValue = funnelData[funnelData.length - 1].value;

  const hasData = firstValue > 0;

  const totalConversion =
    firstValue > 0 ? (lastValue / firstValue) * 100 : 0;

  const lostUsers = firstValue - lastValue;

  return (
    <div className="content">
      <section className="page-heading">
        <div>
          <span className="eyebrow">PRODUCT ANALYTICS</span>
          <h1>Воронка конверсии</h1>
          <p>
            Анализ перехода пользователей между ключевыми этапами
            взаимодействия с продуктом.
          </p>
        </div>

        <span className="period-button">
          Последние 7 дней
        </span>
      </section>

      <section className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Всего посетителей</span>
          <h2>{firstValue.toLocaleString("ru-RU")}</h2>
          <span className="metric-description">
            Пользователи на первом этапе
          </span>
        </div>

        <div className="metric-card">
          <span className="metric-label">Покупки</span>
          <h2>{lastValue.toLocaleString("ru-RU")}</h2>
          <span className="metric-description">
            Пользователи на последнем этапе
          </span>
        </div>

        <div className="metric-card">
          <span className="metric-label">Общая конверсия</span>
          <h2>{totalConversion.toFixed(1)}%</h2>
          <span className="metric-description">
            От посещения до покупки
          </span>
        </div>

        <div className="metric-card">
          <span className="metric-label">Потерянные пользователи</span>
          <h2>{lostUsers.toLocaleString("ru-RU")}</h2>
          <span className="metric-description">
            Не дошли до последнего этапа
          </span>
        </div>
      </section>

      <section className="chart-card funnel-card">
        <div className="card-heading">
          <div>
            <h2>Этапы воронки</h2>
            <p>Количество пользователей на каждом этапе</p>
          </div>
        </div>

        {!hasData ? (
          <p>За последние 7 дней событий для построения воронки пока нет.</p>
        ) : (
          <div className="funnel-list">
            {funnelData.map((stage, index) => {
              const previousStage = funnelData[index - 1];

              const conversion =
                index === 0 || previousStage.value === 0
                  ? 100
                  : (stage.value / previousStage.value) * 100;

              const dropOff = index === 0 ? 0 : 100 - conversion;

              const width = (stage.value / firstValue) * 100;

              const lostBetweenStages =
                index === 0
                  ? 0
                  : previousStage.value - stage.value;

              const Icon = stageIcons[index] ?? Users;

              return (
                <div className="funnel-stage" key={stage.name}>
                  <div className="funnel-stage-info">
                    <div className="funnel-stage-title">
                      <div className="funnel-icon">
                        <Icon size={20} />
                      </div>

                      <div>
                        <h3>{stage.name}</h3>
                        <p>{stage.description}</p>
                      </div>
                    </div>

                    <div className="funnel-stage-stats">
                      <strong>
                        {stage.value.toLocaleString("ru-RU")}
                      </strong>
                      <span>{conversion.toFixed(1)}%</span>
                    </div>
                  </div>

                  <div className="funnel-progress-track">
                    <div
                      className="funnel-progress"
                      style={{
                        width: `${width}%`,
                        backgroundColor: stage.color,
                      }}
                    />
                  </div>

                  <div className="funnel-stage-footer">
                    <span>
                      {index === 0
                        ? "Начальный этап"
                        : `Потеряно пользователей: ${lostBetweenStages.toLocaleString("ru-RU")}`}
                    </span>

                    <span>
                      {index === 0
                        ? "0% отсева"
                        : `${dropOff.toFixed(1)}% отсева`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <footer className="footer">
        ProductPulse · Платформа продуктовой аналитики
        <span>Данные событий из базы данных</span>
      </footer>
    </div>
  );
}

export default FunnelPage;
