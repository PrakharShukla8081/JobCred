// Plain words for the codes stored in the database.
const LABELS: Record<string, string> = {
  DRAFT: 'Draft', SUBMITTED: 'Submitted', IN_REVIEW: 'In review', APPROVED: 'Approved', PAUSED: 'Paused', CLOSED: 'Closed',
  SUPERSEDED: 'Replaced', PENDING_APPROVAL: 'Pending', ACTIVE: 'Active', SUSPENDED: 'Suspended',
  OPEN: 'Open', IN_PROGRESS: 'In progress', COMPLETED: 'Completed', REJECTED: 'Rejected',
  CORRECTION: 'Correction', DELETION: 'Deletion', FAILED: 'Failed', PENDING: 'Waiting',
  AI_PROPOSED: 'Suggested', MANUAL: 'Added by hand', REVIEWER_EDITED: 'Edited by a reviewer',
  ADMIN: 'Admin', REVIEWER: 'Reviewer', EMPLOYER: 'Employer', CANDIDATE: 'Candidate',
}

export const statusLabel = (code: string) => LABELS[code] ?? code

const REQUIREMENTS: Record<string, string> = { must: 'Must have', preferred: 'Preferred', transferable: 'Transferable' }

export const requirementLabel = (type: string) => REQUIREMENTS[type] ?? type
