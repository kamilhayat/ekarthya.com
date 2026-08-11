'use client';

import { useState } from 'react';
import { Sparkles, Mail, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { subscribeToNewsletter } from '@/server/actions/newsletter.action';

export default function NewsletterCard() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your email address');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await subscribeToNewsletter(email);

      if (res && (res as any).error) {
        const errorMsg = (res as any).error;
        toast.error(errorMsg);
        return;
      }

      if (res?.success) {
        setIsSuccess(true);
        toast.success(res.message || 'Successfully subscribed!');
        setEmail('');
      } else {
        toast.error((res as any)?.message || 'Failed to subscribe');
      }
    } catch (err: any) {
      toast.error(err.message || 'Subscription failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='p-6 sm:p-10 rounded-3xl bg-white border border-primary-100 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center'>
      <div className='lg:col-span-7 space-y-2 text-left'>
        <span className='px-3.5 py-1 rounded-full bg-primary-50 text-primary-400 text-[10px] font-extrabold uppercase tracking-widest border border-primary-100 inline-flex items-center gap-1.5 shadow-2xs'>
          <Sparkles className='w-3.5 h-3.5 text-secondary-500' /> Join The Botanical Club
        </span>
        <h3 className='font-serif text-2xl sm:text-3xl font-bold text-gray-900'>
          Get 15% Off Your <span className='text-primary-400 italic'>First Order</span>
        </h3>
        <p className='text-xs sm:text-sm text-gray-500 leading-relaxed max-w-md font-medium'>
          Subscribe for fresh bouquet releases, handmade DIY workshop invites, and private sale codes.
        </p>
      </div>

      <div className='lg:col-span-5 w-full'>
        {isSuccess ? (
          <div className='p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs sm:text-sm text-emerald-800 font-semibold animate-in zoom-in-95 duration-300'>
            <CheckCircle2 className='w-5 h-5 text-emerald-600 shrink-0' />
            <span>You&apos;re subscribed! Welcome to Ekarthya VIP.</span>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className='flex flex-col sm:flex-row items-center gap-2.5'>
            <div className='relative w-full'>
              <Mail className='w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2' />
              <input
                type='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                placeholder='Enter your email address'
                className='w-full pl-11 pr-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 transition-all disabled:opacity-50'
              />
            </div>
            <button
              type='submit'
              disabled={isSubmitting}
              className='w-full sm:w-auto px-6 py-3 rounded-2xl bg-primary-400 hover:bg-primary-500 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50 active:scale-95'
            >
              {isSubmitting ? (
                <>
                  <Loader2 className='w-3.5 h-3.5 animate-spin' />
                  <span>Subscribing...</span>
                </>
              ) : (
                <>
                  <span>Subscribe</span>
                  <Send className='w-3.5 h-3.5 text-secondary-300' />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
