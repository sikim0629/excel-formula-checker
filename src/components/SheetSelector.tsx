type SheetSelectorProps = {
  sheetNames: string[]
  selected: string
  onSelect: (name: string) => void
}

export function SheetSelector({ sheetNames, selected, onSelect }: SheetSelectorProps) {
  return (
    <label className="sheet-select">
      시트 선택
      <select value={selected} onChange={(event) => onSelect(event.target.value)}>
        {sheetNames.map((name) => <option key={name} value={name}>{name}</option>)}
      </select>
    </label>
  )
}
