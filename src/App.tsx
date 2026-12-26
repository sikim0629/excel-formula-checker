import { useMemo, useState } from 'react'
import { FileUploader } from './components/FileUploader'
import { SheetSelector } from './components/SheetSelector'
import { readWorkbook, type WorkbookInfo } from './lib/readWorkbook'
import { extractSheetData } from './lib/extractSheetData'

const PAGE_SIZE = 100

export default function App() {
  const [workbook, setWorkbook] = useState<WorkbookInfo | null>(null)
  const [selected, setSelected] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)
  const cells = useMemo(
    () => workbook && selected ? extractSheetData(workbook.workbook, selected) : [],
    [workbook, selected],
  )
  const pageCount = Math.ceil(cells.length / PAGE_SIZE)

  async function handleFile(file: File) {
    setLoading(true)
    setError('')
    setWorkbook(null)
    setSelected('')
    setPage(0)
    try {
      const info = await readWorkbook(file)
      setWorkbook(info)
      setSelected(info.sheetNames[0] ?? '')
    } catch (err) {
      setError(err instanceof Error ? err.message : '파일을 읽을 수 없습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main>
      <p className="eyebrow">EXCEL FORMULA ANOMALY DETECTOR</p>
      <h1>엑셀 워크북 열기</h1>
      <p>파일은 이 브라우저에서만 읽습니다. 서버로 전송하지 않습니다.</p>
      <FileUploader onFile={handleFile} loading={loading} />
      {loading && <p role="status">워크북을 읽는 중입니다.</p>}
      {error && <p role="alert">{error}</p>}
      {workbook && (
        <section aria-label="워크북 정보">
          <h2>{workbook.fileName}</h2>
          <p>시트 {workbook.sheetNames.length}개</p>
          <SheetSelector sheetNames={workbook.sheetNames} selected={selected} onSelect={(name) => {
            setSelected(name)
            setPage(0)
          }} />
          <h3>선택한 시트의 셀</h3>
          <p>기록된 셀 {cells.length}개 · 수식 셀 {cells.filter((cell) => cell.kind === 'formula').length}개</p>
          {cells.length === 0 ? <p>표시할 셀이 없습니다.</p> : (
            <>
              <div className="table-scroll">
                <table>
                  <thead><tr><th>주소</th><th>종류</th><th>값</th><th>수식</th></tr></thead>
                  <tbody>
                    {cells.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((cell) => (
                      <tr key={cell.address}>
                        <td>{cell.address}</td>
                        <td>{cell.kind === 'formula' ? '수식' : cell.kind === 'blank' ? '빈 셀' : '값'}</td>
                        <td>{cell.value === null ? '—' : String(cell.value)}</td>
                        <td>{cell.formula ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {pageCount > 1 && <nav className="pagination" aria-label="셀 목록 페이지">
                <button disabled={page === 0} onClick={() => setPage(page - 1)}>이전</button>
                <span>{page + 1} / {pageCount}</span>
                <button disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)}>다음</button>
              </nav>}
            </>
          )}
        </section>
      )}
    </main>
  )
}
