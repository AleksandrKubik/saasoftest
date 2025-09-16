import { defineStore } from 'pinia'
import type { Account, AccountFormData } from '@/types/account'
import {
  parseLabels,
  validateAccount,
  isAccountValid,
} from '@/utils/validation'

export const useAccountsStore = defineStore('accounts', {
  state: () => ({
    accounts: [] as Account[],
  }),

  getters: {
    getAccountById: (state) => (id: string) => {
      return state.accounts.find((account) => account.id === id)
    },
  },

  actions: {
    seedDemoAccounts(): void {
      if (this.accounts.length > 0) return
      const demo: Account[] = [
        {
          id: crypto.randomUUID(),
          labels: [{ text: 'admin' }, { text: 'prod' }],
          type: 'local',
          login: 'root',
          password: 'secret123',
          isValid: true,
          errors: {},
        },
        {
          id: crypto.randomUUID(),
          labels: [{ text: 'service' }],
          type: 'ldap',
          login: 'svc-account',
          password: null,
          isValid: true,
          errors: {},
        },
      ]
      this.accounts.push(...demo)
    },
    addAccount(): string {
      const newAccount: Account = {
        id: crypto.randomUUID(),
        labels: [],
        type: 'local',
        login: '',
        password: '',
        isValid: false,
        errors: {},
      }

      this.accounts.push(newAccount)
      return newAccount.id
    },

    removeAccount(id: string): void {
      const index = this.accounts.findIndex((account) => account.id === id)
      if (index !== -1) {
        this.accounts.splice(index, 1)
      }
    },

    updateAccount(id: string, formData: AccountFormData): void {
      const account = this.getAccountById(id)
      if (!account) return

      // Parse labels
      const labels = parseLabels(formData.labels)

      // Validate account
      const errors = validateAccount(formData)
      const isValid = isAccountValid(errors)

      // Update account
      account.labels = labels
      account.type = formData.type
      account.login = formData.login
      account.password = formData.type === 'ldap' ? null : formData.password
      account.isValid = isValid
      account.errors = errors
    },

    clearErrors(id: string): void {
      const account = this.getAccountById(id)
      if (account) {
        account.errors = {}
      }
    },
  },

  persist: {
    key: 'accounts-store',
    storage: localStorage,
  },
})
