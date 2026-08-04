const jwt = require('jsonwebtoken');

// Step 1: Verify the token is valid and attach user info to the request
function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization']; // expects "Bearer <token>"
  if (!authHeader) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(' ')[1]; // strip "Bearer "
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // now req.user.role and req.user.id are available
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// Step 2: Factory function — creates middleware that only allows specific roles
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "You don't have permission to do this" });
    }
    next();
  };
}

module.exports = { verifyToken, requireRole };