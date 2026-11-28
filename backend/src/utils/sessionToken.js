import jwt from 'jsonwebtoken';
const issuer = 'mern-base-api';
const audience = 'mern-base-web';
export function signSession(userId, sessionId, config) {
  return jwt.sign({ sid: sessionId }, config.jwtSecret, {
    subject: userId,
    issuer,
    audience,
    algorithm: 'HS256',
    expiresIn: `${config.sessionDays}d`,
  });
}
export function verifySession(token, config) {
  if (!token) return null;
  try {
    const claims = jwt.verify(token, config.jwtSecret, {
      algorithms: ['HS256'],
      issuer,
      audience
    });
    if (typeof claims === 'string' || !/^[a-f0-9]{24}$/i.test(claims.sub || '') || !/^[a-f0-9]{24}$/i.test(claims.sid || '')) return null;
    return claims;
  } catch {
    return null;
  }
}
export function cookieOptions(config) {
  return {
    httpOnly: true,
    sameSite: config.production ? 'none' : 'lax',
    secure: config.production,
    path: '/api',
    maxAge: config.sessionDays * 86400000
  };
}
export function workspaceCookieOptions(config) {
  return {
    httpOnly: true,
    sameSite: config.production ? 'none' : 'lax',
    secure: config.production,
    path: '/api',
    maxAge: 30 * 60 * 1000
  };
}
export function clearSessionCookie(res, config) {
  const options = cookieOptions(config);
  delete options.maxAge;
  res.clearCookie(config.cookieName, options);
}
export function clearWorkspaceCookie(res, config) {
  const options = workspaceCookieOptions(config);
  delete options.maxAge;
  const workspaceCookieName = config.workspaceCookieName || `${config.cookieName}_student_workspace`;
  res.clearCookie(workspaceCookieName, options);
}
