import nodemailer from 'nodemailer';
import { SITE_CONFIG } from '@/constants/site-config';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

function getSmtpConfig() {
  return {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER || 'your-email@gmail.com',
      pass: process.env.SMTP_PASS || 'your-app-password',
    },
  };
}

function getFromAddress() {
  return (
    process.env.SMTP_FROM ||
    `${SITE_CONFIG.siteName} <${process.env.SMTP_USER || SITE_CONFIG.contact.email}>`
  );
}

export async function sendEmail({ to, subject, html }: SendEmailOptions) {
  const transporter = nodemailer.createTransport(getSmtpConfig());

  await transporter.sendMail({
    from: getFromAddress(),
    to,
    subject,
    html,
  });
}

export async function sendEmailSafe(options: SendEmailOptions) {
  try {
    await sendEmail(options);
    return { sent: true as const };
  } catch (error) {
    console.error('[Email] Failed to send email:', error);
    return { sent: false as const, error };
  }
}
