# Daymark - Offline-First Habit Tracker

Daymark is a mobile-first habit tracker built with React, TypeScript, Vite, Tailwind CSS, and IndexedDB. Habit data and daily check-offs are stored on your device. The current Today and Habits experience makes no backend or network requests to read or save habit data.

## Live deployment

Visit the production app: [https://offline-first-habit-tracker.vercel.app](https://offline-first-habit-tracker.vercel.app)

> **Implementation status:** This repository currently contains the first app slice: local habit CRUD, daily completion, and the Today progress ring. Stats, background sync, PWA shell caching/install support, notifications, data import/export, and settings are not implemented yet.

## Features in this version

- Create and edit habits with a name, emoji, color, frequency, and optional reminder-time metadata.
- Choose daily, selected weekdays, or a target number of times per week.
- Archive and restore habits; permanently delete a habit and its completion history.
- Complete and undo a habit for the current local calendar day.
- View today's completion progress and a responsive, keyboard-accessible Today and Habits interface.
- Keep habits and completions in IndexedDB on the current device.

Frequency and reminder settings are stored locally. Reminder-time metadata does not currently trigger a notification.

## System architecture

```mermaid
flowchart TD
    User[User] --> UI[React UI]
    UI --> Pages[Today and Habits pages]
    Pages --> Components[Habit cards, form, progress ring, navigation]
    Pages --> Hook[useHabits hook]
    Hook -->|Read and refresh| DB[IndexedDB db.ts]
    Hook -->|Create, update, archive, delete, complete| DB
    DB --> Habits[(habits object store)]
    DB --> Completions[(completions object store)]
    UI --> Dates[Local date utilities]
    Dates --> Pages
```

### Main layers

- **React UI:** `src/pages` composes the Today and Habits screens. `src/components` contains reusable interface elements and the habit form.
- **State and actions:** `src/hooks/useHabits.ts` loads records from IndexedDB and exposes operations to the pages. The UI is populated from the local database, not a remote API.
- **Persistence:** `src/db/db.ts` uses the `idb` package. The `habits` store contains habit definitions; `completions` stores one completion per habit and local date.
- **Date handling:** `src/utils/dates.ts` builds date keys from local calendar fields to avoid converting the user's selected day through UTC.
- **Build and styling:** Vite builds the React/TypeScript application; Tailwind CSS is configured through the Vite plugin, with responsive styles in `src/index.css`.

## Project workflow

### Runtime: load and display

1. Vite serves `index.html` and the React entry point in `src/main.tsx`.
2. `src/App.tsx` selects the Today or Habits view and calls `useHabits`.
3. The hook reads habits and completions from IndexedDB. Loading and database errors are surfaced in the interface.
4. The Today page filters archived habits and selects completions matching today's local date. The progress ring derives its percentage from those local records.

### Runtime: create or edit a habit

1. The user opens the habit form from Today or Habits.
2. The form validates the required name and builds a typed `HabitInput`, including the selected frequency.
3. The hook calls the corresponding IndexedDB operation. The database writes the record before the hook refreshes the UI from IndexedDB.
4. Errors are shown to the user; the form remains open if saving fails.

### Runtime: complete a habit

1. The Today view creates a local `YYYY-MM-DD` date key.
2. Tapping the completion control toggles the unique habit/date completion record in IndexedDB.
3. The hook reloads local records and the card and progress ring update from the refreshed data.

### Archive and delete

- Archiving updates the habit record but keeps its history.
- Deleting removes the habit and all of its completion records in one IndexedDB transaction.

## Set up

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Tests and production build

```sh
npm test
npm run build
npm run lint
```

The current tests cover local IndexedDB CRUD/completion behavior and local date utilities.

## Try the current app offline

1. Start the development server and open the app while online.
2. Open browser DevTools and select **Network -> Offline**.
3. While the app remains open, create a habit or mark one complete. These operations use IndexedDB and do not require a network connection.

The service worker and app-shell precaching are not implemented yet, so this version does not guarantee that the app can be loaded or refreshed after going offline.

## Screenshots

Screenshots will be added when the app UI is captured.
