import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { OrderItem, Product } from '@/types';
import { toast } from 'sonner';
import { getUserCart, syncUserCart } from '@/server/actions/cart.action';

interface CartState {
  cart: OrderItem[];
  isCartOpen: boolean;
  isToastOpen: boolean;
  lastAddedItem: OrderItem | null;
  fetchUserCart: () => Promise<void>;
  addToCart: (product: Product, ribbon?: string, giftNote?: string) => void;
  removeFromCart: (index: number) => void;
  updateQuantity: (index: number, delta: number) => void;
  clearCart: () => void;
  setIsCartOpen: (open: boolean) => void;
  setIsToastOpen: (open: boolean) => void;
  totalItems: () => number;
  totalAmount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: [],
      isCartOpen: false,
      isToastOpen: false,
      lastAddedItem: null,

      fetchUserCart: async () => {
        try {
          const res = await getUserCart();
          if (res?.data && res.data.length > 0) {
            set({ cart: res.data });
          }
        } catch {
          // Fallback to local persisted storage
        }
      },

      addToCart: (product: Product, ribbon = 'Blush Pink', giftNote = '') => {
        const currentCart = get().cart;
        const existingIndex = currentCart.findIndex(
          (item) => item.id === product.id && item.ribbon === ribbon,
        );

        let newItem: OrderItem;
        let updatedCart: OrderItem[];

        if (existingIndex > -1) {
          updatedCart = [...currentCart];
          updatedCart[existingIndex].quantity += 1;
          if (giftNote) updatedCart[existingIndex].giftNote = giftNote;
          newItem = updatedCart[existingIndex];
        } else {
          newItem = {
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            ribbon,
            giftNote,
            quantity: 1,
          };
          updatedCart = [...currentCart, newItem];
        }

        set({
          cart: updatedCart,
          isToastOpen: true,
          lastAddedItem: newItem,
        });

        toast.success(`${product.name} added to your bag!`);

        // DB sync (fire and forget / async)
        syncUserCart(updatedCart).catch(() => {});
      },

      removeFromCart: (index: number) => {
        const currentCart = get().cart;
        const itemToRemove = currentCart[index];
        const updatedCart = currentCart.filter((_, i) => i !== index);

        set({ cart: updatedCart });

        if (itemToRemove) {
          toast.info(`${itemToRemove.name} removed from bag`);
        }

        syncUserCart(updatedCart).catch(() => {});
      },

      updateQuantity: (index: number, delta: number) => {
        const currentCart = get().cart;
        const updated = [...currentCart];
        const newQty = updated[index].quantity + delta;

        let updatedCart: OrderItem[];

        if (newQty <= 0) {
          const removedName = updated[index].name;
          updatedCart = currentCart.filter((_, i) => i !== index);
          toast.info(`${removedName} removed from bag`);
        } else {
          updated[index].quantity = newQty;
          updatedCart = updated;
        }

        set({ cart: updatedCart });
        syncUserCart(updatedCart).catch(() => {});
      },

      clearCart: () => {
        set({ cart: [] });
        toast.info('Shopping bag cleared');
        syncUserCart([]).catch(() => {});
      },

      setIsCartOpen: (open: boolean) => set({ isCartOpen: open }),
      setIsToastOpen: (open: boolean) => set({ isToastOpen: open }),

      totalItems: () =>
        get().cart.reduce((sum, item) => sum + item.quantity, 0),
      totalAmount: () =>
        get().cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    }),
    {
      name: 'blossom_cart_storage',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : ({} as Storage),
      ),
    },
  ),
);
