import { describe, expect, test } from 'bun:test'
import { roleLabel } from '../lib/role-label.ts'
import english from '../locales/en.json'

const translate = (key) => english.roles[key.split('.')[1]]

describe('dashboard role labels', () => {
  test.each([
    ['admin', 'ADMIN'],
    ['maintainer', 'MAINTAINER'],
    ['instructor', 'INSTRUCTOR'],
    ['user', 'USER'],
  ])('localizes the built-in %s role by UUID', (role, label) => {
    expect(roleLabel({ name: 'Stored name', role_uuid: `role_global_${role}` }, translate)).toBe(label)
  })

  test('preserves custom and legacy names even when they match a built-in name', () => {
    expect(roleLabel({ name: 'Instructor', role_uuid: 'role_custom_instructor' }, translate)).toBe('Instructor')
    expect(roleLabel({ name: 'Admin' }, translate)).toBe('Admin')
  })
})
