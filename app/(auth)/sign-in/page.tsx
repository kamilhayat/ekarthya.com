import SignInPageClient from './SignInPageClient';
import { sanitizeCallbackUrl } from '@/lib/authRedirect';

type SignInPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(params.callbackUrl);

  return <SignInPageClient callbackUrl={callbackUrl} />;
}
