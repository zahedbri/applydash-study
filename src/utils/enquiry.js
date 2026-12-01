// Shared helpers for the structured enquiry format and the visitor profile.
// Everything here is stored on the visitor's own device (localStorage) only.
// Nothing is ever sent automatically — every email goes out only when the
// visitor taps a "Send via email" link, which opens their own email app.

export const EMAIL = 'applydash@gmail.com'

export function loadVisitor() {
  try { return JSON.parse(localStorage.getItem('visitor-profile') || '{}') } catch { return {} }
}

export function saveVisitor(patch) {
  const next = { ...loadVisitor(), ...patch }
  Object.keys(next).forEach(k => { if (next[k] === '' || next[k] == null) delete next[k] })
  try { localStorage.setItem('visitor-profile', JSON.stringify(next)) } catch { /* storage unavailable */ }
  return next
}

export function loadMatcherResult() {
  try { return JSON.parse(localStorage.getItem('matcher-result') || 'null') } catch { return null }
}

export function loadSavedKeys() {
  try { return JSON.parse(localStorage.getItem('shortlist') || '[]') } catch { return [] }
}

/**
 * One consistent enquiry format, used by the enquiry form, the chatbot,
 * the matcher, the saved-programmes list, the services strip and the India form.
 * `programmes` is an array of { region, degree, intake } style objects.
 */
export function structuredBody({
  name = '',
  whatsapp = '',
  email = '',
  country = '',
  degree = '',
  subject = '',
  intake = '',
  programmes = [],
  matched = [],
  service = '',
} = {}) {
  const v = loadVisitor()
  const lines = [
    'New study application enquiry',
    `Name: ${name || v.name || '—'}`,
    `WhatsApp: ${whatsapp || v.whatsapp || '—'}`,
    `Email: ${email || v.email || '—'}`,
    `Country: ${country || '—'}`,
    `Level: ${degree || '—'}`,
    `Subject / stream: ${subject || '—'}`,
    `Preferred intake: ${intake || '—'}`,
  ]
  const allProgrammes = [...programmes, ...matched]
  if (allProgrammes.length) {
    lines.push('', 'Programmes I am interested in:')
    allProgrammes.forEach(p => {
      const intakeText = Array.isArray(p.intake) ? p.intake.join(' & ') : (p.intake || '')
      lines.push(`• ${p.region || ''}${p.region ? ', ' : ''}${p.degree || ''}${intakeText ? ' (' + intakeText + ')' : ''}`)
    })
  }
  if (service) lines.push('', `Service asked about: ${service}`)
  lines.push('', 'Please reply with the exact fees, scholarship and application steps. Thank you!')
  return lines.join('\n')
}

export function mailtoLink(subject, body) {
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
