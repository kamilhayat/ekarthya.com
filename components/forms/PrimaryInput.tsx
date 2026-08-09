'use client';

import { InputHTMLAttributes } from 'react';
import { Controller, Control, FieldPath, FieldValues } from 'react-hook-form';
import { LucideIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface PrimaryInputProps<
  TFieldValues extends FieldValues = FieldValues,
> extends InputHTMLAttributes<HTMLInputElement> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  icon?: LucideIcon;
}

export default function PrimaryInput<
  TFieldValues extends FieldValues = FieldValues,
>({
  control,
  name,
  label,
  icon: Icon,
  className = '',
  required,
  type,
  ...props
}: PrimaryInputProps<TFieldValues>) {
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

          <Input
            {...field}
            {...props}
            type={type}
            value={field.value ?? ''}
            onChange={(e) => {
              if (type === 'number') {
                const val = e.target.value;
                field.onChange(val === '' ? undefined : Number(val));
              } else {
                field.onChange(e);
              }
            }}
            className={`${
              error
                ? 'border-red-300 focus:ring-red-400'
                : 'border-gray-200 focus:ring-[#D9777F]'
            } ${className}`}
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
