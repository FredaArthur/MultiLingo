# MultiLingo

A mobile app for learning Ghanaian local languages — **Ga**, **Ewe**, and **Twi** — through
lessons, flashcard-style vocabulary, and quizzes.

## Stack
- **Mobile**: React Native (Expo) + TypeScript
- - **Backend**: Spring Boot (Java) + Maven
- **Database**: PostgreSQL
- **Auth**: JWT (email/password, bcrypt-hashed)

## Project structure
```
multilingo/
  backend/     Spring Boot API, PostgreSQL access, JWT auth
  mobile/      Expo React Native app
```

## What's implemented
- User registration & login (JWT)
- Languages, lessons, vocabulary browsing per language
- Flashcard-style lesson viewer (tap to flip term/translation)
- Quizzes per lesson with multiple-choice scoring
- Progress tracking (completed lessons) + a profile screen

## 1. Database setup
Install PostgreSQL locally (or use a hosted instance), then create the database:
```bash
createdb multilingo
psql -d multilingo -f backend/src/migrations/schema.sql
```
This creates all tables and seeds the three languages (Ga, Ewe, Twi) plus one example
Twi lesson so you have something to test against immediately.

## 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env   # then edit DATABASE_URL and JWT_SECRET
npm run dev             # starts on http://localhost:4000
```
Health check: `GET http://localhost:4000/health`

### Key API endpoints
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | – | Create account |
| POST | /api/auth/login | – | Log in |
| GET | /api/languages | – | List Ga/Ewe/Twi |
| GET | /api/languages/:code/lessons | ✅ | Lessons for a language |
| GET | /api/lessons/:id | ✅ | Lesson + vocabulary |
| GET | /api/lessons/:id/quiz | ✅ | Quiz questions for a lesson |
| POST | /api/quizzes/:id/submit | ✅ | Submit answers, get score |
| POST | /api/progress/lessons/:id/complete | ✅ | Mark lesson complete |
| GET | /api/progress/me | ✅ | User's completed lessons |

## 3. Mobile app setup
```bash
cd mobile
npm install
npx expo start
```
Scan the QR code with Expo Go (Android/iOS) or run on a simulator.

**Important**: in `mobile/src/api/client.ts`, change `API_BASE_URL` from `localhost` to
your computer's LAN IP address (e.g. `http://192.168.1.10:4000/api`) if you're testing on
a physical phone — `localhost` on a phone points to the phone itself, not your machine.

## 4. Adding real content
The seed data only has one Twi lesson so the app runs end-to-end. To build out the
curriculum, insert rows into `lessons`, `vocabulary`, `quizzes`, `quiz_questions`, and
`quiz_options` for Ga, Ewe, and Twi. Consider writing a small admin script or a simple
seed CSV importer once you have real content collected — that's a natural next feature.

## Suggested next steps for your mini-project
1. Populate real lesson/vocabulary content for all three languages (this is the bulk of the work).
2. Add audio pronunciation recordings (`audio_url` field is already in the schema).
3. Add a streak/gamification system (daily goals, XP) on top of `user_progress`.
4. Add an admin/content-management screen or script so non-developers can add lessons.
5. Deploy: backend to Render/Railway/Fly.io with a managed Postgres; mobile via Expo EAS Build.
