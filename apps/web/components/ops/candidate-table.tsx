import Link from 'next/link'

import { StageSelect } from '@/components/ops/pipeline-forms'
import { STAGE_LABELS, candidateCode, nextStep } from '@/server/pipeline-policy'

type Row = { candidateId: string; headline: string; stage: string; reviewer: string | null; band: string | null; supported: number; total: number }
type Props = { roleId: string; rows: Row[]; workable: boolean; shortlist: { candidateId: string; hasSharing: boolean }[]; openId?: string }

export function CandidateTable({ roleId, rows, workable, shortlist, openId }: Props) {
  return (
    <div className="ops-table-wrap">
      <table className="ops-table workspace-table">
        <thead><tr><th scope="col">Candidate</th><th scope="col">Match</th><th scope="col">Evidence</th><th scope="col">Reviewer</th><th scope="col">Stage</th><th scope="col">Next step</th></tr></thead>
        <tbody>{rows.map((item) => {
          const code = candidateCode(item.candidateId)
          const listed = shortlist.find((entry) => entry.candidateId === item.candidateId)
          return (
            <tr key={item.candidateId} className={item.candidateId === openId ? 'is-open' : undefined}>
              <td data-label="Candidate"><span className="cell-stack"><Link className="text-link" href={`/ops/roles/${roleId}/workspace/${item.candidateId}`} prefetch={false} aria-current={item.candidateId === openId ? 'page' : undefined}>{code}</Link><small>{item.headline || 'No headline'}</small></span></td>
              <td data-label="Match">{item.band ?? 'No approved rubric'}</td>
              <td data-label="Evidence">{item.total > 0 ? `${item.supported} of ${item.total} supported` : 'Not checked'}</td>
              <td data-label="Reviewer">{item.reviewer ?? 'Nobody yet'}</td>
              <td data-label="Stage">{workable ? <StageSelect roleId={roleId} candidateId={item.candidateId} stage={item.stage} label={code} /> : STAGE_LABELS[item.stage]}</td>
              <td data-label="Next step">{nextStep(item.stage, Boolean(item.reviewer), !listed ? 'NONE' : listed.hasSharing ? 'SHARED' : 'WAITING')}</td>
            </tr>
          )
        })}</tbody>
      </table>
    </div>
  )
}
