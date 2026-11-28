import { AppError } from '../utils/AppError.js';
import { Session } from '../models/Session.js';
import { User } from '../models/User.js';
import { verifySession } from '../utils/sessionToken.js';

export async function requireStudentWorkspace(req, _res, next) {
  const config = req.app.locals.config;
  const workspaceCookieName = config.workspaceCookieName || `${config.cookieName}_student_workspace`;
  const claims = verifySession(req.cookies[workspaceCookieName], config);
  if (!claims) throw new AppError(401, 'Open a Student workspace first.', 'STUDENT_WORKSPACE_REQUIRED');
  const session = await Session.findOne({ _id: claims.sid, user: req.user.id, kind: 'studentWorkspace', expiresAt: { $gt: new Date() } }).lean();
  if (!session?.student) throw new AppError(401, 'Student workspace session has ended.', 'STUDENT_WORKSPACE_EXPIRED');
  const student = await User.findOne({ _id: session.student, role: 'student', parent: req.user.id }).select('_id').lean();
  if (!student) throw new AppError(403, 'Student workspace is not allowed.', 'FORBIDDEN');
  req.studentId = student._id.toString();
  req.workspaceSessionId = session._id.toString();
  next();
}
