'use client';

import { useState, useCallback } from 'react';
import { signIn } from 'next-auth/react';
import { toast } from 'sonner';
import {
  useInitiateRazorpayPayment,
  useVerifyAndCreateOnlineOrder,
  useVerifyAndGuestOnlineOrder,
} from '@/hooks/useOrders';
import { loadRazorpayScript, RazorpayResponse } from '@/lib/loadRazorpay';
import {
  CreateOrderData,
  GuestCheckoutData,
} from '@/server/schemas/order.schema';

export interface UseRazorpayCheckoutProps {
  onSuccess?: (data: { orderNumber: string; order: any; isGuest: boolean }) => void;
  onError?: (error: Error | any) => void;
  onDismiss?: () => void;
}

export function useRazorpayCheckout(props: UseRazorpayCheckoutProps = {}) {
  const { onSuccess, onError, onDismiss } = props;
  const [isProcessing, setIsProcessing] = useState(false);

  const initiatePaymentMutation = useInitiateRazorpayPayment();
  const verifyUserOrderMutation = useVerifyAndCreateOnlineOrder();
  const verifyGuestOrderMutation = useVerifyAndGuestOnlineOrder();

  const processPayment = useCallback(
    async (orderData: CreateOrderData | GuestCheckoutData, isGuest: boolean = false) => {
      setIsProcessing(true);

      try {
        // 1. Ensure Razorpay checkout script is loaded
        const isScriptLoaded = await loadRazorpayScript();
        if (!isScriptLoaded) {
          throw new Error(
            'Failed to load Razorpay payment gateway. Please check your internet connection.',
          );
        }

        // 2. Initiate order on server
        const initResult = await initiatePaymentMutation.mutateAsync({
          ...orderData,
          paymentMethod: 'online',
        });

        if (!initResult?.success || !initResult?.data) {
          throw new Error('Failed to initialize payment gateway with server.');
        }

        const { orderId, amount, currency, keyId } = initResult.data;

        if (!window.Razorpay) {
          throw new Error('Razorpay SDK is not available on window.');
        }

        // 3. Configure Razorpay modal options
        const rzpOptions = {
          key: keyId || '',
          amount,
          currency: currency || 'INR',
          name: 'Ekarthya',
          description: 'Payment for order',
          image: '/logo.png',
          order_id: orderId,
          prefill: {
            name: orderData.shippingAddress.name || '',
            email: orderData.shippingAddress.email || '',
            contact: orderData.shippingAddress.phone || '',
          },
          theme: {
            color: '#0F382C',
          },
          modal: {
            ondismiss: () => {
              setIsProcessing(false);
              toast.info('Payment was cancelled');
              onDismiss?.();
            },
          },
          handler: async (response: RazorpayResponse) => {
            try {
              if (isGuest) {
                const guestData = orderData as GuestCheckoutData;
                const verifyResult = await verifyGuestOrderMutation.mutateAsync({
                  ...guestData,
                  paymentMethod: 'online',
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                });

                if (verifyResult?.data?.credentials) {
                  await signIn('credentials', {
                    email: verifyResult.data.credentials.email,
                    password: verifyResult.data.credentials.password,
                    redirect: false,
                  });
                }

                const placedOrder = verifyResult?.data?.order;
                onSuccess?.({
                  orderNumber: placedOrder?.orderNumber || 'Confirmed',
                  order: placedOrder,
                  isGuest: true,
                });
              } else {
                const userData = orderData as CreateOrderData;
                const verifyResult = await verifyUserOrderMutation.mutateAsync({
                  ...userData,
                  paymentMethod: 'online',
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                });

                const placedOrder = verifyResult?.data;
                onSuccess?.({
                  orderNumber: placedOrder?.orderNumber || 'Confirmed',
                  order: placedOrder,
                  isGuest: false,
                });
              }
            } catch (err: any) {
              toast.error(err.message || 'Payment verification failed');
              onError?.(err);
            } finally {
              setIsProcessing(false);
            }
          },
        };

        const razorpayInstance = new window.Razorpay(rzpOptions);
        razorpayInstance.open();
      } catch (err: any) {
        setIsProcessing(false);
        toast.error(err.message || 'Failed to process payment');
        onError?.(err);
      }
    },
    [
      initiatePaymentMutation,
      verifyUserOrderMutation,
      verifyGuestOrderMutation,
      onSuccess,
      onError,
      onDismiss,
    ],
  );

  return {
    processPayment,
    isProcessing:
      isProcessing ||
      initiatePaymentMutation.isPending ||
      verifyUserOrderMutation.isPending ||
      verifyGuestOrderMutation.isPending,
  };
}
