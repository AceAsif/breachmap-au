import { useEffect } from 'react'
import { ADVICE } from '../lib/advice'
import { ISSUES_URL } from '../lib/corrections'

/** "What to do now" (#/help): steps by kind of leaked data, with official help links. `focus` opens one section. */
export default function HelpPage({ focus }: { focus: string }) {
  useEffect(() => {
    if (focus) document.getElementById(`help-${focus}`)?.scrollIntoView()
  }, [focus])

  return (
    <section className="wrap help">
      <h1>What to do now</h1>
      <p className="lede">
        If your details were in a breach, start with the kind of data that was taken. This is general information, not legal advice.
        All links go to official Australian help. <a href="#">Back to the map</a>
      </p>
      {ADVICE.map(a => (
        <article key={a.key} id={`help-${a.key}`} className={`card${a.key === focus ? ' on' : ''}`}>
          <h2>{a.label}</h2>
          <ol>{a.steps.map(s => <li key={s}>{s}</li>)}</ol>
          <ul className="links">
            {a.links.map(l => <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.text}</a></li>)}
          </ul>
        </article>
      ))}
      <article id="help-corrections" className={`card${focus === 'corrections' ? ' on' : ''}`}>
        <h2>Found a mistake?</h2>
        <p>Every incident comes from public news or the organisation's own notice. If something is wrong or out of date:</p>
        <ol>
          <li>Open the incident and tap <b>Report a correction</b>. It opens a GitHub issue with the incident's id and name filled in (you need a free GitHub account).</li>
          <li>Say what is wrong and what it should say.</li>
          <li>Add a public link that shows the fix: a news story or the organisation's notice. Changes are made only from public sources.</li>
        </ol>
        <p>Please don't post your own personal details in the issue: it is public.</p>
        <ul className="links"><li><a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">Open a new issue</a></li></ul>
      </article>
    </section>
  )
}
