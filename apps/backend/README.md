# Family Finance — backend

Серверная часть Family Finance на NestJS, Prisma и PostgreSQL.

## Стек

NestJS 12, TypeScript 6, ESM, Prisma 7 с `@prisma/adapter-pg`, PostgreSQL, JWT, Argon2id, `class-validator`. Тесты — Vitest, линтер — oxlint.

## Запуск

1. Установите зависимости из корня репозитория:

   ```bash
   npm install
   ```

2. Создайте `.env` в `apps/backend` по образцу `.env.example`:

   ```env
   PORT=4000
   DATABASE_URL=postgresql://...
   JWT_ACCESS_SECRET=...
   ```

3. Из каталога `apps/backend` примените миграции и сгенерируйте клиент Prisma (каталог `src/generated/prisma` исключён из Git):

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

4. Запустите сервер из корня репозитория (или выполните `npm run start:dev` из `apps/backend`):

   ```bash
   npm run dev:backend
   ```

   Без переменной `PORT` сервер слушает порт 3000; в `.env.example` указан 4000, чтобы совпадать с прокси Vite.

## Скрипты

| Команда | Действие |
| --- | --- |
| `npm run start:dev` | Запуск в режиме watch |
| `npm run build` | Сборка в `dist/` |
| `npm run start:prod` | Запуск собранного приложения |
| `npm test` | Unit-тесты Vitest |
| `npm run test:e2e` | E2E-конфигурация Vitest |
| `npm run test:cov` | Покрытие тестами |
| `npm run lint` | `oxlint --type-aware src/ test/` |
| `npm run format` | Форматирование Prettier |

## Состояние

Реализованы модули `auth`, `family`, `accounts`, `categories`, `transactions`, `payment-template`, `payment`, `reservations`, `savings`, `budgets`, `dashboard`. Содержательные unit-тесты сейчас есть только у `payments.service`; остальные спеки шаблонные.

Описание API, схемы данных и бизнес-логики — в [технической документации](../../docs/family-finance-techdocumentation.html). Правила продукта — в [документации продукта](../../docs/family-finance-docs.html).
