# Family Finance

Семейный финансовый менеджер: общие счета, доходы и расходы, регулярные платежи, резерв на обязательства до следующего дохода и накопления на цели.

## Состояние проекта

- **Backend** — MVP первого запуска готов: аутентификация, семья и приглашения, счета, категории, операции, шаблоны и платежи, резерв (Cash Flow), накопления, каркас бюджетов и сводка Dashboard.
- **Frontend** — готовы API-слой, авторизация, защищённые маршруты, страницы входа, регистрации и приглашения, выход и главная страница со сводкой Dashboard. Остальные разделы интерфейса запланированы.
- **Дизайн** — выбрано направление C «Вечерний разговор»; направление D «Семейный планер» сохранено для будущей светлой темы.

Подробности и границы этапов — в [`TODO.md`](./TODO.md).

## Структура

```text
apps/backend    NestJS + Prisma + PostgreSQL
apps/frontend   React + Vite + Tailwind CSS
packages/shared общий пакет (заготовка)
docs            документация и дизайн-концепции
```

## Быстрый старт

Требуются Node.js с npm и PostgreSQL.

1. Установите зависимости из корня:

   ```bash
   npm install
   ```

2. Создайте `apps/backend/.env` по образцу `apps/backend/.env.example`:

   ```env
   PORT=4000
   DATABASE_URL=postgresql://...
   JWT_ACCESS_SECRET=...
   ```

3. Из каталога `apps/backend` примените миграции и сгенерируйте Prisma-клиент:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

4. Запустите backend и frontend в разных терминалах из корня:

   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

Frontend проксирует запросы `/api/*` на `http://localhost:4000/*`. Адрес API можно переопределить переменной `VITE_API_URL`.

## Документация

- [Руководство пользователя и описание продукта](./docs/family-finance-docs.html)
- [Техническая документация](./docs/family-finance-techdocumentation.html)
- [Дизайн-концепции](./docs/design-concepts/README.md)

## Основные скрипты

| Команда | Назначение |
| --- | --- |
| `npm run dev:backend` | Backend в режиме watch (`nest start --watch`) |
| `npm run dev:frontend` | Vite dev-сервер |
| `npm run build -w apps/backend` | Сборка backend |
| `npm run test -w apps/backend` | Unit-тесты backend (Vitest) |
| `npm run build -w apps/frontend` | Проверка типов и сборка frontend |
