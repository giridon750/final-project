import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from '../layouts/AppLayout.jsx';
import { StudentWorkspaceLayout } from '../layouts/StudentWorkspaceLayout.jsx';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { ProtectedRoute, GuestRoute, RoleRoute } from './ProtectedRoute.jsx';
import { LoginPage } from '../pages/auth/LoginPage.jsx';
import { RegisterPage } from '../pages/auth/RegisterPage.jsx';
import { DashboardPage } from '../pages/dashboard/DashboardPage.jsx';
import { StudentWorkspacePage } from '../pages/dashboard/StudentWorkspacePage.jsx';
import { ParentDashboardPage } from '../pages/dashboard/ParentDashboardPage.jsx';
import { TeacherDashboardPage } from '../pages/dashboard/TeacherDashboardPage.jsx';
import { TeacherCreateHomeworkPage } from '../pages/teacher/TeacherCreateHomeworkPage.jsx';
import { TeacherAssignHomeworkPage } from '../pages/teacher/TeacherAssignHomeworkPage.jsx';
import { TeacherHomeworkListPage } from '../pages/teacher/TeacherHomeworkListPage.jsx';
import { TeacherSubmissionsPage } from '../pages/teacher/TeacherSubmissionsPage.jsx';
import { ProfilePage } from '../pages/profile/ProfilePage.jsx';
import { SettingsPage } from '../pages/settings/SettingsPage.jsx';
import { NotFoundPage } from '../pages/NotFoundPage.jsx';
import { ExamplesPage } from '../pages/examples/ExamplesPage.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getDashboardPath } from '../config/navigation.js';

function RoleDashboardEntry() {
  const { user } = useAuth();
  return user?.role === 'student'
    ? <DashboardPage />
    : <Navigate to={getDashboardPath(user?.role)} replace />;
}

function RoleDashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={getDashboardPath(user?.role)} replace />;
}

export function AppRoutes() {
  return <Routes>
    <Route element={<GuestRoute />}>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
    </Route>
    <Route element={<ProtectedRoute />}>
      <Route element={<StudentWorkspaceLayout />}>
        <Route path="/student-dashboard" element={<StudentWorkspacePage />} />
      </Route>
      <Route element={<AppLayout />}>
        <Route path="/" element={<RoleDashboardRedirect />} />
        <Route path="/dashboard" element={<RoleDashboardEntry />} />
        <Route element={<RoleRoute role="parent" />}>
          <Route path="/parent-dashboard" element={<ParentDashboardPage />} />
        </Route>
        <Route element={<RoleRoute role="teacher" />}>
          <Route path="/teacher-dashboard" element={<TeacherDashboardPage />} />
          <Route path="/teacher/create-homework" element={<TeacherCreateHomeworkPage />} />
          <Route path="/teacher/assign-homework" element={<TeacherAssignHomeworkPage />} />
          <Route path="/teacher/homework" element={<TeacherHomeworkListPage />} />
          <Route path="/teacher/submissions" element={<TeacherSubmissionsPage />} />
          <Route path="/teacher-homework" element={<Navigate to="/teacher/homework" replace />} />
        </Route>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/examples" element={<ExamplesPage />} />
      </Route>
    </Route>
    <Route path="*" element={<NotFoundPage />} />
  </Routes>;
}
