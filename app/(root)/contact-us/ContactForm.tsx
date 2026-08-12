'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send, CheckCircle2, User, Mail, Tag, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import PrimaryInput    from '@/components/forms/PrimaryInput';
import PrimarySelect   from '@/components/forms/PrimarySelect';
import PrimaryTextarea from '@/components/forms/PrimaryTextarea';
import SubmitButton    from '@/components/misc/SubmitButton';
import { contactSchema, ContactFormData } from '@/server/schemas';
import { submitContactMessage } from '@/server/actions/contact.action';

const SUBJECT_OPTIONS = [
  'Order Enquiry',
  'Custom Bouquet Request',
  'Corporate Gifting',
  'DIY Kit Help',
  'Delivery Question',
  'General Query',
].map((s) => ({ label: s, value: s }));

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const { control, handleSubmit, reset, formState: { isSubmitting } } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '' },
  });

  const onSubmit = async (data: ContactFormData) => {
    try {
      const result = await submitContactMessage(data);
      if (result?.success) {
        setSubmitted(true);
        toast.success(result.message);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Something went wrong. Please try again.');
    }
  };

  if (submitted) {
    return (
      <div className='flex flex-col items-center justify-center text-center py-12 gap-4'>
        <div className='w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center'>
          <CheckCircle2 className='w-8 h-8 text-emerald-500' />
        </div>
        <h3 className='font-serif text-xl font-bold text-gray-900'>Message Sent!</h3>
        <p className='text-sm text-gray-500 font-medium max-w-xs leading-relaxed'>
          Thank you for reaching out. We'll get back to you within 24 hours.
        </p>
        <button
          type='button'
          onClick={() => { setSubmitted(false); reset(); }}
          className='mt-2 text-xs font-bold text-primary-500 hover:text-primary-600 underline underline-offset-2 cursor-pointer transition-colors'
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
      <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
        <PrimaryInput
          control={control}
          name='name'
          label='Your Name'
          icon={User}
          placeholder='e.g. Priya Sharma'
          required
        />
        <PrimaryInput
          control={control}
          name='email'
          label='Email Address'
          icon={Mail}
          type='email'
          placeholder='your@email.com'
          required
        />
      </div>

      <PrimarySelect
        control={control}
        name='subject'
        label='Subject'
        icon={Tag}
        options={SUBJECT_OPTIONS}
        placeholder='Select a topic...'
        required
      />

      <PrimaryTextarea
        control={control}
        name='message'
        label='Your Message'
        icon={MessageSquare}
        placeholder='Tell us how we can help you...'
        rows={5}
        required
      />

      <SubmitButton
        text={isSubmitting ? 'Sending...' : 'Send Message'}
        isLoading={isSubmitting}
        icon={Send}
        className='w-full'
      />
    </form>
  );
}
