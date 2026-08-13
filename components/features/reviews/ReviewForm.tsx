'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MessageSquare, Star } from 'lucide-react';
import PrimaryTextarea from '@/components/forms/PrimaryTextarea';
import SubmitButton from '@/components/misc/SubmitButton';
import StarRating from '@/components/features/reviews/StarRating';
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
    reset,
    formState: { isSubmitting },
  } = useForm<UpdateReviewData>({
    resolver: zodResolver(updateReviewSchema),
    defaultValues: {
      rating: existingReview?.rating ?? 0,
      comment: existingReview?.comment ?? '',
    },
  });

  const comment = watch('comment') ?? '';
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
      reset({ rating: 0, comment: '' });
    }

    onSuccess?.();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`rounded-2xl border border-primary-100 bg-primary-50/30 ${
        compact ? 'p-4 space-y-3' : 'p-5 space-y-4'
      }`}
    >
      <div>
        <p className='text-sm font-semibold text-gray-900'>
          {isEditing ? 'Edit your review' : 'Write a review'}
        </p>
        <p className='text-xs text-gray-500 mt-0.5'>
          Share your experience with this product
        </p>
      </div>

      <Controller
        control={control}
        name='rating'
        render={({ field, fieldState: { error } }) => (
          <div className='space-y-1.5'>
            <label className='flex items-center gap-1.5 text-sm font-semibold text-gray-800'>
              <Star className='w-4 h-4 text-[#D9777F]' />
              <span>Your rating</span>
              <span className='text-red-500'>*</span>
            </label>
            <StarRating
              rating={field.value}
              value={field.value}
              interactive
              onChange={field.onChange}
              size='lg'
            />
            {error && (
              <p className='text-xs text-red-500 font-medium pt-0.5'>
                {error.message}
              </p>
            )}
          </div>
        )}
      />

      <div className='space-y-1'>
        <PrimaryTextarea
          control={control}
          name='comment'
          label='Your review'
          icon={MessageSquare}
          rows={compact ? 3 : 4}
          placeholder='Tell others what you loved about this bouquet...'
          required
          maxLength={1000}
        />
        <p className='text-[11px] text-gray-400 text-right'>
          {comment.length}/1000
        </p>
      </div>

      <SubmitButton
        text={isEditing ? 'Update Review' : 'Submit Review'}
        isLoading={isPending}
        icon={Star}
      />
    </form>
  );
}
