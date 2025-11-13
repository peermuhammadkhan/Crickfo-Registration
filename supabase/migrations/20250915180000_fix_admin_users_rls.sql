-- Drop all existing policies on admin_users
DROP POLICY IF EXISTS "Admin users can view their own data" ON public.admin_users;
DROP POLICY IF EXISTS "Anyone can view admin users for login" ON public.admin_users;

-- Disable RLS temporarily to test
ALTER TABLE public.admin_users DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS with a very permissive policy for this admin panel
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows anyone to read admin_users (for login)
CREATE POLICY "Allow all reads on admin_users" 
ON public.admin_users FOR SELECT 
USING (true);

-- Also allow inserts/updates for admin management (optional)
CREATE POLICY "Allow all writes on admin_users" 
ON public.admin_users FOR ALL 
USING (true);
