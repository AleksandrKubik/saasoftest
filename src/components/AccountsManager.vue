<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAccountsStore } from '@/stores/accounts'
import AccountRow from './AccountRow.vue'

const accountsStore = useAccountsStore()
const accounts = computed(() => accountsStore.accounts)

const handleAddAccount = () => {
  accountsStore.addAccount()
}

onMounted(() => {
  if (accounts.value.length === 0) {
    accountsStore.seedDemoAccounts()
  }
})
</script>

<template>
  <div class="accounts-manager max-w-[1400px] w-full mx-auto p-6">
    <div
      class="accounts-manager__header flex items-center justify-between mb-4"
    >
      <h1 class="text-2xl font-semibold text-gray-800">Учетные записи</h1>
      <button
        type="button"
        @click="handleAddAccount"
        class="inline-flex items-center gap-2 h-10 px-4 rounded-md bg-blue-600 text-white hover:bg-blue-700"
      >
        <span class="text-xl leading-none">+</span>
        Добавить
      </button>
    </div>

    <div
      class="accounts-manager__hint flex items-center gap-2 p-3 bg-gray-100 rounded-md mb-6 text-sm text-gray-600"
    >
      <span class="font-medium">Подсказка:</span>
      <span class="flex-1"
        >Для указания нескольких меток используйте разделитель ;</span
      >
    </div>

    <div class="accounts-manager__list bg-white rounded-lg overflow-hidden">
      <div
        class="list-header grid grid-cols-[2fr_1fr_2fr_2fr_auto] gap-4 p-4 bg-gray-50 border-b border-gray-200 font-semibold text-gray-800 text-sm"
      >
        <div>Метки</div>
        <div>Тип записи</div>
        <div>Логин</div>
        <div>Пароль</div>
        <div>Действия</div>
      </div>

      <div class="accounts-list min-h-[200px]">
        <TransitionGroup name="account" tag="div">
          <AccountRow
            v-for="account in accounts"
            :key="account.id"
            :account="account"
          />
        </TransitionGroup>

        <div
          v-if="accounts.length === 0"
          class="p-10 text-center text-gray-500"
        >
          Нет учетных записей
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.account-enter-active,
.account-leave-active {
  transition: all 0.3s ease;
}
.account-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}
.account-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
.account-move {
  transition: transform 0.3s ease;
}
</style>
