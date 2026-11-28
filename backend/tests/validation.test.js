import test from 'node:test';
import assert from 'node:assert/strict';
import { registerBody, loginBody, profileBody } from '../src/validators/auth.validators.js';
import { createBody, updateBody } from '../src/validators/example.validators.js';
import { assignHomeworkBody, createHomeworkBody, reviewSubmissionBody, submitHomeworkBody } from '../src/validators/homework.validators.js';
const valid = {
  name: 'Test Parent',
  email: 'PARENT@example.com ',
  password: 'my practice password',
  role: 'parent'
};
test('registration normalizes name/email and preserves the exact password', () => {
  assert.deepEqual(registerBody({ ...valid, name: ' Test Parent ' }), { ...valid, email: 'parent@example.com' });
});
test('registration accepts only supported account roles', () => {
  assert.equal(registerBody({ ...valid, role: 'teacher' }).role, 'teacher');
  assert.throws(() => registerBody({ ...valid, role: 'student' }), /Teacher or Parent/);
  assert.throws(() => registerBody({ ...valid, role: 'admin' }), /role/);
});
test('registration rejects short passwords', () => {
  assert.throws(() => registerBody({ ...valid, password: '1234' }), /Password/);
});
test('bcrypt 72-byte limit also covers multi-byte text', () => {
  assert.throws(() => registerBody({ ...valid, password: '😀'.repeat(20) }), /72 UTF-8 bytes/);
});
test('email rejects Mongo query objects', () => {
  assert.throws(() => loginBody({ email: { $ne: null }, password: valid.password }));
});
test('non-object request bodies are rejected', () => {
  assert.throws(() => registerBody(null));
  assert.throws(() => createBody([]));
});
test('profile updates whitelist the display name', () => {
  assert.deepEqual(profileBody({
    name: 'New Name',
    email: 'other@example.com',
    role: 'admin'
  }), { name: 'New Name' });
});
test('sample records trim text and reject blank titles', () => {
  assert.deepEqual(createBody({ title: ' One ' }), { title: 'One', description: '' });
  assert.throws(() => createBody({ title: ' ' }));
});
test('owner cannot be overwritten by request body', () => {
  assert.deepEqual(updateBody({ title: 'Two', owner: 'attacker' }), { title: 'Two' });
});
test('PATCH requires a supported field and enforces length', () => {
  assert.throws(() => updateBody({}));
  assert.throws(() => updateBody({ description: 'a'.repeat(501) }));
  assert.deepEqual(updateBody({ description: '' }), { description: '' });
});
test('homework validation whitelists create, assignment, submission, and review input', () => {
  const id = '0123456789abcdef01234567';
  const created = createHomeworkBody({ title: ' Reading ', description: ' Finish chapter 3. ', subject: ' English ', dueDate: '2030-03-01' });
  assert.equal(created.title, 'Reading');
  assert.equal(created.subject, 'English');
  assert.ok(created.dueDate instanceof Date);
  assert.deepEqual(assignHomeworkBody({ studentIds: [id, id] }), { studentIds: [id] });
  assert.deepEqual(submitHomeworkBody({ content: ' My response ' }), { content: 'My response', notes: '', timeSpentMinutes: 0 });
  assert.deepEqual(reviewSubmissionBody({ teacherFeedback: ' Nice work ' }), { teacherFeedback: 'Nice work' });
  assert.throws(() => assignHomeworkBody({ studentIds: [] }));
  assert.throws(() => createHomeworkBody({ title: 'x', description: 'y', dueDate: 'not-a-date' }));
});
