import type { Account, AccountFormData, Label } from '@/types/account'

export const parseLabels = (labelsString: string): Label[] => {
  if (!labelsString.trim()) return []

  return labelsString
    .split(';')
    .map((label) => label.trim())
    .filter((label) => label.length > 0)
    .map((label) => ({ text: label }))
}

export const validateAccount = (data: AccountFormData): Account['errors'] => {
  const errors: Account['errors'] = {}

  // Validate login
  if (!data.login.trim()) {
    errors.login = 'Логин обязателен для заполнения'
  } else if (data.login.length > 100) {
    errors.login = 'Логин не должен превышать 100 символов'
  }

  // Validate password for local accounts
  if (data.type === 'local') {
    if (!data.password.trim()) {
      errors.password = 'Пароль обязателен для локальных записей'
    } else if (data.password.length > 100) {
      errors.password = 'Пароль не должен превышать 100 символов'
    }
  }

  // Labels format: only ';' as separator, forbid ':'
  if (data.labels.includes(':')) {
    errors.labels = 'Недопустимый разделитель ":". Используйте ";"'
  }

  // Validate labels: каждый элемент не длиннее 50 символов
  const parsedLabels = parseLabels(data.labels)
  if (parsedLabels.some((label) => label.text.length > 50)) {
    errors.labels = 'Метка не должна превышать 50 символов'
  }

  return errors
}

export const isAccountValid = (errors: Account['errors']): boolean => {
  return Object.keys(errors).length === 0
}
