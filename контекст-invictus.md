# Invictus GO — что берём как образец

Путь: `/Users/aleksandrzilaev/Desktop/Invictus`

Продукт другой (фитнес-клуб: смены, чеклисты, температура). Оболочка та же, что нужна Sarafan Car: Telegram Mini App + Supabase + Vercel.

## Стек

- React 19 + Vite + TypeScript + Tailwind 4
- Mini App: скрипт `telegram-web-app.js` в `index.html`
- Старт: `ready()`, `expand()`, `disableVerticalSwipes()`, цвет шапки
- База: Supabase, клиент с anon-ключом
- Хостинг: Vercel
- Сообщения в Telegram: Edge Function `notify` + `TELEGRAM_BOT_TOKEN` (бота в репозитории нет)

## Что копируем

1. Каркас Mini App (скрипт, expand, колонка 600px).
2. UI-kit: `Button` / `Card` / `Input` — перекрасить в тиффани/графит.
3. Запись в Supabase с клиента + уведомление функцией `sendMessage`.
4. В проде не открывать вне Telegram.

## Что не копируем

Смены, роли ADMIN/SUPERVISOR/MANAGER, чеклисты, фото, cron каждые 5 минут, тёмную тему через invert, проверку доступа по списку Telegram ID (калькулятор публичный).

## Чего в Invictus нет, а нам надо

- Отдельный бот (кнопка «Открыть калькулятор», webhook).
- Таблица заявок `leads`.
- Таблица/JSON ставок калькулятора.
- Карточка в **группу** менеджеров, не личные сообщения админам.
- Проверка `initData` на сервере (в Invictus только `initDataUnsafe`, без подписи).

## Настройки в Invictus

Это не настройки калькулятора. Это таблица `role_access` (кто какой ролью заходит) и `admin_users` (имена). Курсов, chat_id группы и тарифов в базе нет.
