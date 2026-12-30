export const requireAuth = (users) => async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  const user = scheme === 'Bearer' && token ? await users.fromToken(token) : null;

  if (!user) return res.status(401).json({ error: 'Please sign in' });
  req.user = user;
  next();
};

export const requireStaff = (req, res, next) => {
  if (!['staff', 'owner'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Not allowed' });
  }
  next();
};