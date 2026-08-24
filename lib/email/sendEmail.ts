import nodemailer from 'nodemailer';
import { SITE_CONFIG } from '@/constants/site-config';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

let cachedTransporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
      },
      pool: true,
      maxConnections: 3,
      maxMessages: 100,
      connectionTimeout: 10000,
      greetingTimeout: 7000,
      socketTimeout: 15000,
    });
  }
  return cachedTransporter;
}

function getFromAddress() {
  return (
    process.env.SMTP_FROM ||
    `${SITE_CONFIG.siteName} <${process.env.SMTP_USER || SITE_CONFIG.contact.email}>`
  );
}

export async function sendEmail({ to, subject, html }: SendEmailOptions) {
  if (!to || !to.includes('@')) {
    console.warn('[Email] Skipping email send - invalid recipient address:', to);
    return;
  }

  const transporter = getTransporter();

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
    console.log(`[Email] Successfully sent email "${options.subject}" to ${options.to}`);
    return { sent: true as const };
  } catch (error) {
    console.error(`[Email] Failed to send email to ${options.to}:`, error);
    return { sent: false as const, error };
  }
}
