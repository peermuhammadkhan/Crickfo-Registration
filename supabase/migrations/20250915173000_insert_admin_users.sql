-- Ensure pgcrypto is available for UUID and crypt functions if needed
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Insert or update admin users with server-side bcrypt hashing
-- Usernames are stored in the email column by design
INSERT INTO public.admin_users (email, password_hash, name)
VALUES
  ('Crickfo.Admin.Master', crypt('ProLeague@2025', gen_salt('bf', 10)), 'Cricket Admin Master'),
  ('Tournament.DirectorX', crypt('SecurePlay#99', gen_salt('bf', 10)), 'Tournament Director X'),
  ('League.Control.Panel', crypt('ManageNow@77', gen_salt('bf', 10)), 'League Control Panel')
ON CONFLICT (email) DO UPDATE
SET name = EXCLUDED.name,
    password_hash = EXCLUDED.password_hash;

