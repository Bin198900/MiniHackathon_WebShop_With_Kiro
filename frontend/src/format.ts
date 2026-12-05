/**
 * Money formatter — VND only, e.g. 190.000 ₫
 */
export function formatVND(amount: number): string {
  return (
    amount.toLocaleString('vi-VN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }) + ' ₫'
  )
}

export const GRADE_LABEL: Record<string, string> = {
  A: 'Như mới',
  B: 'Trầy nhẹ',
  C: 'Trầy rõ',
  Parts: 'Lấy linh kiện',
}

export const GRADE_COLOR: Record<string, string> = {
  A: 'badge-grade-a',
  B: 'badge-grade-b',
  C: 'badge-grade-c',
  Parts: 'badge-grade-parts',
}

export const STATUS_LABEL: Record<string, string> = {
  new: 'Mới',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã huỷ',
}
