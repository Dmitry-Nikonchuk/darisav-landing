This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Админ-панель

Админ-панель доступна по адресу `/admin` после входа через Telegram. Для доступа укажите в `ADMIN_TELEGRAM_IDS` числовые Telegram ID администраторов через запятую. Подпись сессии использует существующий `APP_SESSION_SECRET`.

Перед запуском примените миграции командой `npm run db:migrate:deploy` и задайте `SITE_UPLOAD_DIR`: абсолютный путь к постоянной директории с правом записи для пользователя Node.js. Эта директория должна находиться вне папки, заменяемой при развёртывании, и входить в резервные копии вместе с MySQL. Разрешены JPG, PNG, WebP и PDF до 10 МБ. Загруженные файлы становятся доступны посетителям по адресу `/uploads/...`.

Разделы сохраняются отдельными кнопками. После добавления или удаления курса сохраните список перед изменением общего порядка. BROW STYLIST можно скрыть, удалить из публикации и восстановить; BLONDE FORMULA сохраняет существующую оплату и выдачу доступа. Новый курс создаётся без онлайн-оплаты: заполните сведения, добавьте ссылку для записи, включите публикацию и сохраните. Изменения появляются на сайте при следующей загрузке страницы.
