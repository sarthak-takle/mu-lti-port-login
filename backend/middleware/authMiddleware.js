const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');

const protect = async (req, res, next) => {
  let token;

  // Check header for 'Bearer [token]'
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // 1. Verify token mathematically
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 2. Verify token against database sessions (ensures it wasn't logged out)
      const session = await Session.findOne({ token, userId: decoded.id });
      if (!session) {
        return res.status(401).json({ message: 'Not authorized, session expired or invalidated' });
      }

      // 3. Attach user to request
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { protect };
