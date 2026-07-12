import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from './errorMiddleware.js';

// Protect routes - ensure user is authenticated
export const protectRoute = asyncHandler(async (req, res, next) => {
  let token = req.cookies.token;

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.userId).select('-password');
      
      if (!req.user) {
        res.status(401);
        throw new Error('Not authorized, user not found');
      }

      if (!req.user.isActive) {
        res.status(401);
        throw new Error('User account is deactivated');
      }

      next();
    } catch (error) {
      res.status(401);
      res.clearCookie('token'); // clear invalid token
      throw new Error('Not authorized, token invalid or expired');
    }
  } else {
    res.status(401);
    throw new Error('Not authorized, no session token found');
  }
});

// Authorize roles - RBAC middleware
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (req.user && roles.includes(req.user.role)) {
      next();
    } else {
      res.status(403);
      throw new Error(`Role (${req.user?.role || 'Guest'}) is not authorized to access this resource`);
    }
  };
};
