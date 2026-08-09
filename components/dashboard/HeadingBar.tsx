'use client';

import React from 'react';

export interface HeadingBarProps {
  title: string;
  description?: string;
  filterBar?: React.ReactNode;
}

export default function HeadingBar({
  title,
  description,
  filterBar,
}: HeadingBarProps) {
  return (
    <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-4'>
      <div className='space-y-0.5 min-w-0'>
        <h1 className='font-serif text-2xl sm:text-3xl font-bold text-[#0F382C] truncate'>
          {title}
        </h1>
        {description && (
          <p className='text-xs text-gray-500 font-medium leading-relaxed'>
            {description}
          </p>
        )}
      </div>
      {filterBar}
    </div>
  );
}
