# Teacher and Student API Reference

All paths are prefixed with `/api/homework`; authenticated routes require the existing JWT.

## Teacher

| Method | Path | Role | Body | Behavior |
|---|---|---|---|---|
| GET | `/teacher/dashboard` | teacher | — | Teacher homework summary. |
| GET | `/teacher/homework` | teacher | — | Teacher-owned homework with counts. |
| POST | `/teacher/homework` | teacher | `title`, `description`, `subject`, `dueDate` | Creates teacher-owned homework. |
| GET | `/teacher/parents` | teacher | — | Lists parent-role accounts. |
| POST | `/teacher/homework/:id/recipients` | teacher | `{ parentIds: string[] }` | Verifies ownership and delivers homework to parents; duplicates skip. |
| GET | `/teacher/submissions` | teacher | — | Preserved teacher-scoped submission list. |
| PATCH | `/teacher/submissions/:id/review` | teacher | `{ teacherFeedback: string }` | Preserved teacher review endpoint. |

## Parent-mediated student workflow

| Method | Path | Role | Body/query | Behavior |
|---|---|---|---|---|
| GET | `/parent/students` | parent | — | Lists only the authenticated parent's students. |
| POST | `/parent/students` | parent | `{ name, studentPin }` | Creates a child linked to the parent; PIN is 4–8 digits. |
| GET | `/parent/homework` | parent | — | Homework delivered to the authenticated parent. |
| POST | `/parent/homework/:id/assignments` | parent | `{ studentId }` | Requires a recipient and a child owned by the parent. |
| POST | `/parent/students/:studentId/access` | parent | `{ studentPin }` | Verifies ownership/PIN and creates the 30-minute Student Workspace Session. |
| GET | `/student/assignments` | Student Workspace Session | workspace cookie | Returns assignments for the verified Student only. |
| POST | `/student/assignments/:id/submission` | Student Workspace Session | `{ content, notes, timeSpentMinutes }` | Creates one submission for the verified Student assignment. |
| GET | `/parent/submissions` | parent | — | Lists only the parent's student submissions. |
| PATCH | `/parent/submissions/:id/review` | parent | `{ parentFeedback }` | Verifies ownership and marks reviewed. |

Invalid IDs, roles, ownership, duplicate writes, and validation failures return the existing 4xx error envelope. There is no teacher endpoint that lists all students or directly assigns homework to a student.
