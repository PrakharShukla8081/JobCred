// What an employer is told for each rubric skill. Internal ratings are never included.
export const REPORT_RESULT_LABELS: Record<string, string> = {
  SUPPORTED: 'Supported by a document or assessment',
  CLAIMED: 'Self-reported',
  NOT_FOUND: 'No evidence found',
}

export function canShowCandidate(consents: { stage: string; jobRequirementId: string | null }[], roleId: string) {
  return consents.some((item) => item.stage === 'PROCESSING')
    && consents.some((item) => item.stage === 'SHARING' && item.jobRequirementId === roleId)
}

// The report shows what existed when the shortlist was approved, not later changes.
export function latestAsOf<T extends { createdAt: Date }>(items: T[], cutoff: Date): T | null {
  return items.filter((item) => item.createdAt <= cutoff)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0] ?? null
}
