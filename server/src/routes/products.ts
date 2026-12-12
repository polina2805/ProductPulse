
import { Router, Request, Response } from "express";
import db from "../config/database";

const router = Router();

// Получение продуктов конкретного пользователя
router.get("/", (req: Request, res: Response) => {
  const userId = Number(req.query.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({
      message: "Укажите корректный userId",
    });
    return;
  }

  const products = db
    .prepare(
      `SELECT id, user_id, name, description, category, created_at
       FROM products
       WHERE user_id = ?
       ORDER BY id DESC`
    )
    .all(userId);

  res.json(products);
});

// Создание цифрового продукта
router.post("/", (req: Request, res: Response) => {
  const { userId, name, description, category } = req.body;

  if (!Number.isInteger(userId) || userId <= 0 || !name?.trim()) {
    res.status(400).json({
      message: "Укажите корректный userId и название продукта",
    });
    return;
  }

  const user = db
    .prepare("SELECT id FROM users WHERE id = ?")
    .get(userId);

  if (!user) {
    res.status(404).json({
      message: "Пользователь не найден",
    });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO products (user_id, name, description, category)
       VALUES (?, ?, ?, ?)`
    )
    .run(
      userId,
      name.trim(),
      description?.trim() || null,
      category?.trim() || null
    );

  res.status(201).json({
    message: "Цифровой продукт успешно создан",
    product: {
      id: Number(result.lastInsertRowid),
      userId,
      name: name.trim(),
      description: description?.trim() || null,
      category: category?.trim() || null,
    },
  });
});

// Удаление цифрового продукта
router.delete("/:id", (req: Request, res: Response) => {
  const productId = Number(req.params.id);
  const userId = Number(req.query.userId);

  if (
    !Number.isInteger(productId) ||
    productId <= 0 ||
    !Number.isInteger(userId) ||
    userId <= 0
  ) {
    res.status(400).json({
      message: "Некорректный ID продукта или пользователя",
    });
    return;
  }

  const product = db
    .prepare(
      "SELECT id FROM products WHERE id = ? AND user_id = ?"
    )
    .get(productId, userId);

  if (!product) {
    res.status(404).json({
      message: "Продукт не найден",
    });
    return;
  }

  db.prepare(
    "DELETE FROM products WHERE id = ? AND user_id = ?"
  ).run(productId, userId);

  res.json({
    message: "Продукт и связанные с ним события успешно удалены",
  });
});

export default router;
