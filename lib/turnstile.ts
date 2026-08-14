import { AppError, StatusCodes } from '@/lib/actionHelpers';

export async function verifyTurnstileToken(token: string) {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    // If not configured, bypass gracefully in dev
    return true;
  }

  if (!token) {
    throw new AppError(
      'CAPTCHA verification failed. Please complete the security challenge.',
      StatusCodes.BAD_REQUEST,
    );
  }

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secretKey);
    formData.append('response', token);

    const response = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    const data = await response.json();

    if (!data.success) {
      console.warn('Turnstile verification failed:', data);
      throw new AppError(
        'Security verification failed. Please try again.',
        StatusCodes.BAD_REQUEST,
      );
    }

    return true;
  } catch (error: any) {
    if (error instanceof AppError) throw error;
    console.error('Turnstile verification error:', error);
    throw new AppError(
      'Failed to verify security challenge.',
      StatusCodes.INTERNAL_SERVER_ERROR,
    );
  }
}
