ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin users can view their own data" ON public.admin_users;

-- Allow reading admin_users for login (anon + authenticated)
CREATE POLICY "Anyone can view admin users for login"
ON public.admin_users FOR SELECT
USING (true);

