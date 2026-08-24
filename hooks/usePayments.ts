'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAdminPayments,
  updateAdminPaymentStatus,
  PaymentRecord,
  PaymentKPIs,
  AdminPaymentsResponse,
} from '@/server/actions/payment.action';
import { PaymentStatus } from '@/server/models/payment.model';
import { toast } from 'sonner';

export type { PaymentRecord, PaymentKPIs, AdminPaymentsResponse };

export function useAdminPayments(filters?: {
  search?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  dateRange?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ['admin-payments', filters],
    queryFn: async () => {
      const res = await getAdminPayments(filters);
      return res;
    },
  });
}

export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      paymentId,
      status,
      adminNotes,
    }: {
      paymentId: string;
      status: PaymentStatus;
      adminNotes?: string;
    }) => {
      return updateAdminPaymentStatus(paymentId, status, adminNotes);
    },
    onSuccess: (res) => {
      if (res?.success) {
        toast.success(res.message || 'Payment status updated successfully');
        queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        queryClient.invalidateQueries({ queryKey: ['order'] });
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update payment status');
    },
  });
}
