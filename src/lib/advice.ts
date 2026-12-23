import type { Incident } from './data.ts'

export interface Advice {
  key: string
  label: string
  /** Words in an incident's summary or affected text that point to this kind of data. */
  match: RegExp
  steps: string[]
  links: { text: string; href: string }[]
}

// Only official help: IDCARE, OAIC and Services Australia. URLs checked 2026-12-18 (OAIC blocks automated checks).
const IDCARE = { text: 'IDCARE: free identity and cyber support', href: 'https://www.idcare.org/contact' }
const OAIC = { text: 'OAIC: data breaches and your privacy', href: 'https://www.oaic.gov.au/privacy/data-breaches' }
const SA_BREACH = { text: 'Services Australia: protecting your information after a data breach', href: 'https://www.servicesaustralia.gov.au/protecting-your-personal-information-after-data-breach' }
const SA_SCAM = { text: 'Services Australia: help if a scam or identity theft has affected you', href: 'https://www.servicesaustralia.gov.au/help-if-scam-or-identity-theft-has-affected-you' }
const SA_MEDICARE = { text: 'Services Australia: get a new Medicare card', href: 'https://www.servicesaustralia.gov.au/get-new-medicare-card-if-it-expires-or-lost-stolen-or-damaged' }

export const ADVICE: Advice[] = [
  {
    key: 'passwords', label: 'Passwords or logins',
    match: /passwords?|log-?ins?\b|credentials?/i,
    steps: ['Change the password for that account now.', 'Change it anywhere else you used the same password.', 'Turn on two-step sign-in (multi-factor authentication) where you can.'],
    links: [IDCARE],
  },
  {
    key: 'id', label: 'ID documents (licence, passport, Medicare, tax file number)',
    match: /licen[cs]es?|passports?|medicare|tax file|\bTFN|identity documents?|\bID (documents?|numbers?|cards?)/i,
    steps: ['Ask the agency that issued the document whether you should replace it.', 'For a Medicare card, you can ask Services Australia for a new one.', 'Watch for loans, accounts or mail you did not ask for, and contact IDCARE if you see any.'],
    links: [SA_MEDICARE, SA_BREACH, IDCARE],
  },
  {
    key: 'money', label: 'Bank or card details',
    match: /\bbank (details|accounts?)|card (numbers?|details|data)|credit cards?|payment (details|information)|\bBSB|account numbers?|financial (details|information|data)/i,
    steps: ['Call your bank using the number on its website or your card, and tell them your details were in a breach.', 'Check your statements for payments you do not know.', 'Ask the bank about a new card if card numbers were taken.'],
    links: [IDCARE, SA_SCAM],
  },
  {
    key: 'health', label: 'Health information',
    match: /\bhealth (information|data|records|details)|medical (records|information|data|history)|patient (data|records|information|details|files)|clinical|treatment|x-rays?|test results/i,
    steps: ['Read any letter or email the organisation sends you, and ask it what was taken.', 'Be careful with messages that mention your health details to win your trust.', 'You can complain to the OAIC if the organisation does not help.'],
    links: [OAIC, IDCARE],
  },
  {
    key: 'contact', label: 'Names, emails, phone numbers, addresses or birth dates',
    match: /\bemails?\b|phone|\baddress(es)?\b|dates? of birth|birth ?dates?/i,
    steps: ['Expect scam calls, texts and emails that use your real details. Do not click links in them.', 'Contact organisations using details you look up yourself, not ones in the message.'],
    links: [SA_SCAM, SA_BREACH, IDCARE],
  },
]

// shortcut: a match is skipped when "no"/"not" comes just before it or "safe"/"not affected" just after it
// in the same clause; it can misread long sentences, upgrade to per-field data types if that matters.
const NEG_BEFORE = /\b(no|not|never|without|nor)\b[^.;,]{0,30}$/i
const NEG_AFTER = /^[^.;,]{0,40}\b(safe|not (affected|accessed|taken|involved)|were not)\b/i

/** The kinds of data an incident's text says were involved (ignoring "no card data" and the like). */
export function adviceFor(r: Pick<Incident, 'summary' | 'affected_text'>): Advice[] {
  const text = `${r.summary} ${r.affected_text}`
  return ADVICE.filter(a => [...text.matchAll(new RegExp(a.match.source, 'gi'))].some(m =>
    !NEG_BEFORE.test(text.slice(Math.max(0, m.index - 40), m.index)) && !NEG_AFTER.test(text.slice(m.index + m[0].length))))
}
