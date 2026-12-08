import { ProfilePhoto } from '@/components/ProfilePhoto';
import Link from 'next/link';
import { BriefcaseBusiness, GraduationCap, Heart, Home, MapPin, Ruler, Sparkles, UserRound } from 'lucide-react';
import type { Profile } from '@/lib/types';

const intentLabels = {
  'long-term': 'Long-term relationship',
  'long-term-open': 'Long-term, open to short',
  'short-term-open': 'Short-term, open to long',
  'figuring-it-out': 'Figuring out my dating goals'
};
const relationshipLabels = { monogamy: 'Monogamy', 'non-monogamy': 'Non-monogamy', 'open-to-either': 'Open to either' };

function heightLabel(heightCm: number) {
  const inches = Math.round(heightCm / 2.54);
  return `${Math.floor(inches / 12)}'${inches % 12}\" · ${heightCm} cm`;
}

export function ProfileDetail({ profile, backHref = '/feed', own = false, demoMode = false }: { profile: Profile; backHref?: string; own?: boolean; demoMode?: boolean }) {
  const photos = profile.photos.length ? profile.photos : [profile.photoUrl];
  const facts = [
    profile.location && { icon: MapPin, text: profile.location },
    profile.occupation && { icon: BriefcaseBusiness, text: profile.occupation },
    profile.education && { icon: GraduationCap, text: profile.education },
    profile.hometown && { icon: Home, text: `From ${profile.hometown}` },
    profile.heightCm && { icon: Ruler, text: heightLabel(profile.heightCm) },
    profile.pronouns && { icon: UserRound, text: profile.pronouns }
  ].filter(Boolean) as Array<{ icon: typeof MapPin; text: string }>;

  return <div className="profile-detail-page">
    <div className="profile-detail-top"><Link className="button" href={backHref}>Back</Link>{own && <Link className="button primary" href="/profile">Edit profile</Link>}</div>
    <article className="dating-profile">
      <div className="dating-profile-photo dating-profile-cover"><ProfilePhoto fallback={profile.photoUrl} src={photos[0]} alt={`${profile.displayName}'s profile`}/><div><h1>{profile.displayName}{profile.age ? `, ${profile.age}` : ''}</h1>{profile.location && <span><MapPin size={15}/>{profile.location}</span>}</div></div>
      <section className="dating-profile-section intro">{profile.bio ? <div><span className="eyebrow">About me</span><p>{profile.bio}</p></div> : <div><span className="eyebrow">Profile</span><p>Start with the details below.</p></div>}<div className="aura-pill"><strong>{profile.rating}</strong><span>Aura · {profile.tier}</span></div></section>
      {facts.length > 0 && <section className="dating-profile-facts">{facts.map(({ icon: Icon, text }) => <div key={text}><Icon size={18}/><span>{text}</span></div>)}</section>}
      {profile.prompts.map((prompt, index) => <div key={`${prompt.question}-${index}`}>
        <section className="dating-prompt"><span>{prompt.question}</span><p>{prompt.answer}</p></section>
        {photos[index + 1] && <div className="dating-profile-photo"><ProfilePhoto fallback={profile.photoUrl} src={photos[index + 1]} alt={`${profile.displayName}, photo ${index + 2}`}/></div>}
      </div>)}
      {profile.voiceUrl && <section className="dating-voice-prompt"><span className="eyebrow">Hear their answer</span><h2>{profile.voicePrompt}</h2><audio controls preload="metadata" src={profile.voiceUrl}/>{profile.voiceDurationSeconds && <small>{profile.voiceDurationSeconds} second voice answer</small>}</section>}
      {photos.slice(profile.prompts.length + 1).map((photo, index) => <div className="dating-profile-photo" key={photo}><ProfilePhoto fallback={profile.photoUrl} src={photo} alt={`${profile.displayName}, photo ${profile.prompts.length + index + 2}`}/></div>)}
      {(profile.datingIntent || profile.relationshipStyle) && <section className="dating-profile-section profile-intentions">{profile.datingIntent && <div><span className="eyebrow">Looking for</span><strong>{intentLabels[profile.datingIntent]}</strong></div>}{profile.relationshipStyle && <div><span className="eyebrow">Relationship style</span><strong>{relationshipLabels[profile.relationshipStyle]}</strong></div>}</section>}
      {(profile.interests.length > 0 || profile.isSeed) && <section className="dating-profile-section">{profile.interests.length > 0 && <div><span className="eyebrow">Interests</span><div className="detail-interests">{profile.interests.map((interest) => <span key={interest}>{interest}</span>)}</div></div>}{profile.isSeed && <small className="demo-profile-note"><Sparkles size={14}/> Illustrated demo profile</small>}</section>}
      {!own && <div className="dating-profile-cta"><Link className="button primary" href={demoMode ? `/dm-practice/${profile.id}` : `/practice/${profile.id}`}><Heart size={17}/> {demoMode ? 'Practice DMs after matching' : 'Like and practice an opener'}</Link></div>}
    </article>
  </div>;
}
