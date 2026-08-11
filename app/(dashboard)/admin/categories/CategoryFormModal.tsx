'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Layers, X, Tag, Link2, FileText, ImageIcon } from 'lucide-react';
import { PrimaryInput, PrimaryTextarea, PrimaryToggle } from '@/components/forms';
import SubmitButton from '@/components/misc/SubmitButton';
import { categorySchema, CategoryFormData } from '@/server/schemas';
import {
  useCreateCategory,
  useUpdateCategory,
  CategoryRecord,
} from '@/hooks/useCategories';
import R2Uploader from '@/r2-storage/R2Uploader';

export interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCategory?: CategoryRecord | null;
}

export default function CategoryFormModal({
  isOpen,
  onClose,
  editingCategory,
}: CategoryFormModalProps) {
  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      image: '',
      isActive: true,
    },
  });

  const categoryImageUrl = watch('image');

  useEffect(() => {
    if (editingCategory) {
      reset({
        name: editingCategory.name,
        slug: editingCategory.slug,
        description: editingCategory.description || '',
        image: editingCategory.image || '',
        isActive: editingCategory.isActive,
      });
    } else {
      reset({
        name: '',
        slug: '',
        description: '',
        image: '',
        isActive: true,
      });
    }
  }, [editingCategory, isOpen, reset]);

  if (!isOpen) return null;

  const onSubmit = (data: CategoryFormData) => {
    if (editingCategory) {
      updateCategoryMutation.mutate(
        { id: editingCategory._id, data },
        {
          onSuccess: () => onClose(),
        },
      );
    } else {
      createCategoryMutation.mutate(data, {
        onSuccess: () => onClose(),
      });
    }
  };

  const isPending =
    createCategoryMutation.isPending ||
    updateCategoryMutation.isPending ||
    isSubmitting;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto custom-scrollbar'>
      <div className='bg-white rounded-3xl border border-primary-100 shadow-2xl w-full max-w-lg p-6 space-y-5 relative my-8'>
        {/* Header */}
        <div className='flex items-center justify-between border-b border-gray-100 pb-3'>
          <div className='flex items-center gap-2 text-primary-700'>
            <Layers className='w-5 h-5 text-primary-500' />
            <h3 className='font-serif text-lg font-bold'>
              {editingCategory ? 'Edit Category' : 'Create Category'}
            </h3>
          </div>
          <button
            type='button'
            onClick={onClose}
            className='p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4 text-xs font-medium'>
          <PrimaryInput<CategoryFormData>
            control={control}
            name='name'
            label='Category Name'
            icon={Tag}
            required
            placeholder='e.g. Fresh Flower Bouquets'
          />

          <PrimaryInput<CategoryFormData>
            control={control}
            name='slug'
            label='Slug (Optional - Auto generated)'
            icon={Link2}
            placeholder='fresh-flower-bouquets'
          />

          <PrimaryTextarea<CategoryFormData>
            control={control}
            name='description'
            label='Description'
            icon={FileText}
            rows={3}
            placeholder='Brief summary of products in this category...'
          />

          {/* R2 Image Upload Section */}
          <div className='space-y-1.5 text-left'>
            <label className='text-xs font-bold text-gray-700 flex items-center gap-1.5'>
              <ImageIcon className='w-3.5 h-3.5 text-primary-500' />
              <span>Category Cover Image</span>
            </label>
            <R2Uploader
              folder={`categories/${(watch('slug') || watch('name') || 'general')
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '')}`}
              multiple={false}
              maxFiles={1}
              value={categoryImageUrl ? [categoryImageUrl] : []}
              onChange={(urls) => {
                setValue('image', urls[0] || '', { shouldValidate: true });
              }}
            />
          </div>

          {/* Reusable Primary Toggle Switch */}
          <PrimaryToggle<CategoryFormData>
            control={control}
            name='isActive'
            label='Active Status'
          />

          {/* Synchronized Footer Action Buttons */}
          <div className='flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-50 transition-colors cursor-pointer'
            >
              Cancel
            </button>
            <SubmitButton
              isLoading={isPending}
              text={editingCategory ? 'Update Category' : 'Create Category'}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
