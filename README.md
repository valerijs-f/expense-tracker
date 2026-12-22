# Getting started

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Project

Project aims to automate adding expenses to the google sheet, which me and my girlfriend have been doing manually for several years now. The idea is to create a simple app, use it as Telegram Mini App and modify the expense sheet with it.

## Prerequisites

### Google cloud

- Google cloud project
- Enabled Google sheets api
- Google service account
- Google sheets shared with service account (editor role)

#### Balance cell (one-time sheet setup)

On each month tab (`January` … `December`), add a balance formula in the cell configured as `NUXT_GOOGLE_BALANCE_CELL` (default `I1`). Example, assuming row 1 is headers and transaction data starts in row 2:

```excel
=SUMIF(D2:D,"income",A2:A)+SUMIF(D2:D,"withdrawal",A2:A)-SUMIF(D2:D,"expense",A2:A)-SUMIF(D2:D,"saving",A2:A)
```

Add one more cell per total, configured by these env vars (empty cells show as 0):

| Env var | Formula |
|---|---|
| `NUXT_GOOGLE_INCOME_CELL` | `=SUMIF(D2:D,"income",A2:A)` |
| `NUXT_GOOGLE_EXPENSE_CELL` | `=SUMIF(D2:D,"expense",A2:A)` |
| `NUXT_GOOGLE_SAVING_CELL` | `=SUMIF(D2:D,"saving",A2:A)` |
| `NUXT_GOOGLE_WITHDRAWAL_CELL` | `=SUMIF(D2:D,"withdrawal",A2:A)` |

Copy the same cells and formulas to all 12 tabs. The API reads these cells directly, so the app shows the same numbers as your sheet.

### Telegram Mini App

- TODO

## Setup

Make sure to install dependencies:

```bash
# npm
npm install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev
```

## Try out in Telegram

After creating new bot, execute

```bash
ngrok http 3000
```

Then grab the url, add it to the .env as `ALLOWED_HOST`. Add the same url to your telegram bot
Now you can open the app in telegram and get access to the data provided by `telegram-web-app.js`
See https://core.telegram.org/bots/webapps#initializing-mini-apps for more info

## Production

Build the application for production:

```bash
# npm
npm run build
```

Locally preview production build:

```bash
# npm
npm run preview
```
