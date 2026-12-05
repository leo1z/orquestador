-- Repaso espaciado (cajas de Leitner) por persona y pregunta del banco (shared/repaso.ts).
CREATE TABLE IF NOT EXISTS review_items (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  box INTEGER NOT NULL DEFAULT 0,
  due_at TEXT NOT NULL,
  correct INTEGER NOT NULL DEFAULT 0,
  wrong INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, item_id)
);
