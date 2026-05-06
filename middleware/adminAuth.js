const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
  // Get token from header
  const token = req.header('Authorization');

  // Check if not token
  if (!token) {
    return res.status(401).json({ error: 'No token, authorization denied' });
  }

  // Verify token
  try {
    let jwtToken = token;
    if (token.startsWith('Bearer ')) {
      jwtToken = token.slice(7, token.length).trimLeft();
    }

    const decoded = jwt.verify(jwtToken, process.env.JWT_SECRET || 'super_secret_jwt_key_2026');
    req.user = decoded.user;

    // Check if user has admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }

    next();
  } catch (err) {
    res.status(401).json({ error: 'Token is not valid' });
  }
};
