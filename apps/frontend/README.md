# Family Finance — frontend

Клиентская часть Family Finance на React, TypeScript, Vite и Tailwind CSS.

## Стек

React 19, Vite 8, React Router 7, TanStack Query 5, react-hook-form + Zod, Tailwind CSS 4, `@base-ui/react`, `lucide-react`.

## Запуск

Из корня репозитория:

```bash
npm run dev:frontend
```

Vite поднимает dev-сервер и проксирует запросы `/api/*` на `http://localhost:4000/*` (префикс `/api` убирается). Для другого адреса backend задайте переменную окружения `VITE_API_URL`; если она не задана, используется `/api`.

## Скрипты

| Команда | Действие |
| --- | --- |
| `npm run dev` | Dev-сервер Vite |
| `npm run build` | Проверка типов (`tsc -b`) и production-сборка |
| `npm run lint` | ESLint |
| `npm run preview` | Предпросмотр production-сборки |

## Что реализовано

- Маршруты `/login`, `/register`, `/invite` (гостевые) и `/` (защищённая главная страница).
- `AuthProvider`: восстановление сессии через refresh-cookie, вход, выход, декодирование JWT.
- API-слой: access-токен в памяти, `credentials: 'include'`, однократный повтор запроса после обновления токена, single-flight refresh, класс `ApiError`.
- Главная страница: сводка `GET /dashboard` через TanStack Query, состояния загрузки и ошибки; hero со свободными деньгами и отсчётом до следующего дохода, обязательства с бейджем даты и статусом частичной оплаты, карточки «Доходы и расходы» и «Накопления» с целями и прогрессом. Форматирование сумм и дат — `src/shared/lib/formatters.ts`.
- Общий `AuthLayout`, формы на react-hook-form + Zod, дизайн-токены и шрифты направления C «Вечерний разговор» в `src/index.css`.

Остальные разделы (счета, операции, платежи, Cash Flow, накопления, семья, категории) пока не свёрстаны.

Подробности — в [технической документации](../../docs/family-finance-techdocumentation.html) и [документации продукта](../../docs/family-finance-docs.html).
