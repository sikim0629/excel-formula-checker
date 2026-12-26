import { useState } from 'react'
import { FileUploader } from './components/FileUploader'
import { SheetSelector } from './components/SheetSelector'
import { readWorkbook } from './lib/readWorkbook'

type WorkbookInfo = { fileName: string; sheetNames: string[] }

export default function App() {
  const [workbook, setWorkbook] = useState<WorkbookInfo | null>(null)
  const [selected, setSelected] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(file: File) {
    setLoading(true)
    setError('')
    setWorkbook(null)
    setSelected('')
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
          <SheetSelector sheetNames={workbook.sheetNames} selected={selected} onSelect={setSelected} />
        </section>
      )}
    </main>
  )
}
