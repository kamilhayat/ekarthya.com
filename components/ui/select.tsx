'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, LucideIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface SelectOption {
  label: string;
  value: string;
  icon?: LucideIcon;
}

export interface SelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: LucideIcon;
  className?: string;
  direction?: 'down' | 'up';
}

export default function Select({
  options,
  value,
  onChange,
  placeholder = 'Select option...',
  icon: LeadingIcon,
  className = '',
  direction = 'down',
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isUp = direction === 'up';

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type='button'
        onClick={() => setIsOpen((prev) => !prev)}
        className='flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#D9777F] transition-all cursor-pointer shadow-2xs justify-between w-full'
      >
        <div className='flex items-center gap-2 min-w-0'>
          {LeadingIcon && <LeadingIcon className='w-3.5 h-3.5 text-gray-400 shrink-0' />}
          <span className='truncate text-gray-800'>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-gray-400 shrink-0 transition-transform duration-200 ${
            isOpen ? (isUp ? 'rotate-0 text-[#0F382C]' : 'rotate-180 text-[#0F382C]') : (isUp ? 'rotate-180' : '')
          }`}
        />
      </button>

      {/* Custom Floating Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: isUp ? -6 : 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: isUp ? -6 : 6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className={`absolute right-0 ${
              isUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
            } w-48 bg-white rounded-2xl border border-pink-100 shadow-2xl z-50 p-1.5 space-y-0.5 max-h-56 overflow-y-auto custom-scrollbar`}
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              const OptIcon = opt.icon;

              return (
                <button
                  key={opt.value}
                  type='button'
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FFF0F2] text-[#0F382C] font-bold'
                      : 'hover:bg-gray-50 text-gray-700 font-medium'
                  }`}
                >
                  <div className='flex items-center gap-2 min-w-0'>
                    {OptIcon && (
                      <OptIcon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? 'text-[#D9777F]' : 'text-gray-400'
                        }`}
                      />
                    )}
                    <span className='truncate'>{opt.label}</span>
                  </div>
                  {isSelected && (
                    <Check className='w-3.5 h-3.5 text-[#0F382C] shrink-0 ml-2' />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
