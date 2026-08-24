import * as z from 'zod';

export const orderItemSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  name: z.string().min(1),
  price: z.number().min(0),
  image: z.string().optional().default(''),
  ribbon: z.string().optional().default('Blush Pink'),
  giftNote: z.string().optional().default(''),
  quantity: z.number().int().min(1),
});

export const shippingAddressSchema = z.object({
  label: z.string().min(1),
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().optional().default(''),
  address: z.string().min(1),
  pincode: z.string().optional().default(''),
  state: z.string().optional().default(''),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'Cart is empty'),
  shippingAddress: shippingAddressSchema,
  subtotal: z.number().min(0),
  discountAmount: z.number().min(0).default(0),
  discountCode: z.string().optional().default(''),
  shippingFee: z.number().min(0).default(0),
  giftWrap: z.boolean().optional().default(false),
  giftWrapFee: z.number().min(0).optional().default(0),
  customNote: z.string().max(500).optional().default(''),
  totalAmount: z.number().min(0),
  deliveryDate: z.string().optional().default(''),
  paymentMethod: z.enum(['cod', 'online']),
});

export type CreateOrderData = z.infer<typeof createOrderSchema>;

export const guestCheckoutSchema = createOrderSchema.extend({
  shippingAddress: shippingAddressSchema.extend({
    email: z.string().email('Please enter a valid email address'),
  }),
});

export type GuestCheckoutData = z.infer<typeof guestCheckoutSchema>;

export const verifyOnlinePaymentSchema = createOrderSchema.extend({
  paymentMethod: z.literal('online'),
  razorpayOrderId: z.string().min(1, 'Razorpay Order ID is required'),
  razorpayPaymentId: z.string().min(1, 'Razorpay Payment ID is required'),
  razorpaySignature: z.string().min(1, 'Razorpay Signature is required'),
});

export type VerifyOnlinePaymentData = z.infer<typeof verifyOnlinePaymentSchema>;

export const verifyGuestOnlinePaymentSchema = guestCheckoutSchema.extend({
  paymentMethod: z.literal('online'),
  razorpayOrderId: z.string().min(1, 'Razorpay Order ID is required'),
  razorpayPaymentId: z.string().min(1, 'Razorpay Payment ID is required'),
  razorpaySignature: z.string().min(1, 'Razorpay Signature is required'),
});

export type VerifyGuestOnlinePaymentData = z.infer<typeof verifyGuestOnlinePaymentSchema>;
