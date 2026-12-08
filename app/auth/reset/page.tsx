import { ResetPasswordClient } from '@/components/ResetPasswordClient';
import { accountsEnabled } from '@/lib/env';
import { redirect } from 'next/navigation';

export default function ResetPasswordPage() {
  if (!accountsEnabled()) redirect('/auth');
  return <section className="section auth-reset-page"><h1 className="page-title">Reset your password</h1><ResetPasswordClient/></section>;
}
