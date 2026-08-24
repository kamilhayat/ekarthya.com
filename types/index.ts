export interface NavLink {
  name: string;
  href: string;
  iconName?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  isBestseller?: boolean;
  image: string;
  description: string;
  includesCard: boolean;
  stock: number;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
  ribbon: string;
  giftNote?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  shippingAddress: string;
  deliveryDate: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount?: number;
  discountCode?: string;
  shippingFee?: number;
  giftWrap?: boolean;
  giftWrapFee?: number;
  totalAmount: number;
  paymentMethod: 'cod' | 'online';
  paymentStatus: 'pending' | 'paid' | 'failed';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  status:
    | 'Order Placed'
    | 'Arranging'
    | 'Quality Inspected'
    | 'Out for Delivery'
    | 'Delivered'
    | 'Cancelled';
  createdAt: string;
}

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  deliveryDate?: string;
}
