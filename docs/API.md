# API reference

Development API: `http://localhost:5000/api`. React calls `/api` through the Vite proxy. Authenticated routes use the existing JWT/session cookie and request protection.

## Shared and account routes

The existing `/health`, `/ready`, `/auth/register`, `/auth/login`, `/auth/me`, `/auth/logout`, and `/examples` routes remain available as documented by the source.

## Teacher routes

| Method | Path | Role | Purpose |
|---|---|---|---|
| GET | `/homework/teacher/dashboard` | teacher | Teacher homework summary |
| GET | `/homework/teacher/homework` | teacher | Own homework and counts |
| POST | `/homework/teacher/homework` | teacher | Create homework |
| GET | `/homework/teacher/parents` | teacher | Parent accounts for delivery |
| POST | `/homework/teacher/homework/:id/recipients` | teacher | Deliver own homework to parents |
| GET | `/homework/teacher/submissions` | teacher | Preserved teacher-scoped submission list |
| PATCH | `/homework/teacher/submissions/:id/review` | teacher | Preserved teacher review |

## Parent routes

| Method | Path | Role | Purpose |
|---|---|---|---|
| GET | `/homework/parent/students` | parent | Own students |
| POST | `/homework/parent/students` | parent | Create a student with a 4–8 digit PIN |
| GET | `/homework/parent/homework` | parent | Homework delivered to this parent |
| POST | `/homework/parent/homework/:id/assignments` | parent | Assign delivered homework to own student |
| POST | `/homework/parent/students/:studentId/access` | parent | Verify PIN and create the 30-minute Student Workspace Session |
| GET | `/homework/student/assignments` | Student Workspace Session | Read assignments for the verified Student |
| POST | `/homework/student/assignments/:id/submission` | Student Workspace Session | Submit content, notes, minutes, and completion |
| GET | `/homework/parent/submissions` | parent | Own students' submissions |
| PATCH | `/homework/parent/submissions/:id/review` | parent | Review and save parent feedback |

## Legacy student routes

`GET /homework/student/assignments` and `POST /homework/student/assignments/:id/submission` require the scoped Student Workspace Session created by the Parent access endpoint. The workflow does not require a separate Student login.

## Validation and errors

Homework validates title, description, subject, and due date. Parent/student endpoints validate Mongo IDs, parent/student ownership, PIN format, content length, notes length, and time spent from 0–1440 minutes. Validation, authentication, authorization, missing-record, and duplicate failures use the existing JSON error envelope with a 4xx status.
