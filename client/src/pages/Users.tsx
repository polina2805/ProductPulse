
import { useEffect, useMemo, useState } from "react";
import { Search, Users, UserPlus, UserCheck } from "lucide-react";
import { getUsers } from "../services/userService";
import type { User } from "../types/user";

function parseRussianDate(value: string): Date | null {
  const parts = value.split(".");
  if (parts.length !== 3) return null;

  const [day, month, year] = parts.map(Number);

  if (!day || !month || !year) return null;

  const date = new Date(year, month - 1, day);
  date.setHours(0, 0, 0, 0);

  return date;
}

function UsersPage() {
  const [usersData, setUsersData] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUsers() {
      try {
        const users = await getUsers();
        setUsersData(users);
      } catch (error) {
        console.error("Не удалось загрузить пользователей:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadUsers();
  }, []);

  const newUsersCount = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 6);

    return usersData.filter((user) => {
      const joinedDate = parseRussianDate(user.joined);

      return (
        joinedDate !== null &&
        joinedDate >= startDate &&
        joinedDate <= today
      );
    }).length;
  }, [usersData]);

  const filteredUsers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return usersData.filter((user) => {
      return (
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)
      );
    });
  }, [usersData, search]);

  const formatNumber = (value: number) =>
    value.toLocaleString("ru-RU");

  return (
    <div className="content">
      <section className="page-heading">
        <div>
          <span className="eyebrow">ОБЗОР АУДИТОРИИ</span>
          <h1>Пользователи</h1>
          <p>
            Изучайте свою аудиторию и анализируйте активность пользователей.
          </p>
        </div>
      </section>

      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-top">
            <span>Всего пользователей</span>
            <Users size={18} />
          </div>
          <div className="metric-value">
            {isLoading ? "—" : formatNumber(usersData.length)}
          </div>
          <div className="metric-footer">
            <span className="metric-description">
              Зарегистрированные пользователи
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span>Новые пользователи</span>
            <UserPlus size={18} />
          </div>
          <div className="metric-value">
            {isLoading ? "—" : formatNumber(newUsersCount)}
          </div>
          <div className="metric-footer">
            <span className="metric-description">
              За последние 7 дней
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span>Активные пользователи</span>
            <UserCheck size={18} />
          </div>
          <div className="metric-value">—</div>
          <div className="metric-footer">
            <span className="metric-description">
              Пока не отслеживается
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span>Неактивные пользователи</span>
            <Users size={18} />
          </div>
          <div className="metric-value">—</div>
          <div className="metric-footer">
            <span className="metric-description">
              Пока не отслеживается
            </span>
          </div>
        </div>
      </section>

      <section className="users-table-card">
        <div className="section-heading">
          <div>
            <h2>Все пользователи</h2>
            <p>Просмотр и анализ аудитории вашего продукта</p>
          </div>
          <span className="chart-period">
            {isLoading ? "Загрузка..." : `${filteredUsers.length} пользователей`}
          </span>
        </div>

        <div className="users-toolbar">
          <div className="users-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Поиск по имени или почте..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="users-table-wrapper">
          {isLoading ? (
            <p>Загрузка пользователей...</p>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th>Пользователь</th>
                  <th>Страна</th>
                  <th>Тариф</th>
                  <th>Статус</th>
                  <th>Дата регистрации</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-table-avatar">
                          {user.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")}
                        </div>
                        <div>
                          <strong>{user.name}</strong>
                          <span>{user.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>—</td>
                    <td>—</td>
                    <td>
                      <span className="status-badge">
                        Не отслеживается
                      </span>
                    </td>
                    <td>{user.joined}</td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty-users">
                      Пользователи не найдены
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <footer className="footer">
        ProductPulse · Платформа продуктовой аналитики
        <span>Данные из базы данных</span>
      </footer>
    </div>
  );
}

export default UsersPage;
