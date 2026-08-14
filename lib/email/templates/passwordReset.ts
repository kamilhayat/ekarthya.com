import { SITE_CONFIG } from '@/constants/site-config';
import { renderEmailLayout } from './layout';

export interface PasswordResetEmailData {
  customerName: string;
  resetUrl: string;
  expiresInMinutes: number;
}

export function buildPasswordResetEmail(data: PasswordResetEmailData) {
  const bodyHtml = `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#374151;">
      Hi ${data.customerName},
    </p>
    <p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#374151;">
      We received a request to reset your ${SITE_CONFIG.siteName} account password. Click the button below to choose a new password.
    </p>

    <a href="${data.resetUrl}" style="display:inline-block;background:#0F382C;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:12px 20px;border-radius:12px;margin-bottom:20px;">
      Reset Password
    </a>

    <p style="margin:0 0 12px;font-size:13px;line-height:1.7;color:#6b7280;">
      This link expires in ${data.expiresInMinutes} minutes. If you did not request a password reset, you can safely ignore this email.
    </p>

    <p style="margin:0;font-size:12px;line-height:1.6;color:#9ca3af;word-break:break-all;">
      Button not working? Copy and paste this link into your browser:<br />
      ${data.resetUrl}
    </p>`;

  return {
    subject: `Reset your ${SITE_CONFIG.siteName} password`,
    html: renderEmailLayout({
      previewText: `Reset your ${SITE_CONFIG.siteName} password.`,
      title: 'Reset your password',
      bodyHtml,
    }),
  };
}

export interface GoogleAccountReminderEmailData {
  customerName: string;
}

export function buildGoogleAccountReminderEmail(
  data: GoogleAccountReminderEmailData,
) {
  const bodyHtml = `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#374151;">
      Hi ${data.customerName},
    </p>
    <p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#374151;">
      We received a password reset request for your ${SITE_CONFIG.siteName} account, but this email is linked to Google sign-in. Please use the <strong>Continue with Google</strong> option on the sign-in page instead.
    </p>

    <a href="${SITE_CONFIG.domainUrl}/sign-in" style="display:inline-block;background:#D9777F;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:12px 20px;border-radius:12px;">
      Go to Sign In
    </a>`;

  return {
    subject: `Sign in with Google · ${SITE_CONFIG.siteName}`,
    html: renderEmailLayout({
      previewText: `Your ${SITE_CONFIG.siteName} account uses Google sign-in.`,
      title: 'Use Google to sign in',
      bodyHtml,
    }),
  };
}
