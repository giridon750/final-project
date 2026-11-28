# Project Documentation

This guide describes the repository as it exists now. It was checked against the files in the project root; it does not assume a generic MERN layout. The root `src/components` files are legacy standalone UI components and are not imported by the current Vite application. The runnable application lives under `frontend/` and `backend/`.

## 1. Repository tree

The tree below includes project files and nested folders, including empty folders. Dependency internals under `node_modules/` are intentionally excluded because they are installed dependencies rather than project source; generated build output (`frontend/dist/`) is also excluded. There are currently no empty folders in the listed application tree.

```text
.
├── .editorconfig
├── .gitignore
├── .nvmrc
├── compose.yaml
├── package.json
├── package-lock.json
├── README.md
├── PROJECT_DOCUMENTATION.md
├── backend/
│   ├── .env                 (present locally; ignored by Git)
│   ├── .env.example
│   ├── package.json
│   ├── scripts/
│   │   └── seed.js
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/           (env.js, db.js)
│   │   ├── controllers/      (auth.controller.js, example.controller.js)
│   │   ├── middleware/       (browserSafety.js, errorHandler.js, requestLogger.js,
│   │   │                     requireAuth.js, validate.js)
│   │   ├── models/           (Example.js, Session.js, User.js)
│   │   ├── routes/           (auth.routes.js, example.routes.js)
│   │   ├── services/         (auth.service.js, example.service.js)
│   │   ├── utils/            (AppError.js, response.js, sessionToken.js, validation.js)
│   │   └── validators/       (auth.validators.js, example.validators.js)
│   └── tests/
│       ├── api.integration.test.js
│       └── validation.test.js
├── docs/
│   ├── ADD-A-FEATURE.md
│   ├── API.md
│   ├── GIT-GUIDE.md
│   ├── MERN-Base-Setup-Guide.pdf
│   ├── REFERENCE-MAP.md
│   ├── SECURITY.md
│   ├── START-HERE.md
│   ├── TESTING.md
│   └── TROUBLESHOOTING.md
├── frontend/
│   ├── .env                 (present locally; ignored by Git)
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── components/
│   │   │   ├── layout/       (Brand.jsx, Header.jsx, Sidebar.jsx, ThemeControl.jsx)
│   │   │   └── ui/           (Alert.jsx, Button.jsx, ConfirmDialog.jsx, ErrorBoundary.jsx,
│   │   │                     Field.jsx, Icon.jsx, LoadingScreen.jsx, PageHeader.jsx)
│   │   ├── config/           (app.js, navigation.js)
│   │   ├── context/          (AuthContext.js, AuthProvider.jsx, ThemeContext.js, ThemeProvider.jsx)
│   │   ├── hooks/            (useAsyncData.js, useAuth.js, useTheme.js)
│   │   ├── layouts/          (AppLayout.jsx, AuthLayout.jsx)
│   │   ├── lib/              (api.js)
│   │   ├── pages/
│   │   │   ├── NotFoundPage.jsx
│   │   │   ├── auth/         (LoginPage.jsx, RegisterPage.jsx)
│   │   │   ├── dashboard/    (DashboardPage.jsx)
│   │   │   ├── examples/     (ExamplesPage.jsx)
│   │   │   ├── profile/      (ProfilePage.jsx)
│   │   │   └── settings/     (SettingsPage.jsx)
│   │   ├── routes/           (AppRoutes.jsx, ProtectedRoute.jsx)
│   │   ├── services/         (authApi.js, exampleApi.js, systemApi.js)
│   │   ├── styles/           (components.css, global.css, layout.css, pages.css, theme.css)
│   │   └── utils/            (preferences.js)
│   └── tests/
│       └── api.test.js
├── scripts/
│   └── setup.mjs
└── src/
    └── components/           (Login.jsx, Signup.jsx; not wired into current app)
```

## 2. Root files, packages, and configuration

| File | Purpose |
| --- | --- |
| `package.json` | Root npm workspace manifest. Declares `frontend` and `backend` workspaces, Node `>=22.12.0`, shared scripts, and `concurrently`. `npm run dev` launches both workspaces; `build`, `start`, `test`, `test:api`, `seed`, and `setup` delegate to the relevant package/scripts. `type: module` enables ES modules. |
| `package-lock.json` | npm’s exact dependency resolution for the root and both workspaces. Keep it in sync with package manifests; use `npm install` from the root. |
| `compose.yaml` | Optional local MongoDB 8 service bound to `127.0.0.1:27017`, persisted in the `mongo-data` volume. It does not start the API or frontend. |
| `.nvmrc` | Node version selector (the file contains `22`). The root manifest provides the more specific minimum version `22.12.0`. |
| `.editorconfig` | Shared editor formatting defaults. |
| `.gitignore` | Excludes `node_modules`, build output, `.env` and `.env.*` secrets (while allowing `.env.example`), logs, coverage, and editor-specific files. |
| `README.md` | Main setup and usage guide. |
| `PROJECT_DOCUMENTATION.md` | This source-grounded architecture and file guide. |

### Workspace package files

`frontend/package.json` defines the Vite development server (`npm run dev`), production build (`npm run build`), and preview server. Runtime dependencies are React, React DOM, and React Router; Vite and its React plugin are development dependencies.

`backend/package.json` defines `node --watch src/server.js` for development and `node src/server.js` for production startup. Runtime libraries include Express, Mongoose, bcryptjs, jsonwebtoken, cookie-parser, CORS, dotenv, Helmet, and express-rate-limit. `supertest` is for API integration tests. Its `test:api` and `seed` scripts run the backend integration suite and demo seeder.

### Environment files

Both `backend/.env` and `frontend/.env` currently exist locally, as do `.env.example` templates in both workspaces. The actual `.env` values are private and are not reproduced here. `.gitignore` excludes them. `scripts/setup.mjs` can create missing env files from templates without overwriting existing files; for the backend it also replaces the JWT placeholder with a random secret and applies restrictive permissions. The backend’s `backend/src/config/env.js` explicitly loads `backend/.env` (relative to itself).

Backend settings consumed by `readEnv()` include `MONGO_URI` (required Mongo connection string), `JWT_SECRET` (required random secret at least 32 characters), `PORT` (default 5000), `SESSION_DAYS` (default 7, range 1–30), `CLIENT_ORIGINS` (default `http://localhost:5173`, comma-separated exact origins), `NODE_ENV`, `COOKIE_NAME` (default `mern_base_session`), `TRUST_PROXY`, and `SERVE_CLIENT`. The server validates origins and production HTTPS requirements. `PORT` already present in the shell/environment takes precedence over dotenv’s file value.

Frontend values are browser-visible Vite variables, not secrets. `frontend/src/config/app.js` reads `VITE_APP_NAME` and `VITE_API_BASE_URL` (default `/api`). `frontend/vite.config.js` reads `DEV_API_TARGET` for its development proxy (default `http://127.0.0.1:5000`). Do not put Mongo credentials or `JWT_SECRET` in any `VITE_*` variable.

`backend/.env.example` documents local backend defaults, including Mongo URI, placeholder JWT secret, cookie/session settings, browser origin, proxy trust, and whether Express serves the built frontend. `frontend/.env.example` documents browser-safe app title/API URL and the Vite proxy target. `compose.yaml` provides the optional local MongoDB container described above. These example/configuration files contain no real secret values.

## 3. Folder purposes and important files

### Root and documentation

- `backend/` contains the Express API, Mongoose models, seed script, and backend tests.
- `frontend/` contains the React/Vite single-page application, styles, UI, service clients, and frontend API tests.
- `docs/` contains project guides: `START-HERE.md` onboarding; `API.md` endpoint reference; `SECURITY.md` security notes; `TESTING.md` test guidance; `TROUBLESHOOTING.md` diagnostics; `ADD-A-FEATURE.md` feature workflow; `REFERENCE-MAP.md` code map; `GIT-GUIDE.md` Git help; `MERN-Base-Setup-Guide.pdf` setup guide.
- `scripts/` contains `setup.mjs`, which generates absent workspace `.env` files and backend JWT secret.
- Root `src/components/` contains `Login.jsx` and `Signup.jsx`. These are static UI sketches; they have no form submission/API logic and are not imported by `frontend/src/main.jsx` or routed by the current app. The active equivalents are the page files under `frontend/src/pages/auth/`.

### Backend folders and files

- `backend/src/config/`: `env.js` reads and validates runtime configuration; `db.js` connects/disconnects Mongoose, waits for model indexes, and reports readiness.
- `backend/src/routes/`: `auth.routes.js` and `example.routes.js` map HTTP methods/paths to controllers, validators, rate limiting, and authentication middleware.
- `backend/src/controllers/`: `auth.controller.js` and `example.controller.js` translate HTTP requests into service calls and standard responses.
- `backend/src/services/`: `auth.service.js` contains account, password, session, and profile operations; `example.service.js` owns example-record CRUD and user-scoped queries.
- `backend/src/models/`: `User.js` defines name/email/password hash; `Session.js` stores revocable expiring sessions; `Example.js` defines owner-scoped sample records.
- `backend/src/validators/`: `auth.validators.js` and `example.validators.js` define accepted request bodies.
- `backend/src/middleware/`: `requireAuth.js` verifies cookie and database session; `validate.js` validates bodies and IDs; `browserSafety.js` enforces mutation header/origin/content type; `requestLogger.js` records request metadata; `errorHandler.js` handles not-found and errors.
- `backend/src/utils/`: `AppError.js` carries HTTP errors; `response.js` builds API envelopes; `sessionToken.js` signs/verifies JWT session cookies and cookie options; `validation.js` contains shared validation helpers.
- `backend/src/app.js` constructs/configures Express, middleware, API routes, health/readiness checks, and optional production static serving.
- `backend/src/server.js` validates environment, connects MongoDB before listening, handles startup failures, and shuts down gracefully.
- `backend/scripts/seed.js` creates a development-only demo user and two sample records; it refuses production.
- `backend/tests/validation.test.js` tests backend validation; `backend/tests/api.integration.test.js` exercises API behavior.

### Frontend folders and files

- `frontend/src/main.jsx` is the browser entry point: imports global styles, sets document title, creates React root, and composes providers.
- `frontend/src/App.jsx` delegates rendering to `AppRoutes.jsx`.
- `frontend/src/routes/`: `AppRoutes.jsx` declares pages; `ProtectedRoute.jsx` gates private and guest-only pages and handles the auth loading/error state.
- `frontend/src/pages/`: `auth/LoginPage.jsx` and `RegisterPage.jsx` implement sign-in/registration; `dashboard/DashboardPage.jsx`, `examples/ExamplesPage.jsx`, `profile/ProfilePage.jsx`, and `settings/SettingsPage.jsx` are authenticated screens; `NotFoundPage.jsx` handles unknown paths.
- `frontend/src/layouts/`: `AuthLayout.jsx` wraps guest auth pages; `AppLayout.jsx` wraps the signed-in application shell.
- `frontend/src/components/layout/`: `Brand.jsx`, `Header.jsx`, `Sidebar.jsx`, and `ThemeControl.jsx` provide the shared navigation shell.
- `frontend/src/components/ui/`: `Alert.jsx`, `Button.jsx`, `ConfirmDialog.jsx`, `ErrorBoundary.jsx`, `Field.jsx`, `Icon.jsx`, `LoadingScreen.jsx`, and `PageHeader.jsx` provide reusable UI primitives.
- `frontend/src/context/`: `AuthContext.js` and `ThemeContext.js` declare contexts; `AuthProvider.jsx` and `ThemeProvider.jsx` own their state and behavior.
- `frontend/src/hooks/`: `useAuth.js`, `useTheme.js`, and `useAsyncData.js` expose context/data behavior to components.
- `frontend/src/services/`: `authApi.js`, `exampleApi.js`, and `systemApi.js` expose domain-specific API calls.
- `frontend/src/lib/api.js` is the shared fetch client, including credentials, JSON, timeout/abort behavior, and normalized errors.
- `frontend/src/config/`: `app.js` supplies app name/API base URL; `navigation.js` supplies navigation configuration.
- `frontend/src/styles/`: `theme.css`, `global.css`, `layout.css`, `components.css`, and `pages.css` separate design tokens, resets/base styles, shell styles, reusable component styles, and page styles.
- `frontend/src/utils/preferences.js` stores/retrieves browser UI preferences.
- `frontend/public/favicon.svg` is the static favicon; `frontend/index.html` provides the root DOM element and Vite HTML shell; `frontend/vite.config.js` configures React and `/api` proxying.
- `frontend/tests/api.test.js` tests API client behavior.

## 4. Startup and request flows

### React startup

1. Vite serves `frontend/index.html`, which contains the `#root` mount element and loads the module entry.
2. Vite loads `frontend/src/main.jsx`. It imports the app styles and sets `document.title` from `appConfig.name`.
3. `createRoot(document.getElementById('root'))` mounts the React tree in `StrictMode`.
4. Providers are nested as `ErrorBoundary` → `ThemeProvider` → `BrowserRouter` → `AuthProvider` → `App`.
5. `App.jsx` renders `AppRoutes`. `/` redirects to `/dashboard`; `/login` and `/register` are guest routes; dashboard/examples/profile/settings are protected routes; unmatched URLs show `NotFoundPage`.
6. `AuthProvider` initially calls `authApi.me()` to ask the backend whether the browser’s session cookie is valid. While loading, route gates show a loading screen; a backend connection failure shows a retry screen.

Run both processes with root `npm run dev`; Vite uses port 5173 (strict) and the backend normally uses port 5000. The Vite proxy forwards `/api` to `DEV_API_TARGET`.

### Express startup

1. `backend/src/server.js` imports `readEnv`, `connectDB`, and `createApp`.
2. `readEnv()` loads `backend/.env`, validates required Mongo/JWT values and ranges/origins, then returns the config object.
3. `connectDB(config.mongoUri)` connects Mongoose and initializes indexes for `User`, `Session`, and `Example` before accepting HTTP requests.
4. `createApp(config)` in `backend/src/app.js` sets security headers, request logging, credentialed CORS, JSON parsing, cookies, API no-cache, API rate limiting, and browser-safety middleware.
5. The app registers `/api/health`, `/api/ready`, `/api/auth`, and `/api/examples`; not-found and error middleware finish the API chain.
6. If `SERVE_CLIENT=true`, it requires an existing `frontend/dist/index.html`, serves the built client, and falls back to the SPA shell. Otherwise the API runs separately from Vite.
7. The server listens on configured `PORT`. Startup errors are reported without printing database credentials; SIGINT/SIGTERM close HTTP and Mongo connections.

### MongoDB connection

MongoDB is reached through Mongoose, not directly from React. `backend/src/config/env.js` requires `MONGO_URI`; `backend/src/server.js` passes it to `connectDB()` in `backend/src/config/db.js`. That function disables Mongoose command buffering, connects with a 10-second server selection timeout, and awaits each model’s `init()` so indexes (including unique email and session expiry) are ready. `databaseReady()` checks Mongoose ready state and backs `/api/ready`. `closeDB()` disconnects during shutdown. Models are `User`, `Session`, and `Example`.

## 5. API endpoints currently implemented

All paths below are mounted under `/api`. The base URL is `/api` in the frontend. All mutation endpoints pass through browser-safety middleware: they require `X-App-Request: mern-base`; requests with bodies must use JSON. Credentialed CORS only accepts configured origins. Authenticated routes require the HTTP-only session cookie.

| Method and path | Auth | Purpose |
| --- | --- | --- |
| `GET /api/health` | No | Liveness response; does not assert MongoDB readiness. |
| `GET /api/ready` | No | Returns readiness only if MongoDB is connected; otherwise 503. |
| `POST /api/auth/register` | No | Validates and creates an account with bcrypt password hash. Registration does not automatically log in. Limited to 20 sign-in attempts per 15 minutes. |
| `POST /api/auth/login` | No | Verifies credentials, revokes any previous presented session, stores a new session, and sets an HTTP-only cookie. JWT is not returned to JavaScript. Same sign-in rate limit applies. |
| `POST /api/auth/logout` | Cookie optional | Revokes presented session when valid and clears the cookie. |
| `GET /api/auth/me` | Yes | Returns current public user. |
| `PATCH /api/auth/me` | Yes | Updates the signed-in user’s display name. |
| `GET /api/examples` | Yes | Lists up to 50 newest records belonging to current user. |
| `POST /api/examples` | Yes | Creates an owned example record. |
| `GET /api/examples/:id` | Yes | Fetches one record only if owned by current user. |
| `PATCH /api/examples/:id` | Yes | Updates supplied editable fields. |
| `PUT /api/examples/:id` | Yes | Updates using the full validated editable shape. |
| `DELETE /api/examples/:id` | Yes | Deletes an owned record; returns 204 with no body. |

Controllers and services are under `backend/src/controllers/` and `backend/src/services/`; exact request schemas are in `backend/src/validators/`. `docs/API.md` contains response envelope and status details. There are no implemented password-reset, email-verification, OAuth, or role/permission endpoints.

## 6. Login and registration execution

### Registration

1. The user visits `/register`; `AppRoutes.jsx` selects `RegisterPage` within `GuestRoute` and `AuthLayout`.
2. `frontend/src/pages/auth/RegisterPage.jsx` holds name, email, password, and confirmation in React state. It checks confirmation equality and a maximum of 72 UTF-8 password bytes in the browser.
3. On submit it calls `authApi.register()` from `frontend/src/services/authApi.js`, which calls the shared `api()` function in `frontend/src/lib/api.js` with `POST /auth/register` and JSON data.
4. In development, Vite forwards `/api/auth/register` to Express. The route in `backend/src/routes/auth.routes.js` applies sign-in rate limiting and `validate(registerBody)`.
5. `auth.controller.js` delegates to `auth.service.js`. The service bcrypt-hashes the password with cost 12 and creates a `User`; the model enforces required fields and unique lowercase email.
6. The controller returns 201 and public user information only. The page navigates to `/login` with a success indicator. Registration does not establish a session.

### Login and session restoration

1. `/login` renders `LoginPage`. The form calls `useAuth().login()`.
2. `AuthProvider.login()` calls `authApi.login()`. The shared client sends JSON with `credentials: 'include'` and the required `X-App-Request` header for POST requests.
3. The auth route validates/rate-limits, then `auth.controller.login()` asks `auth.service.login()` to find the user and compare bcrypt hash (including a dummy hash path for unknown email).
4. The controller creates a Mongo-backed `Session`, signs a JWT containing user/session identifiers, and sets it in an HTTP-only, SameSite=Lax cookie. The token never enters browser JavaScript.
5. `AuthProvider` stores the returned public user in memory; `LoginPage` redirects to the original protected path when safe, otherwise `/dashboard`.
6. On page load/reload `AuthProvider` calls `GET /auth/me`; `requireAuth.js` verifies JWT claims, looks up a non-expired session and user, then attaches the public user to the request. Invalid/expired sessions yield 401 and the UI treats the user as signed out.
7. Logout calls `POST /auth/logout`; backend revokes the database session and clears the cookie before the provider clears its user state.

Relevant authentication files are listed in section 9. Root `src/components/Login.jsx` and `Signup.jsx` are not this implementation; their forms are static and do not connect to the API.

## 7. Frontend-to-backend communication

Page components call service modules rather than building fetch calls themselves: auth screens/provider use `authApi`; examples use `exampleApi`; system status uses `systemApi`. These modules pass relative API paths to `frontend/src/lib/api.js`.

The shared client prefixes `appConfig.apiBaseUrl` (default `/api`), sends JSON, includes cookies with `credentials: 'include'`, adds `X-App-Request` for non-GET/HEAD methods, supports abort signals and a 15-second timeout, unwraps successful `payload.data`, and throws an `ApiError` for failures. A non-login/register 401 dispatches `auth:expired`; `AuthProvider` listens and clears local user state. In development the Vite proxy forwards `/api` requests to the Express process. In production configure the API base URL and either serve the built frontend via `SERVE_CLIENT=true` or host the frontend separately with the API available at the configured URL.

## 8. Existing features and missing/recommended work

### Implemented in the repository

- React single-page application with guest/protected routing and dashboard, examples, profile, and settings pages.
- Registration, login, logout, current-user lookup, profile display-name update, bcrypt password hashing, database-backed revocable sessions, HTTP-only cookie, and sign-in rate limiting.
- Authenticated, per-user example-record CRUD API and an examples UI.
- MongoDB connection/readiness handling, request validation, error responses, CORS and browser mutation checks, request logging, security headers, and development seed script.
- Theme/provider and browser preference support, reusable UI/layout components, and frontend/backend tests.

### Not implemented; possible future features

- Password reset, email verification, account recovery, and OAuth/social login.
- User roles, admin screens, invitations, and granular authorization beyond signed-in ownership of example records.
- Domain-specific school-management functionality such as student/teacher records, classes, attendance, grades, messaging, or payments. The app branding does not imply those features exist.
- Production deployment automation, observability/metrics, and a dedicated migration workflow are not represented by the inspected application files.

These are recommendations, not current behavior or existing APIs.

## 9. Authentication-related files

Backend: `backend/src/routes/auth.routes.js`, `backend/src/controllers/auth.controller.js`, `backend/src/services/auth.service.js`, `backend/src/validators/auth.validators.js`, `backend/src/middleware/requireAuth.js`, `backend/src/models/User.js`, `backend/src/models/Session.js`, `backend/src/utils/sessionToken.js`, `backend/src/config/env.js`, and `backend/src/app.js` (route/middleware registration and browser protections).

Frontend: `frontend/src/pages/auth/LoginPage.jsx`, `frontend/src/pages/auth/RegisterPage.jsx`, `frontend/src/context/AuthContext.js`, `frontend/src/context/AuthProvider.jsx`, `frontend/src/hooks/useAuth.js`, `frontend/src/services/authApi.js`, `frontend/src/lib/api.js`, `frontend/src/routes/ProtectedRoute.jsx`, and `frontend/src/routes/AppRoutes.jsx`.

Setup support: `scripts/setup.mjs` generates a backend JWT secret when it creates the backend `.env`; `backend/scripts/seed.js` can create a development-only account. Root `src/components/Login.jsx` and `Signup.jsx` are legacy mockups, not authentication code.
