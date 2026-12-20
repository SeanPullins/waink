CREATE TABLE IF NOT EXISTS waink_gateway_credentials (user_id TEXT PRIMARY KEY NOT NULL, ciphertext TEXT NOT NULL, iv TEXT NOT NULL, updated_at TEXT NOT NULL);
