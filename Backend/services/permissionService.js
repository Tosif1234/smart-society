import {
  ROLES,
  ROLE_PERMISSIONS,
  BASE_RESIDENT_PERMISSIONS,
  ASSIGNMENT_DEPENDENT_PERMISSIONS,
} from '../constants/roles.js';

export const getUserPermissions = (user, residentProfile = null) => {
  if (!user || !user.role) return [];

  // If not Resident, return standard role permissions
  if (user.role !== ROLES.RESIDENT) {
    return ROLE_PERMISSIONS[user.role] || [];
  }

  // Base resident permissions (Profile, Dashboard)
  let permissions = [...BASE_RESIDENT_PERMISSIONS];

  // Check cached assignment status
  if (residentProfile && residentProfile.assignmentStatus === 'ASSIGNED') {
    // Add restricted permissions
    permissions = [...permissions, ...ASSIGNMENT_DEPENDENT_PERMISSIONS];
  }

  return permissions;
};

export const hasPermission = (user, residentProfile, permission) => {
  const permissions = getUserPermissions(user, residentProfile);
  return permissions.includes(permission);
};
