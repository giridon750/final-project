import { AppError } from '../utils/AppError.js';
export function browserSafety(config) {
  return (req, _res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    // Browser forms cannot set this header. Cross-origin JS requires an allowed CORS preflight.
    if (req.get('X-App-Request') !== 'mern-base') throw new AppError(403, 'Required request header is missing.', 'CSRF_CHECK_FAILED');
    const origin = req.get('Origin');
    if (origin && !config.origins.includes(origin)) throw new AppError(403, 'Origin is not allowed.', 'ORIGIN_BLOCKED');
    if (Number(req.get('Content-Length') || 0) > 0 && !req.is('application/json')) throw new AppError(415, 'Send application/json.', 'CONTENT_TYPE_REQUIRED');
    next();
  };
}
