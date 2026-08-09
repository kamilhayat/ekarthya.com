'use client';

import React from 'react';
import { Controller, Control, FieldPath, FieldValues } from 'react-hook-form';

interface PrimaryToggleProps<
  TFieldValues extends FieldValues = FieldValues,
> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  className?: string;
}

export default function PrimaryToggle<
  TFieldValues extends FieldValues = FieldValues,
>({
  control,
  name,
  label = 'Active Status',
  className = '',
}: PrimaryToggleProps<TFieldValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange } }) => (
        <div className={`flex items-center justify-between pt-1 ${className}`}>
          {label && <span className='font-bold text-gray-700 text-xs'>{label}</span>}
          <label className='relative inline-flex items-center cursor-pointer'>
            <input
              type='checkbox'
              checked={Boolean(value)}
              onChange={(e) => onChange(e.target.checked)}
              className='sr-only peer'
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0F382C]" />
          </label>
        </div>
      )}
    />
  );
}
