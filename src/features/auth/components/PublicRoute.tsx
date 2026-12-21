import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/UseAuth';

function PublicRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-slate-500">
          Checking your session...
        </p>
      </div>
    );
  }

  return user ? <Navigate to="/app" replace /> : <Outlet />;
}

export default PublicRoute;