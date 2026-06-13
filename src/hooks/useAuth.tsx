import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { getSessionUser, signOut as localSignOut, type AppUser } from '@/lib/localDb';

interface AuthContextType {
  user: AppUser | null;
  session: { user: AppUser } | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isLoading: true,
  signOut: async () => {},
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = () => {
    const sessionUser = getSessionUser();
    setUser(sessionUser);
    setIsLoading(false);
  };

  useEffect(() => {
    refresh();
    const onStorage = () => refresh();
    window.addEventListener('storage', onStorage);
    window.addEventListener('splitwise-auth-change', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('splitwise-auth-change', onStorage);
    };
  }, []);

  const signOut = async () => {
    localSignOut();
    setUser(null);
    window.dispatchEvent(new CustomEvent('splitwise-auth-change'));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session: user ? { user } : null,
        isLoading,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
