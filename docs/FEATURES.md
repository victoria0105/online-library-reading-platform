# ReadShelf prototype features

## Current user flow

1. User lands on Home.
2. User searches or browses books.
3. User opens a Book Details page.
4. User creates an account or signs in with email/password or Google.
5. User can edit a personal profile.
6. User saves books to My Shelf.
7. User updates reading progress in the Reader.
8. Firebase stores signed-in user profile, shelf, and progress data.

## Current account features

- Email/password registration
- Email/password sign-in
- Google Sign-In
- Password reset email
- Sign out
- User profile page
- Display name, bio, and favorite genres
- Reading statistics based on My Shelf
- Firestore-backed shelf and reading progress when Firebase is connected

## Fallback behavior

Before Firebase is connected, the public frontend can still demonstrate the catalog, shelf, and progress locally in the browser. Account forms are intentionally disabled until a valid Firebase project configuration is present.

## Reading activity, recommendations and access updates

- Reading history: an authenticated reader's latest successful opening per book is saved under `users/{uid}/readingSessions/{bookId}` (`bookId`, `lastOpenedAt`, `openCount`). My Shelf displays recent history.
- The homepage includes a rule-based recommendation prototype. Favorite genres, reading activity and saved titles influence the score. Already saved/started titles are excluded and missing EPUBs are skipped; unmatched suggestions are labeled as exploration rather than personalized results.
- Google Books actions use fresh viewability and a valid external Google reader URL. Embeddability and region-specific public-domain status are displayed separately. Restricted or unknown results offer an edition search instead of a full-reading promise.
- Mobile/tablet refinements include responsive book cards, Book Details, profile layout, navigation and EPUB controls.
- See [implementation details and verification checklist](READING_ACTIVITY_AND_TESTING.md). Live account and device verification remains required.
