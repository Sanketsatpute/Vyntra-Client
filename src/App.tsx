
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import AcceptInvitationPage from './features/invitations/pages/AcceptInvitationPage';
import { AuthProvider } from './features/auth/context/AuthContext';
import NotificationSocketProvider from './features/notifications/contexts/NotificationSocketProvider';
import ProjectsPage from './features/projects/pages/ProjectsPage';
import LoginPage from './features/auth/pages/LoginPage';
import RegisterPage from './features/auth/pages/RegisterPage';
import TeamPage from './features/team/pages/TeamPage';
import ProtectedRoute from './features/auth/components/ProtectedRoute';
import PublicRoute from './features/auth/components/PublicRoute';
import TasksPage from './features/tasks/pages/TaskPage';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardPage from './features/dashboard/pages/DashboardPage';
import PlaceholderPage from './features/dashboard/pages/PlaceholderPage';
import ProjectDetailsPage from './features/projects/pages/ProjectDetailsPage';
import LabelsPage from './features/labels/pages/LabelsPage';
import CalendarPage from './features/calendar/pages/CalendarPage';
import AnalyticsPage from './features/analytics/pages/AnalyticsPage';

function App() {
  return (
    <AuthProvider>
      <NotificationSocketProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route path="/accept-invitation" element={<AcceptInvitationPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/app" element={<DashboardLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="projects" element={<ProjectsPage />} />
                <Route path="projects/:projectId" element={<ProjectDetailsPage />} />
                <Route path="tasks" element={<TasksPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="team" element={<TeamPage />} />
                <Route path="settings" element={<LabelsPage />} />
              </Route>
            </Route>

            <Route path="/" element={<Navigate to="/app" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </NotificationSocketProvider>
    </AuthProvider>
  );
}

export default App;
