import { Schema, model, models, Document, Model, Types } from 'mongoose';

export type OrderStatus =
  | 'Order Placed'
  | 'Arranging'
  | 'Quality Inspected'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'cod' | 'online';

export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface IOrderItem {
  product: Types.ObjectId;
  name: string;
  price: number;
  image: string;
  ribbon?: string;
  giftNote?: string;
  quantity: number;
}

export interface IShippingAddress {
  label: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  pincode?: string;
  state?: string;
}

export interface IOrder extends Document {
  user: Types.ObjectId;
  orderNumber: string;
  items: IOrderItem[];
  shippingAddress: IShippingAddress;
  subtotal: number;
  discountAmount: number;
  discountCode?: string;
  shippingFee: number;
  giftWrap?: boolean;
  giftWrapFee?: number;
  customNote?: string;
  isSystemGenerated?: boolean;
  totalAmount: number;
  deliveryDate?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>({
  product: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  ribbon: { type: String, default: 'Blush Pink' },
  giftNote: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
});

const ShippingAddressSchema = new Schema<IShippingAddress>({
  label: { type: String, required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, default: '' },
  address: { type: String, required: true },
  pincode: { type: String, default: '' },
  state: { type: String, default: '' },
});

const OrderSchema = new Schema<IOrder>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    items: {
      type: [OrderItemSchema],
      validate: {
        validator: (items: IOrderItem[]) => items.length > 0,
        message: 'Order must contain at least one item',
      },
    },
    shippingAddress: {
      type: ShippingAddressSchema,
      required: true,
    },
    subtotal: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    discountCode: { type: String, default: '' },
    shippingFee: { type: Number, default: 0, min: 0 },
    giftWrap: { type: Boolean, default: false },
    giftWrapFee: { type: Number, default: 0, min: 0 },
    customNote: { type: String, default: '', maxlength: 500 },
    isSystemGenerated: { type: Boolean, default: false },
    totalAmount: { type: Number, required: true, min: 0 },
    deliveryDate: { type: String, default: '' },
    paymentMethod: {
      type: String,
      enum: ['cod', 'online'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
    razorpayOrderId: { type: String, default: '' },
    razorpayPaymentId: { type: String, default: '' },
    razorpaySignature: { type: String, default: '' },
    status: {
      type: String,
      enum: [
        'Order Placed',
        'Arranging',
        'Quality Inspected',
        'Out for Delivery',
        'Delivered',
        'Cancelled',
      ],
      default: 'Order Placed',
    },
  },
  { timestamps: true },
);

OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ 'items.product': 1, user: 1, status: 1 });

const Order =
  (models?.Order as Model<IOrder>) || model<IOrder>('Order', OrderSchema);

export default Order;
