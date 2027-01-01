import { ATTACK_TYPES, ENTRY_METHODS, STATUSES, type Term } from '../lib/glossary'

const List = ({ title, terms }: { title: string; terms: Term[] }) => (
  <article className="card">
    <h2>{title}</h2>
    <dl className="gloss">{terms.map(t => <div key={t.term}><dt>{t.term}</dt><dd>{t.meaning}</dd></div>)}</dl>
  </article>
)

/** Glossary (#/glossary): what the attack types, entry methods and statuses mean, in plain English. */
export default function GlossaryPage() {
  return (
    <section className="wrap help">
      <h1>Glossary</h1>
      <p className="lede">What the words on this map mean, in plain English. <a href="#">Back to the map</a></p>
      <List title="Attack types" terms={ATTACK_TYPES} />
      <List title="How they got in" terms={ENTRY_METHODS} />
      <List title="Status" terms={STATUSES} />
    </section>
  )
}
