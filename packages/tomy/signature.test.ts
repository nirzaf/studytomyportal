import { test, expect } from 'bun:test'
import { spokenForm } from './voice'
import { audiences, nextTip } from './tips'
import profile from './voice-profile.json'
import { entries } from './assets/tips/manifest.json'

test('the same British speaker covers each band without immediate repeats', () => {
  expect(profile).toMatchObject({ locale: 'en-GB', speaker: 'bf_emma', speed: 0.9 })
  for (const band of audiences) {
    const group = entries.filter(item => item.audience === band)
    expect(group.length).toBeGreaterThanOrEqual(34)
    expect(new Set(group.map(item => item.emotion)).size).toBe(14)
    const recent = group.slice(0, -1).map(item => item.path)
    expect(nextTip(entries, band, recent)).toEqual(group[group.length - 1])
  }
})

for (const [input, expected] of [
  ['3/4', '3 quarters'], ['x²', 'x squared'], ['2³', '2 cubed'],
  ['√16', 'the square root of 16'], ['H₂O', 'H two O'], ['CO₂', 'carbon dioxide'],
  ['25°C', 'twenty-five degrees Celsius'], ['5 × 6', '5 times 6'],
  ['10 km/h', '10 kilometres per hour'], ['-2.50%', 'minus two point five zero percent'],
  ['1.5 kg', 'one point five kilograms'], ['3/4/2027', '3/4/2027'],
  ['LKR 12.50', 'twelve point five zero Sri Lankan rupees'],
  ['5 Feb 2027 at 3:05 pm', '5 February 2027 at three oh five P M'],
  ['x^2 + 2 = 6', 'x squared plus 2 equals 6'],
]) test('spoken form of ' + input, () => expect(spokenForm(input)).toBe(expected))
