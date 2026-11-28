import * as assistant from '../services/assistant.service.js';
import { sendData } from '../utils/response.js';

export async function ask(req, res) {
  return sendData(res, await assistant.answer(req.user.id, req.validated.question, req.app.locals.config, req.validated.studentId));
}

export async function rewriteParentFeedback(req, res) {
  return sendData(res, await assistant.rewriteParentFeedback(req.user.id, req.params.id, req.validated.parentFeedback, req.app.locals.config));
}

export async function main(req, res) {
  return sendData(res, await assistant.main(req.user, req.validated, req.app.locals.config));
}
