export type ImportDelimiter = 'auto' | 'semicolon' | 'comma' | 'tab'
export type DetectedDelimiter = Exclude<ImportDelimiter, 'auto'>
export type ImportRowStatus = 'ok' | 'warning' | 'error'
export type ImportIssue = 'noSeparator' | 'frontEmpty' | 'backEmpty' | 'extraColumns'

export type ImportOptions = {
  text: string
  delimiter: ImportDelimiter
  hasHeader: boolean
  frontColumn: number
  backColumn: number
}

export type ImportRow = {
  line: number
  front: string
  back: string
  status: ImportRowStatus
  issue?: ImportIssue
}

export type ImportColumn = {
  index: number
  name?: string
  sample: string
}

const SEPARATOR: Record<DetectedDelimiter, string> = { semicolon: ';', comma: ',', tab: '\t' }

function splitLine(line: string, delimiter: DetectedDelimiter) {
  if (delimiter !== 'comma') return line.split(SEPARATOR[delimiter]).map((value) => value.trim())

  const values: string[] = []
  let current = ''
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    if (quoted && char === '"' && line[index + 1] === '"') {
      current += '"'
      index += 1
    } else if (char === '"') {
      quoted = !quoted
    } else if (char === ',' && !quoted) {
      values.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  values.push(current.trim())
  return values
}

function detectDelimiter(lines: string[]): DetectedDelimiter {
  const count = (separator: string) => lines.filter((line) => line.includes(separator)).length
  const tabs = count('\t')
  const semicolons = count(';')
  const commas = count(',')
  if (tabs > 0 && tabs >= semicolons && tabs >= commas) return 'tab'
  if (semicolons > 0 && semicolons >= commas * 0.5) return 'semicolon'
  if (commas > 0) return 'comma'
  return 'semicolon'
}

function classify(columns: string[], front: string, back: string): Pick<ImportRow, 'status' | 'issue'> {
  if (columns.length < 2) return { status: 'error', issue: 'noSeparator' }
  if (!front) return { status: 'error', issue: 'frontEmpty' }
  if (!back) return { status: 'error', issue: 'backEmpty' }
  if (columns.length > 2) return { status: 'warning', issue: 'extraColumns' }
  return { status: 'ok' }
}

export function parseImport({ text, delimiter, hasHeader, frontColumn, backColumn }: ImportOptions) {
  const lines = text
    .split(/\r?\n/)
    .map((content, index) => ({ line: index + 1, content: content.trim() }))
    .filter(({ content }) => content && !content.startsWith('#'))

  const detected = delimiter === 'auto' ? detectDelimiter(lines.map(({ content }) => content)) : delimiter
  const header = hasHeader && lines.length ? splitLine(lines[0].content, detected) : null
  const body = (header ? lines.slice(1) : lines).map((line) => ({
    ...line,
    columns: splitLine(line.content, detected),
  }))

  const rows: ImportRow[] = body.map(({ line, content, columns }) => {
    const front = columns[frontColumn] ?? ''
    const back = columns[backColumn] ?? ''
    const { status, issue } = classify(columns, front, back)
    const row: ImportRow =
      columns.length < 2 ? { line, front: content, back: '', status } : { line, front, back, status }
    return issue ? { ...row, issue } : row
  })

  const columnCount = Math.max(2, header?.length ?? 0, ...body.map(({ columns }) => columns.length))
  const columns: ImportColumn[] = Array.from({ length: columnCount }, (_, index) => ({
    index,
    ...(header?.[index] ? { name: header[index] } : {}),
    sample: body[0]?.columns[index] ?? '',
  }))

  const count = (status: ImportRowStatus) => rows.filter((row) => row.status === status).length
  const counts = { ok: count('ok'), warning: count('warning'), error: count('error') }

  return {
    rows,
    detected,
    columns,
    counts: { ...counts, importable: counts.ok + counts.warning },
    sameColumn: frontColumn === backColumn,
  }
}

export type ImportResult = ReturnType<typeof parseImport>
