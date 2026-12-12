
import { useState } from "react";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Users,
  Funnel,
  Repeat,
  Settings,
  Plus,
  ChevronDown,
  X,
  Trash2,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useProducts } from "../context/ProductContext";

const navigation = [
  { name: "Главная панель", path: "/", icon: LayoutDashboard },
  { name: "Аналитика", path: "/analytics", icon: ChartNoAxesCombined },
  { name: "Пользователи", path: "/users", icon: Users },
  { name: "Воронка конверсии", path: "/funnel", icon: Funnel },
  { name: "Удержание", path: "/retention", icon: Repeat },
];

function Sidebar() {
  const {
    products,
    selectedProduct,
    setSelectedProduct,
    addProduct,
    removeProduct,
  } = useProducts();

  const [showProducts, setShowProducts] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("SaaS");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function handleCreateProduct() {
    if (!name.trim()) {
      setError("Введите название продукта");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await addProduct({
        userId: 1,
        name: name.trim(),
        description: description.trim(),
        category,
      });

      setName("");
      setDescription("");
      setCategory("SaaS");
      setShowForm(false);
      setShowProducts(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось создать продукт"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProduct(productId: number, productName: string) {
    if (products.length <= 1) {
      setError("Нельзя удалить последний продукт. Сначала создайте другой.");
      return;
    }

    const confirmed = window.confirm(
      `Удалить продукт «${productName}» и все связанные с ним события?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(productId);
      setError("");

      await removeProduct(productId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось удалить продукт"
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">P</div>
        <span>ProductPulse</span>
      </div>

      <div className="workspace">
        <span className="workspace-label">РАБОЧЕЕ ПРОСТРАНСТВО</span>

        <button
          className="workspace-select"
          type="button"
          onClick={() => setShowProducts(!showProducts)}
        >
          <div className="workspace-avatar">{selectedProduct?.name[0]?.toUpperCase() ?? "P"}</div>

          <div className="workspace-info">
            <strong>{selectedProduct?.name ?? "Нет продукта"}</strong>
            <small>{selectedProduct?.category ?? "Создайте продукт"}</small>
          </div>

          <ChevronDown size={16} />
        </button>

        {showProducts && (
          <div className="product-dropdown">
            {products.map((product) => (
              <div
                key={product.id}
                className={`product-option ${
                  selectedProduct?.id === product.id ? "selected" : ""
                }`}
              >
                <button
                  type="button"
                  className="product-option-name"
                  onClick={() => {
                    setSelectedProduct(product);
                    setShowProducts(false);
                    setError("");
                  }}
                >
                  {product.name}
                </button>

                <button
                  type="button"
                  className="product-delete-button"
                  title="Удалить продукт"
                  aria-label={`Удалить ${product.name}`}
                  disabled={deletingId === product.id}
                  onClick={() =>
                    handleDeleteProduct(product.id, product.name)
                  }
                >
                  {deletingId === product.id ? (
                    "..."
                  ) : (
                    <Trash2 size={15} />
                  )}
                </button>
              </div>
            ))}

            <button
              type="button"
              className="add-product-button"
              onClick={() => {
                setShowForm(true);
                setShowProducts(false);
                setError("");
              }}
            >
              <Plus size={16} />
              Добавить продукт
            </button>
          </div>
        )}

        {showForm && (
          <div className="product-form">
            <div className="product-form-header">
              <strong>Новый продукт</strong>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Закрыть"
              >
                <X size={16} />
              </button>
            </div>

            <input
              type="text"
              placeholder="Название продукта"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              type="text"
              placeholder="Описание"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="SaaS">SaaS</option>
              <option value="E-commerce">E-commerce</option>
              <option value="Mobile App">Мобильное приложение</option>
              <option value="Other">Другое</option>
            </select>

            {error && <p className="product-form-error">{error}</p>}

            <button
              type="button"
              className="product-submit"
              onClick={handleCreateProduct}
              disabled={saving}
            >
              {saving ? "Сохранение..." : "Создать продукт"}
            </button>
          </div>
        )}

        {error && !showForm && (
          <p className="product-form-error">{error}</p>
        )}
      </div>

      <nav className="navigation">
        <span className="nav-label">АНАЛИТИКА</span>

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              to={item.path}
              key={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <a href="#" className="nav-item">
          <Settings size={19} />
          <span>Настройки</span>
        </a>

        <div className="profile">
          <div className="profile-avatar">P</div>
          <div>
            <strong>Polina</strong>
            <small>Менеджер продукта</small>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
