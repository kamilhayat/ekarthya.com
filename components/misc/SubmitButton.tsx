'use client';

import React, { ButtonHTMLAttributes } from 'react';
import { LucideIcon, Loader2 } from 'lucide-react';

interface SubmitButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  text?: string;
  isLoading?: boolean;
  icon?: LucideIcon;
}

export default function SubmitButton({
  text = 'Submit',
  isLoading = false,
  icon: Icon,
  disabled,
  className = '',
  children,
  ...props
}: SubmitButtonProps) {
  const baseClasses = className.includes('w-') ? '' : 'w-full';
  const pyClasses = className.includes('py-') ? '' : 'py-2.5';
  const pxClasses = className.includes('px-') ? '' : 'px-4';
  const roundedClasses = className.includes('rounded-') ? '' : 'rounded-xl';
  const bgClasses = className.includes('bg-') ? '' : 'bg-primary-400 hover:bg-primary-500 text-white';

  return (
    <button
      type='submit'
      disabled={disabled || isLoading}
      className={`${baseClasses} ${pyClasses} ${pxClasses} ${roundedClasses} ${bgClasses} font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className='w-4 h-4 animate-spin text-secondary-300' />
      ) : Icon ? (
        <Icon className='w-4 h-4 text-secondary-300' />
      ) : null}
      <span>{children || text}</span>
    </button>
  );
}
