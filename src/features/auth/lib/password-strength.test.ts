import { getPasswordStrength } from './password-strength'

describe('getPasswordStrength', () => {
  it.each([
    ['', 0],
    ['abc', 1],
    ['abcdefgh', 1],
    ['abcdefg1', 2],
    ['Abcdefg1', 3],
    ['Abcdefg1!', 4],
    ['abcdefghijklm1', 3],
    ['abcdefghijklmn', 2],
  ])('scores "%s" as %i', (password, expected) => {
    expect(getPasswordStrength(password)).toBe(expected)
  })
})
