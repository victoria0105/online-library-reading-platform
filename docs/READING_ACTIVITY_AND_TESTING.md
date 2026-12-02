# Reading activity, recommendations and reading availability

This update addresses GitHub issues #21, #22, #26 and #41.

## #21 — Store reading history entry

The reader calls `ReadShelfHistory.recordOpen(book.id)` after EPUB.js finishes its initial display and reader controls initialize. Opening an unavailable EPUB does not record a successful read. Signed-out visitors do not create cloud history. Each authenticated user's history is stored in the existing collection:

```
users/{uid}/readingSessions/{bookId}
  bookId: string
  lastOpenedAt: Firestore server timestamp
  openCount: number (atomic increment)
  cfi, progress, highlights, bookmarks, updatedAt: existing reader state
```

The prototype keeps the most recent opening and total opening count per book, not a separate event for every page or a complete chronological log. The write merges fields, preserving existing state and annotations. My Shelf displays up to 20 recently opened catalog titles. Existing documents without `lastOpenedAt` appear after their next successful opening. Existing owner-only rules in `firebase/firestore.rules` cover this collection; no new rules or database collections are required if those rules are already published. Authenticated account UID is checked against Firebase Auth. External Google reading is not tracked as completed reading, since ReadShelf cannot observe reading on another site.

## #22 — Rule-based recommendation prototype

`js/recommendation-rules.js` ranks locally cataloged titles. Rules: +5 per preferred genre, +3 for each distinct title with reading activity or progress in that genre, +1 for each distinct saved unread title. Historical Fiction has a partial match with Fiction; Classics matches the curated classic collection; Sci-Fi is normalized to Science Fiction. Already saved, started, finished or opened titles, external-only titles and the retired demo title are excluded. Ties are sorted by title for deterministic behavior. The homepage presents up to three available titles and checks the EPUB response before showing them. If matching titles are insufficient, neutral suggestions are labeled `Explore a classic`; if no eligible available titles remain, an empty state is shown. This is a transparent rule-based prototype, not an ML model. No external AI service receives reading history or profile information.

## #41 — Check Google Books reading availability

The official API describes `accessInfo.viewability`, `webReaderLink`, `embeddable`, `publicDomain` and `country`: https://developers.google.com/books/docs/v1/reference/volumes

- `ALL_PAGES` plus valid Google reader link: Read on Google Books.
- `PARTIAL` plus valid Google reader link: Preview on Google Books.
- `NO_PAGES`, unknown, stale or missing/invalid links: Details or find a free-to-read edition; never promise full reading.
- `embeddable` identifies eligibility for the Embedded Viewer API, not a full-text license. The prototype reports eligibility but does not implement embedding.
- Public-domain status is interpreted in the region returned by the API. It does not override missing reading access.
- Google detail pages refresh their volume metadata; saved snapshots do not count as fresh access. An API failure leaves reading access unconfirmed.
- When a separate local edition matches a Google title, Details can offer that edition after a same-origin EPUB availability check; Google cards retain their own access status.
- Local details check the EPUB response. A successful HEAD response is an availability signal, not proof that every chapter renders; final reader testing is still necessary.

## #26 — Responsive layout

`css/task-updates.css` adds targeted overrides without changing the existing visual theme: shrinking grid columns, wrapping long titles, wider touch targets, stacked details and profile panels, accessible mobile navigation, visible reader bookmark/shelf buttons, and mobile pagination controls. Existing menu toggle is retained and now closes on Escape or selecting a mobile link.

## Automated checks

Run `node --test tests/reading-activity.test.cjs` from the repository root. No external packages are required. The tests exercise full view, partial preview, no access, unknown, stale metadata, invalid links, public-domain and embedding flags, genre matching, exclusion, and fallback behavior.

The supplied offline Chromium fixture run passed 30/30 layout checks (six representative pages at five viewport sizes) using an archived October HTML/CSS snapshot, sample content and the new CSS. It checked page overflow and representative reader/profile controls, not live EPUB rendering, Firebase, or production navigation. The current source patch anchors were also checked against GitHub (30/30). See `RESPONSIVE-FIXTURE-RESULTS.txt` and `AUTOMATED-TEST-RESULTS.txt`.

## Live verification before closing issues

Use the deployed site after Vercel finishes deployment. Record date, browser, viewport and result. Do not treat a local fixture test or code review as a live end-to-end pass.

### #21 — Firebase

1. Sign in as test account A. Open a known working local EPUB, e.g. Pride and Prejudice.
2. Firebase Console > Firestore > users > account A UID > readingSessions > pride-and-prejudice. Verify `bookId`, `lastOpenedAt` (timestamp), `openCount`.
3. Reopen the book; verify timestamp and count change while CFI, annotations and progress remain intact.
4. Open My Shelf: Reading history should show the title and recent timestamp. Reload and sign in again.
5. Sign out and use account B: verify account A's entries do not appear. Verify deployed Firestore rules deny cross-UID access (rules simulator or emulator). Sign out and ensure guest reading does not create cloud history.
6. Try a missing EPUB; confirm no successful-opening history record is created.

### #22 — Recommendations

1. Sign in, go to Profile, select Romance as a favorite genre and save.
2. Return Home. Check Recommended for you displays up to three available unread titles, prioritizing relevant genres.
3. Read a Mystery title, then return home: verify reading activity is used. Save a recommendation; confirm the list updates and excludes that title.
4. Test a new account and a guest: neutral exploration suggestions should be clearly labeled. No missing EPUB should be recommended.

### #26 — Mobile and tablet

In Safari on Mac: Develop > Enter Responsive Design Mode. Select representative viewports: 375×667, 390×844, 768×1024, 820×1180, 1024×768. Test portrait and landscape as relevant. Also test a physical phone/tablet if available.

| Page | Acceptance check |
|---|---|
| Home | Hero and search fit; Popular and Recommended cards remain usable |
| Browse | Cards, genre filters and search fit; no horizontal page scrolling |
| Book Details | Cover, title, metadata, and reading actions fit |
| Reader | A working book renders; Previous/Next, ToC, text settings, bookmark and shelf remain usable |
| Profile | Signed-in form, favorite genres and account details fit without horizontal scrolling |
| My Shelf | Saved books and history list fit |
| Navigation | Mobile menu opens, closes, and updates aria-expanded; links work |

### #41 — Google Books

1. Browse with free-only disabled. Search for a title that returns a preview, one with full view, and one with no public pages. Actual results depend on the API and region.
2. Open Details for each result and verify viewability, embedding eligibility, and the correct action. Confirm external links open on Google only when the edition reports a viewable state.
3. Enable free-only: confirm only full-view results from the API's free-ebooks filter remain; locally cataloged titles remain separate.
4. Reload a saved Google title with the API blocked/offline: verify it does not promise stale reading access.
5. Verify matching local-edition link only appears after its EPUB responds.

## Deployment notes

The current repository was inspected via read-only GitHub access; no remote commit or production verification was performed here. The installer preserves the current checkout and produces only changed files. Use the latest main branch and deploy the update in one commit. Test before moving issues to Done. If the current source differs from the inspected version, the patch will abort rather than silently overwriting unrelated work.
