import { useState, useEffect, createContext, useContext } from 'react';
import bcrypt from 'bcryptjs';
import { supabase } from '@/integrations/supabase/client';

interface AdminUser {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: AdminUser | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const useAuthProvider = () => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem('admin_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    try {
      setLoading(true);
      const trimmedUsername = username.trim();
      const trimmedPassword = password.trim();
      // Look up admin user by username/email in Supabase
      console.log('Attempting login for username:', trimmedUsername);
      
      // Simple query - get all admin users and filter client-side
      const { data, error } = await supabase
        .from('admin_users')
        .select('id, email, name, password_hash');

      console.log('Query result:', { data, error, dataLength: data?.length });
      
      if (error) {
        console.error('Supabase error:', error);
        return { success: false, error: error.message || 'Database connection failed' };
      }
      
      if (!data || data.length === 0) {
        console.log('No users found in database');
        return { success: false, error: 'No admin users found' };
      }
      
      // Find user by exact match
      const user = data.find(u => u.email === trimmedUsername);
      console.log('Found user:', user);
      
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      const isValid = await bcrypt.compare(trimmedPassword, user.password_hash);
      if (!isValid) {
        return { success: false, error: 'Incorrect password' };
      }

      const adminUser = {
        id: user.id,
        email: user.email,
        name: user.name,
      };

      setUser(adminUser);
      localStorage.setItem('admin_user', JSON.stringify(adminUser));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Login failed' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('admin_user');
  };

  return {
    user,
    login,
    logout,
    loading
  };
};

export { AuthContext };