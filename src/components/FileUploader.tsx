type FileUploaderProps = {
  onFile: (file: File) => void
  loading: boolean
}

export function FileUploader({ onFile, loading }: FileUploaderProps) {
  return (
    <label className="upload">
      <span>검사할 XLSX 파일 선택</span>
      <input
        type="file"
        accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        disabled={loading}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          if (file) onFile(file)
          event.currentTarget.value = ''
        }}
      />
    </label>
  )
}
