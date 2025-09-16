<template>
  <div
    class="account-row grid grid-cols-[2fr_1fr_2fr_2fr_96px] gap-4 items-start p-4 border border-gray-200 rounded-lg bg-white mb-3"
  >
    <div class="account-row__field flex flex-col gap-1">
      <input
        v-model="formData.labels"
        placeholder="Введите метки через ;"
        class="h-9 w-full rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        :class="{
          'border-red-400 focus:ring-red-500 focus:border-red-500':
            errors.labels,
        }"
      />
      <div v-if="errors.labels" class="text-red-500 text-xs">
        {{ errors.labels }}
      </div>
      <div v-else class="text-gray-500 text-xs">
        Максимум 50 символов. Разделитель ;
      </div>
    </div>

    <div class="account-row__field flex flex-col gap-1">
      <select
        v-model="formData.type"
        @change="handleTypeChange"
        class="h-9 w-full rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        <option value="local">Локальная</option>
        <option value="ldap">LDAP</option>
      </select>
    </div>

    <div
      class="account-row__field flex flex-col gap-1"
      :class="{ 'col-span-2': formData.type === 'ldap' }"
    >
      <input
        v-model="formData.login"
        placeholder="Введите логин"
        class="h-9 w-full rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        :class="{
          'border-red-400 focus:ring-red-500 focus:border-red-500':
            errors.login,
        }"
      />
      <div v-if="errors.login" class="text-red-500 text-xs">
        {{ errors.login }}
      </div>
    </div>

    <div
      class="account-row__field flex flex-col gap-1"
      v-if="formData.type === 'local'"
    >
      <div class="relative">
        <input
          :type="showPassword ? 'text' : 'password'"
          v-model="formData.password"
          placeholder="Введите пароль"
          class="h-9 w-full rounded-md border pr-10 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          :class="{
            'border-red-400 focus:ring-red-500 focus:border-red-500':
              errors.password,
          }"
        />
        <button
          type="button"
          @click="showPassword = !showPassword"
          class="absolute inset-y-0 right-2 my-auto h-6 w-6 rounded-md text-gray-500 hover:text-gray-700"
          :aria-label="showPassword ? 'Скрыть пароль' : 'Показать пароль'"
          title="Показать/скрыть пароль"
        >
          <Eye v-if="!showPassword" class="h-5 w-5" />
          <EyeOff v-else class="h-5 w-5" />
        </button>
      </div>
      <div v-if="errors.password" class="text-red-500 text-xs mt-1">
        {{ errors.password }}
      </div>
    </div>

    <div
      class="account-row__actions flex items-center justify-end gap-2 whitespace-nowrap"
    >
      <button
        v-if="isDirty"
        type="button"
        @click="openSaveDialog = true"
        class="inline-flex items-center justify-center h-9 w-9 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200 disabled:opacity-50"
        title="Сохранить"
        aria-label="Сохранить"
        :disabled="!isValid"
      >
        <Save class="h-5 w-5" />
      </button>
      <button
        type="button"
        @click="openDeleteDialog = true"
        class="inline-flex items-center justify-center h-9 w-9 rounded-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-200"
        title="Удалить"
        aria-label="Удалить"
      >
        <Trash2 class="h-5 w-5" />
      </button>
    </div>

    <Dialog v-model:open="openSaveDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Сохранить изменения?</DialogTitle>
          <DialogDescription
            >Запись будет валидирована и сохранена.</DialogDescription
          >
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" @click="openSaveDialog = false"
            >Отмена</Button
          >
          <Button :disabled="!isValid" @click="confirmSave">Сохранить</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="openDeleteDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Удалить запись?</DialogTitle>
          <DialogDescription>Действие необратимо.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" @click="openDeleteDialog = false"
            >Отмена</Button
          >
          <Button variant="destructive" @click="confirmDelete">Удалить</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="openSuccessDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Сохранено</DialogTitle>
          <DialogDescription>Изменения успешно сохранены.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button @click="openSuccessDialog = false">Ок</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAccountsStore } from '@/stores/accounts'
import { validateAccount } from '@/utils/validation'
import type { Account, AccountFormData } from '@/types/account'
import Button from '@/components/ui/button/Button.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogDescription from '@/components/ui/dialog/DialogDescription.vue'
import { Eye, EyeOff, Save, Trash2 } from 'lucide-vue-next'

interface Props {
  account: Account
}

const props = defineProps<Props>()
const accountsStore = useAccountsStore()

const formData = ref<AccountFormData>({
  labels: props.account.labels.map((label) => label.text).join('; '),
  type: props.account.type,
  login: props.account.login,
  password: props.account.password || '',
})

const errors = computed(() => validateAccount(formData.value))
const isValid = computed(() => Object.keys(errors.value).length === 0)

const snapshot = computed(() => ({
  labels: props.account.labels.map((l) => l.text).join('; '),
  type: props.account.type,
  login: props.account.login,
  password: props.account.password || '',
}))

const isDirty = computed(
  () =>
    formData.value.labels !== snapshot.value.labels ||
    formData.value.type !== snapshot.value.type ||
    formData.value.login !== snapshot.value.login ||
    formData.value.password !== snapshot.value.password
)

const openSaveDialog = ref(false)
const openDeleteDialog = ref(false)
const openSuccessDialog = ref(false)
const showPassword = ref(false)

const handleTypeChange = () => {
  if (formData.value.type === 'ldap') {
    formData.value.password = ''
    showPassword.value = false
  }
}

const confirmSave = () => {
  accountsStore.updateAccount(props.account.id, formData.value)
  if (isValid.value) {
    formData.value = {
      labels: props.account.labels.map((l) => l.text).join('; '),
      type: props.account.type,
      login: props.account.login,
      password: props.account.password || '',
    }
    openSaveDialog.value = false
    openSuccessDialog.value = true
  }
}

const confirmDelete = () => {
  accountsStore.removeAccount(props.account.id)
  openDeleteDialog.value = false
}
</script>

<style scoped></style>
