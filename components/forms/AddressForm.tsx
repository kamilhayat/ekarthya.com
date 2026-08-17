'use client';

import { useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addressSchema, AddressFormData } from '@/server/schemas';
import { usePincodeLookup } from '@/hooks/usePincodeLookup';
import { useAddAddress, useUpdateAddress } from '@/hooks/useAddresses';
import { Home, Briefcase, MapPin, User, Mail, Hash } from 'lucide-react';
import PrimaryInput from '@/components/forms/PrimaryInput';
import PrimaryTextarea from '@/components/forms/PrimaryTextarea';
import PhoneInput from '@/components/forms/PhoneInput';
import StateSelect from '@/components/forms/StateSelect';
import SubmitButton from '@/components/misc/SubmitButton';
import { SavedAddress } from '@/hooks/useAddresses';

interface AddressFormProps {
  initialData?: SavedAddress | null;
  onCancel?: () => void;
  onSuccess?: () => void;
}

const LABEL_OPTIONS = [
  { id: 'Home', title: 'Home', icon: Home },
  { id: 'Work', title: 'Work', icon: Briefcase },
  { id: 'Other', title: 'Other', icon: MapPin },
] as const;

export default function AddressForm({
  initialData,
  onCancel,
  onSuccess,
}: AddressFormProps) {
  const addAddressMutation = useAddAddress();
  const updateAddressMutation = useUpdateAddress();

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      name: initialData?.name || '',
      phone: initialData?.phone || '',
      email: initialData?.email || '',
      address: initialData?.address || '',
      pincode: initialData?.pincode || '',
      state: initialData?.state || '',
      label: (initialData?.label as any) || 'Home',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || '',
        phone: initialData.phone || '',
        email: initialData.email || '',
        address: initialData.address || '',
        pincode: initialData.pincode || '',
        state: initialData.state || '',
        label: (initialData.label as any) || 'Home',
      });
    }
  }, [initialData, reset]);

  const selectedLabel = watch('label');
  const watchedPincode = watch('pincode');

  const handleStateDetected = useCallback(
    (detectedState: string) => {
      setValue('state', detectedState, { shouldValidate: true });
    },
    [setValue],
  );

  usePincodeLookup(watchedPincode, handleStateDetected);

  const handleFormSubmit = async (data: AddressFormData) => {
    if (initialData?.id) {
      await updateAddressMutation.mutateAsync({
        id: initialData.id,
        data: {
          label: data.label,
          name: data.name,
          phone: data.phone,
          email: data.email,
          address: data.address,
          pincode: data.pincode,
          state: data.state,
        },
      });
    } else {
      await addAddressMutation.mutateAsync({
        label: data.label,
        name: data.name,
        phone: data.phone,
        email: data.email,
        address: data.address,
        pincode: data.pincode,
        state: data.state,
      });
    }

    reset();
    if (onSuccess) onSuccess();
  };

  const isLoading = isSubmitting || addAddressMutation.isPending || updateAddressMutation.isPending;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className='space-y-3.5 pt-0.5 custom-scrollbar pr-1'>
      {/* 1. Full Name */}
      <PrimaryInput
        control={control}
        name='name'
        label='Full Name'
        icon={User}
        required
        placeholder='e.g. Ananya Sharma'
      />

      {/* 2. Phone & Email (2-Columns) */}
      <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
        <PhoneInput
          control={control}
          name='phone'
          label='Phone Number'
          required
        />

        <PrimaryInput
          control={control}
          name='email'
          label='Email Address'
          icon={Mail}
          type='email'
          placeholder='ananya@gmail.com'
        />
      </div>

      {/* 3. Full Width Shipping Address */}
      <PrimaryTextarea
        control={control}
        name='address'
        label='Shipping Address'
        icon={MapPin}
        required
        rows={2}
        placeholder='Flat / House No., Building Name, Street, City, Area'
      />

      {/* 4. Pincode & Auto-detectable State Select*/}
      <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
        <PrimaryInput
          control={control}
          name='pincode'
          label='Pincode'
          icon={Hash}
          required
          maxLength={6}
          placeholder='110017'
        />

        <StateSelect
          control={control}
          name='state'
          label='State'
          required
        />
      </div>

      {/* 5. Save Address As */}
      <div className='space-y-1.5 pt-0.5'>
        <label className='text-xs font-semibold text-gray-800 block'>
          Save Address As <span className='text-red-500'>*</span>
        </label>

        <div className='grid grid-cols-3 gap-2.5'>
          {LABEL_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isSelected = selectedLabel === opt.id;

            return (
              <button
                key={opt.id}
                type='button'
                onClick={() => setValue('label', opt.id)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F382C] text-white border-[#0F382C] shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-[#D9777F]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-secondary-500' : 'text-gray-400'}`} />
                <span>{opt.title}</span>
              </button>
            );
          })}
        </div>
        {errors.label && (
          <p className='text-xs text-red-500 font-medium pt-0.5'>
            {errors.label.message}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className='flex items-center gap-2.5 pt-2'>
        {onCancel && (
          <button
            type='button'
            onClick={onCancel}
            className='w-1/3 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold text-xs sm:text-sm hover:bg-gray-200 transition-colors cursor-pointer'
          >
            Cancel
          </button>
        )}
        <div className={onCancel ? 'w-2/3' : 'w-full'}>
          <SubmitButton
            text={initialData ? 'Update Address' : 'Save & Select Address'}
            isLoading={isLoading}
          />
        </div>
      </div>
    </form>
  );
}
