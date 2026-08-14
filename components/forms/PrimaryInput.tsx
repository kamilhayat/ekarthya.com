'use client';

import { useState, InputHTMLAttributes } from 'react';
import { Controller, Control, FieldPath, FieldValues } from 'react-hook-form';
import { LucideIcon, Eye, EyeOff } from 'lucide-react';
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
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordField = type === 'password';
  const effectiveType = isPasswordField
    ? showPassword
      ? 'text'
      : 'password'
    : type;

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

          <div className='relative'>
            <Input
              {...field}
              {...props}
              type={effectiveType}
              value={field.value === undefined || field.value === null ? '' : field.value}
              onChange={(e) => {
                if (type === 'number') {
                  const val = e.target.value;
                  if (val === '') {
                    field.onChange(undefined);
                  } else {
                    const parsed = Number(val);
                    field.onChange(isNaN(parsed) ? undefined : parsed);
                  }
                } else {
                  field.onChange(e);
                }
              }}
              className={`${isPasswordField ? 'pr-10' : ''} ${
                error
                  ? 'border-red-300 focus:ring-red-400'
                  : 'border-gray-200 focus:ring-[#D9777F]'
              } ${className}`}
            />

            {isPasswordField && (
              <button
                type='button'
                onClick={() => setShowPassword((prev) => !prev)}
                className='absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer p-1 rounded-lg focus:outline-none'
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className='w-4 h-4' />
                ) : (
                  <Eye className='w-4 h-4' />
                )}
              </button>
            )}
          </div>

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
