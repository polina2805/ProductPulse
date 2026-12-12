
import { Router, Request, Response } from "express";
import db from "../config/database";

const router = Router();

// Получение событий цифрового продукта
router.get("/", (req: Request, res: Response) => {
  const productId = Number(req.query.productId);

  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({
      message: "Укажите корректный productId",
    });
    return;
  }

  const events = db
    .prepare(`
      SELECT id, product_id, event_name, user_identifier, created_at
      FROM events
      WHERE product_id = ?
      ORDER BY id DESC
    `)
    .all(productId);

  res.json(events);
});

// Добавление нового события
router.post("/", (req: Request, res: Response) => {
  const { productId, eventName, userIdentifier } = req.body;

  if (
    !Number.isInteger(productId) ||
    productId <= 0 ||
    typeof eventName !== "string" ||
    !eventName.trim()
  ) {
    res.status(400).json({
      message: "Укажите productId и название события",
    });
    return;
  }

  const product = db
    .prepare("SELECT id FROM products WHERE id = ?")
    .get(productId);

  if (!product) {
    res.status(404).json({
      message: "Цифровой продукт не найден",
    });
    return;
  }

  const result = db
    .prepare(`
      INSERT INTO events (product_id, event_name, user_identifier)
      VALUES (?, ?, ?)
    `)
    .run(
      productId,
      eventName.trim(),
      typeof userIdentifier === "string" ? userIdentifier.trim() || null : null
    );

  res.status(201).json({
    message: "Событие успешно сохранено",
    event: {
      id: result.lastInsertRowid,
      productId,
      eventName: eventName.trim(),
      userIdentifier: userIdentifier || null,
    },
  });
});

export default router;
