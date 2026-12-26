import type { WorkSheet, WorkBook } from 'xlsx'

export type SheetCell = {
  address: string
  row: number
  column: number
  kind: 'formula' | 'value' | 'blank'
  value: unknown
  formula: string | null
}

export function extractSheetData(workbook: WorkBook, sheetName: string): SheetCell[] {
  const sheet: WorkSheet | undefined = workbook.Sheets[sheetName]
  if (!sheet) throw new Error('선택한 시트를 찾을 수 없습니다.')

  const cells: SheetCell[] = []
  for (const address of Object.keys(sheet)) {
    // SheetJS 시트 메타데이터와 실제 A1 셀 키를 구분한다.
    const match = /^([A-Z]+)([1-9]\d*)$/.exec(address)
    if (!match) continue
    const cell = sheet[address]
    if (!cell) continue
    const formula = typeof cell.f === 'string' ? `=${cell.f}` : null
    let column = 0
    for (const letter of match[1]) column = column * 26 + letter.charCodeAt(0) - 64
    cells.push({
      address,
      row: Number(match[2]),
      column,
      kind: formula !== null ? 'formula' : cell.v == null || cell.t === 'z' ? 'blank' : 'value',
      value: cell.v ?? null,
      formula,
    })
  }
  return cells.sort((a, b) => a.row - b.row || a.column - b.column)
}
