import test from 'node:test'
import assert from 'node:assert/strict'
import * as XLSX from 'xlsx'
import { extractSheetData } from '../../src/lib/extractSheetData.ts'
import { readWorkbook } from '../../src/lib/readWorkbook.ts'

test('XLSX에서 선택한 시트의 주소, 값, 수식을 읽는다', async () => {
  const workbook = XLSX.utils.book_new()
  const sheet = XLSX.utils.aoa_to_sheet([['수량', '단가'], [2, 3]])
  sheet.D2 = { t: 'n', f: 'A2*B2', v: 6 }
  sheet['!ref'] = 'A1:D2'
  XLSX.utils.book_append_sheet(workbook, sheet, '매출')
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([[42]]), '기타')
  const bytes = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
  const result = await readWorkbook(new File([bytes], 'sample.xlsx'))
  assert.deepEqual(result.sheetNames, ['매출', '기타'])
  assert.deepEqual(extractSheetData(result.workbook, '매출').find((cell) => cell.address === 'D2'), {
    address: 'D2', row: 2, column: 4, kind: 'formula', value: 6, formula: '=A2*B2',
  })
  assert.equal(extractSheetData(result.workbook, '기타')[0].value, 42)
  assert.throws(() => extractSheetData(result.workbook, '없는 시트'))
})

test('명시적 빈 셀, 0, false와 존재하지 않는 셀을 구분한다', () => {
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, {
    '!ref': 'A1:D1', A1: { t: 'z' }, B1: { t: 'n', v: 0 }, D1: { t: 'b', v: false },
  }, 'Sheet')
  const cells = extractSheetData(workbook, 'Sheet')
  assert.deepEqual(cells.map(({ address, kind, value }) => [address, kind, value]), [
    ['A1', 'blank', null], ['B1', 'value', 0], ['D1', 'value', false],
  ])
})
