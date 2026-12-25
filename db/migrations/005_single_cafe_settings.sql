-- Additive: earlier location, booking, user, media and gallery records are not modified.
CREATE TABLE cafe_settings (
  id SMALLINT PRIMARY KEY CHECK (id = 1),
  settings JSONB NOT NULL CHECK (jsonb_typeof(settings) = 'object'),
  updated_by_admin_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
