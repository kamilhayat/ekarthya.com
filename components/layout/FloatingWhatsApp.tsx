'use client';

import { useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { X, Sparkles, Send } from 'lucide-react';
import { SITE_CONFIG } from '@/constants/site-config';

export default function FloatingWhatsApp() {
  const [isOpen, setIsOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState('');

  const rawPhone = SITE_CONFIG.contact.phone.replace(/[^0-9]/g, '');
  const cleanPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;

  const quickMessages = [
    '🌸 Need help choosing a floral bouquet',
    '🚚 Need urgent / same-day delivery info',
    '🎁 Want to customize my greeting card note',
    '✨ Inquiry about artisanal DIY craft kits',
  ];

  const handleSend = (textToSend?: string) => {
    const message = textToSend || customMsg.trim() || 'Hi Ekarthya! I need help with an order on your store.';
    const encoded = encodeURIComponent(message);
    const url = `https://wa.me/${cleanPhone}?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  return (
    <div className='fixed bottom-20 md:bottom-6 right-5 z-40 flex flex-col items-end'>
      {isOpen && (
        <div className='mb-3 w-77.5 sm:w-85 bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300'>
          {/* Header */}
          <div className='bg-linear-to-r from-[#075E54] to-[#128C7E] p-4 text-white flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='relative'>
                <div className='w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-serif text-lg font-bold'>
                  🌸
                </div>
                <span className='absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#075E54] rounded-full' />
              </div>
              <div>
                <h4 className='font-bold text-sm leading-tight flex items-center gap-1.5'>
                  {SITE_CONFIG.siteName} Support
                  <Sparkles className='w-3.5 h-3.5 text-secondary-500' />
                </h4>
                <p className='text-[11px] text-emerald-100/90 font-medium'>
                  Online · Replies within minutes
                </p>
              </div>
            </div>

            <button
              type='button'
              onClick={() => setIsOpen(false)}
              className='p-1.5 rounded-full hover:bg-white/20 transition-colors text-white/80 hover:text-white cursor-pointer'
              title='Close'
            >
              <X className='w-4 h-4' />
            </button>
          </div>

          {/* Body */}
          <div className='p-4 bg-stone-50/70 space-y-3'>
            {/* Agent welcome bubble */}
            <div className='bg-white p-3 rounded-2xl rounded-tl-sm border border-stone-200/70 shadow-xs text-xs text-gray-700 leading-relaxed'>
              Hello! 👋 Welcome to Ekarthya. How can we help make your floral & gift order special today?
            </div>

            {/* Quick Option Pills */}
            <div className='space-y-1.5 pt-1'>
              <p className='text-[10px] font-bold uppercase tracking-wider text-gray-400'>
                Quick Questions:
              </p>
              {quickMessages.map((msg, idx) => (
                <button
                  key={idx}
                  type='button'
                  onClick={() => handleSend(msg)}
                  className='w-full text-left text-xs font-semibold text-emerald-900 bg-emerald-50/70 hover:bg-emerald-100/80 border border-emerald-200/60 px-3 py-2 rounded-xl transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer'
                >
                  {msg}
                </button>
              ))}
            </div>

            {/* Text Input Row */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className='flex items-center gap-2 pt-1'
            >
              <input
                type='text'
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                placeholder='Type your message...'
                className='flex-1 bg-white border border-gray-200 rounded-full px-3.5 py-2 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 shadow-2xs'
              />
              <button
                type='submit'
                className='w-8 h-8 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center shadow-md transition-all hover:scale-105 active:scale-95 shrink-0 cursor-pointer'
                title='Send on WhatsApp'
              >
                <Send className='w-3.5 h-3.5 -ml-0.5' />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Trigger Button with Ping Effect */}
      <div className='relative group'>
        {!isOpen && (
          <span className='absolute -top-1 -right-1 flex h-3.5 w-3.5'>
            <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75' />
            <span className='relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white' />
          </span>
        )}

        <button
          type='button'
          onClick={() => setIsOpen(!isOpen)}
          className='flex items-center gap-2.5 px-4 py-3 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full shadow-lg hover:shadow-2xl shadow-emerald-500/30 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer font-bold text-xs'
          aria-label='Chat with us on WhatsApp'
        >
          <FaWhatsapp className='w-6 h-6 text-white' />
          <span className='hidden sm:inline-block font-semibold tracking-wide'>
            {isOpen ? 'Close Chat' : 'Chat on WhatsApp'}
          </span>
        </button>
      </div>
    </div>
  );
}
