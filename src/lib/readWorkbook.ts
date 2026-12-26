import type { WorkBook } from 'xlsx'

export type WorkbookInfo = {
  fileName: string
  sheetNames: string[]
  workbook: WorkBook
}

export async function readWorkbook(file: File): Promise<WorkbookInfo> {
  if (!file.name.toLowerCase().endsWith('.xlsx')) {
    throw new Error('XLSX 파일을 선택해 주세요.')
  }

  const data = await file.arrayBuffer()
  const { read } = await import('xlsx')
  const workbook = read(data, { type: 'array', cellFormula: true, sheetStubs: true })
  if (workbook.SheetNames.length === 0) {
    throw new Error('워크북에 시트가 없습니다.')
  }

  return { fileName: file.name, sheetNames: workbook.SheetNames, workbook }
}
