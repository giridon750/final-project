import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as controller from '../controllers/homework.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import { requireStudentWorkspace } from '../middleware/requireStudentWorkspace.js';
import { validId, validIdParam, validate } from '../middleware/validate.js';
import { createHomeworkBody, updateHomeworkBody, reviewSubmissionBody, submitHomeworkBody, studentSubmissionUpdateBody, teacherAssignmentBody, createStudentBody, parentAssignmentBody, parentReviewBody, studentAccessBody } from '../validators/homework.validators.js';

const router = Router();
router.use(requireAuth);
const studentPinLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false });

router.get('/teacher/dashboard', requireRole('teacher'), controller.dashboard);
router.get('/teacher/parents', requireRole('teacher'), controller.parents);
router.get('/teacher/students', requireRole('teacher'), controller.students);
router.get('/teacher/homework', requireRole('teacher'), controller.listTeacherHomework);
router.post('/teacher/homework', requireRole('teacher'), validate(createHomeworkBody), controller.create);
router.patch('/teacher/homework/:id', requireRole('teacher'), validId, validate(updateHomeworkBody), controller.update);
router.delete('/teacher/homework/:id', requireRole('teacher'), validId, controller.archive);
router.post('/teacher/homework/:id/assignments', requireRole('teacher'), validId, validate(teacherAssignmentBody), controller.assignStudents);
router.get('/teacher/submissions', requireRole('teacher'), controller.submissions);
router.patch('/teacher/submissions/:id/review', requireRole('teacher'), validId, validate(reviewSubmissionBody), controller.review);
router.delete('/teacher/submissions/:id', requireRole('teacher'), validId, controller.archiveTeacherSubmission);

router.get('/student/assignments', requireStudentWorkspace, controller.studentAssignments);
router.get('/student/workspace', requireStudentWorkspace, controller.studentWorkspace);
router.post('/student/assignments/:id/submission', requireStudentWorkspace, validId, validate(submitHomeworkBody), controller.submit);
router.patch('/student/submissions/:id', requireStudentWorkspace, validId, validate(studentSubmissionUpdateBody), controller.updateSubmission);
router.delete('/student/submissions/:id', requireStudentWorkspace, validId, controller.archiveSubmission);
router.post('/student/workspace/close', requireStudentWorkspace, controller.closeStudentWorkspace);

router.get('/parent/students', requireRole('parent'), controller.parentStudents);
router.post('/parent/students', requireRole('parent'), validate(createStudentBody), controller.createStudent);
router.post('/parent/students/:studentId/access', studentPinLimit, requireRole('parent'), validIdParam('studentId'), validate(studentAccessBody), controller.openStudentWorkspace);
router.get('/parent/homework', requireRole('parent'), controller.parentHomework);
router.get('/parent/submissions', requireRole('parent'), controller.parentSubmissions);
router.post('/parent/homework/:id/assignments', requireRole('parent'), validId, validate(parentAssignmentBody), controller.parentAssign);
router.delete('/parent/assignments/:id', requireRole('parent'), validId, controller.archiveParentAssignment);
router.patch('/parent/submissions/:id/review', requireRole('parent'), validId, validate(parentReviewBody), controller.parentReview);
router.delete('/parent/submissions/:id', requireRole('parent'), validId, controller.archiveParentSubmission);

export default router;
