import SignUpPageClient from './SignUpPageClient';
import { sanitizeCallbackUrl } from '@/lib/authRedirect';

type SignUpPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(params.callbackUrl);

  return <SignUpPageClient callbackUrl={callbackUrl} />;
}
