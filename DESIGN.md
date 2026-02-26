# DESIGN.md — OKR System

## Goal
Build a simple OKR web app where a user can create Objectives, add Key Results, and update KR progress, with a dashboard that shows progress.

## Non-Goals
- Authentication / multi-user accounts
- Team collaboration, sharing, permissions
- OKR scoring frameworks beyond basic progress
- External integrations (Slack/Jira/etc.)

## Tech Stack
- Framework: Next.js 14 (App Router)
- Language: TypeScript
- Styling: Tailwind CSS
- Database: SQLite via better-sqlite3
- Testing: Vitest

## Data Model
SQLite tables:

### objectives
| field | type | notes |
|------|------|------|
| id | INTEGER PK | auto-increment |
| title | TEXT | required |
| description | TEXT | optional |
| timeframe | TEXT | e.g. "Q1 2026" |
| status | TEXT | "active" \| "archived" |
| created_at | TEXT | ISO string |

### key_results
| field | type | notes |
|------|------|------|
| id | INTEGER PK | auto-increment |
| objective_id | INTEGER FK | references objectives(id) |
| title | TEXT | required |
| target_value | REAL | required |
| current_value | REAL | required default 0 |
| unit | TEXT | e.g. "%", "users", "revenue" |
| created_at | TEXT | ISO string |

Progress:
- KR progress = min(current_value / target_value, 1)
- Objective progress = average(KR progress) (0 if no KRs)

## API Surface
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/objectives | List objectives with nested key results + progress |
| POST | /api/objectives | Create objective |
| GET | /api/objectives/:id | Get single objective + nested KRs + progress |
| POST | /api/objectives/:id/key-results | Create key result under objective |
| PATCH | /api/key-results/:id | Update KR current_value (and optionally title/target/unit) |

## File Structure
```
okr-system/
├── DESIGN.md
├── .gitignore
├── .env.local.example
├── package.json
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── api/
│   │       ├── objectives/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       ├── route.ts
│   │       │       └── key-results/
│   │       │           └── route.ts
│   │       └── key-results/
│   │           └── [id]/
│   │               └── route.ts
│   ├── components/
│   │   ├── ObjectiveCard.tsx
│   │   ├── NewObjectiveForm.tsx
│   │   └── KeyResultRow.tsx
│   └── lib/
│       ├── db.ts
│       ├── schema.sql
│       └── okr.ts
├── tests/
│   ├── db.test.ts
│   └── api.test.ts
└── README.md
```

## Run Instructions

### Development
```bash
npm install
npm run dev
```

### Production
```bash
npm run build
npm start
```

### Required Environment Variables
None.

### Verification
- Root URL: http://localhost:3000/
- Expected: dashboard showing Objectives and Key Results, ability to add/update.

## Step Plan

### Step 1: Scaffold + DB + Objectives API
**Deliverables:**
1. Next.js 14 project scaffold with Tailwind + TypeScript (include `@types/better-sqlite3` and `@types/node` as devDependencies)
2. SQLite setup via better-sqlite3: `src/lib/db.ts` + `src/lib/schema.sql` and migration/init on startup
3. Implement objectives API:
   - `GET /api/objectives`
   - `POST /api/objectives`
4. Basic homepage that lists objectives (empty state OK)
5. Vitest setup + at least 1 test ensuring DB init works

**Acceptance criteria:**
- `npm test` passes
- `npm run build` passes
- `GET /api/objectives` returns `[]` initially

### Step 2: Key Results API + progress calculation
**Deliverables:**
1. Implement key results API:
   - `POST /api/objectives/:id/key-results`
   - `PATCH /api/key-results/:id`
   - `GET /api/objectives/:id`
2. Implement progress calc utilities in `src/lib/okr.ts`
3. Update `GET /api/objectives` to return nested key results + computed progress
4. Add tests covering progress calculation + API happy path

**Acceptance criteria:**
- Create objective → add KR → update KR current value → progress updates correctly
- All tests pass, build passes

### Step 3: UI for create/update + polish
**Deliverables:**
1. UI to create objectives and add KRs from homepage
2. UI to update KR progress inline (current_value)
3. Progress bars for KRs and Objectives
4. Nice empty states, responsive layout
5. README with run instructions

**Acceptance criteria:**
- Full flow works via UI: create objective, add KRs, update progress
- Tests pass, build passes
