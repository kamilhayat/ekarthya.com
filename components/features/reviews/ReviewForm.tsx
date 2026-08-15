'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MessageSquare, Star, ImagePlus, Sparkles } from 'lucide-react';
import PrimaryTextarea from '@/components/forms/PrimaryTextarea';
import SubmitButton from '@/components/misc/SubmitButton';
import StarRating from '@/components/features/reviews/StarRating';
import R2Uploader from '@/r2-storage/R2Uploader';
import {
  updateReviewSchema,
  UpdateReviewData,
} from '@/server/schemas/review.schema';
import {
  useCreateReview,
  useUpdateReview,
  ReviewRecord,
} from '@/hooks/useReviews';

interface ReviewFormProps {
  productId: string;
  existingReview?: ReviewRecord | null;
  onSuccess?: () => void;
  compact?: boolean;
}

export default function ReviewForm({
  productId,
  existingReview,
  onSuccess,
  compact = false,
}: ReviewFormProps) {
  const createReview = useCreateReview();
  const updateReview = useUpdateReview();
  const isEditing = Boolean(existingReview);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { isSubmitting },
  } = useForm<UpdateReviewData>({
    resolver: zodResolver(updateReviewSchema),
    defaultValues: {
      rating: existingReview?.rating ?? 0,
      comment: existingReview?.comment ?? '',
      images: existingReview?.images ?? [],
    },
  });

  const comment = watch('comment') ?? '';
  const images = watch('images') ?? [];
  const isPending =
    isSubmitting || createReview.isPending || updateReview.isPending;

  const onSubmit = async (data: UpdateReviewData) => {
    if (isEditing && existingReview) {
      await updateReview.mutateAsync({
        reviewId: existingReview.id,
        productId,
        data,
      });
    } else {
      await createReview.mutateAsync({
        productId,
        ...data,
      });
      reset({ rating: 0, comment: '', images: [] });
    }

    onSuccess?.();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`rounded-3xl border border-primary-100 bg-white shadow-sm ${compact ? 'p-5 space-y-4' : 'p-6 sm:p-8 space-y-5'
        }`}
    >
      <div className='flex items-center justify-between pb-3 border-b border-gray-100'>
        <div>
          <span className='px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-600 text-[10px] font-extrabold uppercase tracking-wider border border-primary-100 inline-flex items-center gap-1 shadow-2xs'>
            <Sparkles className='w-3 h-3 text-secondary-500' /> Verified Review
          </span>
          <p className='text-base font-bold text-gray-900 font-serif mt-1'>
            {isEditing ? 'Edit Your Review' : 'Write a Product Review'}
          </p>
          <p className='text-xs text-gray-500 mt-0.5'>
            Share your photos and experience with other flower lovers
          </p>
        </div>
      </div>

      <Controller
        control={control}
        name='rating'
        render={({ field, fieldState: { error } }) => (
          <div className='space-y-1.5'>
            <label className='flex items-center gap-1.5 text-xs font-bold text-gray-800 uppercase tracking-wider'>
              <Star className='w-4 h-4 text-secondary-500 fill-secondary-500' />
              <span>Your Rating</span>
              <span className='text-primary-500'>*</span>
            </label>
            <StarRating
              rating={field.value}
              value={field.value}
              onChange={field.onChange}
              interactive
              size='lg'
            />
            {error && (
              <p className='text-xs font-medium text-red-500'>
                {error.message || 'Please select a star rating'}
              </p>
            )}
          </div>
        )}
      />

      <div className='space-y-1'>
        <PrimaryTextarea
          control={control}
          name='comment'
          label='Your Experience & Feedback'
          placeholder='Tell us what you loved about this arrangement, freshness, packaging, and presentation...'
          rows={compact ? 3 : 4}
          required
          maxLength={1000}
        />
        <div className='flex justify-between items-center text-[10px] text-gray-400 font-medium px-1'>
          <span>Minimum 10 characters</span>
          <span>{comment.length} / 1000 characters</span>
        </div>
      </div>

      {/* Review Photos Upload */}
      <div className='space-y-2 pt-1'>
        <label className='flex items-center gap-1.5 text-xs font-bold text-gray-800 uppercase tracking-wider'>
          <ImagePlus className='w-4 h-4 text-primary-500' />
          <span>Add Photos (Optional)</span>
        </label>
        <R2Uploader
          folder={`reviews/${productId}`}
          maxFiles={4}
          maxFileSizeMB={5}
          value={images}
          onChange={(urls) => setValue('images', urls, { shouldValidate: true })}
          className='w-full'
        />
      </div>

      <div className='flex items-center justify-end gap-3 pt-3 border-t border-gray-100'>
        <SubmitButton
          isLoading={isPending}
          text={isEditing ? 'Update Review' : 'Submit Review'}
          className='w-auto px-6 py-3 rounded-xl bg-primary-500 text-white font-bold text-xs hover:bg-primary-600 shadow-sm hover:shadow-md transition-all cursor-pointer'
        />
      </div>
    </form>
  );
}
