import { lazy, Suspense } from 'react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/hooks/useAuth';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageSkeleton } from '@/components/dashboard/DashboardSkeleton';
import Auth from './pages/Auth';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Groups = lazy(() => import('./pages/Groups'));
const Friends = lazy(() => import('./pages/Friends'));
const GroupDetail = lazy(() => import('./pages/GroupDetail'));
const ExpenseDetail = lazy(() => import('./pages/ExpenseDetail'));
const SettleUp = lazy(() => import('./pages/SettleUp'));
const Activity = lazy(() => import('./pages/Activity'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const LazyPage = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/auth" element={<Auth />} />
              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/" element={<LazyPage><Dashboard /></LazyPage>} />
                <Route path="/groups" element={<LazyPage><Groups /></LazyPage>} />
                <Route path="/groups/:id" element={<LazyPage><GroupDetail /></LazyPage>} />
                <Route path="/friends" element={<LazyPage><Friends /></LazyPage>} />
                <Route path="/expenses/:id" element={<LazyPage><ExpenseDetail /></LazyPage>} />
                <Route path="/settle-up" element={<LazyPage><SettleUp /></LazyPage>} />
                <Route path="/activity" element={<LazyPage><Activity /></LazyPage>} />
                <Route path="/profile" element={<LazyPage><Profile /></LazyPage>} />
                <Route path="/settings" element={<LazyPage><Settings /></LazyPage>} />
              </Route>
              <Route path="*" element={<LazyPage><NotFound /></LazyPage>} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
