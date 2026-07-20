import Link from 'next/link';
import { ProfileActions } from '@/components/ProfileActions';
import { getProfile } from '@/lib/store';
import { getViewer } from '@/lib/viewer';

export default async function ProfilePage() {
  const viewer = await getViewer();
  if (!viewer) return <section className="section"><h1 className="page-title">Your Merge Request profile.</h1><p className="lede">Use a safe demo persona now or create a real account through Supabase.</p><div className="actions"><Link className="button primary" href="/demo">Choose demo account</Link><Link className="button" href="/auth?mode=signup">Create real account</Link></div></section>;
  const profile = await getProfile(viewer.id);
  if (!profile) return <div className="empty">Profile setup is not complete.</div>;
  return <section className="section profile-editor-page"><div className="profile-editor-header"><div><p className="kicker">Your dating profile</p><h1 className="page-title">Make it easy to<br/>start something real.</h1><p className="lede">Photos create the first impression. Prompts give someone a reason to stay and respond.</p></div><div className="profile-editor-summary card"><img src={profile.photoUrl} alt="Profile avatar"/><div><h2>{profile.displayName}{profile.age ? `, ${profile.age}` : ''}</h2><p>{profile.location || 'Add your location'}</p><div><span><strong>{profile.rating}</strong> Aura</span><span><strong>{profile.tier}</strong> tier</span><span><strong>{profile.visible ? 'On' : profile.visibilityOptIn ? 'Waiting' : 'Off'}</strong> feed</span></div><Link className="button" href={`/profiles/${profile.id}`}>Preview full profile</Link></div></div></div><div className="card profile-editor-card"><div className="section-head"><div><span className="eyebrow">Profile setup</span><h2>Build your profile</h2></div><p className="muted">Visibility still requires opt-in and a Rizzler rating of 1200 or higher.</p></div><ProfileActions profile={profile}/></div></section>;
}
