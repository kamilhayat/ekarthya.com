'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Plus,
  Trash2,
  Package,
  User,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  Loader2,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import { useProducts, ProductRecord } from '@/hooks/useProducts';
import { useCategories, CategoryRecord } from '@/hooks/useCategories';
import { useUsers, UserRecord } from '@/hooks/useUsers';
import { useCreateAdminManualOrder } from '@/hooks/useOrders';
import Select from '@/components/ui/select';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

interface ManualOrderItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  giftNote?: string;
}

interface CreateManualOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateManualOrderModal({
  isOpen,
  onClose,
}: CreateManualOrderModalProps) {
  const { data: categoriesData, isLoading: loadingCategories } = useCategories({
    limit: 100,
  });
  const categories: CategoryRecord[] = categoriesData?.data || [];

  const { data: productsData, isLoading: loadingProducts } = useProducts({
    limit: 200,
  });
  const products: ProductRecord[] = productsData?.data || [];

  const { data: usersData, isLoading: loadingUsers } = useUsers({
    limit: 200,
    role: 'customer',
  });
  const registeredUsers: UserRecord[] = (usersData?.data || []).filter(
    (u) => u.role !== 'admin',
  );

  const createManualOrderMutation = useCreateAdminManualOrder();

  const [selectedUserId, setSelectedUserId] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [state, setState] = useState('');

  const [items, setItems] = useState<ManualOrderItem[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [shippingFee, setShippingFee] = useState<number>(0);
  const [status, setStatus] = useState<
    'Delivered' | 'Order Placed' | 'Arranging' | 'Quality Inspected' | 'Out for Delivery'
  >('Delivered');
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'cod'>('cod');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'pending'>('paid');
  const [customNote, setCustomNote] = useState('Instagram / Offline Order');

  const handleSelectUser = (userId: string) => {
    setSelectedUserId(userId);
    const user = registeredUsers.find((u) => u._id === userId);
    if (user) {
      setCustomerName(user.name || '');
      setCustomerEmail(user.email || '');
      const addr = user.addresses?.[0];
      if (addr) {
        setCustomerPhone(addr.phone || '');
        setAddress(addr.address || '');
        setPincode(addr.pincode || '');
        setState(addr.state || '');
      } else {
        setCustomerPhone('');
        setAddress('');
        setPincode('');
        setState('');
      }
    }
  };

  const filteredUsers = registeredUsers.filter((u) => {
    const q = userSearch.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  const filteredProducts = products.filter((p) => {
    if (selectedCategoryId === 'all' || !selectedCategoryId) return true;
    const catId = typeof p.category === 'object' ? p.category?._id : p.category;
    return String(catId) === selectedCategoryId;
  });

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleAddProduct = () => {
    if (!selectedProductId) return;
    const prod = products.find((p) => p._id === selectedProductId);
    if (!prod) return;

    const existingIdx = items.findIndex((i) => i.productId === prod._id);
    if (existingIdx > -1) {
      const updated = [...items];
      updated[existingIdx].quantity += 1;
      setItems(updated);
    } else {
      setItems([
        ...items,
        {
          productId: prod._id,
          name: prod.title,
          price: prod.price,
          image: prod.images?.[0] || '',
          quantity: 1,
          giftNote: '',
        },
      ]);
    }
    setSelectedProductId('');
  };

  const handleUpdateQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      setItems(items.filter((_, i) => i !== index));
      return;
    }
    const updated = [...items];
    updated[index].quantity = quantity;
    setItems(updated);
  };

  const handleUpdatePrice = (index: number, price: number) => {
    const updated = [...items];
    updated[index].price = Math.max(0, price);
    setItems(updated);
  };

  const handleUpdateNote = (index: number, note: string) => {
    const updated = [...items];
    updated[index].giftNote = note;
    setItems(updated);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedUserId) {
      toast.error('Please select a registered customer from the database');
      return;
    }
    if (items.length === 0) {
      toast.error('Please select at least 1 product');
      return;
    }

    createManualOrderMutation.mutate(
      {
        userId: selectedUserId,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        customerPhone: customerPhone.trim(),
        address: address.trim(),
        pincode: pincode.trim(),
        state: state.trim(),
        items: items.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          image: item.image || '',
          giftNote: item.giftNote || '',
          quantity: item.quantity,
        })),
        subtotal,
        discountAmount: 0,
        shippingFee: 0,
        totalAmount: subtotal,
        status,
        paymentMethod,
        paymentStatus,
        customNote: customNote.trim(),
      },
      {
        onSuccess: () => {
          onClose();
          // Reset form
          setSelectedUserId('');
          setUserSearch('');
          setCustomerName('');
          setCustomerEmail('');
          setCustomerPhone('');
          setAddress('');
          setPincode('');
          setState('');
          setItems([]);
          setDiscountAmount(0);
          setShippingFee(0);
          setCustomNote('Instagram / Offline Order');
        },
      },
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs overflow-y-auto'>
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className='bg-white rounded-3xl border border-gray-100 shadow-2xl w-full max-w-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col'
          >
            {/* Modal Header */}
            <div className='px-6 py-4 border-b border-gray-100 bg-linear-to-r from-pink-50/50 via-white to-emerald-50/30 flex items-center justify-between shrink-0'>
              <div className='flex items-center gap-3'>
                <div className='w-10 h-10 rounded-2xl bg-linear-to-tr from-pink-500 to-rose-400 text-white flex items-center justify-center shadow-xs'>
                  <Sparkles className='w-5 h-5' />
                </div>
                <div>
                  <h3 className='font-serif text-lg sm:text-xl font-bold text-gray-900 leading-tight'>
                    Create Manual / Instagram Order
                  </h3>
                  <p className='text-xs text-gray-500 font-medium'>
                    Record offline orders & unlock verified reviews for customers
                  </p>
                </div>
              </div>
              <button
                type='button'
                onClick={onClose}
                disabled={createManualOrderMutation.isPending}
                className='p-1.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer'
              >
                <X className='w-5 h-5' />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSubmit} className='p-6 overflow-y-auto space-y-6 flex-1'>
              {/* Customer Info Section */}
              <div className='space-y-3'>
                <h4 className='text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5'>
                  <User className='w-3.5 h-3.5 text-primary-500' />
                  Select Registered Customer (From Website Database)
                </h4>

                {/* User Search & Select side-by-side */}
                <div className='p-3 rounded-2xl bg-stone-50/60 border border-gray-100'>
                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-2.5'>
                    <div>
                      <label className='block text-[11px] font-semibold text-gray-600 mb-1'>
                        Search Customer
                      </label>
                      <input
                        type='text'
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder='Search name or email...'
                        className='w-full py-2 px-3 text-xs border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500'
                      />
                    </div>

                    <div>
                      <label className='block text-[11px] font-semibold text-gray-600 mb-1'>
                        Customer Account <span className='text-red-500'>*</span>
                      </label>
                      <Select
                        value={selectedUserId}
                        onChange={handleSelectUser}
                        placeholder='-- Choose Customer --'
                        options={filteredUsers.map((u) => ({
                          label: `${u.name} (${u.email})`,
                          value: u._id,
                        }))}
                      />
                    </div>
                  </div>
                </div>

                {/* Customer Details Display / Editable Overrides */}
                {selectedUserId && (
                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1'>
                    <div>
                      <label className='block text-xs font-semibold text-gray-700 mb-1'>
                        Customer Name
                      </label>
                      <div className='relative'>
                        <input
                          type='text'
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder='e.g. Rahul Sharma'
                          className='w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 transition-all'
                        />
                        <User className='w-4 h-4 text-gray-400 absolute left-3 top-2.5' />
                      </div>
                    </div>

                    <div>
                      <label className='block text-xs font-semibold text-gray-700 mb-1'>
                        Customer Email
                      </label>
                      <div className='relative'>
                        <input
                          type='email'
                          value={customerEmail}
                          disabled
                          className='w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl bg-gray-100/70 text-gray-600 cursor-not-allowed'
                        />
                        <Mail className='w-4 h-4 text-gray-400 absolute left-3 top-2.5' />
                      </div>
                    </div>

                    <div>
                      <label className='block text-xs font-semibold text-gray-700 mb-1'>
                        Phone Number
                      </label>
                      <div className='relative'>
                        <input
                          type='tel'
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder='+91 98765 43210'
                          className='w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 transition-all'
                        />
                        <Phone className='w-4 h-4 text-gray-400 absolute left-3 top-2.5' />
                      </div>
                    </div>

                    <div>
                      <label className='block text-xs font-semibold text-gray-700 mb-1'>
                        Delivery Address / City
                      </label>
                      <div className='relative'>
                        <input
                          type='text'
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder='e.g. Bandra West, Mumbai'
                          className='w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 transition-all'
                        />
                        <MapPin className='w-4 h-4 text-gray-400 absolute left-3 top-2.5' />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Product Selection Section */}
              <div className='space-y-3 pt-2 border-t border-gray-100'>
                <h4 className='text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5'>
                  <ShoppingBag className='w-3.5 h-3.5 text-primary-500' />
                  Products Ordered
                </h4>

                {/* Category -> Product Filter Row */}
                <div className='p-3 rounded-2xl bg-stone-50/60 border border-gray-100 space-y-2.5'>
                  <div className='grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end'>
                    {/* Category Filter */}
                    <div className='sm:col-span-4'>
                      <label className='block text-[11px] font-semibold text-gray-600 mb-1'>
                        1. Filter Category
                      </label>
                      <Select
                        value={selectedCategoryId}
                        onChange={(catId) => {
                          setSelectedCategoryId(catId);
                          setSelectedProductId('');
                        }}
                        options={[
                          { label: 'All Categories', value: 'all' },
                          ...categories.map((c) => ({
                            label: c.name,
                            value: c._id,
                          })),
                        ]}
                      />
                    </div>

                    {/* Product Selection */}
                    <div className='sm:col-span-6'>
                      <label className='block text-[11px] font-semibold text-gray-600 mb-1'>
                        2. Choose Product
                      </label>
                      <Select
                        value={selectedProductId}
                        onChange={(prodId) => setSelectedProductId(prodId)}
                        placeholder={
                          filteredProducts.length === 0
                            ? 'No products in this category'
                            : '-- Select Product --'
                        }
                        options={filteredProducts.map((p) => ({
                          label: `${p.title} (${formatCurrency(p.price)})`,
                          value: p._id,
                        }))}
                      />
                    </div>

                    {/* Add Button */}
                    <div className='sm:col-span-2'>
                      <button
                        type='button'
                        onClick={handleAddProduct}
                        disabled={!selectedProductId}
                        className='w-full h-9 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs'
                      >
                        <Plus className='w-3.5 h-3.5' /> Add
                      </button>
                    </div>
                  </div>
                </div>

                {/* Items List */}
                {items.length === 0 ? (
                  <div className='p-4 rounded-xl border border-dashed border-gray-200 text-center text-xs text-gray-400 bg-gray-50/50'>
                    No products added yet. Select a product above to add to this order.
                  </div>
                ) : (
                  <div className='space-y-2'>
                    {items.map((item, idx) => (
                      <div
                        key={idx}
                        className='p-3 rounded-2xl border border-gray-100 bg-stone-50/60 flex items-center justify-between gap-3 text-xs'
                      >
                        <div className='flex items-center gap-2.5 min-w-0 flex-1'>
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className='w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0'
                            />
                          ) : (
                            <div className='w-10 h-10 rounded-lg bg-primary-50 text-primary-400 flex items-center justify-center shrink-0'>
                              <Package className='w-4 h-4' />
                            </div>
                          )}
                          <div className='min-w-0 flex-1'>
                            <p className='font-bold text-gray-900 truncate'>{item.name}</p>
                          </div>
                        </div>

                        <div className='flex items-center gap-2 shrink-0'>
                          <div className='flex items-center gap-1'>
                            <span className='text-[10px] text-gray-400 font-bold'>₹</span>
                            <input
                              type='number'
                              min='0'
                              value={item.price}
                              onChange={(e) => handleUpdatePrice(idx, Number(e.target.value))}
                              className='w-16 text-center border border-gray-200 rounded-lg py-1 text-xs font-bold text-gray-800 bg-white focus:outline-none'
                            />
                          </div>

                          <div className='flex items-center gap-1'>
                            <span className='text-[10px] text-gray-400 font-bold'>Qty</span>
                            <input
                              type='number'
                              min='1'
                              value={item.quantity}
                              onChange={(e) => handleUpdateQuantity(idx, Number(e.target.value))}
                              className='w-12 text-center border border-gray-200 rounded-lg py-1 text-xs font-bold text-gray-800 bg-white focus:outline-none'
                            />
                          </div>

                          <button
                            type='button'
                            onClick={() => handleRemoveItem(idx)}
                            className='p-1.5 text-gray-400 hover:text-red-500 transition-colors cursor-pointer'
                            title='Remove Item'
                          >
                            <Trash2 className='w-4 h-4' />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Order Status & Financials */}
              <div className='space-y-3 pt-2 border-t border-gray-100'>
                <h4 className='text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5'>
                  <CheckCircle2 className='w-3.5 h-3.5 text-primary-500' />
                  Status & Payment
                </h4>

                <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                  <div>
                    <label className='block text-xs font-semibold text-gray-700 mb-1'>
                      Order Status
                    </label>
                    <Select
                      value={status}
                      onChange={(val) => setStatus(val as any)}
                      direction='up'
                      options={[
                        { label: 'Delivered (Review Eligible ⭐)', value: 'Delivered' },
                        { label: 'Order Placed', value: 'Order Placed' },
                        { label: 'Arranging', value: 'Arranging' },
                        { label: 'Quality Inspected', value: 'Quality Inspected' },
                        { label: 'Out for Delivery', value: 'Out for Delivery' },
                      ]}
                    />
                  </div>

                  <div>
                    <label className='block text-xs font-semibold text-gray-700 mb-1'>
                      Payment Mode
                    </label>
                    <Select
                      value={paymentMethod}
                      onChange={(val) => setPaymentMethod(val as any)}
                      direction='up'
                      options={[
                        { label: 'Online / UPI / Instagram', value: 'online' },
                        { label: 'Cash on Delivery', value: 'cod' },
                      ]}
                    />
                  </div>

                  <div>
                    <label className='block text-xs font-semibold text-gray-700 mb-1'>
                      Payment Status
                    </label>
                    <Select
                      value={paymentStatus}
                      onChange={(val) => setPaymentStatus(val as any)}
                      direction='up'
                      options={[
                        { label: 'Paid', value: 'paid' },
                        { label: 'Pending', value: 'pending' },
                      ]}
                    />
                  </div>
                </div>

                {/* Pricing Summary - Only Total Amount */}
                <div className='bg-stone-50/80 p-4 rounded-2xl border border-gray-100 flex items-center justify-between'>
                  <span className='font-bold text-xs sm:text-sm text-gray-700'>
                    Total Order Amount ({items.reduce((sum, item) => sum + item.quantity, 0)} {items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? 'item' : 'items'}):
                  </span>
                  <span className='text-base sm:text-lg font-bold text-primary-700 font-mono'>
                    {formatCurrency(subtotal)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className='pt-3 flex gap-3'>
                <button
                  type='button'
                  onClick={onClose}
                  disabled={createManualOrderMutation.isPending}
                  className='flex-1 py-3 rounded-2xl border border-gray-200 font-bold text-xs text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  disabled={createManualOrderMutation.isPending || items.length === 0}
                  className='flex-1 py-3 rounded-2xl bg-linear-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  {createManualOrderMutation.isPending ? (
                    <>
                      <Loader2 className='w-4 h-4 animate-spin' />
                      Creating Order...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className='w-4 h-4' />
                      Create & Mark Delivered
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
