
import { useState } from 'react';
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from 'react-router';
import vyntraLogo from '../assets/images/Vyntra Split-Ribbon Logo.png';
import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Users,
  Settings,
  Layers3,
  Menu,
  X,
  CalendarDays,
  ChartNoAxesCombined,
  LogOut,
  ChevronRight,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import { useAuth } from '../features/auth/context/UseAuth';
import NotificationBell from '../features/notifications/components/NotificationBell';

type NavigationItem = {
  label: string;
  path: string;
  icon: LucideIcon;
};

const navigation: NavigationItem[] = [
  { label: 'Overview', path: '/app', icon: LayoutDashboard },
  { label: 'Projects', path: '/app/projects', icon: FolderKanban },
  { label: 'Tasks', path: '/app/tasks', icon: ListTodo },
  { label: 'Calendar', path: '/app/calendar', icon: CalendarDays },
  { label: 'Analytics', path: '/app/analytics', icon: ChartNoAxesCombined },
  { label: 'Team', path: '/app/team', icon: Users },
  { label: 'Settings', path: '/app/settings', icon: Settings },
];

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { user, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const currentPage =
    [...navigation]
      .sort((a, b) => b.path.length - a.path.length)
      .find(
        (item) =>
          location.pathname === item.path ||
          location.pathname.startsWith(`${item.path}/`),
      )?.label ?? 'Dashboard';

  const initials =
    user?.fullName
      ?.split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ?? 'U';

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch {
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Mobile sidebar overlay */}

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >

        {/* Brand */}





{/* Brand */}
<div className="flex h-24 items-center justify-between border-b border-slate-100 px-6">
  <div className="flex h-16 w-56 items-center justify-center overflow-hidden">
    <img
      src={vyntraLogo}
      alt="Vyntra"
      className="h-full w-full scale-150 object-cover object-center"
    />
  </div>

  <button
    type="button"
    onClick={() => setSidebarOpen(false)}
    className="rounded-xl p-2 text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-95 lg:hidden"
    aria-label="Close sidebar"
  >
    <X size={22} strokeWidth={2} />
  </button>
</div>







        {/* Navigation */}

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Menu
          </p>

          <div className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/app'}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.label}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* User profile and logout */}

        <div className="border-t border-slate-100 p-4">

          <div className="flex items-center gap-3 rounded-xl p-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-700">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.fullName}
              </p>

              <p className="truncate text-xs text-slate-500">
                {user?.email}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 transition hover:border-rose-200 hover:bg-rose-100"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}

      <div className="min-h-screen lg:pl-64">

        {/* Header */}

        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-8">

          {/* Breadcrumb */}

          <div className="flex items-center gap-3">

            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={21} />
            </button>

            <div className="flex items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline">
                Vyntra
              </span>

              <ChevronRight
                size={15}
                className="hidden text-slate-400 sm:inline"
              />

              <h1 className="font-semibold text-slate-900">
                {currentPage}
              </h1>
            </div>
          </div>

          {/* Header actions */}

          <div className="flex items-center gap-4 sm:gap-5">

            <NotificationBell />

            <div className="hidden h-9 w-px bg-slate-200 sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700">
                {initials}
              </div>

              <span className="hidden max-w-36 truncate text-sm font-semibold text-slate-700 sm:block">
                {user?.fullName}
              </span>
            </div>

          </div>
        </header>

        {/* Page content */}

        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default DashboardLayout;
