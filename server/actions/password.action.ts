'use server';

import { createHash, randomBytes } from 'crypto';
import connectToDatabase from '@/server/mongoose';
import User from '@/server/models/user.model';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from '@/server/schemas/password.schema';
import {
  handleServerError,
  AppError,
  StatusCodes,
} from '@/lib/actionHelpers';
import {
  sendGoogleAccountReminderEmail,
  sendPasswordResetEmail,
} from '@/lib/email/authEmails';
import bcrypt from 'bcryptjs';

const RESET_TOKEN_EXPIRY_MINUTES = 60;

function hashResetToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

import { SITE_CONFIG } from '@/constants/site-config';

function getAppBaseUrl() {
  return (
    process.env.AUTH_URL ||
    process.env.NEXTAUTH_URL ||
    (process.env.NODE_ENV === 'production' ? SITE_CONFIG.domainUrl : 'http://localhost:3000')
  ).replace(/\/$/, '');
}

export async function requestPasswordReset(email: string) {
  try {
    const { email: validatedEmail } = forgotPasswordSchema.parse({ email });
    const emailLower = validatedEmail.toLowerCase().trim();

    await connectToDatabase();

    const user = await User.findOne({ email: emailLower }).select(
      '+password +passwordResetToken +passwordResetExpires',
    );

    if (!user) {
      return {
        success: true,
        message:
          'If an account exists with this email, password reset instructions have been sent.',
      };
    }

    if (!user.password) {
      await sendGoogleAccountReminderEmail({
        to: emailLower,
        customerName: user.name,
      });

      return {
        success: true,
        message:
          'If an account exists with this email, password reset instructions have been sent.',
      };
    }

    const rawToken = randomBytes(32).toString('hex');
    const hashedToken = hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_MINUTES * 60 * 1000);

    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = expiresAt;
    await user.save();

    const resetUrl = `${getAppBaseUrl()}/reset-password?token=${rawToken}`;

    await sendPasswordResetEmail({
      to: emailLower,
      customerName: user.name,
      resetUrl,
      expiresInMinutes: RESET_TOKEN_EXPIRY_MINUTES,
    });

    return {
      success: true,
      message:
        'If an account exists with this email, password reset instructions have been sent.',
    };
  } catch (error) {
    handleServerError(error, 'Failed to process password reset request');
  }
}

export async function resetPassword(data: {
  token: string;
  password: string;
  confirmPassword: string;
}) {
  try {
    const parsed = resetPasswordSchema.parse(data);
    const hashedToken = hashResetToken(parsed.token);

    await connectToDatabase();

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() },
    }).select('+password +passwordResetToken +passwordResetExpires');

    if (!user) {
      throw new AppError(
        'This password reset link is invalid or has expired. Please request a new one.',
        StatusCodes.BAD_REQUEST,
      );
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(parsed.password, salt);

    user.password = hashedPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return {
      success: true,
      message: 'Password reset successfully. You can now sign in with your new password.',
    };
  } catch (error) {
    handleServerError(error, 'Failed to reset password');
  }
}

export async function validatePasswordResetToken(token: string) {
  try {
    if (!token?.trim()) {
      return { valid: false };
    }

    await connectToDatabase();

    const hashedToken = hashResetToken(token.trim());
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() },
    }).select('_id');

    return { valid: Boolean(user) };
  } catch {
    return { valid: false };
  }
}
