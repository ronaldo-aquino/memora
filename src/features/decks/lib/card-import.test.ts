import { parseImport, type ImportOptions } from './card-import'

function parse(text: string, options: Partial<ImportOptions> = {}) {
  return parseImport({ text, delimiter: 'auto', hasHeader: false, frontColumn: 0, backColumn: 1, ...options })
}

describe('parseImport', () => {
  it('reads one card per line, front before the separator and back after it', () => {
    const result = parse('la ventana;a janela\nmadrugar;acordar cedo')

    expect(result.detected).toBe('semicolon')
    expect(result.rows).toEqual([
      { line: 1, front: 'la ventana', back: 'a janela', status: 'ok' },
      { line: 2, front: 'madrugar', back: 'acordar cedo', status: 'ok' },
    ])
    expect(result.counts).toEqual({ ok: 2, warning: 0, error: 0, importable: 2 })
  })

  it('ignores blank lines and lines starting with #, keeping the original line numbers', () => {
    const result = parse('# vocabulário\n\nla ventana;a janela\n   \nmadrugar;acordar cedo')

    expect(result.rows.map((row) => row.line)).toEqual([3, 5])
  })

  it('detects tabs and commas', () => {
    expect(parse('hablar\tfalar\ncomer\tcomer').detected).toBe('tab')
    expect(parse('Fêmur,Osso da coxa\nPatela,Rótula').detected).toBe('comma')
  })

  it('understands quoted CSV values with commas and escaped quotes', () => {
    const [row] = parse('Fêmur,"Osso da coxa, o mais longo; ""forte"""', { delimiter: 'comma' }).rows

    expect(row).toMatchObject({ front: 'Fêmur', back: 'Osso da coxa, o mais longo; "forte"', status: 'ok' })
  })

  it('uses the first row as column names when asked', () => {
    const result = parse('Termo;Definição\nla ventana;a janela', { hasHeader: true })

    expect(result.rows).toHaveLength(1)
    expect(result.columns).toEqual([
      { index: 0, name: 'Termo', sample: 'la ventana' },
      { index: 1, name: 'Definição', sample: 'a janela' },
    ])
  })

  it('maps any column to each side', () => {
    const [row] = parse('a janela;la ventana', { frontColumn: 1, backColumn: 0 }).rows

    expect(row).toMatchObject({ front: 'la ventana', back: 'a janela' })
  })

  it('classifies problems: skipped errors and imported warnings', () => {
    const result = parse('el ordenador portátil\n;desejar\nla huelga;\nel ayuntamiento;a prefeitura;formal')

    expect(result.rows.map((row) => [row.status, row.issue])).toEqual([
      ['error', 'noSeparator'],
      ['error', 'frontEmpty'],
      ['error', 'backEmpty'],
      ['warning', 'extraColumns'],
    ])
    expect(result.rows[0].front).toBe('el ordenador portátil')
    expect(result.counts).toEqual({ ok: 0, warning: 1, error: 3, importable: 1 })
    expect(result.columns).toHaveLength(3)
  })

  it('flags when front and back use the same column', () => {
    expect(parse('a;b', { backColumn: 0 }).sameColumn).toBe(true)
  })

  it('returns nothing for empty content', () => {
    expect(parse('  \n ').rows).toEqual([])
  })
})
