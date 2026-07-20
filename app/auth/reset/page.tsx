import { ResetPasswordClient } from '@/components/ResetPasswordClient';
import { env } from '@/lib/env';

export default function ResetPasswordPage() {
  return <section className="section auth-reset-page"><div><p className="kicker">&#47;&#47; RECOVERY MODE</p><h1 className="page-title">Reset the credential.<br/>Keep the progress.</h1><p className="lede">Your lessons, challenge scores, profile, and matches will stay exactly where you left them.</p></div><ResetPasswordClient url={env.supabaseUrl} anonKey={env.supabaseAnonKey}/></section>;
}
