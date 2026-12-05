import { GRADE_LABEL, GRADE_COLOR } from '../format'

export function GradeBadge({ grade }: { grade: string }) {
  return (
    <span className={`grade-badge ${GRADE_COLOR[grade] ?? ''}`}>
      {grade} · {GRADE_LABEL[grade] ?? grade}
    </span>
  )
}
