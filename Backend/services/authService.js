import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ResidentProfile from '../models/ResidentProfile.js';
import AppError from '../utils/AppError.js';
import sendEmail from '../utils/sendEmail.js';
import { logEvent } from '../utils/auditLogger.js';
import { ROLES } from '../constants/roles.js';

const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
};

const generateRefreshTokenData = (tokenFamily = null) => {
  const plainToken = crypto.randomBytes(40).toString('hex');
  const hashedToken = hashToken(plainToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); 
  const family = tokenFamily || crypto.randomUUID();

  return {
    plainToken,
    hashedToken,
    expiresAt,
    family,
  };
};

export const authService = {
  registerUser: async (userData, isCreatorAdmin = false, auditMeta = {}) => {
    const { name, email, password, phone, role } = userData;

    if (!isCreatorAdmin && role !== ROLES.RESIDENT) {
      throw new AppError('Public registration is only allowed for Resident role', 400);
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      throw new AppError('Email address already registered', 400);
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role,
      isVerified: false,
    });

    if (role === ROLES.RESIDENT) {
      await ResidentProfile.create({
        user: user._id,
        assignmentStatus: 'PENDING',
        flatNumber: null,
        block: null,
        occupancyType: null,
      });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const hashedVerificationToken = hashToken(verificationToken);

    user.emailVerificationToken = hashedVerificationToken;
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await user.save();

    await logEvent({
      action: 'User Creation',
      user: user._id,
      ipAddress: auditMeta.ipAddress,
      userAgent: auditMeta.userAgent,
      status: 'Success',
      details: `User registered successfully. Role: ${role}. Created by ${isCreatorAdmin ? 'Admin' : 'Public'}`,
    });


    try {
      const emailHtml = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; padding: 40px 20px; color: #334155;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);">
            <div style="background-color: #4f46e5; padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">Welcome to Smart Society!</h1>
            </div>
            <div style="padding: 40px 30px;">
              <p style="font-size: 16px; line-height: 24px; margin-bottom: 20px;">Hi <strong>${name}</strong>,</p>
              <p style="font-size: 16px; line-height: 24px; margin-bottom: 20px;">We are thrilled to have you join our community. Your account has been successfully created with the role of <strong>${role}</strong>.</p>
              
              <div style="background-color: #f1f5f9; border-left: 4px solid #4f46e5; padding: 20px; margin: 30px 0; border-radius: 0 8px 8px 0;">
                <h3 style="margin-top: 0; margin-bottom: 15px; color: #1e293b; font-size: 18px;">Your Account Details:</h3>
                <ul style="list-style-type: none; padding: 0; margin: 0;">
                  <li style="margin-bottom: 10px; font-size: 15px;"><strong>Name:</strong> ${name}</li>
                  <li style="margin-bottom: 10px; font-size: 15px;"><strong>Email:</strong> ${email}</li>
                  <li style="font-size: 15px;"><strong>Role:</strong> ${role}</li>
                </ul>
              </div>
              
              <p style="font-size: 16px; line-height: 24px; margin-bottom: 30px;">To access your dashboard and connect with the community, please verify your email address by clicking the link below:</p>
              
              <div style="text-align: center;">
                <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email?email=${user.email}&token=${verificationToken}" style="display: inline-block; background-color: #4f46e5; color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-weight: 600; font-size: 16px; transition: background-color 0.3s ease;">Verify Email Address</a>
              </div>
            </div>
            <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="font-size: 14px; color: #64748b; margin: 0;">&copy; ${new Date().getFullYear()} Smart Society. All rights reserved.</p>
            </div>
          </div>
        </div>
      `;

      await sendEmail({
        email: user.email,
        subject: 'Welcome to Smart Society - Please Verify Your Email!',
        message: `Welcome to Smart Society, ${name}! Please verify your email by clicking the link in the HTML email.`,
        html: emailHtml,
      });
    } catch (err) {
      console.error('Failed to send welcome email:', err.message);
    }

    return user;
  },


  loginUser: async (email, password, auditMeta = {}) => {
    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.isVerified) {
      throw new AppError('Please verify your email address before logging in.', 403);
    }

    if (user.isLocked()) {
      const lockRemainingMinutes = Math.ceil((user.lockUntil - Date.now()) / 60000);

            await logEvent({
        action: 'Failed Login Attempt',
        user: user._id,
        ipAddress: auditMeta.ipAddress,
        userAgent: auditMeta.userAgent,
        status: 'Failure',
        details: 'Attempted login while account locked.',
      });

      throw new AppError(`Account is temporarily locked due to multiple failed login attempts. Try again in ${lockRemainingMinutes} minute(s).`, 403);
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      user.failedLoginAttempts += 1;
      let isLockedNow = false;

      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); 
        isLockedNow = true;
      }
      await user.save();

      await logEvent({
        action: 'Failed Login Attempt',
        user: user._id,
        ipAddress: auditMeta.ipAddress,
        userAgent: auditMeta.userAgent,
        status: 'Failure',
        details: `Invalid password. Attempt #${user.failedLoginAttempts}.${isLockedNow ? ' Account locked for 15 minutes.' : ''}`,
      });

      throw new AppError('Invalid email or password', 401);
    }


    if (user.status !== 'Approved' && process.env.NODE_ENV !== 'development') {
      await logEvent({
        action: 'Failed Login Attempt',
        user: user._id,
        ipAddress: auditMeta.ipAddress,
        userAgent: auditMeta.userAgent,
        status: 'Failure',
        details: `Attempted login while status is ${user.status}`,
      });
      throw new AppError(`Your account is not active. Status: ${user.status}`, 403);
    }

    await user.resetFailedAttempts();

    const tokenData = generateRefreshTokenData();

    user.refreshTokens.push({
      token: tokenData.hashedToken,
      expiresAt: tokenData.expiresAt,
      family: tokenData.family,
    });

    if (user.refreshTokens.length > 20) {
      user.refreshTokens.shift();
    }

    await user.save();

    await logEvent({
      action: 'Login',
      user: user._id,
      ipAddress: auditMeta.ipAddress,
      userAgent: auditMeta.userAgent,
      status: 'Success',
      details: 'User logged in successfully.',
    });

    const accessToken = generateAccessToken(user);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        status: user.status,
      },
      accessToken,
      refreshToken: tokenData.plainToken,
    };
  },

  rotateTokens: async (plainRefreshToken, auditMeta = {}) => {
    const hashedInputToken = hashToken(plainRefreshToken);

    const user = await User.findOne({
      'refreshTokens.token': hashedInputToken,
    });

    if (!user) {
      throw new AppError('Invalid or expired refresh token', 403);
    }

    const tokenObj = user.refreshTokens.find((rt) => rt.token === hashedInputToken);

    if (tokenObj.used) {
      user.refreshTokens = [];
      await user.save();

      await logEvent({
        action: 'Failed Login Attempt',
        user: user._id,
        ipAddress: auditMeta.ipAddress,
        userAgent: auditMeta.userAgent,
        status: 'Failure',
        details: 'Refresh token reuse detected. Revoking all sessions.',
      });

      throw new AppError('Security breach: session revoked. Please login again.', 403);
    }

    if (tokenObj.expiresAt < Date.now()) {
      user.refreshTokens = user.refreshTokens.filter((rt) => rt.token !== hashedInputToken);
      await user.save();
      throw new AppError('Session expired. Please login again.', 403);
    }

    tokenObj.used = true;

    const tokenData = generateRefreshTokenData(tokenObj.family);
    user.refreshTokens.push({
      token: tokenData.hashedToken,
      expiresAt: tokenData.expiresAt,
      family: tokenData.family,
    });

    await user.save();

    const accessToken = generateAccessToken(user);

    return {
      accessToken,
      refreshToken: tokenData.plainToken,
    };
  },

  logoutSession: async (plainRefreshToken, auditMeta = {}) => {
    if (!plainRefreshToken) return;

    const hashedInputToken = hashToken(plainRefreshToken);
    const user = await User.findOne({ 'refreshTokens.token': hashedInputToken });

    if (user) {
      const tokenObj = user.refreshTokens.find((rt) => rt.token === hashedInputToken);
      if (tokenObj) {
        user.refreshTokens = user.refreshTokens.filter(
          (rt) => rt.family !== tokenObj.family
        );
        await user.save();

        await logEvent({
          action: 'Logout',
          user: user._id,
          ipAddress: auditMeta.ipAddress,
          userAgent: auditMeta.userAgent,
          status: 'Success',
          details: 'Single device logout complete.',
        });
      }
    }
  },

  logoutAllSessions: async (userId, auditMeta = {}) => {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    user.refreshTokens = [];
    await user.save();

    await logEvent({
      action: 'Logout',
      user: user._id,
      ipAddress: auditMeta.ipAddress,
      userAgent: auditMeta.userAgent,
      status: 'Success',
      details: 'All devices logged out successfully.',
    });
  },

  verifyEmail: async (email, token, auditMeta = {}) => {
    const hashedToken = hashToken(token);

    const user = await User.findOne({
      email,
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      throw new AppError('Invalid or expired verification token. Please register again or request a new link.', 400);
    }

    user.isVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    await logEvent({
      action: 'Email Verification',
      user: user._id,
      ipAddress: auditMeta.ipAddress,
      userAgent: auditMeta.userAgent,
      status: 'Success',
      details: 'User email verified successfully',
    });
  },

  forgotPassword: async (email, auditMeta = {}) => {
    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError('No account found with this email address. Please check and try again.', 404);
    }

    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedResetToken = hashToken(resetToken);

    user.passwordResetToken = hashedResetToken;
    user.passwordResetExpires = new Date(Date.now() + 2 * 60 * 1000); 
    user.otpVerifiedToken = null;
    user.otpVerifiedExpires = null;
    await user.save();

    const message = `You requested a password reset. Your OTP (One Time Password) is:\n\n${resetToken}\n\nThis OTP is valid for 2 minutes.`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset OTP',
        message,
        html: `<div style="font-family: sans-serif; padding: 20px; color: #1e293b; max-width: 480px;">
          <h3 style="margin-bottom: 8px;">Password Reset Request</h3>
          <p>Please use the following One-Time Password (OTP) to reset your account password:</p>
          <div style="font-size: 32px; font-weight: 800; color: #4f46e5; letter-spacing: 8px; padding: 16px 24px; background-color: #f1f5f9; border-radius: 12px; width: fit-content; margin: 16px 0;">
            ${resetToken}
          </div>
          <p style="color: #ef4444; font-weight: 600;">⚠️ This OTP expires in <strong>2 minutes</strong>.</p>
          <p style="color: #64748b; font-size: 13px;">If you did not request a password reset, please ignore this email.</p>
        </div>`,
      });
    } catch (err) {
      user.passwordResetToken = null;
      user.passwordResetExpires = null;
      await user.save();
      throw new AppError('Failed to send reset email. Try again later.', 500);
    }
  },

  verifyOtp: async (email, plainOtp, auditMeta = {}) => {
    const hashedOtp = hashToken(plainOtp);

    const user = await User.findOne({ email });

    if (!user) {
      throw new AppError('No account found with this email address', 404);
    }

    if (!user.passwordResetToken || !user.passwordResetExpires) {
      throw new AppError('No OTP was requested for this account. Please request a new OTP.', 400);
    }

    if (user.passwordResetExpires < Date.now()) {
      user.passwordResetToken = null;
      user.passwordResetExpires = null;
      await user.save();
      throw new AppError('OTP has expired. Please request a new one.', 400);
    }

    if (user.passwordResetToken !== hashedOtp) {
      throw new AppError('Incorrect OTP. Please check and try again.', 400);
    }

    const verifiedToken = crypto.randomBytes(32).toString('hex');
    const hashedVerifiedToken = hashToken(verifiedToken);

    user.otpVerifiedToken = hashedVerifiedToken;
    user.otpVerifiedExpires = new Date(Date.now() + 5 * 60 * 1000); 
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    await user.save();

    await logEvent({
      action: 'Password Reset',
      user: user._id,
      ipAddress: auditMeta.ipAddress,
      userAgent: auditMeta.userAgent,
      status: 'Success',
      details: 'OTP verified successfully. Verified token issued.',
    });

    return verifiedToken;
  },

  resetPassword: async (verifiedToken, newPassword, auditMeta = {}) => {
    const hashedVerifiedToken = hashToken(verifiedToken);

    const user = await User.findOne({
      otpVerifiedToken: hashedVerifiedToken,
      otpVerifiedExpires: { $gt: Date.now() },
    });

    if (!user) {
      throw new AppError('Session expired or invalid. Please verify your OTP again.', 400);
    }

    user.password = newPassword;
    user.otpVerifiedToken = null;
    user.otpVerifiedExpires = null;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;

    user.refreshTokens = [];

    await user.save();

    await logEvent({
      action: 'Password Reset',
      user: user._id,
      ipAddress: auditMeta.ipAddress,
      userAgent: auditMeta.userAgent,
      status: 'Success',
      details: 'Password reset completed. All sessions revoked.',
    });
  },

  changePassword: async (userId, currentPassword, newPassword, auditMeta = {}) => {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      throw new AppError('Incorrect current password', 400);
    }

    user.password = newPassword;
    user.refreshTokens = [];
    await user.save();

    await logEvent({
      action: 'Password Change',
      user: user._id,
      ipAddress: auditMeta.ipAddress,
      userAgent: auditMeta.userAgent,
      status: 'Success',
      details: 'Password changed successfully. All sessions revoked.',
    });
  },

  updateProfile: async (userId, updateData, auditMeta = {}) => {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (updateData.name) user.name = updateData.name;
    if (updateData.phone) user.phone = updateData.phone;

        await user.save();

    await logEvent({
      action: 'Profile Update',
      user: user._id,
      ipAddress: auditMeta.ipAddress,
      userAgent: auditMeta.userAgent,
      status: 'Success',
      details: 'User profile updated successfully.',
    });

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isVerified: user.isVerified,
      status: user.status,
    };
  },
};
