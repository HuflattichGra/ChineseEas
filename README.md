# Chinese Starter MVP

Chinese Starter is a lightweight beginner Chinese learning web app focused on practical daily-use words and short phrases.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Zustand for local app state
- Firebase Auth (Google) + Firestore for remote persistence
- Local-first storage via `localStorage`

## Features

- Anonymous learning with no sign-in required
- Today flow: 3 daily words + 1 daily phrase
- Vocabulary browsing with type tabs, category filter, and search
- Favorites page
- Review page with two lightweight modes:
  - Flashcards
  - Meaning-match multiple choice
- Profile page with Google sign-in/sign-out
- Deterministic local/remote merge on sign-in

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env template and fill values:

```bash
cp .env.example .env.local
```

3. Start dev server:

```bash
npm run dev
```

4. Build for production:

```bash
npm run build
npm run start
```

## Firebase Setup

1. Create a Firebase project.
2. Enable **Authentication > Google** provider.
3. Create a Firestore database.
4. Add app web credentials to `.env.local`:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
5. Add a basic Firestore rule so signed-in users can read/write only their own progress doc:

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /userProgress/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Data Flow Summary

1. Seed content is loaded from `data/seed-content.ts`.
2. User actions update Zustand state and local cache immediately.
3. Local cache keys:
   - `chinese_starter_progress`
   - `chinese_starter_today`
   - `chinese_starter_review_state`
4. On sign-in:
   - Fetch remote progress from `userProgress/{uid}`
   - Merge local + remote in `lib/merge-progress.ts`
   - Write merged data back to Firestore
   - Hydrate local state/cache with merged result

## Merge Rules

- Favorites: union
- Learned IDs: union
- `totalLearnedCount`: recomputed from merged learned set
- `lastStudyDate`: most recent valid date
- `currentStreak`:
  - keep max local/remote if merged date is today
  - keep max local/remote if merged date is yesterday and a streak existed
  - else reset to `0`
- Empty local values never wipe non-empty remote values

## Local-First Behavior

- App is fully usable before login.
- Progress, favorites, today completion, and review history persist locally.
- If local cache is malformed, safe defaults are used without crashing.

## Error Handling

- Graceful auth failure messages in Profile
- Missing remote user doc is treated as empty progress
- Missing Firebase env vars disable sign-in gracefully
- Audio button falls back to browser Speech Synthesis when `audioUrl` is missing

## Known Tradeoffs

- Audio uses Web Speech fallback for speed; voice quality varies by browser/device.
- Firestore persistence uses a single progress document per user for simplicity.
- Streak logic is intentionally lightweight and deterministic.

## Future Extensions

- Replace speech fallback with pre-recorded audio
- Add recent-mistakes review mode
- Add optional offline sync queue for multi-device conflict visibility
- Import content from JSON files while keeping no-CMS architecture
