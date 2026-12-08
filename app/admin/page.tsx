import { AdminClient } from '@/components/AdminClient';
import { getDataMode } from '@/lib/dataMode';

export default async function AdminPage() {
  return <section className="section"><h1 className="page-title">Data mode</h1><p className="lede">Demo shows seed people, Live shows real people, and Mixed shows both. The database row is authoritative when Supabase is configured.</p><AdminClient initialMode={await getDataMode()}/></section>;
}
