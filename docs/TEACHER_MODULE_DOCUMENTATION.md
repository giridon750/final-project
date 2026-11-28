# Teacher Module Documentation

## Status

| Feature | Status | UI route |
|---|---|---|
| Teacher Dashboard | Implemented | `/teacher-dashboard` |
| Create Homework | Implemented | `/teacher/create-homework` |
| Assign Homework | Implemented through parent delivery | `/teacher/assign-homework` |
| Homework List | Implemented | `/teacher/homework` |
| Submissions & Review | Preserved; parent review is primary in the new workflow | `/teacher/submissions` |

## Backend flow

- `POST /api/homework/teacher/homework` creates homework owned by the authenticated teacher.
- `GET /api/homework/teacher/homework` lists only that teacher's homework and recipient/submission counts.
- `GET /api/homework/teacher/parents` lists parent-role accounts for delivery.
- `POST /api/homework/teacher/homework/:id/recipients` verifies ownership and creates `HomeworkRecipient` records.
- Teacher dashboard and teacher submission queries remain teacher-scoped.
- Direct teacher-to-student roster and assignment endpoints were removed so Parent is the assignment boundary.

## Database and authorization

`Homework.teacher` references `User`. `HomeworkRecipient` references homework, teacher, and parent with a unique homework/parent index. Parent-mediated `HomeworkAssignment` records reference homework, teacher, parent, and student. Submissions reference the assignment, student, and parent and contain content, notes, time spent, completion, review status, and feedback. All routes use JWT authentication and teacher role checks; ownership is enforced in services.

## Limitations

Parent selection is a flat parent list. There is no school/class/group hierarchy. Existing students need a parent reference and unique PIN through controlled migration or the parent creation flow. Teacher review remains available for compatibility, while the product workflow routes review to Parent.
