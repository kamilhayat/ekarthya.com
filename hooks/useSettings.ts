import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getStoreSettings, updateStoreSettings } from '@/server/actions';
import { QUERY_KEYS } from '@/providers/queryKeys';
import { StoreSettingsFormData } from '@/server/schemas';

export interface StoreSettingsRecord {
  _id: string;
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  currencySymbol: string;
  freeShippingMinAmount: number;
  standardShippingFee: number;
  announcementText?: string;
  isAnnouncementActive: boolean;
  maintenanceMode: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export function useStoreSettings() {
  return useQuery<StoreSettingsRecord>({
    queryKey: QUERY_KEYS.storeSettings(),
    queryFn: async (): Promise<StoreSettingsRecord> => {
      const res = await getStoreSettings();
      return res as unknown as StoreSettingsRecord;
    },
  });
}

export function useUpdateStoreSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settingsData: StoreSettingsFormData) => {
      return await updateStoreSettings(settingsData);
    },
    onSuccess: () => {
      toast.success('Store settings updated successfully');
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.storeSettings() });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update store settings');
    },
  });
}
