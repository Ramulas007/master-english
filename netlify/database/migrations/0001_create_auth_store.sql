CREATE TABLE academy_auth_users (
  id TEXT PRIMARY KEY,
  email_normalized TEXT NOT NULL UNIQUE,
  phone_normalized TEXT UNIQUE,
  password_hash TEXT,
  user_data JSONB NOT NULL
);

CREATE TABLE academy_auth_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES academy_auth_users (id) ON DELETE CASCADE,
  transaction_data JSONB NOT NULL
);
