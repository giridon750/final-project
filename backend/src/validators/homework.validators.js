import { AppError } from '../utils/AppError.js';
import { objectBody, text } from '../utils/validation.js';

const idPattern = /^[a-f0-9]{24}$/i;
const pinPattern = /^\d{4,8}$/;

function date(value, field) {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
    throw new AppError(400, `${field} must be a valid date.`, 'VALIDATION_ERROR', { [field]: `${field} must be a valid date.` });
  }
  return new Date(value);
}

export function createHomeworkBody(raw) {
  const body = objectBody(raw);
  return {
    title: text(body.title, 'title', 1, 100),
    description: text(body.description, 'description', 1, 5000),
    subject: text(body.subject ?? '', 'subject', 0, 100),
    dueDate: date(body.dueDate, 'dueDate')
  };
}

export function updateHomeworkBody(raw) {
  const body = objectBody(raw);
  const result = {};
  if (body.title !== undefined) result.title = text(body.title, 'title', 1, 100);
  if (body.description !== undefined) result.description = text(body.description, 'description', 1, 5000);
  if (body.subject !== undefined) result.subject = text(body.subject, 'subject', 0, 100);
  if (body.dueDate !== undefined) result.dueDate = date(body.dueDate, 'dueDate');
  if (!Object.keys(result).length) throw new AppError(400, 'Provide at least one homework field to update.', 'VALIDATION_ERROR');
  return result;
}

export function assignHomeworkBody(raw) {
  const body = objectBody(raw);
  if (!Array.isArray(body.studentIds) || !body.studentIds.length || body.studentIds.length > 100) {
    throw new AppError(400, 'Select between 1 and 100 students.', 'VALIDATION_ERROR', { studentIds: 'Select at least one student.' });
  }
  const studentIds = [...new Set(body.studentIds)];
  if (studentIds.some(id => typeof id !== 'string' || !idPattern.test(id))) {
    throw new AppError(400, 'Student selection is invalid.', 'VALIDATION_ERROR', { studentIds: 'Student selection is invalid.' });
  }
  return { studentIds };
}

export function submitHomeworkBody(raw) {
  const body = objectBody(raw);
  const timeSpentMinutes = body.timeSpentMinutes === undefined ? 0 : Number(body.timeSpentMinutes);
  if (!Number.isInteger(timeSpentMinutes) || timeSpentMinutes < 0 || timeSpentMinutes > 1440) throw new AppError(400, 'Time spent must be a whole number between 0 and 1440 minutes.', 'VALIDATION_ERROR');
  return { content: text(body.content, 'content', 1, 5000), notes: text(body.notes ?? '', 'notes', 0, 2000), timeSpentMinutes };
}

export function reviewSubmissionBody(raw) {
  const body = objectBody(raw);
  return { teacherFeedback: text(body.teacherFeedback ?? '', 'teacherFeedback', 0, 2000) };
}

export function teacherAssignmentBody(raw) {
  const body = objectBody(raw);
  if (!Array.isArray(body.studentIds) || !body.studentIds.length || body.studentIds.length > 100) {
    throw new AppError(400, 'Select between 1 and 100 students.', 'VALIDATION_ERROR');
  }
  const studentIds = [...new Set(body.studentIds)];
  if (studentIds.some(id => typeof id !== 'string' || !idPattern.test(id))) {
    throw new AppError(400, 'Student selection is invalid.', 'VALIDATION_ERROR');
  }
  return { studentIds };
}

export function createStudentBody(raw) {
  const body = objectBody(raw);
  const studentPin = text(body.studentPin, 'studentPin', 4, 8);
  if (!pinPattern.test(studentPin)) {
    throw new AppError(400, 'Student PIN must contain 4-8 digits.', 'VALIDATION_ERROR', { studentPin: 'Student PIN must contain 4-8 digits.' });
  }
  return { name: text(body.name, 'name', 2, 80), studentPin };
}

export function parentAssignmentBody(raw) {
  const body = objectBody(raw);
  if (typeof body.studentId !== 'string' || !idPattern.test(body.studentId)) {
    throw new AppError(400, 'Student ID is invalid.', 'VALIDATION_ERROR', { studentId: 'Student ID is invalid.' });
  }
  return { studentId: body.studentId };
}

export function studentAccessBody(raw) {
  const body = objectBody(raw);
  const studentPin = text(body.studentPin, 'studentPin', 4, 8);
  if (!pinPattern.test(studentPin)) throw new AppError(400, 'Student PIN must contain 4-8 digits.', 'VALIDATION_ERROR');
  return { studentPin };
}

export function parentReviewBody(raw) {
  const body = objectBody(raw);
  return { parentFeedback: text(body.parentFeedback ?? '', 'parentFeedback', 0, 2000) };
}

export function studentSubmissionUpdateBody(raw) {
  const body = objectBody(raw);
  const timeSpentMinutes = body.timeSpentMinutes === undefined ? 0 : Number(body.timeSpentMinutes);
  if (!Number.isInteger(timeSpentMinutes) || timeSpentMinutes < 0 || timeSpentMinutes > 1440) throw new AppError(400, 'Time spent must be a whole number between 0 and 1440 minutes.', 'VALIDATION_ERROR');
  return {
    content: text(body.content, 'content', 1, 5000),
    notes: text(body.notes ?? '', 'notes', 0, 2000),
    timeSpentMinutes
  };
}
