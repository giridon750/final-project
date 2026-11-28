import { objectBody, text } from '../utils/validation.js';
import { AppError } from '../utils/AppError.js';

const idPattern = /^[a-f0-9]{24}$/i;

export function assistantQuestionBody(raw) {
  const body = objectBody(raw);
  const studentId = body.studentId ?? '';
  if (studentId && (typeof studentId !== 'string' || !idPattern.test(studentId))) throw new AppError(400, 'Student context is invalid.', 'INVALID_ID');
  return { question: text(body.question, 'question', 1, 1000), studentId: studentId || null };
}

export function parentFeedbackRewriteBody(raw) {
  const body = objectBody(raw);
  return { parentFeedback: text(body.parentFeedback, 'parentFeedback', 1, 2000) };
}

export function mainAssistantBody(raw) {
  const body = objectBody(raw);
  return { question: text(body.question, 'question', 1, 1500), context: text(body.context ?? '', 'context', 0, 4000) };
}
