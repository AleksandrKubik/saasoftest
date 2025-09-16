import { describe, it, expect } from 'vitest'
import { parseLabels, validateAccount, isAccountValid } from '../validation'
import type { AccountFormData } from '../../types/account'

describe('parseLabels', () => {
  it('should parse single label', () => {
    const result = parseLabels('admin')
    expect(result).toEqual([{ text: 'admin' }])
  })

  it('should parse multiple labels separated by semicolon', () => {
    const result = parseLabels('admin; user; guest')
    expect(result).toEqual([
      { text: 'admin' },
      { text: 'user' },
      { text: 'guest' },
    ])
  })

  it('should handle empty string', () => {
    const result = parseLabels('')
    expect(result).toEqual([])
  })

  it('should handle whitespace around labels', () => {
    const result = parseLabels(' admin ; user ; guest ')
    expect(result).toEqual([
      { text: 'admin' },
      { text: 'user' },
      { text: 'guest' },
    ])
  })

  it('should filter out empty labels', () => {
    const result = parseLabels('admin; ; user; ; guest')
    expect(result).toEqual([
      { text: 'admin' },
      { text: 'user' },
      { text: 'guest' },
    ])
  })
})

describe('validateAccount', () => {
  it('should validate correct local account', () => {
    const data: AccountFormData = {
      labels: 'admin',
      type: 'local',
      login: 'testuser',
      password: 'password123',
    }

    const errors = validateAccount(data)
    expect(errors).toEqual({})
  })

  it('should validate correct LDAP account', () => {
    const data: AccountFormData = {
      labels: 'admin',
      type: 'ldap',
      login: 'testuser',
      password: '',
    }

    const errors = validateAccount(data)
    expect(errors).toEqual({})
  })

  it('should require login', () => {
    const data: AccountFormData = {
      labels: 'admin',
      type: 'local',
      login: '',
      password: 'password123',
    }

    const errors = validateAccount(data)
    expect(errors.login).toBe('Логин обязателен для заполнения')
  })

  it('should limit login length', () => {
    const data: AccountFormData = {
      labels: 'admin',
      type: 'local',
      login: 'a'.repeat(101),
      password: 'password123',
    }

    const errors = validateAccount(data)
    expect(errors.login).toBe('Логин не должен превышать 100 символов')
  })

  it('should require password for local accounts', () => {
    const data: AccountFormData = {
      labels: 'admin',
      type: 'local',
      login: 'testuser',
      password: '',
    }

    const errors = validateAccount(data)
    expect(errors.password).toBe('Пароль обязателен для локальных записей')
  })

  it('should limit password length', () => {
    const data: AccountFormData = {
      labels: 'admin',
      type: 'local',
      login: 'testuser',
      password: 'a'.repeat(101),
    }

    const errors = validateAccount(data)
    expect(errors.password).toBe('Пароль не должен превышать 100 символов')
  })

  it('should limit each label length to 50', () => {
    const data: AccountFormData = {
      labels: `ok; ${'a'.repeat(51)}`,
      type: 'local',
      login: 'testuser',
      password: 'password123',
    }

    const errors = validateAccount(data)
    expect(errors.labels).toBe('Метка не должна превышать 50 символов')
  })
})

describe('isAccountValid', () => {
  it('should return true for empty errors', () => {
    expect(isAccountValid({})).toBe(true)
  })

  it('should return false for any errors', () => {
    expect(isAccountValid({ login: 'Error' })).toBe(false)
    expect(isAccountValid({ password: 'Error' })).toBe(false)
    expect(isAccountValid({ labels: 'Error' })).toBe(false)
  })
})

describe('labels format', () => {
  it('should reject colon as separator and require semicolon', () => {
    const data: AccountFormData = {
      labels: 'admin: prod',
      type: 'local',
      login: 'u',
      password: 'p',
    }
    const errors = validateAccount(data)
    expect(errors.labels).toBe('Недопустимый разделитель ":". Используйте ";"')
  })
})
