import { AdminClient } from '@/components/AdminClient';
import { getDataMode } from '@/lib/dataMode';

export default async function AdminPage() {
  return <section className="section"><p className="kicker">Operator control</p><h1 className="page-title">Switch the people layer.</h1><p className="lede">Demo shows seed people, Live shows real people, and Mixed shows both. The database row is authoritative when Supabase is configured.</p><AdminClient initialMode={await getDataMode()}/></section>;
}
