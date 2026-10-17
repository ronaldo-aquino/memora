import { getInitials } from './initials'

describe('getInitials', () => {
  it.each([
    ['Maya Costa', 'MC'],
    ['Química orgânica: reações', 'QO'],
    ['AWS Solutions Architect', 'AS'],
    ['maya', 'M'],
    ['  ', ''],
  ])('%s → %s', (name, expected) => {
    expect(getInitials(name)).toBe(expected)
  })
})
