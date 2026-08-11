'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Package,
  ArrowLeft,
  DollarSign,
  Tag,
  Layers,
  Sparkles,
  Image as ImageIcon,
  Plus,
  Trash2,
  Wand2,
  BadgePercent,
  Settings2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import HeadingBar from '@/components/dashboard/HeadingBar';
import {
  PrimaryInput,
  PrimaryTextarea,
  PrimarySelect,
  PrimaryToggle,
} from '@/components/forms';
import SubmitButton from '@/components/misc/SubmitButton';
import { productSchema, ProductFormData } from '@/server/schemas';
import {
  useCreateProduct,
  useUpdateProduct,
  ProductRecord,
} from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';

export interface ProductFormProps {
  initialData?: ProductRecord | null;
  productId?: string;
  isEditMode?: boolean;
}

type ProductTab = 'general' | 'pricing' | 'gallery' | 'showcase';

export default function ProductForm({
  initialData,
  productId,
  isEditMode = false,
}: ProductFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProductTab>('general');

  // React Query Mutations
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();

  // Fetch categories for select dropdown
  const { data: categoryData } = useCategories();
  const categoriesList = categoryData?.data || [];
  const categoryOptions = categoriesList.map((cat) => ({
    label: cat.name,
    value: cat._id,
  }));

  // Dynamic Image URL Inputs State
  const [imageUrlInput, setImageUrlInput] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: '',
      slug: '',
      description: '',
      category: '',
      price: 0,
      mrpPrice: undefined,
      stock: 10,
      sku: '',
      images: [],
      isFeatured: false,
      isBestSeller: false,
      isActive: true,
    },
  });

  useEffect(() => {
    if (isEditMode && initialData) {
      const categoryId =
        typeof initialData.category === 'object'
          ? initialData.category._id
          : initialData.category;

      reset({
        title: initialData.title,
        slug: initialData.slug,
        description: initialData.description || '',
        category: categoryId || '',
        price: initialData.price,
        mrpPrice: initialData.mrpPrice,
        stock: initialData.stock,
        sku: initialData.sku,
        images: initialData.images || [],
        isFeatured: initialData.isFeatured || false,
        isBestSeller: initialData.isBestSeller || false,
        isActive: initialData.isActive ?? true,
      });
    }
  }, [isEditMode, initialData, reset]);

  // Watch form values for preview & calculations
  const watchedTitle = useWatch({ control, name: 'title' });
  const watchedPrice = useWatch({ control, name: 'price' });
  const watchedMrpPrice = useWatch({ control, name: 'mrpPrice' });
  const watchedCategory = useWatch({ control, name: 'category' });
  const watchedImages = useWatch({ control, name: 'images' }) || [];

  const categoryObj = categoriesList.find((c) => c._id === watchedCategory);

  // Industry Standard Pattern: STORE-CAT-PROD-ID (e.g. BLM-FLW-ROS-101)
  const generateAutoSku = () => {
    const prefix = 'BLM';
    const catPart = categoryObj?.name
      ? categoryObj.name.replace(/[^a-zA-Z0-9]/g, '').substring(0, 3).toUpperCase()
      : 'GEN';
    const titlePart = watchedTitle
      ? watchedTitle.replace(/[^a-zA-Z0-9]/g, '').substring(0, 3).toUpperCase()
      : 'PRD';
    const randomNum = Math.floor(100 + Math.random() * 900);
    const generatedSku = `${prefix}-${catPart}-${titlePart}-${randomNum}`;
    setValue('sku', generatedSku);
  };

  const addImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    const updated = [...watchedImages, imageUrlInput.trim()];
    setValue('images', updated);
    setImageUrlInput('');
  };

  const removeImageUrl = (index: number) => {
    const updated = watchedImages.filter((_, i) => i !== index);
    setValue('images', updated);
  };

  const onSubmit = (data: ProductFormData) => {
    let finalSku = data.sku;
    if (!finalSku || !finalSku.trim()) {
      const prefix = 'BLM';
      const catPart = categoryObj?.name
        ? categoryObj.name.replace(/[^a-zA-Z0-9]/g, '').substring(0, 3).toUpperCase()
        : 'GEN';
      const titlePart = data.title
        ? data.title.replace(/[^a-zA-Z0-9]/g, '').substring(0, 3).toUpperCase()
        : 'PRD';
      const randomNum = Math.floor(100 + Math.random() * 900);
      finalSku = `${prefix}-${catPart}-${titlePart}-${randomNum}`;
    }

    const payload = { ...data, sku: finalSku };

    if (isEditMode && productId) {
      updateProductMutation.mutate(
        { id: productId, data: payload },
        { onSuccess: () => router.push('/admin/products') },
      );
    } else {
      createProductMutation.mutate(payload, {
        onSuccess: () => router.push('/admin/products'),
      });
    }
  };

  const isPending =
    createProductMutation.isPending || updateProductMutation.isPending || isSubmitting;

  const hasMrp = watchedMrpPrice && watchedMrpPrice > (watchedPrice || 0);
  const discountPct = hasMrp
    ? Math.round(((watchedMrpPrice! - (watchedPrice || 0)) / watchedMrpPrice!) * 100)
    : 0;

  const tabs: { id: ProductTab; label: string; icon: any }[] = [
    { id: 'general', label: 'General Details', icon: Package },
    { id: 'pricing', label: 'Pricing & Stock', icon: DollarSign },
    { id: 'gallery', label: 'Media Gallery', icon: ImageIcon },
    { id: 'showcase', label: 'Showcase & Visibility', icon: Settings2 },
  ];

  return (
    <div className='space-y-6 w-full pb-12 relative'>
      <form onSubmit={handleSubmit(onSubmit)} className='space-y-6 text-xs font-medium w-full'>
        <HeadingBar
          title={
            isEditMode
              ? `Edit Product: ${initialData?.title || ''}`
              : 'Add New Product'
          }
          description={
            isEditMode
              ? 'Update product details, pricing, gallery images, and showcase flags.'
              : 'Configure product information, pricing, gallery images, and showcase options.'
          }
          filterBar={
            <div className='flex items-center gap-2.5'>
              <Link
                href='/admin/products'
                className='flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-gray-200/80 text-gray-700 hover:text-gray-900 hover:bg-gray-50 text-xs font-bold transition-all shadow-2xs'
              >
                <ArrowLeft className='w-4 h-4' />
                <span>Cancel</span>
              </Link>
              <SubmitButton
                isLoading={isPending}
                text={isEditMode ? 'Save Changes' : 'Create Product'}
                className='w-auto px-5 py-2 rounded-xl text-xs font-bold bg-primary-500 text-white hover:bg-primary-600 shadow-2xs mt-0'
              />
            </div>
          }
        />

        {/* Navigation Tabs Bar */}
        <div className='flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1 -mx-1 px-1'>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type='button'
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${isActive
                    ? 'bg-primary-600 text-white shadow-2xs ring-1 ring-primary-600/10'
                    : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200/80'
                  }`}
              >
                <Icon
                  className={`w-4 h-4 ${isActive ? 'text-secondary-300' : 'text-gray-400'
                    }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Cards */}
        <AnimatePresence mode='wait'>
          {activeTab === 'general' && (
            <motion.div
              key='general'
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className='bg-white rounded-3xl border border-gray-200/80 shadow-2xs p-6 sm:p-8 space-y-5 relative overflow-hidden w-full'
            >
              <div className='flex items-center gap-3 pb-4 border-b border-gray-100 text-primary-700'>
                <div className='w-10 h-10 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center font-bold text-secondary-400 shrink-0 shadow-2xs'>
                  <Package className='w-5 h-5 text-secondary-400' />
                </div>
                <div>
                  <h3 className='font-serif text-lg font-bold text-primary-700'>
                    General Information
                  </h3>
                  <p className='text-gray-400 text-xs font-medium'>
                    Product title, category assignment, SKU code, and detailed description.
                  </p>
                </div>
              </div>

              <PrimaryInput<ProductFormData>
                control={control}
                name='title'
                label='Product Title'
                icon={Package}
                required
                placeholder='e.g. Velvet Romance Red Rose Bouquet'
              />

              <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
                <PrimarySelect<ProductFormData>
                  control={control}
                  name='category'
                  label='Category'
                  icon={Layers}
                  required
                  options={categoryOptions}
                />

                <div className='space-y-1.5'>
                  <div className='flex items-center justify-between'>
                    <label className='flex items-center gap-1.5 text-xs font-bold text-gray-800'>
                      <Tag className='w-3.5 h-3.5 text-secondary-400' />
                      <span>SKU Code</span>
                      <span className='text-red-500'>*</span>
                    </label>
                    <button
                      type='button'
                      onClick={generateAutoSku}
                      className='text-[10px] font-extrabold text-secondary-400 hover:text-secondary-600 flex items-center gap-1 transition-colors cursor-pointer bg-primary-50 px-2 py-0.5 rounded-md border border-primary-100'
                    >
                      <Wand2 className='w-3 h-3' />
                      <span>Auto Generate</span>
                    </button>
                  </div>
                  <PrimaryInput<ProductFormData>
                    control={control}
                    name='sku'
                    required
                    placeholder='e.g. BLM-FRE-VEL-101'
                    className='uppercase font-mono font-bold tracking-wider'
                  />
                </div>
              </div>

              <PrimaryTextarea<ProductFormData>
                control={control}
                name='description'
                label='Product Description'
                rows={5}
                placeholder='Describe craftsmanship, materials, flowers used, and care instructions...'
              />
            </motion.div>
          )}

          {activeTab === 'pricing' && (
            <motion.div
              key='pricing'
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className='bg-white rounded-3xl border border-gray-200/80 shadow-2xs p-6 sm:p-8 space-y-5 relative overflow-hidden w-full'
            >
              <div className='flex items-center justify-between pb-4 border-b border-gray-100 text-primary-700'>
                <div className='flex items-center gap-3'>
                  <div className='w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center font-bold text-emerald-700 shrink-0 shadow-2xs'>
                    <DollarSign className='w-5 h-5 text-emerald-700' />
                  </div>
                  <div>
                    <h3 className='font-serif text-lg font-bold text-primary-700'>
                      Pricing & Stock Inventory
                    </h3>
                    <p className='text-gray-400 text-xs font-medium'>
                      Selling price, MRP strikethrough, and available stock units.
                    </p>
                  </div>
                </div>

                {discountPct > 0 && (
                  <span className='px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold flex items-center gap-1.5 shadow-2xs'>
                    <BadgePercent className='w-4 h-4 text-emerald-700' />
                    <span>{discountPct}% OFF Discount</span>
                  </span>
                )}
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-3 gap-5'>
                <PrimaryInput<ProductFormData>
                  control={control}
                  name='price'
                  label='Selling Price (₹)'
                  icon={DollarSign}
                  type='number'
                  required
                  placeholder='899'
                />

                <PrimaryInput<ProductFormData>
                  control={control}
                  name='mrpPrice'
                  label='Original MRP (₹)'
                  type='number'
                  placeholder='1299 (Optional)'
                />

                <PrimaryInput<ProductFormData>
                  control={control}
                  name='stock'
                  label='Stock Inventory'
                  type='number'
                  required
                  placeholder='20'
                />
              </div>
            </motion.div>
          )}

          {activeTab === 'gallery' && (
            <motion.div
              key='gallery'
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className='bg-white rounded-3xl border border-gray-200/80 shadow-2xs p-6 sm:p-8 space-y-5 relative overflow-hidden w-full'
            >
              <div className='flex items-center gap-3 pb-4 border-b border-gray-100 text-primary-700'>
                <div className='w-10 h-10 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center font-bold text-secondary-400 shrink-0 shadow-2xs'>
                  <ImageIcon className='w-5 h-5 text-secondary-400' />
                </div>
                <div>
                  <h3 className='font-serif text-lg font-bold text-primary-700'>
                    Product Media Gallery
                  </h3>
                  <p className='text-gray-400 text-xs font-medium'>
                    Add image URLs to showcase your product gallery on store pages.
                  </p>
                </div>
              </div>

              <div className='flex items-center gap-2'>
                <div className='flex-1'>
                  <input
                    type='text'
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder='Paste image URL (e.g. https://images.unsplash.com/...)'
                    className='w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-400 bg-white'
                  />
                </div>
                <button
                  type='button'
                  onClick={addImageUrl}
                  className='px-5 py-3 rounded-xl bg-primary-500 text-white hover:bg-primary-600 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs'
                >
                  <Plus className='w-4 h-4' />
                  <span>Add Image</span>
                </button>
              </div>

              {watchedImages.length > 0 ? (
                <div className='grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4 pt-2'>
                  {watchedImages.map((url, index) => (
                    <div key={index} className='relative group aspect-square rounded-2xl border border-gray-200 overflow-hidden bg-gray-50 shadow-2xs'>
                      <img src={url} alt={`Product ${index + 1}`} className='w-full h-full object-cover' />
                      <button
                        type='button'
                        onClick={() => removeImageUrl(index)}
                        className='absolute top-2 right-2 p-1.5 rounded-lg bg-red-600/90 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-xs'
                        title='Remove Image'
                      >
                        <Trash2 className='w-4 h-4' />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className='p-8 rounded-2xl border border-dashed border-gray-200 text-center text-gray-400 space-y-1'>
                  <ImageIcon className='w-8 h-8 mx-auto text-gray-300' />
                  <p className='text-xs font-semibold'>No images added yet.</p>
                  <p className='text-[11px] text-gray-400'>Paste image URLs above and click "Add Image".</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'showcase' && (
            <motion.div
              key='showcase'
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className='bg-white rounded-3xl border border-gray-200/80 shadow-2xs p-6 sm:p-8 space-y-5 relative overflow-hidden w-full'
            >
              <div className='flex items-center gap-3 pb-4 border-b border-gray-100 text-primary-700'>
                <div className='w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center font-bold text-amber-600 shrink-0 shadow-2xs'>
                  <Sparkles className='w-5 h-5 text-amber-600' />
                </div>
                <div>
                  <h3 className='font-serif text-lg font-bold text-primary-700'>
                    Showcase Badges & Visibility
                  </h3>
                  <p className='text-gray-400 text-xs font-medium'>
                    Highlight product on homepage and toggle customer visibility.
                  </p>
                </div>
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                <div className='p-4 rounded-2xl border border-gray-100 bg-gray-50/60'>
                  <PrimaryToggle<ProductFormData>
                    control={control}
                    name='isFeatured'
                    label='Featured Showcase'
                  />
                  <p className='text-[11px] text-gray-400 font-medium pt-1'>
                    Highlights item on homepage featured slider.
                  </p>
                </div>

                <div className='p-4 rounded-2xl border border-gray-100 bg-gray-50/60'>
                  <PrimaryToggle<ProductFormData>
                    control={control}
                    name='isBestSeller'
                    label='Bestseller Badge'
                  />
                  <p className='text-[11px] text-gray-400 font-medium pt-1'>
                    Displays bestseller flame badge on product card.
                  </p>
                </div>

                <div className='p-4 rounded-2xl border border-gray-100 bg-gray-50/60'>
                  <PrimaryToggle<ProductFormData>
                    control={control}
                    name='isActive'
                    label='Active / Published'
                  />
                  <p className='text-[11px] text-gray-400 font-medium pt-1'>
                    Visible to customers when enabled.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
