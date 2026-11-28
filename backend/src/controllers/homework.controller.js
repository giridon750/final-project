import * as homework from '../services/homework.service.js';
import * as parent from '../services/parent.service.js';
import { sendData } from '../utils/response.js';

export async function dashboard(req, res) {
  return sendData(res, { summary: await homework.dashboard(req.user.id) });
}
export async function listTeacherHomework(req, res) {
  return sendData(res, { items: await homework.listTeacherHomework(req.user.id) });
}
export async function create(req, res) {
  return sendData(res, { item: await homework.create(req.user.id, req.validated) }, 201, 'Homework created.');
}
export async function update(req, res) {
  return sendData(res, { item: await homework.updateHomework(req.user.id, req.params.id, req.validated) }, 200, 'Homework updated.');
}
export async function archive(req, res) {
  return sendData(res, { item: await homework.archiveHomework(req.user.id, req.params.id) }, 200, 'Homework archived.');
}
export async function parents(_req, res) {
  return sendData(res, { items: await homework.listParents() });
}
export async function students(_req, res) {
  return sendData(res, { items: await homework.listStudents() });
}
export async function assignStudents(req, res) {
  return sendData(res, { result: await homework.assignStudents(req.user.id, req.params.id, req.validated.studentIds) }, 201, 'Homework assigned to students.');
}
export async function studentAssignments(req, res) {
  return sendData(res, { items: await homework.studentAssignments(req.studentId) });
}
export async function studentWorkspace(req, res) {
  return sendData(res, await homework.studentWorkspace(req.studentId));
}
export async function closeStudentWorkspace(req, res) {
  const config = req.app.locals.config;
  await parent.closeWorkspace(req.user.id, req.workspaceSessionId);
  const workspaceCookieName = config.workspaceCookieName || `${config.cookieName}_student_workspace`;
  res.clearCookie(workspaceCookieName, { httpOnly: true, sameSite: 'lax', secure: config.production, path: '/api' });
  return sendData(res, null, 200, 'Student workspace closed.');
}
export async function submit(req, res) {
  return sendData(res, { item: await homework.submit(req.studentId, req.params.id, req.validated) }, 201, 'Homework submitted.');
}
export async function updateSubmission(req, res) {
  return sendData(res, { item: await homework.updateSubmission(req.studentId, req.params.id, req.validated) }, 200, 'Submission updated.');
}
export async function archiveSubmission(req, res) {
  return sendData(res, { item: await homework.archiveSubmission(req.studentId, req.params.id) }, 200, 'Submission archived.');
}
export async function submissions(req, res) {
  return sendData(res, { items: await homework.teacherSubmissions(req.user.id) });
}
export async function review(req, res) {
  return sendData(res, { item: await homework.review(req.user.id, req.params.id, req.validated) }, 200, 'Submission reviewed.');
}
export async function archiveTeacherSubmission(req, res) {
  return sendData(res, { item: await homework.archiveTeacherSubmission(req.user.id, req.params.id) }, 200, 'Submission archived.');
}
export async function parentStudents(req, res) {
  return sendData(res, { items: await parent.listStudents(req.user.id) });
}
export async function openStudentWorkspace(req, res) {
  const config = req.app.locals.config;
  const result = await parent.openWorkspace(req.user.id, req.params.studentId, req.validated.studentPin, config);
  const workspaceCookieName = config.workspaceCookieName || `${config.cookieName}_student_workspace`;
  res.cookie(workspaceCookieName, result.token, { httpOnly: true, sameSite: 'lax', secure: config.production, path: '/api', maxAge: 30 * 60 * 1000 });
  return sendData(res, { expiresAt: result.expiresAt }, 200, 'Student workspace opened.');
}
export async function createStudent(req, res) {
  return sendData(res, { item: await parent.createStudent(req.user.id, req.validated) }, 201, 'Student added.');
}
export async function parentHomework(req, res) {
  return sendData(res, { items: await parent.availableHomework(req.user.id) });
}
export async function parentAssign(req, res) {
  return sendData(res, { result: await parent.assignHomework(req.user.id, req.params.id, req.validated.studentId) }, 201, 'Homework assigned to student.');
}
export async function archiveParentAssignment(req, res) {
  return sendData(res, { item: await homework.archiveParentAssignment(req.user.id, req.params.id) }, 200, 'Homework assignment deleted.');
}
export async function parentSubmissions(req, res) {
  return sendData(res, { items: await parent.submissions(req.user.id) });
}
export async function parentReview(req, res) {
  return sendData(res, { item: await parent.review(req.user.id, req.params.id, req.validated.parentFeedback) }, 200, 'Submission forwarded to teacher.');
}
export async function archiveParentSubmission(req, res) {
  return sendData(res, { item: await parent.archiveSubmission(req.user.id, req.params.id) }, 200, 'Submission archived.');
}
