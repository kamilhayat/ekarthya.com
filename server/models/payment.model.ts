import { Schema, model, models, Document, Model, Types } from 'mongoose';

export type PaymentMethod = 'online' | 'cod';
export type PaymentGateway = 'razorpay' | 'cash';
export type PaymentStatus = 'paid' | 'pending' | 'failed' | 'refunded';

export interface IPayment extends Document {
  order: Types.ObjectId;
  user: Types.ObjectId;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  paymentGateway: PaymentGateway;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  failureReason?: string;
  adminNotes?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    orderNumber: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerEmail: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
    customerPhone: {
      type: String,
      default: '',
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
      trim: true,
    },
    paymentMethod: {
      type: String,
      enum: ['online', 'cod'],
      required: true,
      index: true,
    },
    paymentGateway: {
      type: String,
      enum: ['razorpay', 'cash'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['paid', 'pending', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    razorpayOrderId: {
      type: String,
      default: '',
      trim: true,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      default: '',
      trim: true,
      index: true,
    },
    razorpaySignature: {
      type: String,
      default: '',
      trim: true,
    },
    failureReason: {
      type: String,
      default: '',
      trim: true,
    },
    adminNotes: {
      type: String,
      default: '',
      trim: true,
    },
    paidAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

// Compound indexes for fast admin querying
PaymentSchema.index({ paymentStatus: 1, paymentMethod: 1, createdAt: -1 });

const Payment =
  (models?.Payment as Model<IPayment>) ||
  model<IPayment>('Payment', PaymentSchema);

export default Payment;
