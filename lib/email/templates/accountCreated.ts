import { SITE_CONFIG } from '@/constants/site-config';
import { renderEmailLayout } from './layout';

export interface AccountCreatedEmailData {
  customerName: string;
  email: string;
  temporaryPassword: string;
  orderNumber?: string;
}

export function buildAccountCreatedEmail(data: AccountCreatedEmailData) {
  const bodyHtml = `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#374151;">
      Hi ${data.customerName},
    </p>
    <p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#374151;">
      We created an ${SITE_CONFIG.siteName} account for you while placing your order${data.orderNumber ? ` <strong>${data.orderNumber}</strong>` : ''}. You can now track orders, save addresses, and manage your profile anytime.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 24px;background:#FFF8F9;border:1px solid #f9d9de;border-radius:16px;">
      <tr>
        <td style="padding:20px;">
          <p style="margin:0 0 10px;font-size:13px;font-weight:700;color:#0F382C;">Your login details</p>
          <p style="margin:0 0 6px;font-size:14px;color:#374151;"><strong>Email:</strong> ${data.email}</p>
          <p style="margin:0;font-size:14px;color:#374151;"><strong>Temporary password:</strong> ${data.temporaryPassword}</p>
        </td>
      </tr>
    </table>

    <p style="margin:0 0 20px;font-size:14px;line-height:1.7;color:#6b7280;">
      For your security, please change this password after your first sign-in from your profile page.
    </p>

    <a href="${SITE_CONFIG.domainUrl}/sign-in" style="display:inline-block;background:#D9777F;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:12px 20px;border-radius:12px;">
      Sign In to Your Account
    </a>`;

  return {
    subject: `Welcome to ${SITE_CONFIG.siteName} — your account is ready`,
    html: renderEmailLayout({
      previewText: `Your ${SITE_CONFIG.siteName} account has been created.`,
      title: 'Welcome to Ekarthya',
      bodyHtml,
    }),
  };
}
