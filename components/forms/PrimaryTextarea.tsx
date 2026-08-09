'use client';

import { TextareaHTMLAttributes } from 'react';
import { Controller, Control, FieldPath, FieldValues } from 'react-hook-form';
import { LucideIcon } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

interface PrimaryTextareaProps<
  TFieldValues extends FieldValues = FieldValues,
> extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  icon?: LucideIcon;
}

export default function PrimaryTextarea<
  TFieldValues extends FieldValues = FieldValues,
>({
  control,
  name,
  label,
  icon: Icon,
  className = '',
  required,
  ...props
}: PrimaryTextareaProps<TFieldValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { error } }) => (
        <div className='space-y-1.5'>
          {label && (
            <label className='flex items-center gap-1.5 text-sm font-semibold text-gray-800'>
              {Icon && <Icon className='w-4 h-4 text-[#D9777F]' />}
              <span>{label}</span>
              {required && <span className='text-red-500'>*</span>}
            </label>
          )}

          <Textarea
            {...field}
            value={field.value ?? ''}
            className={`${
              error
                ? 'border-red-300 focus:ring-red-400'
                : 'border-gray-200 focus:ring-[#D9777F]'
            } ${className}`}
            {...props}
          />

          {error && (
            <p className='text-xs text-red-500 font-medium pt-0.5'>
              {error.message}
            </p>
          )}
        </div>
      )}
    />
  );
}
