
import { Router, Request, Response } from "express";
import { randomBytes, scryptSync } from "crypto";
import db from "../config/database";

const router = Router();

// Получение списка пользователей
router.get("/", (_req: Request, res: Response) => {
  const users = db
    .prepare(
      "SELECT id, name, email, created_at FROM users ORDER BY id DESC"
    )
    .all();

  res.json(users);
});

// Регистрация пользователя
router.post("/register", (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({
      message: "Заполните имя, email и пароль",
    });
    return;
  }

  if (String(password).length < 6) {
    res.status(400).json({
      message: "Пароль должен содержать минимум 6 символов",
    });
    return;
  }

  const salt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(
    String(password),
    salt,
    64
  ).toString("hex");

  try {
    const result = db
      .prepare(
        "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)"
      )
      .run(String(name).trim(), String(email).trim().toLowerCase(), `${salt}:${passwordHash}`);

    res.status(201).json({
      message: "Пользователь успешно зарегистрирован",
      user: {
        id: result.lastInsertRowid,
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("UNIQUE constraint failed")
    ) {
      res.status(409).json({
        message: "Пользователь с таким email уже существует",
      });
      return;
    }

    res.status(500).json({
      message: "Ошибка при регистрации пользователя",
    });
  }
});

export default router;
