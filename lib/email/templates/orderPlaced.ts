import { SITE_CONFIG } from '@/constants/site-config';
import { renderEmailLayout } from './layout';

export interface OrderEmailItem {
  name: string;
  quantity: number;
  price: number;
  ribbon?: string;
}

export interface OrderPlacedEmailData {
  customerName: string;
  orderNumber: string;
  items: OrderEmailItem[];
  subtotal: number;
  discountAmount: number;
  discountCode?: string;
  shippingFee: number;
  totalAmount: number;
  deliveryDate?: string;
  paymentMethod: 'cod' | 'online';
  shippingAddress: {
    name: string;
    phone: string;
    address: string;
    pincode?: string;
    state?: string;
  };
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function renderOrderItems(items: OrderEmailItem[]): string {
  return items
    .map(
      (item) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
            <p style="margin:0;font-size:14px;font-weight:700;color:#111827;">${item.name}</p>
            <p style="margin:4px 0 0;font-size:12px;color:#6b7280;">Qty: ${item.quantity}${item.ribbon ? ` · Ribbon: ${item.ribbon}` : ''}</p>
          </td>
          <td align="right" style="padding:12px 0;border-bottom:1px solid #f3f4f6;font-size:14px;font-weight:700;color:#0F382C;white-space:nowrap;">
            ${formatCurrency(item.price * item.quantity)}
          </td>
        </tr>`,
    )
    .join('');
}

export function buildOrderPlacedEmail(data: OrderPlacedEmailData) {
  const paymentLabel =
    data.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment';

  const bodyHtml = `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#374151;">
      Hi ${data.customerName},
    </p>
    <p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#374151;">
      Thank you for shopping with ${SITE_CONFIG.siteName}! Your order has been placed successfully and our team will start preparing it soon.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 24px;background:#F4FAF7;border:1px solid #d1e7df;border-radius:16px;">
      <tr>
        <td style="padding:18px 20px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#0F382C;">Order Number</p>
          <p style="margin:0;font-size:20px;font-weight:800;color:#0F382C;">${data.orderNumber}</p>
        </td>
      </tr>
    </table>

    <h2 style="margin:0 0 12px;font-size:16px;color:#0F382C;">Order Summary</h2>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 20px;">
      ${renderOrderItems(data.items)}
      <tr>
        <td style="padding:10px 0;font-size:13px;color:#6b7280;">Subtotal</td>
        <td align="right" style="padding:10px 0;font-size:13px;color:#111827;">${formatCurrency(data.subtotal)}</td>
      </tr>
      ${
        data.discountAmount > 0
          ? `<tr>
        <td style="padding:10px 0;font-size:13px;color:#059669;">Discount${data.discountCode ? ` (${data.discountCode})` : ''}</td>
        <td align="right" style="padding:10px 0;font-size:13px;color:#059669;">-${formatCurrency(data.discountAmount)}</td>
      </tr>`
          : ''
      }
      <tr>
        <td style="padding:10px 0;font-size:13px;color:#6b7280;">Delivery Fee</td>
        <td align="right" style="padding:10px 0;font-size:13px;color:#111827;">${data.shippingFee === 0 ? 'FREE' : formatCurrency(data.shippingFee)}</td>
      </tr>
      <tr>
        <td style="padding:14px 0 0;font-size:15px;font-weight:800;color:#0F382C;border-top:1px solid #e5e7eb;">Total</td>
        <td align="right" style="padding:14px 0 0;font-size:15px;font-weight:800;color:#0F382C;border-top:1px solid #e5e7eb;">${formatCurrency(data.totalAmount)}</td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 20px;">
      <tr>
        <td style="width:50%;padding-right:8px;vertical-align:top;">
          <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#0F382C;">Delivery Address</p>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#4b5563;">
            ${data.shippingAddress.name}<br />
            ${data.shippingAddress.address}<br />
            ${data.shippingAddress.state || ''}${data.shippingAddress.pincode ? ` · ${data.shippingAddress.pincode}` : ''}<br />
            Phone: ${data.shippingAddress.phone}
          </p>
        </td>
        <td style="width:50%;padding-left:8px;vertical-align:top;">
          <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#0F382C;">Delivery Details</p>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#4b5563;">
            Payment: ${paymentLabel}<br />
            ${data.deliveryDate ? `Preferred date: ${data.deliveryDate}<br />` : ''}
            Track your order anytime from your account dashboard.
          </p>
        </td>
      </tr>
    </table>

    <a href="${SITE_CONFIG.domainUrl}/account/my-orders" style="display:inline-block;background:#0F382C;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:12px 20px;border-radius:12px;">
      View My Orders
    </a>`;

  return {
    subject: `Order placed successfully · ${data.orderNumber}`,
    html: renderEmailLayout({
      previewText: `Your ${SITE_CONFIG.siteName} order ${data.orderNumber} has been placed.`,
      title: 'Your order is confirmed',
      bodyHtml,
    }),
  };
}
