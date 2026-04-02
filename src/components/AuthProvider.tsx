'use client';
import { createContext, useContext, ReactNode } from 'react';
import { useTRPC } from '@/trpc/client';
import { useQuery } from '@tanstack/react-query';
import { useRouter, usePathname } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

interface User {
  id: string;
  name: string;
  email: string;
  vehicleType: string;
  language: string;
  notificationsEnabled: boolean;
  accidentAlertsEnabled: boolean;
  parkingAlertsEnabled: boolean;
  routeAlertsEnabled: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refetch: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  refetch: () => {},
});

export const useAuth = () => useContext(AuthContext);

const PUBLIC_PATHS = ['/login', '/register'];

function SplashLoader() {
  return (
    <div className="fixed inset-0 bg-background z-[200] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-violet-500 flex items-center justify-center shadow-2xl shadow-primary/40 animate-pulse">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        </div>
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:0ms]" />
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:150ms]" />
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const trpc = useTRPC();
  const router = useRouter();
  const pathname = usePathname();

  const { data: session, isLoading, refetch } = useQuery({
    ...trpc.auth.getSession.queryOptions(),
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const user = (session as User) ?? null;
  const isAuthenticated = !!user;
  const isPublicPath = PUBLIC_PATHS.includes(pathname);

  // Redirect logic
  if (!isLoading) {
    if (!isAuthenticated && !isPublicPath) {
      // Not logged in, trying to access protected page
      router.replace('/login');
      return <SplashLoader />;
    }
    if (isAuthenticated && isPublicPath) {
      // Logged in, on login/register page — redirect to home
      router.replace('/');
      return <SplashLoader />;
    }
  }

  // Show splash while checking auth on protected routes
  if (isLoading && !isPublicPath) {
    return <SplashLoader />;
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated, refetch }}>
      {children}
    </AuthContext.Provider>
  );
}
