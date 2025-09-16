# SaaSoft — Управление учётными записями (Vue 3 + TS)

Продакшн-уровень мини‑приложение для управления учётными записями.

## Основные возможности
- Добавление/удаление записей
- Тип записи: Local / LDAP
- Валидация:
  - Login обязателен, ≤ 100 символов
  - Пароль обязателен только для Local, ≤ 100 символов
  - Метки: ввод через `;`, каждая ≤ 50 символов, `:` запрещён
- Метки сохраняются как массив объектов `{ text: string }`
- Сохранение записи по подтверждению, диалоги на shadcn‑vue
- Состояние — Pinia + persisted state (localStorage)
- Анимация списка, аккуратная сетка, консистентные иконки

## Стек
- Vue 3, TypeScript, Vite
- Pinia + pinia-plugin-persistedstate
- Tailwind CSS v4
- shadcn‑vue (Button, Input, Select, Dialog), `lucide-vue-next` (иконки)
- vue-sonner (тостер подключён, но подтверждения/успех — через Dialog)
- ESLint + Prettier
- Vitest (jsdom)

## Структура
```
src/
  components/
    AccountsManager.vue
    AccountRow.vue
    ui/            # shadcn-vue компоненты
  stores/
    accounts.ts
  types/
    account.ts
  utils/
    validation.ts
```

## Быстрый старт
```bash
npm install
npm run dev
```
Открой `http://localhost:5173`.

## Скрипты
```bash
npm run dev         # запуск dev-сервера
npm run build       # сборка (type-check + vite build)
npm run preview     # предпросмотр сборки
npm run type-check  # проверка типов
npm run lint        # ESLint (с автофиксами)
npm run format      # Prettier write
npm run test        # Vitest (jsdom)
```

## Примечания по UX
- Кнопка «Сохранить» видна только при изменениях и валидных данных
- Для LDAP поле пароля скрывается, логин растягивается на место пароля
- Подтверждения/успешное сохранение — через Dialog (единый паттерн)

## Тесты
- Юниты на парсер и валидацию (`src/utils/__tests__/validation.test.ts`)

## Лицензия
MIT
