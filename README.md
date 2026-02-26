# OKR System

Simple OKR dashboard built with Next.js 14 + TypeScript + Tailwind + SQLite.

## Prerequisites

- Node.js 18+
- npm

## Install

```bash
npm install
```

## Run in development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Test

```bash
npm test
```

## Production build

```bash
npm run build
```

## What the UI supports

- Create objectives from the homepage
- Add key results under each objective
- Update KR `current_value` inline
- View KR and objective progress bars

## Notes

- SQLite DB file defaults to `okr.sqlite` in the project root.
- You can override with `DB_PATH=/path/to/db.sqlite`.
