const IGNORED = [/^\/src\/components\/ui\//, /^\/src\/lib\/supabase\/database\.types\.ts$/, /no-comments\.test\.ts$/]

const sources = import.meta.glob<string>('/src/**/*.{ts,tsx,css}', { query: '?raw', import: 'default', eager: true })

const TS_COMMENT = /(^|\s)\/\/(?!\/\s*<reference)|\/\*/
const CSS_COMMENT = /\/\*/

function findComments(path: string, source: string) {
  const pattern = path.endsWith('.css') ? CSS_COMMENT : TS_COMMENT
  return source
    .split('\n')
    .map((line, index) => ({ line: index + 1, text: line.trim() }))
    .filter(({ text }) => pattern.test(text))
    .map(({ line, text }) => `${path}:${line}  ${text}`)
}

describe('source code', () => {
  it('has no comments (CLAUDE.md, Regra 8)', () => {
    const comments = Object.entries(sources)
      .filter(([path]) => !IGNORED.some((pattern) => pattern.test(path)))
      .flatMap(([path, source]) => findComments(path, source))

    expect(comments).toEqual([])
  })
})
