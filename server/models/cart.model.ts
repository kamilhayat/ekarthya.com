import { Schema, model, models, Document, Model, Types } from 'mongoose';

export interface ICartItem {
  product: Types.ObjectId;
  name: string;
  price: number;
  image: string;
  ribbon?: string;
  giftNote?: string;
  quantity: number;
}

export interface ICart extends Document {
  user: Types.ObjectId;
  items: ICartItem[];
  createdAt: Date;
  updatedAt: Date;
}

const CartItemSchema = new Schema<ICartItem>({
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
  quantity: { type: Number, required: true, default: 1 },
});

const CartSchema = new Schema<ICart>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [CartItemSchema],
  },
  {
    timestamps: true,
  },
);

const Cart = (models?.Cart as Model<ICart>) || model<ICart>('Cart', CartSchema);

export default Cart;
