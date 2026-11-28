import { objectBody, text, email, password } from '../utils/validation.js';
import { AppError } from '../utils/AppError.js';

function role(value) {
  const result = text(value, 'role', 1, 20);
  if (!['teacher', 'parent'].includes(result)) {
    throw new AppError(400, 'Choose Teacher or Parent as an account role.', 'VALIDATION_ERROR', { role: 'Choose teacher or parent.' });
  }
  return result;
}
export function registerBody(raw) {
  const body = objectBody(raw);
  return {
    name: text(body.name, 'name', 2, 80),
    email: email(body.email),
    password: password(body.password, true),
    role: role(body.role)
  };
}
export function loginBody(raw) {
  const body = objectBody(raw);
  return { email: email(body.email), password: password(body.password) };
}
export function profileBody(raw) {
  return { name: text(objectBody(raw).name, 'name', 2, 80) };
}

export function passwordChangeBody(raw) {
  const body = objectBody(raw);
  return {
    currentPassword: password(body.currentPassword),
    newPassword: password(body.newPassword, true)
  };
}
