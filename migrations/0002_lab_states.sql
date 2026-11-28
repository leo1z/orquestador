-- Estado de cada lab por persona (flujo armado, historial y última ejecución),
-- para retomarlo y para que el instructor vea qué hizo.
CREATE TABLE IF NOT EXISTS lab_states (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  state TEXT NOT NULL,                 -- JSON definido por cada lab
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, module_id)
);
