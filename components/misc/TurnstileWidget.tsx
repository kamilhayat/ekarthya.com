'use client';

import { Turnstile, TurnstileProps } from '@marsidev/react-turnstile';

interface CustomTurnstileProps extends Omit<TurnstileProps, 'siteKey'> {
  onSuccess?: (token: string) => void;
  onError?: (error: any) => void;
  onExpire?: () => void;
  className?: string;
}

export default function TurnstileWidget({
  onSuccess,
  onError,
  onExpire,
  className = '',
  ...props
}: CustomTurnstileProps) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  if (!siteKey) {
    return null;
  }

  return (
    <div className={`flex justify-center my-3 ${className}`}>
      <Turnstile
        siteKey={siteKey}
        onSuccess={onSuccess}
        onError={onError}
        onExpire={onExpire}
        options={{
          theme: 'light',
          size: 'normal',
        }}
        {...props}
      />
    </div>
  );
}
