# Teacher Settings Documentation

## A. Feature overview

### What is Teacher Settings?

Teacher Settings is the teacher-facing version of the existing `/settings` page. When the logged-in user has the `teacher` role, the page shows:

- the teacher’s current name and email address;
- an Update Profile form;
- a Change Password form;
- the existing light, dark, and system appearance preferences.

The page uses the real authenticated user returned by the existing session flow. It does not contain hardcoded teacher identity data.

### Why do we need it?

Teachers need to maintain their own account information and credentials without editing another account. The feature provides that self-service flow through the existing authentication and MongoDB architecture.

### What was added or modified?

- Teacher-specific settings UI was added inside the existing [`SettingsPage.jsx`](../frontend/src/pages/settings/SettingsPage.jsx).
- The existing non-teacher settings behavior remains appearance preferences only.
- A protected backend `PATCH /api/auth/me/password` endpoint was added.
- Password validation, bcrypt verification, bcrypt hashing, success messages, and error messages were added.
- [`AuthProvider.jsx`](../frontend/src/context/AuthProvider.jsx) now exposes `changePassword()` to the settings page.
- The existing `PATCH /api/auth/me` profile API is reused for teacher name updates.
- A small shared settings spacing rule was added to [`pages.css`](../frontend/src/styles/pages.css).

No Parent Dashboard, Student Dashboard, or Teacher Dashboard implementation was changed.

## B. File-by-file changes

### [`frontend/src/pages/settings/SettingsPage.jsx`](../frontend/src/pages/settings/SettingsPage.jsx)

- **Previous purpose:** Rendered the shared appearance-preferences page for every authenticated user.
- **Changed:** Added `TeacherProfileSettings`, which displays real teacher profile data, profile editing, password change, alerts, loading states, and appearance preferences. `SettingsPage` checks `user.role` and renders the teacher view only for teachers.
- **Why:** This keeps the existing `/settings` route and preserves the previous view for non-teachers while adding the requested Teacher Settings process.

### [`frontend/src/context/AuthProvider.jsx`](../frontend/src/context/AuthProvider.jsx)

- **Previous purpose:** Loaded the session user and exposed login, logout, profile update, and refresh operations.
- **Changed:** Added `changePassword(input)`, which calls `authApi.changePassword(input)`.
- **Why:** Settings components use the existing authentication context instead of calling backend services directly from the router or layout.

### [`frontend/src/services/authApi.js`](../frontend/src/services/authApi.js)

- **Previous purpose:** Defined frontend calls for authentication, logout, current-user lookup, and profile update.
- **Changed:** Added:

  ```js
  changePassword: data => api('/auth/me/password', { method: 'PATCH', data })
  ```

- **Why:** This connects the Teacher Settings password form to the shared fetch client.

### [`frontend/src/styles/pages.css`](../frontend/src/styles/pages.css)

- **Previous purpose:** Shared page-level styles for forms, panels, tables, and settings.
- **Changed:** Added `.settings-stack { display: grid; gap: 24px; }`.
- **Why:** The teacher view contains multiple responsive panels while continuing to use the existing visual system.

### [`backend/src/validators/auth.validators.js`](../backend/src/validators/auth.validators.js)

- **Previous purpose:** Validated registration, login, and profile-update request bodies.
- **Changed:** Added `passwordChangeBody(raw)`, which validates `currentPassword` and `newPassword` using the existing password rules.
- **Why:** Backend validation must not rely on browser validation.

### [`backend/src/routes/auth.routes.js`](../backend/src/routes/auth.routes.js)

- **Previous purpose:** Registered auth routes for registration, login, logout, current-user lookup, and profile update.
- **Changed:** Added:

  ```js
  router.patch('/me/password', requireAuth, validate(passwordChangeBody), controller.changePassword);
  ```

- **Why:** The endpoint must require an authenticated session and validated input.

### [`backend/src/controllers/auth.controller.js`](../backend/src/controllers/auth.controller.js)

- **Previous purpose:** Translated auth HTTP requests into service calls and standard responses.
- **Changed:** Added `changePassword(req, res)`, which passes `req.user.id` and the validated body to the auth service and returns a standard success response.
- **Why:** The controller keeps HTTP concerns separate from password/database business logic.

### [`backend/src/services/auth.service.js`](../backend/src/services/auth.service.js)

- **Previous purpose:** Owned registration, login, session issue/revoke, and profile update logic.
- **Changed:** Added `changePassword(userId, input)`. It loads the account with `passwordHash`, verifies the current password with bcrypt, rejects an unchanged password, hashes the new password, and saves it.
- **Why:** Password verification and persistence belong in the service layer, not in a React component or route definition.

### Created files

No new source-code file was created. The implementation uses the existing settings page, auth context, service, controller, route, validator, model, and database architecture.

### Files deliberately not changed

- [`frontend/src/pages/dashboard/TeacherDashboardPage.jsx`](../frontend/src/pages/dashboard/TeacherDashboardPage.jsx)
- [`frontend/src/pages/dashboard/ParentDashboardPage.jsx`](../frontend/src/pages/dashboard/ParentDashboardPage.jsx)
- [`frontend/src/pages/dashboard/DashboardPage.jsx`](../frontend/src/pages/dashboard/DashboardPage.jsx)
- [`frontend/src/routes/AppRoutes.jsx`](../frontend/src/routes/AppRoutes.jsx)
- [`frontend/src/models/`](../frontend/src/models/) — no frontend model directory exists
- [`backend/src/models/User.js`](../backend/src/models/User.js) — its existing `passwordHash` field already supports this feature

## C. Frontend explanation

### Which React components are used?

The Teacher Settings view uses:

- `SettingsPage` as the existing routed page;
- `TeacherProfileSettings` as the teacher-only view inside that file;
- `AppearancePreferences` for the existing theme controls;
- `PageHeader` for the page heading;
- `Field` for accessible form inputs;
- `Button` for busy/disabled submit behavior;
- `Alert` for error and success messages;
- `Icon` for the existing theme check icons;
- `useAuth` for the authenticated teacher and account actions;
- `useTheme` for appearance preferences.

### How does the Teacher Settings page open?

The existing sidebar settings item still points to `/settings`. The app’s existing `ProtectedRoute` ensures the user is signed in before rendering the application layout. `SettingsPage` then checks the authenticated role:

```jsx
export function SettingsPage() {
  const { user } = useAuth();
  return user.role === 'teacher'
    ? <TeacherProfileSettings />
    : <>
      <PageHeader title="Preferences" description="Make this workspace comfortable for you." />
      <AppearancePreferences />
    </>;
}
```

If the user is a teacher, the teacher settings view opens. Student and parent users keep the previous preferences-only view.

### How is logged-in teacher data loaded?

`AuthProvider` calls `authApi.me()` when the app starts. The backend `/api/auth/me` route uses the existing session cookie and `requireAuth` middleware. The public user returned by the backend contains `id`, `name`, `email`, `role`, and `createdAt`.

The settings page reads that object with:

```jsx
const { user, updateProfile, changePassword } = useAuth();
const [name, setName] = useState(user.name);
```

The email is displayed as read-only because the existing profile API only supports changing the display name.

### How do `useState` and `useEffect` work?

- `name` stores the editable profile name.
- `passwordForm` stores the current password, new password, and confirmation input.
- `profileBusy` disables the profile form while the request is running.
- `passwordBusy` disables the password form while the request is running.
- Separate error and success states prevent a profile message from replacing a password message.
- `useEffect` synchronizes the local name field if the authenticated user’s name changes elsewhere in the app:

  ```jsx
  useEffect(() => {
    setName(user.name);
  }, [user.name]);
  ```

### What happens when Update Profile is clicked?

1. The profile form’s `submitProfile` handler prevents a browser page reload.
2. Existing messages are cleared and the button enters a busy state.
3. `updateProfile({ name })` is called from `AuthProvider`.
4. The provider calls `authApi.updateProfile()`.
5. The backend returns the updated public user.
6. `AuthProvider` replaces its in-memory `user` value.
7. The page shows `Profile updated successfully.`
8. If the request fails, the API error message is shown in the profile panel.

### What happens when Change Password is clicked?

1. `submitPassword` prevents a page reload and clears old messages.
2. The frontend checks that the new password and confirmation match.
3. `changePassword({ currentPassword, newPassword })` is called.
4. `AuthProvider` calls `authApi.changePassword()`.
5. The shared fetch client sends a credentialed JSON `PATCH` request.
6. The backend verifies the current password and hashes the new one.
7. On success, the form is cleared and `Password changed successfully.` is displayed.
8. On failure, for example an incorrect current password, the backend message is displayed.

## D. Backend explanation

### API routes used

#### Existing profile route

```text
PATCH /api/auth/me
```

This route already existed. It requires authentication, validates the profile body, and updates only `name`.

#### New password route

```text
PATCH /api/auth/me/password
```

This route requires authentication and accepts:

```json
{
  "currentPassword": "the-existing-password",
  "newPassword": "a-new-password-at-least-12-characters"
}
```

### Controller and service call chain

The new route uses these actual functions:

```text
auth.routes.js
  → validate(passwordChangeBody)
  → requireAuth
  → controller.changePassword
  → auth.service.changePassword
  → User.findById(...).select('+passwordHash')
  → bcrypt.compare(...)
  → bcrypt.hash(...)
  → user.save()
```

The controller is:

```js
export async function changePassword(req, res) {
  await auth.changePassword(req.user.id, req.validated);
  return sendData(res, null, 200, 'Password updated.');
}
```

`req.user.id` comes from the authenticated session. The request does not accept a user ID from the browser.

The service is:

```js
export async function changePassword(userId, input) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new AppError(401, 'Please sign in again.', 'UNAUTHENTICATED');
  if (!await bcrypt.compare(input.currentPassword, user.passwordHash)) {
    throw new AppError(400, 'Current password is incorrect.', 'INVALID_PASSWORD');
  }
  if (input.currentPassword === input.newPassword) {
    throw new AppError(400, 'New password must be different.', 'PASSWORD_UNCHANGED');
  }
  user.passwordHash = await bcrypt.hash(input.newPassword, 12);
  await user.save();
}
```

### Request and response handling

The frontend shared `api()` client sends cookies with `credentials: 'include'`, sends JSON, adds the existing `X-App-Request: mern-base` mutation header, unwraps successful `data`, and converts failed responses to `ApiError` objects.

The successful password response is the standard project envelope:

```json
{
  "success": true,
  "data": null,
  "message": "Password updated."
}
```

Errors use the existing project error envelope with an error code, message, and request ID.

### Authentication and authorization

`requireAuth` verifies the HTTP-only session cookie, verifies the JWT, checks that the MongoDB session exists and has not expired, loads the user, and assigns a public user object to `req.user`.

The profile and password service functions use `req.user.id`, so an authenticated user can update only their own account. There is no request field such as `userId` that could be changed to target another account.

The password endpoint is intentionally a generic authenticated self-service endpoint. The Teacher Settings UI is shown only when `user.role === 'teacher`; students and parents retain the existing preferences-only page. The backend endpoint protects account ownership for any authenticated user who calls it directly.

## E. Frontend-to-backend connection flow

### Update Profile

```text
Teacher clicks Update profile
→ SettingsPage.submitProfile(event)
→ AuthProvider.updateProfile({ name })
→ authApi.updateProfile(data)
→ api('/auth/me', { method: 'PATCH', data })
→ Express PATCH /api/auth/me
→ requireAuth checks the session cookie
→ validate(profileBody) validates the name
→ auth.controller.updateMe(req, res)
→ auth.service.updateProfile(req.user.id, req.validated)
→ User.findByIdAndUpdate(userId, { $set: { name } })
→ publicUser(user) is returned
→ AuthProvider updates its user state
→ SettingsPage shows the success message
```

### Change Password

```text
Teacher clicks Change password
→ SettingsPage.submitPassword(event)
→ frontend checks confirmation equality
→ AuthProvider.changePassword(input)
→ authApi.changePassword(data)
→ api('/auth/me/password', { method: 'PATCH', data })
→ Express PATCH /api/auth/me/password
→ requireAuth checks the session cookie
→ validate(passwordChangeBody) validates both passwords
→ auth.controller.changePassword(req, res)
→ auth.service.changePassword(req.user.id, req.validated)
→ User.findById(userId).select('+passwordHash')
→ bcrypt.compare(currentPassword, passwordHash)
→ bcrypt.hash(newPassword, 12)
→ user.save() updates MongoDB
→ standard success/error response returns to React
→ SettingsPage shows the result
```

The project uses the browser `fetch` API through [`frontend/src/lib/api.js`](../frontend/src/lib/api.js), not Axios.

## F. Database explanation

### Collection used

The [`User`](../backend/src/models/User.js) Mongoose model uses the MongoDB `users` collection by default.

### Fields updated

- Profile update changes only `name`.
- Password update changes only `passwordHash`.
- Email, role, and account creation timestamps are not changed by Teacher Settings.

### How the teacher is identified

The browser sends the existing HTTP-only session cookie. `requireAuth` validates the cookie and session, then puts the authenticated user ID in `req.user.id`. The service receives that ID from the server-side request context.

### How the password is stored securely

The plain password is never stored in MongoDB. The service hashes the new password with `bcrypt.hash(input.newPassword, 12)` and saves only the resulting hash to `passwordHash`. The schema has `select: false` on `passwordHash`, so it is not selected during normal user queries; the service explicitly selects it only when verifying a password.

## G. Security explanation

### Preventing another user from editing the teacher’s profile

The client does not send a user ID. The backend gets the identity from the verified session cookie and calls `updateProfile(req.user.id, ...)` or `changePassword(req.user.id, ...)`. Therefore, the request cannot choose another account by changing a form field.

### Password verification

The service loads the current user’s hidden password hash and compares the submitted current password with `bcrypt.compare()`. If the comparison fails, it returns `INVALID_PASSWORD` and does not save anything.

### Password hashing

New passwords are hashed with bcrypt cost 12 before `user.save()`.

### Validation

- Browser fields require the necessary values.
- New password has a frontend minimum of 12 characters and maximum of 72 characters in the field.
- Confirmation must match the new password in `submitPassword`.
- Backend `passwordChangeBody` applies the existing password validator, including the bcrypt 72 UTF-8 byte limit.
- Backend rejects an unchanged password.
- Backend profile validation requires a trimmed name between 2 and 80 characters.

## H. Manual testing instructions

1. Start MongoDB and the backend/frontend using the project’s normal startup commands.
2. Log in with a user whose `role` is `teacher`.
3. Open the sidebar and select Settings/Preferences. The URL should be `/settings`.
4. Confirm that Teacher Settings shows the teacher’s actual name and email from `/api/auth/me`.
5. Change the name and click **Update profile**.
6. Confirm the success message appears.
7. Refresh the browser and confirm the updated name remains visible.
8. Enter the current password, a new password of at least 12 characters, and the matching confirmation.
9. Click **Change password** and confirm the success message.
10. Sign out and sign in with the new password.
11. Try an incorrect current password; confirm the password is not changed and an error appears.
12. Try mismatched new-password confirmation; confirm the frontend blocks the request.
13. Try a short new password; confirm browser/backend validation rejects it.
14. Log in as a student or parent and open `/settings`; confirm the previous preferences-only screen remains.
15. Without a valid session, open `/settings`; confirm the existing protected-route behavior sends the user to login.
16. Inspect the network request: password requests should be `PATCH /api/auth/me/password`, include cookies, and never expose a password hash or JWT in the response.

## I. Important learning section

### Simple English

1. **First:** The app restores the logged-in session through `AuthProvider` and receives the teacher’s name, email, and role.
2. **Second:** The teacher opens `/settings`. `SettingsPage` checks the role and displays the teacher settings form.
3. **Third:** The teacher edits the name. React stores the text in `name` using `useState`.
4. **Fourth:** Clicking Update Profile calls `submitProfile`, then `updateProfile`, then `authApi.updateProfile`.
5. **Fifth:** Express checks the session and validates the name.
6. **Sixth:** `auth.service.updateProfile` uses the session user ID and updates only that user’s `name` in MongoDB.
7. **Seventh:** The backend returns the updated public user and React updates `AuthProvider` state.
8. **For password:** The teacher sends the current and new passwords. The backend compares the current password with the stored bcrypt hash, hashes the new password, and saves the new hash.

### Tamil/Tanglish

1. **Muthal:** `AuthProvider` session cookie check panni, logged-in Teacher oda `name`, `email`, `role` data load pannum.
2. **Rendaavadhu:** Teacher `/settings` open pannumbodhu, `SettingsPage` role check panni Teacher Settings UI show pannum.
3. **Moondraavadhu:** Name edit pannumbodhu, React `useState` la temporary value store pannum.
4. **Naangaavadhu:** Update Profile click pannina `submitProfile` → `updateProfile` → `authApi.updateProfile` call aagum.
5. **Aindhaavadhu:** Express request receive panni, `requireAuth` session cookie valid-aa irukka check pannum.
6. **Aaraavadhu:** Controller, service-ai call pannum. Service `req.user.id` use panni same Teacher account mattum update pannum.
7. **Ezhaavadhu:** Mongoose `User.findByIdAndUpdate` moolama MongoDB la `name` save aagum.
8. **Password change:** Current password correct-aa irukka `bcrypt.compare` check pannum. New password `bcrypt.hash(..., 12)` moolama hash aagi `passwordHash` field la save aagum.

### Small actual-code examples

#### Role-based rendering

```jsx
return user.role === 'teacher'
  ? <TeacherProfileSettings />
  : <AppearancePreferences />;
```

- `user.role` is the authenticated role.
- Teachers receive the teacher settings form.
- Other roles receive the existing preferences view.

#### Frontend password call

```js
changePassword: data => api('/auth/me/password', {
  method: 'PATCH',
  data
})
```

- The API path is `/auth/me/password` under the `/api` base URL.
- `PATCH` means the account password is being updated.
- `data` contains only `currentPassword` and `newPassword`.

#### Backend ownership and hashing

```js
const user = await User.findById(userId).select('+passwordHash');
if (!await bcrypt.compare(input.currentPassword, user.passwordHash)) {
  throw new AppError(400, 'Current password is incorrect.', 'INVALID_PASSWORD');
}
user.passwordHash = await bcrypt.hash(input.newPassword, 12);
await user.save();
```

- `userId` comes from the verified session, not from the browser.
- The stored hash is selected only for verification.
- The old password must match.
- The new password is hashed before MongoDB is updated.

## J. Completion report

### Features completed

- Teacher profile view using the authenticated user’s actual name and email.
- Teacher name editing through the existing profile API.
- Profile success and error messages.
- Password change with current-password verification.
- New-password confirmation validation.
- Backend password validation.
- Bcrypt hashing of the new password.
- Own-account enforcement through `req.user.id`.
- Existing appearance preferences retained for teachers.
- Existing non-teacher settings view preserved.

### Features not completed

- Teacher email editing; the existing application intentionally keeps email read-only.
- Teacher-specific API authorization beyond authenticated self-account ownership; the password endpoint is a general authenticated account endpoint.
- Password reset by email, MFA, email verification, or account recovery; these were not existing project features.
- School-domain Teacher Settings such as subjects, classes, department, timetable, or staff profile fields; no backend models/APIs for them currently exist.

### Files created

- None. The feature uses the existing project structure.

### Files modified

- [`frontend/src/pages/settings/SettingsPage.jsx`](../frontend/src/pages/settings/SettingsPage.jsx)
- [`frontend/src/context/AuthProvider.jsx`](../frontend/src/context/AuthProvider.jsx)
- [`frontend/src/services/authApi.js`](../frontend/src/services/authApi.js)
- [`frontend/src/styles/pages.css`](../frontend/src/styles/pages.css)
- [`backend/src/validators/auth.validators.js`](../backend/src/validators/auth.validators.js)
- [`backend/src/routes/auth.routes.js`](../backend/src/routes/auth.routes.js)
- [`backend/src/controllers/auth.controller.js`](../backend/src/controllers/auth.controller.js)
- [`backend/src/services/auth.service.js`](../backend/src/services/auth.service.js)

### APIs added or modified

- **Reused:** `PATCH /api/auth/me` for profile name updates.
- **Added:** `PATCH /api/auth/me/password` for authenticated password changes.
- No existing Student Dashboard, Parent Dashboard, or Teacher Dashboard API was modified.

### Tests and verification

- Diagnostics for all modified source files: **no errors reported**.
- `npm run build`: **passed**.
- `npm test`: **19 passed, 2 failed out of 21**. The two failures are pre-existing role-registration test mismatches in `backend/tests/validation.test.js`; they are unrelated to Teacher Settings.
- `npm run test:api -w backend`: **skipped** because no `TEST_MONGO_URI` was provided. A real MongoDB test database is required.
- Manual browser testing was not executed in this environment.

### Known limitations

- The repository currently has stale role-registration tests: the implementation requires a role while those tests expect the older starter behavior. The implementation work here did not change that unrelated role flow.
- No live MongoDB integration test was available in this run.
- The Teacher Settings UI is backed by the existing account model, which currently supports only name, email, role, and timestamps as profile data.

### Parent and Student preservation confirmation

No Parent Dashboard or Student Dashboard source file was modified. The existing non-teacher Settings branch continues to render the original appearance-preferences behavior, and the existing dashboard routes/components remain unchanged.
