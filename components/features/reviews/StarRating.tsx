'use client';

import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  value?: number;
  onChange?: (rating: number) => void;
  className?: string;
}

const sizeMap = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

export default function StarRating({
  rating,
  size = 'md',
  interactive = false,
  value = 0,
  onChange,
  className,
}: StarRatingProps) {
  const displayRating = interactive ? value : rating;
  const starSize = sizeMap[size];

  return (
    <div className={cn('flex gap-0.5', className)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = interactive
          ? star <= value
          : star <= Math.round(displayRating);

        return (
          <button
            key={star}
            type={interactive ? 'button' : undefined}
            disabled={!interactive}
            onClick={interactive ? () => onChange?.(star) : undefined}
            className={cn(
              interactive &&
                'cursor-pointer transition-transform hover:scale-110 disabled:cursor-default',
            )}
          >
            <Star
              className={cn(
                starSize,
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-gray-200 text-gray-200',
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
