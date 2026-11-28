# Smart School Connect — Central Project Documentation

**Documentation location:** docs/  
**Last reviewed:** 2026-11-24  
**Step:** Step 3 — central documentation consolidation  
**Verification basis:** Current source files and existing project documents. Git history and diffs were not available because this workspace does not contain a .git directory.

## Purpose of this folder

All project-related documentation is maintained in this docs/ folder. When a future feature is implemented, add or update the relevant document here and record the date, step number, files changed, functions changed, code flow, and test result.

## Documentation map

| Document | Purpose |
| --- | --- |
| [README.md](./README.md) | Original project setup, commands, architecture overview, and starter behavior. |
| [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md) | Source-grounded repository structure, request flows, API inventory, and authentication explanation. |
| [PROJECT_STATUS.md](./PROJECT_STATUS.md) | Main development status, completion estimates, missing modules, security findings, and roadmap. |
| [TEACHER_SETTINGS_DOCUMENTATION.md](./TEACHER_SETTINGS_DOCUMENTATION.md) | Detailed Teacher Settings implementation and testing documentation. |
| [API.md](./API.md) | Current backend endpoint reference and request/response conventions. |
| [SECURITY.md](./SECURITY.md) | Security controls, limits, and pre-deployment guidance. |
| [TESTING.md](./TESTING.md) | Test commands, verified results, and manual testing guidance. |
| [START-HERE.md](./START-HERE.md) | Shortest local setup instructions. |
| [ADD-A-FEATURE.md](./ADD-A-FEATURE.md) | Existing architecture pattern for adding a feature. |
| [REFERENCE-MAP.md](./REFERENCE-MAP.md) | Quick code-location map. |
| [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) | Common setup and runtime problems. |
| [GIT-GUIDE.md](./GIT-GUIDE.md) | Git usage guidance supplied with the starter. |

## Verified completed work

### Teacher Homework Module

**Status:** Implemented end-to-end in code. MongoDB CRUD verification requires a configured disposable `TEST_MONGO_URI`.

The Teacher Module contains five main features: Dashboard, Create Homework, Assign Homework, Homework List, and Submissions & Review. Profile, Settings, and Logout remain account options.

#### Collections and relationships

- `homeworks`: teacher reference, title, description, optional subject, due date, timestamps.
- `homeworkrecipients`: teacher-delivered homework recipients, scoped to parent accounts.
- `users.parent`: student-to-parent reference; `users.studentPin` is a unique sparse PIN for parent-controlled access.
- `homeworkassignments`: homework, teacher, and student references plus assignment date. The unique `{ homework, student }` index prevents duplicate assignments.
- `homeworksubmissions`: homework, assignment, and student references plus content, submission date, review state, feedback, and review date. Its unique assignment reference prevents repeat submissions.

There is no separate Student schema in this project. The existing `users` collection is the account/roster source: teacher assignment selects only `User` documents with `role: 'student'`. Each `homeworkassignments` document is the explicit, auditable teacher–student relationship for that homework; no broad or fabricated class relationship is assumed.

The `users` collection remains the account source rather than a separate Student schema. Parent queries require the authenticated parent and the selected student's `parent` reference. Homework assignments remain the auditable parent/student relationship for each homework item.

#### Authorization

- `requireAuth` establishes the session user.
- `requireRole('teacher')` protects creation, student roster access, assignment, dashboard, submission listing, and review.
- `requireRole('student')` protects assignment viewing and submission.
- Services filter every teacher operation by the authenticated teacher ID and every student operation by the authenticated student ID. IDs in the request body never choose the teacher or submitting student.

#### Workflow

Teacher creates homework → MongoDB `homeworks` document → teacher explicitly selects student users → `homeworkassignments` documents → students see only their assignments → student submits → `homeworksubmissions` document → owner teacher sees submitted and unsubmitted rows → teacher reviews and saves feedback.

Frontend code is in `frontend/src/pages/teacher/`, `frontend/src/pages/dashboard/TeacherDashboardPage.jsx`, and `frontend/src/services/homeworkApi.js`. Backend code follows the existing model/service/controller/route/validator pattern in `backend/src/models`, `services`, `controllers`, `routes`, and `validators`.

Manual test sequence:

1. Register one teacher account and one or more student accounts.
2. Sign in as teacher, create homework, then assign it to a selected student.
3. Sign in as the selected student, open Dashboard, and submit the assigned work.
4. Sign back in as the teacher and review the submission and feedback.
5. Confirm the teacher dashboard and homework list counts update from the database.

Files added or changed include Homework, HomeworkAssignment, and HomeworkSubmission models; the homework controller, service, routes, and validators; role middleware; frontend homework API service; Teacher feature pages; the Student Dashboard submission view; database index initialization; API docs; and integration/validation tests.

### 1. Authentication and roles

**Status:** Backend and frontend authentication are implemented. Role authorization is only partially implemented.

Verified features:

- Login and registration screens exist in [LoginPage.jsx](../frontend/src/pages/auth/LoginPage.jsx) and [RegisterPage.jsx](../frontend/src/pages/auth/RegisterPage.jsx).
- The frontend supports student, teacher, and parent role values during the current registration flow.
- [AuthProvider.jsx](../frontend/src/context/AuthProvider.jsx) restores the session with authApi.me(), stores the public user in React state, handles logout, and reacts to session expiry.
- The backend stores users in MongoDB through [User.js](../backend/src/models/User.js).
- Passwords are bcrypt-hashed by [auth.service.js](../backend/src/services/auth.service.js).
- Sessions are stored in MongoDB through [Session.js](../backend/src/models/Session.js) and represented to the browser by an HTTP-only cookie.
- [ProtectedRoute.jsx](../frontend/src/routes/ProtectedRoute.jsx) protects signed-in pages and redirects unauthenticated users to login.
- RoleRoute protects the current Parent and Teacher dashboard routes in [AppRoutes.jsx](../frontend/src/routes/AppRoutes.jsx).
- [navigation.js](../frontend/src/config/navigation.js) maps the authenticated role to its dashboard destination.

Important limitation: public registration still allows a user to choose among the supported `student`, `teacher`, and `parent` roles. The backend validates that allowlist and protects Teacher Module APIs with role middleware, but a production deployment may still want an invitation or approval process for teacher accounts.

### 2. Teacher Settings

**Status:** Implemented through the existing /settings route.

Verified features:

- Teachers see profile information from the authenticated user rather than hardcoded teacher data.
- Teachers can update their display name through PATCH /api/auth/me.
- Teachers can change their password through PATCH /api/auth/me/password.
- Password changes verify the current password and hash the new password with bcrypt.
- Existing light, dark, and system appearance preferences remain available.
- Students and parents retain the previous preferences-only settings view.

Main implementation files:

- [SettingsPage.jsx](../frontend/src/pages/settings/SettingsPage.jsx)
- [AuthProvider.jsx](../frontend/src/context/AuthProvider.jsx)
- [authApi.js](../frontend/src/services/authApi.js)
- [auth.routes.js](../backend/src/routes/auth.routes.js)
- [auth.controller.js](../backend/src/controllers/auth.controller.js)
- [auth.service.js](../backend/src/services/auth.service.js)
- [auth.validators.js](../backend/src/validators/auth.validators.js)

The detailed beginner-friendly flow, validation, security behavior, manual testing instructions, and limitations are in [TEACHER_SETTINGS_DOCUMENTATION.md](./TEACHER_SETTINGS_DOCUMENTATION.md).

### 3. Teacher Dashboard and navigation

**Status:** The Teacher Dashboard now reads homework summary counts and recent homework activity from the authenticated teacher's database records. Attendance and schedule data remain outside the Teacher Module scope.

The current Teacher Dashboard is in [TeacherDashboardPage.jsx](../frontend/src/pages/dashboard/TeacherDashboardPage.jsx). It uses the shared PageHeader, Icon, Link, panel, overview, details-list, and records-table patterns. It currently shows a teaching greeting, a classroom tools link, a daily snapshot, and an upcoming-classes table.

The current route and access flow are:

    Teacher login
    → AuthProvider stores user.role
    → LoginPage navigates to /teacher-dashboard
    → ProtectedRoute verifies authentication
    → RoleRoute verifies role === "teacher"
    → AppLayout renders the shared sidebar/header
    → TeacherDashboardPage renders in Outlet

The teacher dashboard destination and teacher-specific navigation are configured in [navigation.js](../frontend/src/config/navigation.js) and [AppRoutes.jsx](../frontend/src/routes/AppRoutes.jsx). Student and Parent Dashboard source files were not changed by the documentation consolidation.

### 4. Legacy Teacher Homework UI (superseded)

**Status:** Superseded by the implemented Teacher Homework Module documented above. The legacy HomeworkPage prototype is no longer the teacher route; Teacher pages use the secured Homework API and MongoDB collections.

The details below are retained only as a historical inventory of the old prototype; they do not describe the active Teacher Module.

The page is [HomeworkPage.jsx](../frontend/src/pages/homework/HomeworkPage.jsx), with styles in [teacher-homework.css](../frontend/src/styles/teacher-homework.css).

Verified current UI:

- Homework page title and description.
- Create Homework button as a presentation-only control.
- Static local sample Homework records.
- Active and Pending Review summary counts derived from the local array.
- Search input that filters the current local sample records by title, subject, class, or status.
- Desktop table layout with title, subject, class, assigned date, due date, submission progress, status, and action UI.
- Mobile card layout for the same sample records.
- Empty state for no matching records or no Homework data.
- Existing color tokens, buttons, icons, cards, typography, spacing, and responsive breakpoints.
- Hover styling for table rows and actions.

The page is exposed only to teachers through /teacher-homework, which is nested under the existing RoleRoute role="teacher" in [AppRoutes.jsx](../frontend/src/routes/AppRoutes.jsx). The sidebar entry is added only for the teacher role by getNavigation() in [navigation.js](../frontend/src/config/navigation.js).

The following are **not** implemented by this UI:

- Creating or saving Homework.
- MongoDB persistence.
- Backend search/filter APIs.
- Student/class relationships.
- Student submissions.
- Submission review or status changes.
- Functional table action menus.

The current source does not provide enough Git history to verify when any earlier filter controls or other Homework UI elements were removed. This report documents only what is present in the current source and does not invent a removal history.

## Technical flow summary

### Authentication flow

    LoginPage
    → useAuth().login()
    → authApi.login()
    → shared api() fetch client
    → POST /api/auth/login
    → auth controller/service
    → bcrypt credential check
    → MongoDB Session creation
    → HTTP-only cookie
    → AuthProvider stores public user

### Teacher Settings profile flow

    Teacher Settings form
    → AuthProvider.updateProfile()
    → authApi.updateProfile()
    → PATCH /api/auth/me
    → requireAuth middleware
    → profile validator
    → auth.controller.updateMe()
    → auth.service.updateProfile(req.user.id, input)
    → User.findByIdAndUpdate()
    → updated public user returned to React

### Teacher Settings password flow

    Password form
    → AuthProvider.changePassword()
    → authApi.changePassword()
    → PATCH /api/auth/me/password
    → requireAuth middleware
    → passwordChangeBody validator
    → auth.controller.changePassword()
    → auth.service.changePassword(req.user.id, input)
    → bcrypt.compare(current password)
    → bcrypt.hash(new password, 12)
    → User.save()

### Legacy Homework UI flow (superseded)

    Teacher opens /teacher-homework
    → RoleRoute verifies teacher role
    → HomeworkPage loads local sample array
    → useMemo filters local records when search text changes
    → JSX renders summary, table, mobile cards, or empty state

There is no backend request in the Homework UI flow.

## APIs and database status

### Existing relevant APIs

| API | Status | Use |
| --- | --- | --- |
| POST /api/auth/register | Implemented | Creates a User account. |
| POST /api/auth/login | Implemented | Verifies credentials and creates a Session. |
| GET /api/auth/me | Implemented | Restores the current authenticated user. |
| PATCH /api/auth/me | Implemented | Updates the current user’s name. |
| PATCH /api/auth/me/password | Implemented | Verifies and changes the current user’s password. |
| GET /api/examples and related CRUD | Implemented | Generic per-user sample module, unrelated to Homework. |
| Homework API | Implemented | Teacher creation, assignment, dashboard, review, and student submission operations. |

### Existing database models

- User — account identity, email, password hash, and role.
- Session — revocable authenticated session with expiration.
- Example — generic sample record owned by one User.

There is currently no Homework, Student, Class, Enrollment, Submission, or Teacher–Student relationship model. The Homework UI does not read or write MongoDB.

## Testing and build status

The current verified status from the project work is:

- Frontend production build: passed after the transient Node memory-allocation issue was retried with a larger heap.
- Source diagnostics for the implemented Teacher Settings and Homework UI files: no errors reported.
- Default npm test: 19 passed and 2 failed. The two failures are existing role-registration test mismatches in backend/tests/validation.test.js; they are not Homework UI tests.
- Backend MongoDB integration suite: skipped when TEST_MONGO_URI is not supplied.
- No browser end-to-end test was run for the current Homework UI.

Static UI data is not counted as a passing database integration test.

## Completed versus pending work

### Completed or substantially completed

- React/Vite frontend shell.
- Express/Mongoose backend foundation.
- Registration, login, logout, session restoration, and protected frontend routing.
- User role values and frontend role-based dashboard routing.
- Teacher Dashboard presentation UI.
- Teacher Settings profile/password/preferences flow.
- Teacher Homework presentation UI with local search and responsive layouts.
- Existing sample MongoDB CRUD module.

### UI-only

- Teacher Dashboard schedule and snapshot values.
- Parent Dashboard academic, attendance, homework, and announcements values.
- Teacher Homework records, counts, progress, statuses, and actions.
- Create Homework button and Homework action controls.

### Backend/database implemented

- User and Session persistence.
- Profile name update.
- Password update.
- Generic Example record CRUD.
- Authentication and request-safety middleware.

### Pending

- Homework model and API.
- Teacher-owned Homework persistence.
- Student/class assignment relationships.
- Student submission model and API.
- Teacher submission review and status workflow.
- Server-side role provisioning and complete backend authorization policy.
- Automated tests for teacher role isolation and Homework workflows.
- Production deployment operations and monitoring.

## Future documentation maintenance log

When a feature is implemented, add an entry using this format:

    ### YYYY-MM-DD — Step N — Feature name

    - Status: Completed / UI-only / Backend / Pending
    - Files created or modified: exact paths
    - Functions changed: exact exported functions or components
    - API changes: method and path, or “none”
    - Database changes: models/fields/indexes, or “none”
    - Flow: short frontend → backend → database explanation
    - Tests: commands and actual results
    - Known limitations: remaining gaps

### 2026-11-24 — Step 3 — Documentation consolidation

- Status: Documentation only.
- Files created: docs/SMART_SCHOOL_CONNECT.md.
- Files moved into docs/: README.md, PROJECT_DOCUMENTATION.md, PROJECT_STATUS.md, TEACHER_SETTINGS_DOCUMENTATION.md.
- Application logic changes: none.
- Database/API changes: none.
- Verification: current project files inspected; Git history unavailable.
- Notes: relative links in moved documents were corrected so they continue to point to the project root’s source folders.

## Historical verification limitation

The workspace has no .git directory, so git log, git diff, commit dates, authorship, and exact historical file changes cannot be verified. Existing documentation files were treated as supporting context, while current source files were treated as the authoritative source for present functionality. Claims about earlier UI removals or historical implementation dates are intentionally not made unless they are directly documented in the available files.
