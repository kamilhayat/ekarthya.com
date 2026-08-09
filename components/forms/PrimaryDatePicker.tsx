'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Controller, Control, FieldPath, FieldValues } from 'react-hook-form';
import {
  Calendar as CalendarIcon,
  LucideIcon,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  format,
  parseISO,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  isBefore,
  startOfDay,
} from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

interface PrimaryDatePickerProps<
  TFieldValues extends FieldValues = FieldValues,
> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  placeholder?: string;
  icon?: LucideIcon;
  required?: boolean;
  className?: string;
}

export default function PrimaryDatePicker<
  TFieldValues extends FieldValues = FieldValues,
>({
  control,
  name,
  label = 'Expiration Date',
  placeholder = 'Select expiration date...',
  icon: Icon = CalendarIcon,
  required,
  className = '',
}: PrimaryDatePickerProps<TFieldValues>) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { error } }) => {
        const selectedDate = field.value
          ? typeof field.value === 'string'
            ? parseISO(field.value)
            : new Date(field.value)
          : undefined;

        const handleDateSelect = (day: Date) => {
          field.onChange(format(day, 'yyyy-MM-dd'));
          setIsOpen(false);
        };

        const handleClear = (e: React.MouseEvent) => {
          e.stopPropagation();
          field.onChange('');
        };

        // Calculate Calendar Grid Days
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);
        const days = eachDayOfInterval({ start: startDate, end: endDate });
        const today = startOfDay(new Date());

        return (
          <div className='space-y-1.5' ref={containerRef}>
            {label && (
              <label className='flex items-center gap-1.5 text-sm font-semibold text-gray-800'>
                {Icon && <Icon className='w-4 h-4 text-[#D9777F]' />}
                <span>{label}</span>
                {required && <span className='text-red-500'>*</span>}
              </label>
            )}

            <div className='relative'>
              <button
                type='button'
                onClick={() => setIsOpen((prev) => !prev)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs bg-white text-gray-800 focus:outline-none focus:ring-2 transition-all cursor-pointer flex items-center justify-between shadow-2xs ${error
                    ? 'border-red-300 focus:ring-red-400'
                    : 'border-gray-200 focus:ring-[#D9777F]'
                  } ${className}`}
              >
                <div className='flex items-center gap-2 min-w-0'>
                  <CalendarIcon className='w-4 h-4 text-gray-400 shrink-0' />
                  <span
                    className={
                      selectedDate && !isNaN(selectedDate.getTime())
                        ? 'font-bold text-[#0F382C]'
                        : 'text-gray-400'
                    }
                  >
                    {selectedDate && !isNaN(selectedDate.getTime())
                      ? format(selectedDate, 'MMM dd, yyyy')
                      : placeholder}
                  </span>
                </div>

                {selectedDate && !isNaN(selectedDate.getTime()) && (
                  <span
                    onClick={handleClear}
                    className='p-0.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer'
                    title='Clear date'
                  >
                    <X className='w-3.5 h-3.5' />
                  </span>
                )}
              </button>

              {/* Custom Pure Tailwind Aesthetic Calendar Popover */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className='absolute left-0 bottom-full mb-2 w-72 bg-white rounded-2xl border border-pink-100 shadow-2xl z-50 p-4 space-y-3 font-sans'
                  >
                    {/* Header Navigation */}
                    <div className='flex items-center justify-between pb-2 border-b border-gray-100'>
                      <h4 className='font-serif font-bold text-sm text-[#0F382C]'>
                        {format(currentMonth, 'MMMM yyyy')}
                      </h4>
                      <div className='flex items-center gap-1'>
                        <button
                          type='button'
                          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                          className='p-1 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors cursor-pointer'
                          title='Previous Month'
                        >
                          <ChevronLeft className='w-4 h-4' />
                        </button>
                        <button
                          type='button'
                          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                          className='p-1 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors cursor-pointer'
                          title='Next Month'
                        >
                          <ChevronRight className='w-4 h-4' />
                        </button>
                      </div>
                    </div>

                    {/* Weekday Labels */}
                    <div className='grid grid-cols-7 gap-1 text-center'>
                      {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                        <span
                          key={d}
                          className='text-[10px] font-bold text-[#D9777F] uppercase tracking-wider py-1'
                        >
                          {d}
                        </span>
                      ))}
                    </div>

                    {/* Month Days Grid */}
                    <div className='grid grid-cols-7 gap-1 text-center text-xs'>
                      {days.map((day) => {
                        const isSelected = selectedDate && isSameDay(day, selectedDate);
                        const isCurrentMonth = isSameMonth(day, currentMonth);
                        const isDisabled = isBefore(day, today);
                        const isTodayDate = isToday(day);

                        if (!isCurrentMonth) {
                          return (
                            <div
                              key={day.toISOString()}
                              className='w-8 h-8 flex items-center justify-center text-gray-300 text-xs font-medium mx-auto'
                            >
                              {format(day, 'd')}
                            </div>
                          );
                        }

                        return (
                          <button
                            key={day.toISOString()}
                            type='button'
                            disabled={isDisabled}
                            onClick={() => handleDateSelect(day)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold transition-all cursor-pointer mx-auto ${isSelected
                                ? 'bg-[#0F382C] text-[#FAF7F2] font-bold shadow-xs'
                                : isDisabled
                                  ? 'text-gray-300 cursor-not-allowed'
                                  : isTodayDate
                                    ? 'border border-[#D9777F] text-[#D9777F] font-bold hover:bg-pink-50'
                                    : 'text-gray-700 hover:bg-pink-50 hover:text-[#0F382C]'
                              }`}
                          >
                            {format(day, 'd')}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {error && (
              <p className='text-xs text-red-500 font-medium pt-0.5'>
                {error.message}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}
