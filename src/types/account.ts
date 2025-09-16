export type AccountType = 'local' | 'ldap'

export interface Label {
  text: string
}

export interface Account {
  id: string
  labels: Label[]
  type: AccountType
  login: string
  password: string | null
  isValid: boolean
  errors: {
    login?: string
    password?: string
    labels?: string
  }
}

export interface AccountFormData {
  labels: string
  type: AccountType
  login: string
  password: string
}
