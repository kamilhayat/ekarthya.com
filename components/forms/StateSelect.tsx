'use client';

import { useState, useRef, useEffect } from 'react';
import { Controller, Control, FieldPath, FieldValues } from 'react-hook-form';
import { Landmark, Search, ChevronDown, Check } from 'lucide-react';

interface StateSelectProps<TFieldValues extends FieldValues = FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  required?: boolean;
}

const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export default function StateSelect<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label = 'State',
  required,
}: StateSelectProps<TFieldValues>) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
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
        const selectedState = field.value || '';

        const filteredStates = INDIAN_STATES.filter((stateName) =>
          stateName.toLowerCase().includes(searchQuery.toLowerCase().trim()),
        );

        return (
          <div className='space-y-1.5 relative' ref={dropdownRef}>
            {label && (
              <label className='text-sm font-semibold text-gray-800 flex items-center gap-1.5'>
                <Landmark className='w-4 h-4 text-[#D9777F]' />
                <span>{label}</span>
                {required && <span className='text-red-500'>*</span>}
              </label>
            )}

            {/* Dropdown Trigger Button matching PrimaryInput */}
            <button
              type='button'
              onClick={() => setIsOpen((prev) => !prev)}
              className={`flex h-11 w-full rounded-xl border ${
                error
                  ? 'border-red-300 ring-2 ring-red-400'
                  : 'border-gray-200 focus:ring-2 focus:ring-[#D9777F] focus:border-transparent'
              } bg-white items-center justify-between px-3.5 text-sm transition-all text-gray-900 cursor-pointer`}
            >
              <span className={selectedState ? 'text-gray-900 font-medium' : 'text-gray-400'}>
                {selectedState || 'Select State'}
              </span>
              <ChevronDown className='w-4 h-4 text-[#8A9A86] shrink-0' />
            </button>

            {/* Searchable Dropdown Popover */}
            {isOpen && (
              <div className='absolute left-0 right-0 top-full mt-1.5 max-h-64 bg-white rounded-2xl border border-pink-100 shadow-2xl z-50 p-2 space-y-2 overflow-hidden flex flex-col'>
                {/* Search Bar Input */}
                <div className='relative shrink-0'>
                  <Search className='w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2' />
                  <input
                    type='text'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder='Search state...'
                    className='w-full pl-9 pr-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#D9777F]'
                    autoFocus
                  />
                </div>

                {/* Filtered State List */}
                <div className='overflow-y-auto space-y-1 flex-1 pr-1 custom-scrollbar'>
                  {filteredStates.length === 0 ? (
                    <p className='text-xs text-gray-400 text-center py-3'>
                      No state found
                    </p>
                  ) : (
                    filteredStates.map((stateName) => {
                      const isSelected = selectedState === stateName;

                      return (
                        <button
                          key={stateName}
                          type='button'
                          onClick={() => {
                            field.onChange(stateName);
                            setIsOpen(false);
                            setSearchQuery('');
                          }}
                          className={`w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#FFF0F2] text-[#0F382C] font-bold'
                              : 'hover:bg-gray-50 text-gray-700 font-normal'
                          }`}
                        >
                          <span className='truncate'>{stateName}</span>
                          {isSelected && (
                            <Check className='w-3.5 h-3.5 text-[#0F382C] shrink-0 ml-2' />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}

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
