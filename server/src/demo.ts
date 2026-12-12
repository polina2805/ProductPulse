import type Database from "better-sqlite3";

// Dates follow the calendar days used by the dashboard in the browser.
export function seedDemo(db: Database.Database, today = new Date()) {
  const insert = db.prepare(`
    INSERT INTO events (product_id, event_name, user_identifier, created_at)
    VALUES (1, ?, ?, ?)
  `);

  function track(id: string, event: string, daysAgo: number, minute: number) {
    const date = new Date(today);
    date.setDate(date.getDate() - daysAgo);
    const day = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
    insert.run(event, id, `${day} 00:0${minute}:00`);
  }

  db.transaction(() => {
    db.exec(`
      INSERT INTO users (id, name, email, password_hash)
      VALUES (1, 'Demo', 'demo@example.com', 'disabled');
      INSERT INTO products (id, user_id, name, category)
      VALUES (1, 1, 'StudyFlow', 'SaaS');
    `);

    // Separate historical cohorts keep the seven-day funnel reproducible.
    for (let age = 41; age >= 7; age--) {
      for (let i = 0; i < 10; i++) {
        const id = `cohort_${age}_${i}`;
        track(id, "page_view", age, 0);
        if (i < 6) track(id, "sign_up", age, 1);
        if (i < 3) track(id, "feature_use", age, 2);
        if (i === 0) track(id, "purchase", age, 3);
        for (const [gap, count] of [[1, 5], [7, 3], [14, 2], [30, 1]]) {
          if (age >= gap && i < count) track(id, "login", age - gap, 4);
        }
      }
    }

    let visitor = 0;
    [10, 14, 12, 18, 13, 16, 17].forEach((volume, day) => {
      for (let i = 0; i < volume; i++) {
        const id = `visitor_${++visitor}`;
        const rank = (visitor * 37) % 100;
        track(id, "page_view", 6 - day, 0);
        if (rank < 64) track(id, "sign_up", 6 - day, 1);
        if (rank < 24) track(id, "feature_use", 6 - day, 2);
        if (rank < 12) track(id, "purchase", 6 - day, 3);
      }
    });
  })();
}
