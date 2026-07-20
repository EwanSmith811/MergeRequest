'use client';

import { useState } from 'react';
import type { DataMode } from '@/lib/types';

export function AdminClient({ initialMode }: { initialMode: DataMode }) {
  const [mode, setMode] = useState(initialMode);
  const [token, setToken] = useState('');
  const [note, setNote] = useState('');
  async function update(next: DataMode) {
    const response = await fetch('/api/admin/data-mode', { method:'POST', headers:{'content-type':'application/json','x-admin-token':token}, body:JSON.stringify({mode:next}) });
    const data = await response.json();
    if (response.ok) { setMode(data.mode); setNote(`Data mode is now ${data.mode}.`); }
    else setNote(data.error || 'Could not update mode');
  }
  return <div className="card stack"><label><span className="eyebrow">Admin token</span><input className="field" type="password" value={token} onChange={(event) => setToken(event.target.value)} placeholder="ADMIN_TOKEN from .env.local"/></label><div><span className="eyebrow">Current mode</span><h2>{mode}</h2></div><div className="grid three">{(['demo','live','mixed'] as DataMode[]).map((item) => <button className={`button ${item===mode?'primary':''}`} disabled={!token} onClick={() => update(item)} key={item}>{item}</button>)}</div>{note && <p className="notice">{note}</p>}<p className="muted">The token is held only in this page state and sent directly to the protected server endpoint.</p></div>;
}
