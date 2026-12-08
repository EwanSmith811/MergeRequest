'use client';

import { MAX_PROFILE_PHOTO_BYTES } from '@/lib/profilePhoto';
import { ProfilePhoto } from '@/components/ProfilePhoto';

import { ImagePlus, MapPin, Minus, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { ProfileVoiceRecorder } from '@/components/ProfileVoiceRecorder';
import type { DatingIntent, Gender, Profile, ProfilePrompt, RelationshipStyle } from '@/lib/types';

const genderOptions: { value: Gender; label: string }[] = [
  { value: 'woman', label: 'Women' }, { value: 'man', label: 'Men' }, { value: 'nonbinary', label: 'Nonbinary people' }
];
const promptOptions = [
  'Together, we could', 'The way to win me over is', 'I geek out on', 'A life goal of mine',
  'My simple pleasures', 'The hallmark of a good relationship is', 'I am looking for',
  'The best way to ask me out is', 'A random fact I love', 'My most irrational fear'
];

type PhotoDraft = { id: string; url: string; file?: File };

function parseInterests(value: string) {
  const seen = new Set<string>();
  return value.split(/[,;\n]+/).map((item) => item.trim()).filter((item) => {
    const key = item.toLocaleLowerCase();
    if (!item || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function responseMessage(response: Response) {
  const data = await response.json().catch(() => null) as { error?: string } | null;
  return data?.error || 'Something went wrong. Please try again.';
}

function initialPrompts(profile: Profile): ProfilePrompt[] {
  return Array.from({ length: 3 }, (_, index) => profile.prompts[index] ?? { question: promptOptions[index], answer: '' });
}

export function ProfileActions({ profile, onboarding = false }: { profile: Profile; onboarding?: boolean }) {
  const router = useRouter();
  const photoInputId = useId();
  const objectUrls = useRef(new Set<string>());
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [seeking, setSeeking] = useState<Gender[]>(profile.seeking);
  const [bio, setBio] = useState(profile.bio);
  const [interests, setInterests] = useState(profile.interests.join(', '));
  const [photos, setPhotos] = useState<PhotoDraft[]>(profile.photos.map((url) => ({ id: url, url })));
  const [prompts, setPrompts] = useState<ProfilePrompt[]>(initialPrompts(profile));
  const [age, setAge] = useState(profile.age?.toString() ?? '');
  const [pronouns, setPronouns] = useState(profile.pronouns);
  const [location, setLocation] = useState(profile.location);
  const [occupation, setOccupation] = useState(profile.occupation);
  const [education, setEducation] = useState(profile.education);
  const [hometown, setHometown] = useState(profile.hometown);
  const [heightCm, setHeightCm] = useState(profile.heightCm?.toString() ?? '');
  const [datingIntent, setDatingIntent] = useState<DatingIntent | ''>(profile.datingIntent ?? '');
  const [relationshipStyle, setRelationshipStyle] = useState<RelationshipStyle | ''>(profile.relationshipStyle ?? '');
  const [voicePrompt, setVoicePrompt] = useState(profile.voicePrompt);
  const [voiceUrl, setVoiceUrl] = useState(profile.voiceUrl);
  const [voiceDurationSeconds, setVoiceDurationSeconds] = useState(profile.voiceDurationSeconds);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [visible, setVisible] = useState(profile.visibilityOptIn);
  const [ageConfirmed, setAgeConfirmed] = useState(profile.ageVerified);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ kind: 'good' | 'bad'; text: string } | null>(null);
  const interestList = parseInterests(interests);

  useEffect(() => () => { objectUrls.current.forEach((url) => URL.revokeObjectURL(url)); }, []);

  function toggleSeeking(value: Gender) {
    setSeeking((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  }

  function choosePhoto(file: File | undefined) {
    setNote(null);
    if (!file) return;
    if (photos.length >= 6) return setNote({ kind: 'bad', text: 'Your profile can have up to six photos.' });
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return setNote({ kind: 'bad', text: 'Use a JPG, PNG, or WebP image.' });
    if (file.size > MAX_PROFILE_PHOTO_BYTES) return setNote({ kind: 'bad', text: 'Each photo must be smaller than 4 MB.' });
    const url = URL.createObjectURL(file);
    objectUrls.current.add(url);
    setPhotos((current) => [...current, { id: crypto.randomUUID(), url, file }]);
  }

  function removePhoto(index: number) {
    if (photos.length === 1) return setNote({ kind: 'bad', text: 'Keep at least one profile photo.' });
    const removed = photos[index];
    if (removed.file) { URL.revokeObjectURL(removed.url); objectUrls.current.delete(removed.url); }
    setPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index));
  }

  function updatePrompt(index: number, patch: Partial<ProfilePrompt>) {
    setPrompts((current) => current.map((prompt, promptIndex) => promptIndex === index ? { ...prompt, ...patch } : prompt));
  }

  function validationMessage() {
    if (!displayName.trim()) return 'Enter a display name.';
    if (!seeking.length) return 'Choose at least one type of person you want to meet.';
    if (!age || Number(age) < 18 || Number(age) > 100) return 'Enter an age between 18 and 100.';
    if (location.trim().length < 2) return 'Add your city or neighborhood.';
    if (interestList.length > 8) return 'Keep your profile to eight interests or fewer.';
    if (prompts.some((prompt) => prompt.answer.trim().length > 0 && prompt.answer.trim().length < 10)) return 'Any prompt you answer needs at least 10 characters.';
    if (!photos.length) return 'Add at least one photo.';
    if (!ageConfirmed) return 'Confirm that you are 18 or older.';
    if (voiceBusy) return 'Wait for your voice answer to finish uploading.';
    return '';
  }

  async function uploadPhoto(file: File) {
    const form = new FormData();
    form.set('photo', file);
    const response = await fetch('/api/profile/photo', { method: 'POST', body: form });
    if (!response.ok) throw new Error(await responseMessage(response));
    return ((await response.json()) as { photoUrl: string }).photoUrl;
  }

  async function save() {
    const validation = validationMessage();
    if (validation) return setNote({ kind: 'bad', text: validation });
    setBusy(true);
    setNote(null);
    try {
      const photoUrls: string[] = [];
      for (const photo of photos) photoUrls.push(photo.file ? await uploadPhoto(photo.file) : photo.url);
      const answeredPrompts = prompts.filter((prompt) => prompt.answer.trim()).map((prompt) => ({ question: prompt.question, answer: prompt.answer.trim() }));
      const response = await fetch('/api/profile', {
        method: 'PATCH', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          displayName: displayName.trim(), gender, seeking, bio: bio.trim(), interests: interestList,
          photoUrl: photoUrls[0], photos: photoUrls, prompts: answeredPrompts, age: Number(age),
          pronouns: pronouns.trim(), location: location.trim(), occupation: occupation.trim(),
          education: education.trim(), hometown: hometown.trim(), heightCm: heightCm ? Number(heightCm) : undefined,
          datingIntent: datingIntent || undefined, relationshipStyle: relationshipStyle || undefined,
          voicePrompt: voiceUrl ? voicePrompt : '', voiceUrl, voiceDurationSeconds,
          visible, ageConfirmed: profile.ageVerified ? undefined : ageConfirmed
        })
      });
      if (!response.ok) throw new Error(await responseMessage(response));
      const data = await response.json() as { profile: Profile };
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrls.current.clear();
      setPhotos(data.profile.photos.map((url) => ({ id: url, url })));
      setVisible(data.profile.visibilityOptIn);
      if (onboarding) { router.push('/start'); router.refresh(); return; }
      setNote({ kind: 'good', text: data.profile.visible ? 'Profile saved and visible in compatible feeds.' : profile.rating < 1200 && visible ? 'Profile saved. Reach Rizzler to become visible.' : 'Profile saved.' });
      router.refresh();
    } catch (error) {
      setNote({ kind: 'bad', text: error instanceof Error ? error.message : 'Could not save your profile.' });
    } finally { setBusy(false); }
  }

  const ready = !validationMessage();
  return <div className="profile-setup stack">
    <div className="feed-ready-note"><strong>Required to unlock the feed</strong><span>One photo, your age, location, who you want to meet, and 18+ confirmation. Everything else is optional profile enrichment.</span></div>

    <section className="profile-edit-section">
      <div className="profile-edit-heading"><span>1</span><div><h3>Your photos <small>1 required</small></h3><p>Lead with a clear photo. Add up to six to show more of your life.</p></div></div>
      <div className="profile-photo-grid">{photos.map((photo, index) => <div className="profile-photo-slot filled" key={photo.id}><ProfilePhoto fallback={profile.photoUrl} src={photo.url} alt={`Profile photo ${index + 1}`}/>{!profile.isSeed && <button type="button" onClick={() => removePhoto(index)} aria-label={`Remove photo ${index + 1}`}><Minus size={15}/></button>}{index === 0 && <span>Primary</span>}</div>)}{!profile.isSeed && photos.length < 6 && <label className="profile-photo-slot add" htmlFor={photoInputId}><ImagePlus/><span>Add photo</span><input id={photoInputId} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { choosePhoto(event.target.files?.[0]); event.target.value = ''; }}/></label>}</div>
      <p className="field-help"><Upload size={13}/> JPG, PNG, or WebP. Maximum 4 MB each.</p>
    </section>

    <section className="profile-edit-section">
      <div className="profile-edit-heading"><span>2</span><div><h3>The basics <small>age and location required</small></h3><p>Enough context to make a profile feel like a person.</p></div></div>
      <div className="grid two">
        <label><span className="eyebrow">Display name</span><input className="field" maxLength={80} value={displayName} onChange={(event) => setDisplayName(event.target.value)} disabled={profile.isSeed}/></label>
        <label><span className="eyebrow">Age</span><input className="field" type="number" min={18} max={100} value={age} onChange={(event) => setAge(event.target.value)}/></label>
        <label><span className="eyebrow">I am</span><select className="field" value={gender} onChange={(event) => setGender(event.target.value as Gender)} disabled={profile.isSeed}><option value="woman">Woman</option><option value="man">Man</option><option value="nonbinary">Nonbinary</option></select></label>
        <label><span className="eyebrow">Pronouns <small>optional</small></span><input className="field" maxLength={40} value={pronouns} onChange={(event) => setPronouns(event.target.value)} placeholder="she/her"/></label>
        <label><span className="eyebrow">Location</span><div className="field-with-icon"><MapPin size={16}/><input className="field" maxLength={100} value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Chicago"/></div></label>
        <label><span className="eyebrow">Height (cm) <small>optional</small></span><input className="field" type="number" min={120} max={230} value={heightCm} onChange={(event) => setHeightCm(event.target.value)}/></label>
        <label><span className="eyebrow">Work <small>optional</small></span><input className="field" maxLength={100} value={occupation} onChange={(event) => setOccupation(event.target.value)} placeholder="Product designer"/></label>
        <label><span className="eyebrow">Education <small>optional</small></span><input className="field" maxLength={120} value={education} onChange={(event) => setEducation(event.target.value)} placeholder="School or program"/></label>
        <label><span className="eyebrow">Hometown <small>optional</small></span><input className="field" maxLength={100} value={hometown} onChange={(event) => setHometown(event.target.value)} placeholder="Detroit"/></label>
      </div>
    </section>

    <section className="profile-edit-section">
      <div className="profile-edit-heading"><span>3</span><div><h3>What you want</h3><p>Who you want to meet is required. The details are optional.</p></div></div>
      <fieldset className="profile-fieldset"><legend className="eyebrow">Interested in meeting</legend><div className="check-grid">{genderOptions.map((option) => <label className="notice" key={option.value}><input type="checkbox" checked={seeking.includes(option.value)} onChange={() => toggleSeeking(option.value)} disabled={profile.isSeed}/> {option.label}</label>)}</div></fieldset>
      <div className="grid two"><label><span className="eyebrow">Dating intention <small>optional</small></span><select className="field" value={datingIntent} onChange={(event) => setDatingIntent(event.target.value as DatingIntent)}><option value="">Choose one</option><option value="long-term">Long-term relationship</option><option value="long-term-open">Long-term, open to short</option><option value="short-term-open">Short-term, open to long</option><option value="figuring-it-out">Figuring it out</option></select></label><label><span className="eyebrow">Relationship style <small>optional</small></span><select className="field" value={relationshipStyle} onChange={(event) => setRelationshipStyle(event.target.value as RelationshipStyle)}><option value="">Choose one</option><option value="monogamy">Monogamy</option><option value="non-monogamy">Non-monogamy</option><option value="open-to-either">Open to either</option></select></label></div>
    </section>

    <section className="profile-edit-section"><div className="profile-edit-heading"><span>4</span><div><h3>Your story <small>optional</small></h3><p>Specific details give someone an easy, natural way in.</p></div></div><label><span className="eyebrow">About me</span><textarea className="field" rows={4} maxLength={500} value={bio} onChange={(event) => setBio(event.target.value)} placeholder="Share a detail someone can respond to."/><span className="field-help">{bio.trim().length}/500 characters</span></label><label><span className="eyebrow">Interests</span><input className="field" value={interests} onChange={(event) => setInterests(event.target.value)} placeholder="live music, cooking, climbing"/><span className="field-help">{interestList.length}/8 added</span></label></section>

    <section className="profile-edit-section"><div className="profile-edit-heading"><span>5</span><div><h3>Written prompts <small>optional</small></h3><p>Answer one, two, or three. Blank prompts are not shown.</p></div></div><div className="prompt-editor-list">{prompts.map((prompt, index) => <div className="prompt-editor" key={index}><select className="field" value={prompt.question} onChange={(event) => updatePrompt(index, { question: event.target.value })}>{promptOptions.map((option) => <option key={option}>{option}</option>)}</select><textarea className="field" rows={3} maxLength={225} value={prompt.answer} onChange={(event) => updatePrompt(index, { answer: event.target.value })} placeholder="Leave blank or write something specific."/><span>{prompt.answer.length}/225</span></div>)}</div></section>

    <section className="profile-edit-section"><div className="profile-edit-heading"><span>6</span><div><h3>A funny voice answer <small>optional</small></h3><p>Let someone hear your timing, tone, and personality.</p></div></div><ProfileVoiceRecorder prompt={voicePrompt} url={voiceUrl} duration={voiceDurationSeconds} disabled={profile.isSeed} onBusyChange={setVoiceBusy} onChange={(voice) => { setVoicePrompt(voice.prompt); setVoiceUrl(voice.url); setVoiceDurationSeconds(voice.duration); }}/></section>

    {profile.ageVerified ? <p className="notice good">Age eligibility is verified on this profile.</p> : <label className="notice"><input type="checkbox" checked={ageConfirmed} onChange={(event) => setAgeConfirmed(event.target.checked)}/> I confirm that I am 18 or older.</label>}
    {!onboarding && <label className="notice"><input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)}/> Opt into the dating feed when my rating qualifies.</label>}
    <button className="button primary profile-save" disabled={busy || voiceBusy} onClick={save}>{busy ? 'Uploading and saving...' : onboarding ? 'Save essentials and continue' : 'Save profile'}</button>
    {onboarding && !ready && <p className="muted">Add the required essentials above. The rest can be completed later.</p>}
    {note && <p className={`notice ${note.kind}`} role={note.kind === 'bad' ? 'alert' : 'status'}>{note.text}</p>}
  </div>;
}
