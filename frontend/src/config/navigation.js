// Add a sidebar item here, then add the matching route in routes/AppRoutes.jsx.
export const dashboardPaths = {
  student: '/dashboard',
  parent: '/parent-dashboard',
  teacher: '/teacher-dashboard'
};

export function getDashboardPath(role) {
  return dashboardPaths[role] || dashboardPaths.student;
}

const sharedNavigation = [
  { path: '/profile', label: 'Profile', icon: 'user' },
  { path: '/settings', label: 'Settings', icon: 'settings' },
];

const teacherNavigation = [
  { path: '/teacher-dashboard', label: 'Dashboard', icon: 'chalkboard' },
  { path: '/teacher/create-homework', label: 'Create Homework', icon: 'plus' },
  { path: '/teacher/assign-homework', label: 'Assign Homework', icon: 'send' },
  { path: '/teacher/homework', label: 'Homework List', icon: 'book' },
  { path: '/teacher/submissions', label: 'Submissions & Review', icon: 'clipboard' },
  { path: '/profile', label: 'Profile', icon: 'user', section: 'account' },
  { path: '/settings', label: 'Settings', icon: 'settings', section: 'account' },
];

export function getNavigation(role) {
  if (role === 'teacher') return teacherNavigation;
  const dashboardPath = getDashboardPath(role);
  const dashboardLabel = role === 'parent'
    ? 'Dashboard'
    : role === 'teacher'
      ? 'Teacher dashboard'
      : 'Overview';

  const dashboardIcon = role === 'teacher' ? 'chalkboard' : role === 'parent' ? 'users' : 'grid';
  const items = [
    { path: dashboardPath, label: dashboardLabel, icon: dashboardIcon },
    ...sharedNavigation
  ];

  return items;
}

export const pageTitles = Object.fromEntries([
  ...sharedNavigation,
  { path: '/dashboard', label: 'Overview' },
  { path: '/parent-dashboard', label: 'Dashboard' },
  { path: '/teacher-dashboard', label: 'Teacher dashboard' },
  { path: '/teacher-dashboard', label: 'Dashboard' },
  { path: '/teacher/create-homework', label: 'Create Homework' },
  { path: '/teacher/assign-homework', label: 'Assign Homework' },
  { path: '/teacher/homework', label: 'Homework List' },
  { path: '/teacher/submissions', label: 'Submissions & Review' },
  { path: '/teacher-homework', label: 'Homework List' }
].map(item => [item.path, item.label]));

