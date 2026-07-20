export default function RubricPage() {
  const dimensions = [
    ['Aura','A 0 to 2000 session score blending transcript metrics and semantic coaching signals.'],
    ['Yap Ratio','Your share of transcript words. Balance matters more than silence.'],
    ['Ick Count','Visible negative moments such as a runaway monologue or ignoring the other person.'],
    ['Curiosity','Questions and follow-ups that connect to what was actually said.'],
    ['Recovery','How well you reset after a miss without defending or spiraling.']
  ];
  return <section className="section"><p className="kicker">Published rubric</p><h1 className="page-title">The score is not a mystery.</h1><p className="lede">Merge Request scores transcript text only. Accent, fluency, stutter, pace, prosody, voice confidence, and audio characteristics never enter the rubric. Raw audio is never persisted.</p><div className="grid two">{dimensions.map(([name,description]) => <div className="card" key={name}><h2>{name}</h2><p className="muted">{description}</p></div>)}</div><div className="card section"><h2>How rating works</h2><p className="muted">Your public rating is the rounded average of up to ten recent completed solo sessions. Target-aware practice sessions do not change it. The visibility gate is explicit at Rizzler, 1200 Aura, and still requires opt-in.</p></div></section>;
}
