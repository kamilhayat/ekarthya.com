import { SITE_CONFIG } from '@/constants/site-config';

interface EmailLayoutOptions {
  previewText: string;
  title: string;
  bodyHtml: string;
}

export function renderEmailLayout({
  previewText,
  title,
  bodyHtml,
}: EmailLayoutOptions): string {
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FAF7F2;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
    <span style="display:none!important;visibility:hidden;opacity:0;height:0;width:0;">${previewText}</span>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F2;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #f3e8e8;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="background:linear-gradient(135deg,#0F382C,#1a5244);padding:28px 32px;">
                <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#D4AF37;font-weight:700;">${SITE_CONFIG.siteName}</p>
                <h1 style="margin:0;font-size:24px;line-height:1.3;color:#ffffff;font-family:Georgia,'Times New Roman',serif;">${title}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px 28px;border-top:1px solid #f3f4f6;background:#FFF8F9;">
                <p style="margin:0 0 8px;font-size:12px;color:#6b7280;line-height:1.6;">
                  Need help? Reply to this email or contact us at
                  <a href="mailto:${SITE_CONFIG.contact.email}" style="color:#0F382C;font-weight:700;text-decoration:none;">${SITE_CONFIG.contact.email}</a>
                </p>
                <p style="margin:0;font-size:11px;color:#9ca3af;">© ${year} ${SITE_CONFIG.siteName}. All rights reserved.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
