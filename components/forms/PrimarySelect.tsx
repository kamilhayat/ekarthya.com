'use client';

import React from 'react';
import { Controller, Control, FieldPath, FieldValues } from 'react-hook-form';
import { LucideIcon } from 'lucide-react';
import Select, { SelectOption } from '@/components/ui/select';

interface PrimarySelectProps<
  TFieldValues extends FieldValues = FieldValues,
> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  options: SelectOption[];
  icon?: LucideIcon;
  placeholder?: string;
  className?: string;
  required?: boolean;
}

export default function PrimarySelect<
  TFieldValues extends FieldValues = FieldValues,
>({
  control,
  name,
  label,
  options,
  icon: Icon,
  placeholder,
  className = '',
  required,
}: PrimarySelectProps<TFieldValues>) {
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

          <Select
            options={options}
            value={field.value ?? ''}
            onChange={(val) => field.onChange(val)}
            placeholder={placeholder}
            className={`w-full ${className}`}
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
