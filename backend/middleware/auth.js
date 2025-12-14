// Mock authentication middleware for development
export const authenticateToken = (req, res, next) => {
  // In development mode, just continue without auth
  req.user = { id: 'dev-user', name: 'Development User' };
  next();
};
