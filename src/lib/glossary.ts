/** Plain-English meanings of the words the site uses for attack types, how attackers got in, and status.
 *  tests/glossary.test.ts checks that every value in the data has an entry here. */
export interface Term { term: string; meaning: string }

export const ATTACK_TYPES: Term[] = [
  { term: 'Ransomware', meaning: 'Attackers lock or steal an organisation’s files and demand payment to unlock them or not publish them.' },
  { term: 'Unauthorised access', meaning: 'Someone got into a system or account they had no right to use, for example with stolen passwords.' },
  { term: 'Third-party / supply chain', meaning: 'The breach happened at a supplier or service the organisation uses (a software vendor, a mailing house, a cloud service), not at the organisation itself.' },
  { term: 'Data theft & extortion', meaning: 'Data was copied out and the attackers threaten to publish or sell it unless they are paid. Files are not necessarily locked.' },
  { term: 'AI agent', meaning: 'An AI tool or chatbot was misused, or exposed data it should not have.' },
  { term: 'Web skimming / defacement', meaning: 'Hidden code on a website copies what people type (often card numbers), or the website is changed to show the attackers’ message.' },
  { term: 'Phishing / social engineering', meaning: 'People were tricked, by email, text or phone, into giving away passwords, codes or money.' },
  { term: 'Insider', meaning: 'Someone inside the organisation (staff or a contractor) misused their access.' },
  { term: 'DDoS', meaning: 'A flood of fake traffic knocks a website or app offline for a time. Data is usually not taken.' },
  { term: 'Spyware', meaning: 'Software that secretly watches a device or system and sends information to the attackers.' },
]

export const ENTRY_METHODS: Term[] = [
  { term: 'Vendor breach', meaning: 'The attackers got in through a supplier or one of its systems.' },
  { term: 'Phishing', meaning: 'A fake message tricked someone into handing over access.' },
  { term: 'Insider', meaning: 'Access came from someone inside the organisation.' },
  { term: 'Software flaw', meaning: 'The attackers used a weakness (a bug) in software that had not been fixed.' },
  { term: 'Stolen logins', meaning: 'Usernames and passwords taken earlier (often from another breach) were used to sign in.' },
]

export const STATUSES: Term[] = [
  { term: 'Confirmed', meaning: 'The organisation said an incident happened.' },
  { term: 'Claimed', meaning: 'A hacker group or leak site said it attacked the organisation, but the organisation has not confirmed it.' },
  { term: 'Attempted', meaning: 'An attack was tried but did not succeed.' },
]
