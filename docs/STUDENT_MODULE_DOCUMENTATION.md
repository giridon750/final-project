# Student Module Documentation

The current workflow does not require a separate Student login. A parent selects one of the parent's students and enters that student's unique PIN to open the student workspace.

| Feature | Status | Implementation |
|---|---|---|
| Student Dashboard | Implemented through Parent dashboard workspace | Student selector and progress overview |
| Student Workspace Access | Implemented | Parent PIN verification via `POST /api/homework/parent/students/:studentId/access` |
| My Homework | Implemented | `GET /api/homework/student/assignments` using the Student Workspace Session |
| Homework Details | Implemented inline | Title, description, subject, and due date |
| Submit Homework | Implemented | Content, notes, minutes, and completion |
| Submission & Feedback | Implemented | Submitted/reviewed state and parent feedback |

The backend verifies that the selected student has role `student`, belongs to the authenticated parent, and matches the supplied PIN. Assignment, submission, and review queries are parent- and student-scoped. A student from another parent cannot be opened or submitted for.

Submissions store `content`, `notes`, `timeSpentMinutes`, `completed`, `completedAt`, `reviewStatus`, `parentFeedback`, `reviewedBy`, and `reviewedAt`. Duplicate submissions are rejected.

Existing legacy student-login endpoints remain for compatibility, but the new parent-mediated records require a non-null parent assignment and are not exposed through global student queries.
