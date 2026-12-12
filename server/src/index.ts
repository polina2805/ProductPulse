
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./config/database";

import usersRouter from "./routes/users";
import productsRouter from "./routes/products";
import eventsRouter from "./routes/events";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Проверка подключения базы данных
console.log("SQLite database connected");

// Главная страница API
app.get("/", (_req, res) => {
  res.json({
    message: "ProductPulse API работает!",
  });
});

// Проверка состояния сервера
app.get("/api/health", (_req, res) => {
  res.json({
    status: "OK",
    message: "Сервер ProductPulse запущен",
  });
});

// Проверка базы данных
app.get("/api/database", (_req, res) => {
  const tables = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'"
    )
    .all();

  res.json({
    status: "OK",
    message: "База данных подключена",
    tables,
  });
});

// API-маршруты
app.use("/api/users", usersRouter);
app.use("/api/products", productsRouter);
app.use("/api/events", eventsRouter);

// Обработка неизвестных маршрутов
app.use((_req, res) => {
  res.status(404).json({
    status: "error",
    message: "Маршрут не найден",
  });
});

// Централизованная обработка ошибок
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("Ошибка сервера:", err);

    res.status(500).json({
      status: "error",
      message: "Внутренняя ошибка сервера",
    });
  }
);

// Запуск сервера
app.listen(PORT, process.env.HOST || "127.0.0.1", () => {
  console.log(`ProductPulse server started: http://localhost:${PORT}`);
});
