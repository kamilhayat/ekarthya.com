'use client';

import { useState, useRef, useEffect } from 'react';
import { Controller, Control, FieldPath, FieldValues } from 'react-hook-form';
import { Phone, Search, ChevronDown } from 'lucide-react';
import {
  defaultCountries,
  parseCountry,
  FlagImage,
  usePhoneInput,
} from 'react-international-phone';
import 'react-international-phone/style.css';

interface PhoneInputProps<TFieldValues extends FieldValues = FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  required?: boolean;
}

const parsedCountries = defaultCountries.map((c) => parseCountry(c));

export default function PhoneInput<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label = 'Phone Number',
  required,
}: PhoneInputProps<TFieldValues>) {
  const [selectedIso2, setSelectedIso2] = useState<string>('in');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedCountry =
    parsedCountries.find((c) => c.iso2 === selectedIso2) || parsedCountries[0];

  const filteredCountries = parsedCountries.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      c.name.toLowerCase().includes(q) ||
      c.dialCode.includes(q) ||
      c.iso2.toLowerCase().includes(q)
    );
  });

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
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
        const { phone, handlePhoneValueChange } = usePhoneInput({
          defaultCountry: 'in',
          value: field.value ?? '',
          onChange: (data) => {
            field.onChange(data.phone);
          },
        });

        return (
          <div className='space-y-1.5 relative' ref={dropdownRef}>
            {label && (
              <label className='block text-sm font-semibold text-gray-800 flex items-center gap-1.5'>
                <Phone className='w-4 h-4 text-[#D9777F]' />
                <span>{label}</span>
                {required && <span className='text-red-500'>*</span>}
              </label>
            )}

            {/* Exactly Matches PrimaryInput shadcn <Input /> Styles */}
            <div
              className={`flex h-11 w-full rounded-xl border ${
                error
                  ? 'border-red-300 ring-2 ring-red-400'
                  : 'border-gray-200 focus-within:ring-2 focus-within:ring-[#D9777F] focus-within:border-transparent'
              } bg-white items-center px-3 text-sm transition-all text-gray-900`}
            >
              {/* Left Integrated Country Selector Chip */}
              <button
                type='button'
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                className='flex items-center gap-1.5 pr-2.5 border-r border-gray-200 text-xs font-bold text-gray-800 shrink-0 cursor-pointer hover:opacity-80 transition-opacity'
              >
                <FlagImage iso2={selectedCountry.iso2} className='w-5 h-3.5 object-cover rounded-sm' />
                <span>+{selectedCountry.dialCode}</span>
                <ChevronDown className='w-3.5 h-3.5 text-[#8A9A86]' />
              </button>

              {/* Seamless Input Box */}
              <input
                type='tel'
                value={phone.replace(`+${selectedCountry.dialCode}`, '').trim()}
                onChange={(e) => {
                  const num = e.target.value;
                  const fullPhone = `+${selectedCountry.dialCode}${num}`;
                  handlePhoneValueChange(e);
                  field.onChange(fullPhone);
                }}
                placeholder='98765 43210'
                className='w-full h-full bg-transparent border-0 focus:outline-none pl-2.5 text-sm text-gray-900 placeholder:text-gray-400 font-normal'
              />
            </div>

            {/* Searchable Country Selector Dropdown Popover */}
            {isDropdownOpen && (
              <div className='absolute left-0 top-full mt-1.5 w-72 max-h-72 bg-white rounded-2xl border border-pink-100 shadow-2xl z-50 p-2.5 space-y-2 overflow-hidden flex flex-col'>
                {/* Search Bar Input */}
                <div className='relative shrink-0'>
                  <Search className='w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2' />
                  <input
                    type='text'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder='Search country or code...'
                    className='w-full pl-9 pr-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#D9777F]'
                    autoFocus
                  />
                </div>

                {/* Filtered Country List */}
                <div className='overflow-y-auto space-y-1 flex-1 pr-1 custom-scrollbar'>
                  {filteredCountries.length === 0 ? (
                    <p className='text-xs text-gray-400 text-center py-4'>
                      No countries found
                    </p>
                  ) : (
                    filteredCountries.map((country) => (
                      <button
                        key={country.iso2}
                        type='button'
                        onClick={() => {
                          setSelectedIso2(country.iso2);
                          setIsDropdownOpen(false);
                          setSearchQuery('');
                          field.onChange(`+${country.dialCode}`);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                          selectedIso2 === country.iso2
                            ? 'bg-[#FFF0F2] text-[#0F382C] font-bold'
                            : 'hover:bg-gray-50 text-gray-700'
                        }`}
                      >
                        <div className='flex items-center gap-2.5 min-w-0'>
                          <FlagImage iso2={country.iso2} className='w-4 h-3 object-cover rounded-sm shrink-0' />
                          <span className='truncate'>{country.name}</span>
                        </div>
                        <span className='font-semibold text-gray-400 shrink-0 ml-2'>
                          +{country.dialCode}
                        </span>
                      </button>
                    ))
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
