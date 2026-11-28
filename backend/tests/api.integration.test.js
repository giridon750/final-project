// Uses a REAL dedicated MongoDB test database. This suite is intentionally not run by npm test.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB, closeDB } from '../src/config/db.js';
import { Session } from '../src/models/Session.js';
const uri = process.env.TEST_MONGO_URI;
if (uri && !/\/[^/?]+_test(?:\?|$)/.test(uri)) throw new Error('Use a dedicated database whose name ends in _test.');
const config = {
  origins: ['http://localhost:5173'],
  jwtSecret: randomBytes(48).toString('hex'),
  cookieName: 'mern_test',
  sessionDays: 1,
  production: false,
  trustProxy: false,
  serveClient: false
};
const app = createApp(config);
const owner = request.agent(app);
const other = request.agent(app);
const teacher = request.agent(app);
const student = request.agent(app);
const otherStudent = request.agent(app);
const otherTeacher = request.agent(app);
const parent = request.agent(app);
const otherParent = request.agent(app);
const safety = req => req.set('Origin', config.origins[0]).set('X-App-Request', 'mern-base');
const sample = {
  name: 'Test Parent',
  email: `test-${Date.now()}@example.com`,
  password: 'integration-test-password',
  role: 'parent'
};
let recordId;
let cookie;
describe('MERN API with real MongoDB', { skip: !uri }, () => {
  before(async () => {
    await connectDB(uri);
  });
  after(async () => {
    await mongoose.connection.dropDatabase();
    await closeDB();
  });
  it('health and readiness', async () => {
    await request(app).get('/api/health').expect(200);
    await request(app).get('/api/ready').expect(200);
  });
  it('private APIs reject anonymous requests', async () => {
    await request(app).get('/api/examples').expect(401);
  });
  it('mutation rejects missing custom header', async () => {
    await request(app).post('/api/auth/register').send(sample).expect(403);
  });
  it('untrusted origins are rejected', async () => {
    await request(app).post('/api/auth/login').set('Origin', 'https://evil.test').send(sample).expect(403);
  });
  it('register validates, hashes password, and omits secrets', async () => {
    await safety(owner.post('/api/auth/register')).send({ ...sample, password: '1234' }).expect(400);
    const result = await safety(owner.post('/api/auth/register')).send(sample).expect(201);
    assert.equal(result.body.data.user.passwordHash, undefined);
    assert.equal(result.body.data.user.role, 'parent');
    await safety(owner.post('/api/auth/register')).send(sample).expect(409);
  });
  it('login rejects bad credentials, then sets an HTTP-only cookie', async () => {
    await safety(owner.post('/api/auth/login')).send({ email: sample.email, password: 'wrong' }).expect(401);
    const result = await safety(owner.post('/api/auth/login')).send(sample).expect(200);
    cookie = result.headers['set-cookie'][0].split(';')[0];
    assert.match(result.headers['set-cookie'][0], /HttpOnly/i);
    assert.equal(result.body.token, undefined);
    await owner.get('/api/auth/me').expect(200);
  });
  it('CRUD creates, reads, patches and replaces an owned record', async () => {
    const created = await safety(owner.post('/api/examples')).send({ title: 'First' }).expect(201);
    recordId = created.body.data.item.id;
    const listed = await owner.get('/api/examples').expect(200);
    assert.equal(listed.body.data.items[0].title, 'First');
    await owner.get(`/api/examples/${recordId}`).expect(200);
    await safety(owner.patch(`/api/examples/${recordId}`)).send({ description: 'Edited' }).expect(200);
    const updated = await safety(owner.put(`/api/examples/${recordId}`)).send({ title: 'Replaced' }).expect(200);
    assert.equal(updated.body.data.item.description, '');
    await owner.get('/api/examples/not-an-id').expect(400);
  });
  it('a second account cannot read or change the first account record', async () => {
    await safety(other.post('/api/auth/register')).send({ ...sample, email: `other-${sample.email}` }).expect(201);
    await safety(other.post('/api/auth/login')).send({ email: `other-${sample.email}`, password: sample.password }).expect(200);
    await other.get(`/api/examples/${recordId}`).expect(404);
    await safety(other.patch(`/api/examples/${recordId}`)).send({ title: 'Attack' }).expect(404);
    await safety(other.delete(`/api/examples/${recordId}`)).expect(404);
  });
  it('profile update cannot change email or role', async () => {
    const response = await safety(owner.patch('/api/auth/me')).send({
      name: 'New Name',
      email: 'bad@test.com',
      role: 'admin'
    }).expect(200);
    assert.equal(response.body.data.user.name, 'New Name');
    assert.equal(response.body.data.user.email, sample.email);
  });
  it('teacher to parent to student workflow is role-scoped', async () => {
    const suffix = Date.now();
    const teacherInput = { name: 'Teacher One', email: `teacher-${suffix}@example.com`, password: sample.password, role: 'teacher' };
    const parentInput = { name: 'Parent One', email: `parent-${suffix}@example.com`, password: sample.password, role: 'parent' };
    const otherParentInput = { name: 'Parent Two', email: `parent-two-${suffix}@example.com`, password: sample.password, role: 'parent' };
    await safety(teacher.post('/api/auth/register')).send(teacherInput).expect(201);
    await safety(parent.post('/api/auth/register')).send(parentInput).expect(201);
    await safety(otherParent.post('/api/auth/register')).send(otherParentInput).expect(201);
    await safety(teacher.post('/api/auth/login')).send({ email: teacherInput.email, password: sample.password }).expect(200);
    const parentLogin = await safety(parent.post('/api/auth/login')).send({ email: parentInput.email, password: sample.password }).expect(200);
    await safety(otherParent.post('/api/auth/login')).send({ email: otherParentInput.email, password: sample.password }).expect(200);

    const student = await safety(parent.post('/api/homework/parent/students')).send({ name: 'Student One', studentPin: '1234' }).expect(201);
    await safety(parent.post('/api/homework/parent/students')).send({ name: 'Student Two', studentPin: '2345' }).expect(409);
    const otherStudent = await safety(otherParent.post('/api/homework/parent/students')).send({ name: 'Student Two', studentPin: '5678' }).expect(201);
    const studentId = student.body.data.item.id;
    const otherStudentId = otherStudent.body.data.item.id;

    const created = await safety(teacher.post('/api/homework/teacher/homework')).send({ title: 'Fractions', description: 'Complete questions 1 to 5.', subject: 'Mathematics', dueDate: '2030-03-01' }).expect(201);
    const homeworkId = created.body.data.item.id;
    const parents = await teacher.get('/api/homework/teacher/parents').expect(200);
    assert.equal(parents.body.data.items.some(item => item.email === parentInput.email), true);
    const teacherStudents = await teacher.get('/api/homework/teacher/students').expect(200);
    assert.equal(teacherStudents.body.data.items.some(item => item.id === studentId && item.parent.name === parentInput.name), true);
    assert.equal(JSON.stringify(teacherStudents.body.data.items).includes('1234'), false);
    const teacherAssignment = await safety(teacher.post(`/api/homework/teacher/homework/${homeworkId}/assignments`)).send({ studentIds: [studentId] }).expect(201);
    assert.equal(teacherAssignment.body.data.result.assignedCount, 1);
    const available = await parent.get('/api/homework/parent/homework').expect(200);
    assert.equal(available.body.data.items.length, 1);
    const beforeApproval = await safety(parent.post(`/api/homework/parent/students/${studentId}/access`)).send({ studentPin: '1234' }).expect(200);
    const beforeApprovalCookie = beforeApproval.headers['set-cookie'].find(value => value.startsWith(`${config.workspaceCookieName}=`)).split(';')[0];
    const studentBeforeApproval = await parent.get('/api/homework/student/assignments').set('Cookie', [parentLogin.headers['set-cookie'].find(value => value.startsWith(`${config.cookieName}=`)).split(';')[0], beforeApprovalCookie]).expect(200);
    assert.equal(studentBeforeApproval.body.data.items.length, 0, 'Student cannot see homework before Parent approval');
    await safety(parent.post(`/api/homework/parent/homework/${homeworkId}/assignments`)).send({ studentId: otherStudentId }).expect(403);
    const assigned = await safety(parent.post(`/api/homework/parent/homework/${homeworkId}/assignments`)).send({ studentId }).expect(201);
    assert.equal(assigned.body.data.result.assignedCount, 1);
    const repeated = await safety(parent.post(`/api/homework/parent/homework/${homeworkId}/assignments`)).send({ studentId }).expect(201);
    assert.equal(repeated.body.data.result.skippedCount, 1);

    const assignments = await safety(parent.post(`/api/homework/parent/students/${studentId}/access`)).send({ studentPin: '9999' }).expect(403);
    assert.equal(assignments.body.success, false);
    const firstWorkspace = await safety(parent.post(`/api/homework/parent/students/${studentId}/access`)).send({ studentPin: '1234' }).expect(200);
    const parentAccountCookie = parentLogin.headers['set-cookie'].find(value => value.startsWith(`${config.cookieName}=`)).split(';')[0];
    const firstWorkspaceCookie = firstWorkspace.headers['set-cookie'].find(value => value.startsWith(`${config.cookieName}_student_workspace=`)).split(';')[0];
    await parent.get(`/api/homework/parent/students/${studentId}/homework?studentPin=1234`).expect(404);
    await safety(parent.post(`/api/homework/parent/students/${studentId}/assignments/${studentId}/submission`)).send({ content: 'legacy' }).expect(404);
    await safety(otherParent.post(`/api/homework/parent/students/${studentId}/access`)).send({ studentPin: '1234' }).expect(403);
    await parent.get('/api/homework/student/assignments').set('Cookie', [parentAccountCookie, firstWorkspaceCookie]).expect(401);
    await Session.updateMany({ user: parentLogin.body.data.user.id, kind: 'studentWorkspace' }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
    await parent.get('/api/homework/student/assignments').expect(401);
    await safety(parent.post(`/api/homework/parent/students/${studentId}/access`)).send({ studentPin: '1234' }).expect(200);
    const studentHomework = await parent.get('/api/homework/student/assignments').expect(200);
    assert.equal(studentHomework.body.data.items.length, 1);
    const assignmentId = studentHomework.body.data.items[0].id;
    await safety(parent.post(`/api/homework/student/assignments/${assignmentId}/submission`)).send({ content: 'My completed fractions work.', notes: 'Used a diagram.', timeSpentMinutes: 35 }).expect(201);
    await safety(parent.post(`/api/homework/student/assignments/${assignmentId}/submission`)).send({ content: 'Second attempt.' }).expect(409);

    const beforeForward = await teacher.get('/api/homework/teacher/submissions').expect(200);
    assert.equal(beforeForward.body.data.items.length, 0, 'Teacher cannot see unforwarded student work');
    const submissions = await parent.get('/api/homework/parent/submissions').expect(200);
    const submissionId = submissions.body.data.items[0].submission.id;
    assert.equal(submissions.body.data.items[0].submission.content, 'My completed fractions work.');
    assert.equal(submissions.body.data.items[0].submission.notes, 'Used a diagram.');
    assert.equal(submissions.body.data.items[0].submission.timeSpentMinutes, 35);
    assert.equal(submissions.body.data.items[0].submission.submissionStatus, 'pending_parent_review');
    assert.equal(submissions.body.data.items[0].submission.parentReviewStatus, 'pending');
    assert.equal(submissions.body.data.items[0].submission.forwardingStatus, 'not_forwarded');
    await safety(otherParent.patch(`/api/homework/parent/submissions/${submissionId}/review`)).send({ parentFeedback: 'Unauthorized parent.' }).expect(404);
    await safety(teacher.patch(`/api/homework/teacher/submissions/${submissionId}/review`)).send({ teacherFeedback: 'Direct review attempt.' }).expect(403);
    const reviewed = await safety(parent.patch(`/api/homework/parent/submissions/${submissionId}/review`)).send({ parentFeedback: 'My child has completed this homework. Please review the answers.' }).expect(200);
    assert.equal(reviewed.body.data.item.submissionStatus, 'forwarded_to_teacher');
    assert.equal(reviewed.body.data.item.parentReviewStatus, 'reviewed');
    assert.equal(reviewed.body.data.item.forwardingStatus, 'forwarded');
    assert.equal(reviewed.body.data.item.parentFeedback, 'My child has completed this homework. Please review the answers.');
    assert.ok(reviewed.body.data.item.forwardedToTeacherAt);
    await safety(parent.patch(`/api/homework/parent/submissions/${submissionId}/review`)).send({ parentFeedback: 'Duplicate forward.' }).expect(409);
    const reviewedHomework = await parent.get('/api/homework/student/assignments').expect(200);
    assert.equal(reviewedHomework.body.data.items[0].submission.parentFeedback, 'My child has completed this homework. Please review the answers.');
    assert.ok(reviewedHomework.body.data.items[0].submission.forwardedToTeacherAt);
    assert.equal(reviewedHomework.body.data.items[0].submission.submissionStatus, 'forwarded_to_teacher');
    assert.equal(reviewedHomework.body.data.items[0].submission.teacherReviewStatus, 'pending');
    assert.equal(reviewedHomework.body.data.items[0].submission.teacherFeedback, '');
    const forwarded = await teacher.get('/api/homework/teacher/submissions').expect(200);
    assert.equal(forwarded.body.data.items.length, 1);
    assert.equal(forwarded.body.data.items[0].submission.content, 'My completed fractions work.');
    assert.equal(forwarded.body.data.items[0].submission.notes, 'Used a diagram.');
    assert.equal(forwarded.body.data.items[0].submission.timeSpentMinutes, 35);
    assert.equal(forwarded.body.data.items[0].submission.parentFeedback, 'My child has completed this homework. Please review the answers.');
    const teacherReview = await safety(teacher.patch(`/api/homework/teacher/submissions/${submissionId}/review`)).send({ teacherFeedback: 'Answers reviewed.' }).expect(200);
    assert.equal(teacherReview.body.data.item.reviewStatus, 'reviewed');
    assert.equal(teacherReview.body.data.item.teacherFeedback, 'Answers reviewed.');
    const afterTeacherReview = await teacher.get('/api/homework/teacher/submissions').expect(200);
    assert.equal(afterTeacherReview.body.data.items[0].submission.submissionStatus, 'teacher_reviewed');
    const parentAfterTeacherReview = await parent.get('/api/homework/parent/submissions').expect(200);
    const parentReviewRow = parentAfterTeacherReview.body.data.items.find(item => item.submission?.id === submissionId);
    assert.equal(parentReviewRow.submission.teacherReviewStatus, 'reviewed');
    assert.equal(parentReviewRow.submission.teacherFeedback, 'Answers reviewed.');
    assert.ok(parentReviewRow.submission.teacherReviewedAt);
    await safety(parent.patch(`/api/homework/parent/submissions/${submissionId}/review`)).send({ parentFeedback: 'Parent cannot edit teacher review.' }).expect(409);
    const otherParentRows = await otherParent.get('/api/homework/parent/submissions').expect(200);
    assert.equal(otherParentRows.body.data.items.some(item => item.submission?.id === submissionId), false);
    const dashboard = await teacher.get('/api/homework/teacher/dashboard').expect(200);
    assert.equal(dashboard.body.data.summary.totalCreatedHomework, 1);
    assert.equal(dashboard.body.data.summary.submittedHomework, 1);
  });
  it('delete and logout revoke the server session', async () => {
    await safety(owner.delete(`/api/examples/${recordId}`)).expect(204);
    await owner.get(`/api/examples/${recordId}`).expect(404);
    await safety(owner.post('/api/auth/logout')).expect(200);
    await owner.get('/api/auth/me').expect(401);
    await request(app).get('/api/auth/me').set('Cookie', cookie).expect(401);
  });
});
