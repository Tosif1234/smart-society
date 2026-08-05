import AppError from '../utils/AppError.js';
import { getUserPermissions } from '../services/permissionService.js';

export const requirePermission = (...requiredPermissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    const userPermissions = getUserPermissions(req.user, req.residentProfile);

    const hasAllPermissions = requiredPermissions.every((perm) =>
      userPermissions.includes(perm)
    );

    if (!hasAllPermissions) {
      // If they are a pending resident, return specific message
      if (req.user.role === 'Resident' && (!req.residentProfile || req.residentProfile.assignmentStatus !== 'ASSIGNED')) {
        return next(new AppError('Housing assignment is required before accessing this feature.', 403));
      }
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    next();
  };
};

export default requirePermission;
