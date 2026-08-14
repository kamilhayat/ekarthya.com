import { sendEmailSafe } from './sendEmail';
import {
  buildAccountCreatedEmail,
  buildOrderPlacedEmail,
  OrderPlacedEmailData,
} from './templates';

export async function sendOrderPlacedEmail(
  to: string,
  data: OrderPlacedEmailData,
) {
  const template = buildOrderPlacedEmail(data);
  return sendEmailSafe({
    to,
    subject: template.subject,
    html: template.html,
  });
}

export async function sendAccountCreatedEmail(params: {
  to: string;
  customerName: string;
  email: string;
  temporaryPassword: string;
  orderNumber?: string;
}) {
  const template = buildAccountCreatedEmail({
    customerName: params.customerName,
    email: params.email,
    temporaryPassword: params.temporaryPassword,
    orderNumber: params.orderNumber,
  });

  return sendEmailSafe({
    to: params.to,
    subject: template.subject,
    html: template.html,
  });
}
