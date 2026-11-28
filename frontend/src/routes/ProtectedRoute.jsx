import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { getDashboardPath } from '../config/navigation.js';
import { LoadingScreen } from '../components/ui/LoadingScreen.jsx';
import { Button } from '../components/ui/Button.jsx';
export function SessionGate({ children }) {
  const { status, connectionError, refresh } = useAuth();
  if (status === 'loading') return <LoadingScreen />;
  if (status === 'error') return <main className="error-page">
    <h1>Connect your backend</h1>
    <p>
      {connectionError}
    </p>
    <p className="muted">Start MongoDB and run the backend. Then try again.</p>
    <Button onClick={refresh}>Try again</Button>
  </main>;
  return children;
}
export function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();
  return <SessionGate>
    {user ? <Outlet /> : <Navigate
      to="/login"
      replace
      state={{ from: location.pathname }} />}
  </SessionGate>;
}

export function GuestRoute() {
  const { user } = useAuth();
  const dashboardPath = getDashboardPath(user?.role);

  return <SessionGate>
    {user
      ? <Navigate to={dashboardPath} replace />
      : <Outlet />}
  </SessionGate>;
}

export function RoleRoute({ role }) {
  const { user } = useAuth();
  return user?.role === role
    ? <Outlet />
    : <Navigate to={getDashboardPath(user?.role)} replace />;
}
