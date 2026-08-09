import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUserWishlist, toggleWishlistItem } from '@/server/actions/wishlist.action';
import { QUERY_KEYS } from '@/providers/queryKeys';

export function useWishlist() {
  return useQuery({
    queryKey: QUERY_KEYS.wishlist(),
    queryFn: async () => {
      const res = await getUserWishlist();
      return res?.data || [];
    },
  });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      const res = await toggleWishlistItem(productId);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.wishlist() });
    },
  });
}
