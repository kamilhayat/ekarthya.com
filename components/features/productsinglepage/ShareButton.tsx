'use client';

import { useState, useRef, useEffect } from 'react';
import { Share2, Copy, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

interface ShareButtonProps {
  title: string;
  text: string;
  url?: string;
  className?: string;
}

export default function ShareButton({
  title,
  text,
  url,
  className = 'px-4 py-4 rounded-2xl border-2 border-gray-200 flex items-center justify-center hover:border-primary-300 transition-all bg-white/80 backdrop-blur-sm',
}: ShareButtonProps) {
  const [showShareMenu, setShowShareMenu] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showShareMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) {
        setShowShareMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showShareMenu]);

  const getShareUrl = () =>
    url ||
    (typeof window !== 'undefined'
      ? window.location.href
      : '');

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      toast.success('Link copied to clipboard!');
      setShowShareMenu(false);
    } catch {
      toast.error('Unable to copy link. Please try again.');
    }
  };

  const openShareWindow = (shareUrl: string) => {
    window.open(shareUrl, '_blank', 'noopener,noreferrer,width=600,height=500');
    setShowShareMenu(false);
  };

  const shareViaWhatsApp = () => {
    const message = `${text}\n${getShareUrl()}`;
    openShareWindow(`https://wa.me/?text=${encodeURIComponent(message)}`);
  };

  const shareViaFacebook = () => {
    openShareWindow(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getShareUrl())}`,
    );
  };

  const shareViaTwitter = () => {
    openShareWindow(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(getShareUrl())}`,
    );
  };

  const handleShareClick = async () => {
    const shareData = {
      title,
      text,
      url: getShareUrl(),
    };

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        if (!navigator.canShare || navigator.canShare(shareData)) {
          await navigator.share(shareData);
          return;
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
      }
    }

    setShowShareMenu((prev) => !prev);
  };

  return (
    <div className='relative' ref={shareRef}>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleShareClick}
        aria-label='Share product'
        aria-expanded={showShareMenu}
        className={className}
      >
        <Share2 className='w-5 h-5 text-gray-600' />
      </motion.button>

      <AnimatePresence>
        {showShareMenu && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className='absolute bottom-full right-0 mb-2 w-52 rounded-xl border border-gray-100 bg-white shadow-xl overflow-hidden z-20'
          >
            <div className='px-3 py-2 border-b border-gray-100'>
              <p className='text-xs font-bold text-gray-500 uppercase tracking-wider'>
                Share via
              </p>
            </div>
            <div className='p-1'>
              <button
                onClick={copyShareLink}
                className='w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors'
              >
                <Copy className='w-4 h-4' />
                Copy link
              </button>
              <button
                onClick={shareViaWhatsApp}
                className='w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors'
              >
                <Link2 className='w-4 h-4' />
                WhatsApp
              </button>
              <button
                onClick={shareViaFacebook}
                className='w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors'
              >
                <Link2 className='w-4 h-4' />
                Facebook
              </button>
              <button
                onClick={shareViaTwitter}
                className='w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors'
              >
                <Link2 className='w-4 h-4' />
                X (Twitter)
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
