import { sendEmailSafe } from './sendEmail';
import {
  buildGoogleAccountReminderEmail,
  buildPasswordResetEmail,
} from './templates';

export async function sendPasswordResetEmail(params: {
  to: string;
  customerName: string;
  resetUrl: string;
  expiresInMinutes: number;
}) {
  const template = buildPasswordResetEmail({
    customerName: params.customerName,
    resetUrl: params.resetUrl,
    expiresInMinutes: params.expiresInMinutes,
  });

  return sendEmailSafe({
    to: params.to,
    subject: template.subject,
    html: template.html,
  });
}

export async function sendGoogleAccountReminderEmail(params: {
  to: string;
  customerName: string;
}) {
  const template = buildGoogleAccountReminderEmail({
    customerName: params.customerName,
  });

  return sendEmailSafe({
    to: params.to,
    subject: template.subject,
    html: template.html,
  });
}
