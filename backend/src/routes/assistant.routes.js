import { Router } from 'express';
import * as controller from '../controllers/assistant.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validId, validate } from '../middleware/validate.js';
import { assistantQuestionBody, mainAssistantBody, parentFeedbackRewriteBody } from '../validators/assistant.validators.js';

const router = Router();
router.post('/teacher/ask', requireAuth, requireRole('teacher'), validate(assistantQuestionBody), controller.ask);
router.post('/parent/rewrite-feedback/:id', requireAuth, requireRole('parent'), validId, validate(parentFeedbackRewriteBody), controller.rewriteParentFeedback);
router.post('/main', requireAuth, validate(mainAssistantBody), controller.main);
export default router;
