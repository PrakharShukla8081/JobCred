// Change the version whenever the wording changes. No candidate name or CV content goes into any email.
export const TEMPLATES = {
  'sharing-request': {
    version: 'v1',
    subject: () => 'JobCred: an employer role needs your permission',
    text: (input: TemplateInput) => `You have been shortlisted for "${input.roleTitle}" at ${input.organization}.\n\nYour name and contact details are not shared unless you allow it. Review the request here:\n${input.url}`,
  },
  'shortlist-ready': {
    version: 'v1',
    subject: () => 'JobCred: your shortlist is ready',
    text: (input: TemplateInput) => `The reviewed shortlist for "${input.roleTitle}" is ready. Sign in to read it:\n${input.url}`,
  },
} as const

export type TemplateName = keyof typeof TEMPLATES
export type TemplateInput = { roleTitle: string; organization: string; url: string }

const oneLine = (value: string) => value.replace(/\s+/g, ' ').trim()

export function renderTemplate(name: TemplateName, input: TemplateInput) {
  const clean = { ...input, roleTitle: oneLine(input.roleTitle), organization: oneLine(input.organization) }
  const template = TEMPLATES[name]
  return { version: template.version, subject: template.subject(), text: template.text(clean) }
}
