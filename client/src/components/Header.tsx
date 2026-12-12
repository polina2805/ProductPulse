
import { Bell, Search } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageNames: Record<string, string> = {
  "/": "Главная панель",
  "/analytics": "Аналитика",
  "/users": "Пользователи",
  "/funnel": "Воронка конверсии",
  "/retention": "Удержание пользователей",
};

function Header() {
  const location = useLocation();
  const currentPage = pageNames[location.pathname] || "Главная панель";

  return (
    <header className="topbar">
      <div className="breadcrumb">
        Рабочее пространство <span>/</span>{" "}
        <strong>{currentPage}</strong>
      </div>

      <div className="topbar-actions">
        <button className="icon-button" aria-label="Поиск">
          <Search size={19} />
        </button>

        <button className="icon-button" aria-label="Уведомления">
          <Bell size={19} />
        </button>

        <div className="topbar-avatar">P</div>
      </div>
    </header>
  );
}

export default Header;
