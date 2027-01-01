// "Report a correction": a prefilled GitHub issue on this public repo. Only the incident id
// and name go in the link; the reporter types the rest and needs a GitHub account.
export const ISSUES_URL = 'https://github.com/AceAsif/breachmap-au/issues/new'

export function correctionUrl(r: { id: string; organisation: string }): string {
  const body = [
    `Incident: ${r.id} (${r.organisation})`,
    '',
    'What is wrong:',
    '',
    'What it should say:',
    '',
    'A public source for the fix (link):',
  ].join('\n')
  return `${ISSUES_URL}?${new URLSearchParams({ title: `Correction: ${r.id} ${r.organisation}`, body })}`
}
