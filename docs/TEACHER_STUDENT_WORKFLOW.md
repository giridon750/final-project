# Teacher → Parent → Student → Parent Workflow

This is the implemented homework workflow. There is no Group, Class, Section, Enrollment, or separate Student-login relationship in this workflow.

## Relationship

```mermaid
erDiagram
  USER ||--o{ HOMEWORK : creates
  USER ||--o{ HOMEWORK_RECIPIENT : receives
  HOMEWORK ||--o{ HOMEWORK_RECIPIENT : delivered_to
  USER ||--o{ USER : parent_of
  HOMEWORK ||--o{ HOMEWORK_ASSIGNMENT : describes
  USER ||--o{ HOMEWORK_ASSIGNMENT : parent
  USER ||--o{ HOMEWORK_ASSIGNMENT : student
  HOMEWORK_ASSIGNMENT ||--o| HOMEWORK_SUBMISSION : has
```

- A parent is a `User` with role `parent`.
- A student is a `User` with role `student`, a `parent` reference, and a unique `studentPin`.
- `Homework.teacher` identifies the creating teacher.
- `HomeworkRecipient` records teacher delivery to a parent.
- `HomeworkAssignment.parent` and `.student` record parent assignment.
- `HomeworkSubmission.parent` records the submission recipient.

## End-to-end flow

1. Teacher creates `POST /api/homework/teacher/homework`.
2. Teacher selects parents from `GET /api/homework/teacher/parents` and sends homework with `POST /api/homework/teacher/homework/:id/recipients`.
3. Parent sees only addressed homework through `GET /api/homework/parent/homework`.
4. Parent assigns received homework to one of the parent's own students with `POST /api/homework/parent/homework/:id/assignments`.
5. Parent opens the Student workspace with `POST /api/homework/parent/students/:studentId/access` and a PIN. This creates a 30-minute scoped workspace session.
6. The workspace reads assignments with `GET /api/homework/student/assignments` and submits completed work with `POST /api/homework/student/assignments/:id/submission`.
7. Parent reviews with `PATCH /api/homework/parent/submissions/:id/review`.
8. The workspace shows submitted/reviewed status and parent feedback.

## Authorization

- Teacher routes require role `teacher`; recipient delivery is restricted to the teacher's own homework.
- Parent routes require role `parent`; all child, assignment, submission, and review queries check the authenticated parent.
- A parent cannot assign to another parent's student.
- A wrong student PIN is rejected before student homework or submissions are returned.
- Duplicate assignments are skipped and duplicate submissions are rejected.
- Direct teacher student-list and teacher-to-student assignment routes are not exposed.

## Existing data

No existing records are deleted or automatically reassigned. Existing student users need a parent reference and unique PIN before participating. Legacy assignments with a null parent are retained but excluded from new parent-mediated queries.
