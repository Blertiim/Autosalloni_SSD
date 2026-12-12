const authService = require('./AuthService');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');
  const user = authService.getUserByToken(token);

  if (!user) {
    return res.status(401).json({ message: 'Duhet te kyceni ne sistem' });
  }

  req.user = user;
  req.token = token;
  next();
}

module.exports = requireAuth;
