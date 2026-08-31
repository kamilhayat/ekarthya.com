import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createOrder,
  guestCheckout,
  initiateRazorpayPayment,
  verifyAndCreateOnlineOrder,
  verifyAndGuestCheckoutOnlineOrder,
  getUserOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  hasUserPurchasedProduct,
  createAdminManualOrder,
  OrderFilterParams,
} from '@/server/actions/order.action';
import {
  CreateOrderData,
  GuestCheckoutData,
  VerifyOnlinePaymentData,
  VerifyGuestOnlinePaymentData,
  CreateAdminManualOrderData,
} from '@/server/schemas/order.schema';
import { OrderStatus } from '@/server/models/order.model';
import { QUERY_KEYS } from '@/providers/queryKeys';
import { toast } from 'sonner';
import { PaginatedResponse } from '@/types/pagination';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customer?: {
    id: string;
    name: string;
    email: string;
  };
  items: {
    id: string;
    productId: string;
    name: string;
    price: number;
    image: string;
    giftNote: string;
    quantity: number;
  }[];
  shippingAddress: {
    label: string;
    name: string;
    phone: string;
    email?: string;
    address: string;
    pincode?: string;
    state?: string;
  };
  subtotal: number;
  discountAmount: number;
  discountCode: string;
  shippingFee: number;
  giftWrap?: boolean;
  giftWrapFee?: number;
  customNote?: string;
  totalAmount: number;
  deliveryDate: string;
  paymentMethod: 'cod' | 'online';
  paymentStatus: 'pending' | 'paid' | 'failed';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export function useAdminOrders(filters?: OrderFilterParams) {
  return useQuery<PaginatedResponse<OrderRecord>>({
    queryKey: QUERY_KEYS.orders(filters),
    queryFn: async () => getAllOrders(filters),
  });
}

export function useUserOrders() {
  return useQuery<OrderRecord[]>({
    queryKey: QUERY_KEYS.userOrders(),
    queryFn: async () => {
      const res = await getUserOrders();
      return res?.data || [];
    },
  });
}

export function useOrder(orderId: string) {
  return useQuery<OrderRecord>({
    queryKey: QUERY_KEYS.orderById(orderId),
    queryFn: async () => {
      const res = await getOrderById(orderId);
      return res?.data as OrderRecord;
    },
    enabled: Boolean(orderId),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateOrderData) => createOrder(data),
    onSuccess: (res) => {
      if (res?.success) {
        toast.success(`Order ${res.data?.orderNumber} placed successfully!`);
        queryClient.invalidateQueries({ queryKey: ['orders'] });
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to place order');
    },
  });
}

export function useGuestCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: GuestCheckoutData) => guestCheckout(data),
    onSuccess: (res) => {
      if (res?.success) {
        toast.success(`Order ${res.data?.order.orderNumber} placed successfully!`);
        queryClient.invalidateQueries({ queryKey: ['orders'] });
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to place order');
    },
  });
}

export function useInitiateRazorpayPayment() {
  return useMutation({
    mutationFn: async (data: CreateOrderData) => initiateRazorpayPayment(data),
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to initiate payment gateway');
    },
  });
}

export function useVerifyAndCreateOnlineOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: VerifyOnlinePaymentData) =>
      verifyAndCreateOnlineOrder(data),
    onSuccess: (res) => {
      if (res?.success) {
        toast.success(`Order ${res.data?.orderNumber} placed & paid successfully!`);
        queryClient.invalidateQueries({ queryKey: ['orders'] });
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Payment verification failed');
    },
  });
}

export function useVerifyAndGuestOnlineOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: VerifyGuestOnlinePaymentData) =>
      verifyAndGuestCheckoutOnlineOrder(data),
    onSuccess: (res) => {
      if (res?.success) {
        toast.success(`Order ${res.data?.order.orderNumber} placed & paid successfully!`);
        queryClient.invalidateQueries({ queryKey: ['orders'] });
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Payment verification failed');
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: OrderStatus;
    }) => updateOrderStatus(id, status),
    onSuccess: (res) => {
      if (res?.success) {
        toast.success(`Order ${res.data?.orderNumber} updated to "${res.data?.status}"`);
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        if (res.data?.id) {
          queryClient.invalidateQueries({
            queryKey: QUERY_KEYS.orderById(res.data.id),
          });
        }
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update order');
    },
  });
}

export function useDeleteOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => deleteOrder(orderId),
    onSuccess: (res) => {
      if (res?.success) {
        toast.success(res.message || 'Order deleted successfully');
        queryClient.invalidateQueries({ queryKey: ['orders'] });
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to delete order');
    },
  });
}

export function useHasPurchasedProduct(productId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.purchasedProduct(productId),
    queryFn: async () => {
      const res = await hasUserPurchasedProduct(productId);
      return res?.purchased ?? false;
    },
    enabled: Boolean(productId),
  });
}

export function useCreateAdminManualOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAdminManualOrderData) =>
      createAdminManualOrder(data),
    onSuccess: (res) => {
      if (res?.success) {
        toast.success(`Manual Order #${res.data?.orderNumber} created successfully!`);
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        queryClient.invalidateQueries({ queryKey: ['reviews'] });
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to create manual order');
    },
  });
}


