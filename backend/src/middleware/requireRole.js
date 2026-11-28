import { AppError } from '../utils/AppError.js';

export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new AppError(403, 'You are not allowed to perform this action.', 'FORBIDDEN');
  }
  next();
};
