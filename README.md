# ReadShelf

## Online Library & Reading Platform

ReadShelf is an online library and reading platform designed to help users discover, save, organize, and read books online. Users can search for books, view detailed book information, maintain a personal bookshelf, read complete supported public-domain EPUB books directly on the website, and synchronize their reading activity with their account.

ReadShelf was developed as a solo senior project for **CISC 4900 — Supervised Project, Fall 2026, Brooklyn College (CUNY)**.

- **Author:** Victoria Palubiatka
- **Live website:** [ReadShelf](https://myreadshelf.vercel.app)
- **Repository:** [GitHub](https://github.com/victoria0105/online-library-reading-platform)
- **Project board:** [ReadShelf Project Board](https://github.com/users/victoria0105/projects/1)
- **Last documentation update:** December 11, 2026

---

## Latest Development Update — December 11, 2026

ReadShelf has reached its final senior-project version. The curated collection grew from 25 to 30 and then to **40 ReadShelf Editions**, with individual custom illustrated covers, detailed metadata, and locally hosted EPUB files.

- Added five Project Gutenberg classics in November and ten more in December.
- Replaced the original demonstration ebook with *A Tale of Two Cities*.
- Created individual AI-assisted illustrated covers for all 40 books, improved the earlier illustrations, corrected cover cropping, and standardized ReadShelf Edition branding, serif typography, decorative gold borders, and cover proportions.
- Corrected the cover presentation for *The Call of the Wild*.
- Implemented reading history and a rule-based recommendation prototype.
- Added full-screen reading, a fallback focus mode, single-page and two-page reading layouts, and automatic single-page display on narrow screens.
- Corrected EPUB text turning red on mouse hover by applying consistent text styling within EPUB documents.
- Improved the responsive layout on mobile and tablet screens.
- Improved Google Books reading-availability checks and external reading-link handling.
- Improved Browse Books source filters and Project Gutenberg attribution.
- Removed unsupported live Project Gutenberg discovery while retaining the curated local collection and live Google Books search.
- Removed misleading Google Books result counts while retaining the option to load additional results.
- Corrected the file paths for ten newly added EPUBs and restored seven older missing EPUB files. The previously missing *A Tale of Two Cities* EPUB was also restored.
- Prepared the final project presentation draft and final project demo video.

**Repository verification:** On December 11, the main branch contained all 40 catalog entries, all 40 referenced EPUB files, and all 40 referenced cover images. This confirms repository asset availability, not successful rendering of every EPUB in the live website. See [Testing and Verification](#testing-and-verification).

---

## Project Goals

- Create an easy-to-use online library with live book discovery.
- Display detailed and consistent book information.
- Provide complete in-site reading for supported public-domain books.
- Allow users to save books to a personal shelf and track reading progress.
- Restore saved reading positions across sessions.
- Support personal accounts, profiles, and synchronized reading data.
- Provide bookmarks, highlights, notes, customizable reader settings, and multiple reading layouts.
- Provide reading history and rule-based book recommendations.
- Create a responsive and accessible user experience.

## Target Users

- Students and casual readers.
- Readers interested in classic literature and public-domain books.
- Users who want to organize a personal reading collection.
- Readers who want to save progress, annotations, and reading preferences.
- Users who want to discover additional books through live search.

## User Requirements

| ID | Requirement |
| --- | --- |
| UR-01 | Search for books by title, author, or keyword. |
| UR-02 | Browse the local collection and discover additional books through Google Books. |
| UR-03 | View detailed book information. |
| UR-04 | Read supported complete EPUB books directly inside ReadShelf. |
| UR-05 | See whether Google Books results offer full viewing, partial previews, or no public reading access. |
| UR-06 | Add and remove books from My Shelf. |
| UR-07 | Track reading progress. |
| UR-08 | Continue from a previously saved reading position. |
| UR-09 | Register and sign in to a personal account. |
| UR-10 | Sign in using Google. |
| UR-11 | View and update a personal profile. |
| UR-12 | Customize text size, font, line spacing, and theme. |
| UR-13 | Create bookmarks, highlights, and notes. |
| UR-14 | Access the website on different screen sizes. |
| UR-15 | Receive rule-based book recommendations. |
| UR-16 | View recently opened books in reading history. |
| UR-17 | Switch between full-screen, single-page, and two-page reading layouts. |
| UR-18 | Filter discovery results by book source. |

## Functional Requirements

The system shall:

- Provide live search through the Google Books API and a browsable local catalog.
- Display complete local metadata and accurate reading availability on Book Details pages.
- Render supported local EPUBs in an integrated reader.
- Allow authenticated users to save and remove books and synchronize My Shelf through Cloud Firestore.
- Save reading progress, restore exact EPUB locations, and mark books as finished at 100% progress.
- Support bookmarks, highlights, notes, reading preferences, full-screen mode, and single-page and two-page layouts.
- Provide Email/Password authentication, Google Sign-In, registration, password reset, and sign-out.
- Save and retrieve user profile information in Firestore and restrict private account data to its owner.
- Record successful local reading activity and display recent history in My Shelf.
- Recommend available unread local books using transparent preference and activity rules.
- Provide responsive layouts, consistent cover presentation, and clear book-source attribution.

## Use Cases

| Use case | User actions | Expected result |
| --- | --- | --- |
| Search for a book | Enter a title, author, or keyword; choose a result. | Matching local and Google Books results and details are displayed. |
| Read a complete book | Select a local edition and open the Reader. | The supported EPUB opens inside ReadShelf. |
| Save a book | Sign in and select Add to My Shelf. | The book is saved to the user's personal collection. |
| Continue reading | Reopen a previously started book. | The saved reading location and progress are restored. |
| Create an account | Enter registration information. | Firebase Authentication creates the account and the associated profile is initialized. |
| Sign in with Google | Select Continue with Google. | The user accesses personal account features. |
| Update profile | Edit display name, bio, or favorite genres. | Profile information is saved and retrieved from Firestore. |
| Highlight and save a note | Select EPUB text, choose a highlight color, and optionally add a note. | The annotation is retained in reading state. |
| View reading history | Successfully open a local book, then visit My Shelf. | Recent reading activity is displayed for the signed-in user. |
| Discover recommended books | Set favorite genres, save or read books, then return Home. | Up to three available eligible local suggestions appear. |
| Customize reading layout | Select Single page, Two pages, or Full screen. | The Reader adapts to the selected mode and available screen width. |

---

## Current Features

| Area | Features |
| --- | --- |
| Homepage | Book discovery, search, featured titles, and rule-based recommendations. |
| Browse Books | Local and Google Books results, source filtering, search, book filters, and incremental Google Books loading. |
| Book Details | Individual descriptions, covers, authors, publication years, genres, reference lengths, languages, and reading-access information. |
| ReadShelf Editions | 40 curated local EPUB titles with 40 individual custom illustrated covers. |
| Reader | EPUB.js, page navigation, Table of Contents, bookmarks, highlights, notes, reading progress, saved reading positions, font and theme settings, full screen, single-page and two-page layouts. |
| My Shelf | Saved books, favorites, reading status, progress, and recent reading history. |
| Accounts | Registration, Email/Password sign-in, Google Sign-In, password reset, sign-out, and editable profiles. |
| Cloud data | Firestore-backed profiles, shelf, progress, reading locations, annotations, and reading history. |
| Visual design | Responsive layouts, consistent ReadShelf Edition covers, and stable EPUB text colors. |
| Deployment | GitHub source control, GitHub Projects task management, and Vercel hosting. |

## Book Sources

ReadShelf uses two complementary sources because book discovery and permission to display complete book content are different requirements.

### Google Books API

Google Books provides live discovery and metadata, including titles, authors, descriptions, categories, publication dates, page counts, languages, covers, identifiers, and available preview or reading links. Many results provide only partial previews, no publicly viewable pages, or external reader links. Google Books is therefore primarily used for broad book discovery rather than as a source of every complete in-site book.

### Project Gutenberg and the Local ReadShelf Collection

[Project Gutenberg](https://www.gutenberg.org/) provides public-domain ebook editions, subject to applicable rights and license notices. Relying solely on Google Books did not support the original goal of letting users read complete books directly inside ReadShelf. The project therefore combines live Google Books discovery with a curated, locally hosted collection of Project Gutenberg EPUBs.

- **Google Books API:** broad discovery, metadata, and external reading availability.
- **Project Gutenberg:** complete supported public-domain EPUB editions for internal reading.

Browse Books provides All sources, ReadShelf Editions (Project Gutenberg), and Google Books filters. Project Gutenberg is credited through the website's collection and reading flows. Experimental live Gutenberg discovery was removed because reliable reading access could not be ensured. Google Books remains the live discovery source. The Load more Google Books option allows incremental loading without presenting the current batch size as the total collection size.

---

## Local ReadShelf Book Collection

The final catalog contains **40 classic titles**, each with an individual custom ReadShelf Edition cover. The table reflects the installed catalog metadata. Where the catalog supplies a Gutenberg source URL, it is linked below; older catalog entries use a general local-edition source description.

| # | Title | Author | Published | Genre | Reference pages | Language |
| ---: | --- | --- | --- | --- | ---: | --- |
| 1 | [A Tale of Two Cities](https://www.gutenberg.org/ebooks/98) | Charles Dickens | 1859 | Historical Fiction | 489 | English |
| 2 | Pride and Prejudice | Jane Austen | 1813 | Romance | 432 | English |
| 3 | Sense and Sensibility | Jane Austen | 1811 | Romance | 409 | English |
| 4 | Emma | Jane Austen | 1815 | Romance | 474 | English |
| 5 | Persuasion | Jane Austen | 1817 | Romance | 279 | English |
| 6 | Frankenstein | Mary Shelley | 1818 | Science Fiction | 280 | English |
| 7 | Dracula | Bram Stoker | 1897 | Horror | 418 | English |
| 8 | The Great Gatsby | F. Scott Fitzgerald | 1925 | Fiction | 180 | English |
| 9 | The Picture of Dorian Gray | Oscar Wilde | 1890 | Fiction | 254 | English |
| 10 | The Adventures of Sherlock Holmes | Arthur Conan Doyle | 1892 | Mystery | 307 | English |
| 11 | Alice's Adventures in Wonderland | Lewis Carroll | 1865 | Fantasy | 200 | English |
| 12 | Little Women | Louisa May Alcott | 1868 | Fiction | 449 | English |
| 13 | Moby-Dick | Herman Melville | 1851 | Adventure | 635 | English |
| 14 | Jane Eyre | Charlotte Brontë | 1847 | Fiction | 532 | English |
| 15 | Wuthering Heights | Emily Brontë | 1847 | Fiction | 416 | English |
| 16 | The Strange Case of Dr. Jekyll and Mr. Hyde | Robert Louis Stevenson | 1886 | Mystery | 144 | English |
| 17 | The Time Machine | H. G. Wells | 1895 | Science Fiction | 118 | English |
| 18 | The War of the Worlds | H. G. Wells | 1898 | Science Fiction | 192 | English |
| 19 | The Wonderful Wizard of Oz | L. Frank Baum | 1900 | Fantasy | 154 | English |
| 20 | A Christmas Carol | Charles Dickens | 1843 | Fiction | 104 | English |
| 21 | Great Expectations | Charles Dickens | 1861 | Fiction | 544 | English |
| 22 | Adventures of Huckleberry Finn | Mark Twain | 1884 | Adventure | 366 | English |
| 23 | The Secret Garden | Frances Hodgson Burnett | 1911 | Fiction | 331 | English |
| 24 | The Call of the Wild | Jack London | 1903 | Adventure | 172 | English |
| 25 | Anne of Green Gables | L. M. Montgomery | 1908 | Fiction | 320 | English |
| 26 | [Treasure Island](https://www.gutenberg.org/ebooks/120) | Robert Louis Stevenson | 1883 | Adventure | 240 | English |
| 27 | [The Count of Monte Cristo](https://www.gutenberg.org/ebooks/1184) | Alexandre Dumas | 1844 | Adventure | 1,240 | English |
| 28 | [The Adventures of Tom Sawyer](https://www.gutenberg.org/ebooks/74) | Mark Twain | 1876 | Adventure | 224 | English |
| 29 | [The Hound of the Baskervilles](https://www.gutenberg.org/ebooks/2852) | Arthur Conan Doyle | 1902 | Mystery | 176 | English |
| 30 | [The Jungle Book](https://www.gutenberg.org/ebooks/236) | Rudyard Kipling | 1894 | Adventure | 192 | English |
| 31 | [Oliver Twist](https://www.gutenberg.org/ebooks/730) | Charles Dickens | 1838 | Historical Fiction | 448 | English |
| 32 | [Romeo and Juliet](https://www.gutenberg.org/ebooks/1513) | William Shakespeare | 1597 | Romance | 128 | English |
| 33 | [The Scarlet Letter](https://www.gutenberg.org/ebooks/25344) | Nathaniel Hawthorne | 1850 | Historical Fiction | 272 | English |
| 34 | [The Prince](https://www.gutenberg.org/ebooks/1232) | Niccolò Machiavelli | 1532 | Philosophy | 144 | English |
| 35 | [Crime and Punishment](https://www.gutenberg.org/ebooks/2554) | Fyodor Dostoevsky | 1866 | Classic | 560 | English |
| 36 | [War and Peace](https://www.gutenberg.org/ebooks/2600) | Leo Tolstoy | 1869 | Historical Fiction | 1,225 | English |
| 37 | [The Metamorphosis](https://www.gutenberg.org/ebooks/5200) | Franz Kafka | 1915 | Fiction | 96 | English |
| 38 | [The Brothers Karamazov](https://www.gutenberg.org/ebooks/28054) | Fyodor Dostoevsky | 1880 | Classic | 824 | English |
| 39 | [Meditations](https://www.gutenberg.org/ebooks/2680) | Marcus Aurelius | c. 170–180 CE | Philosophy | 256 | English |
| 40 | [The Odyssey](https://www.gutenberg.org/ebooks/1727) | Homer | c. 8th century BCE | Adventure | 384 | English |

Reference page counts are approximate catalog values, not measured EPUB pagination. Actual reading length varies with screen size, fonts, and layout. The Count of Monte Cristo uses the first year of its original serialization.

The collection is maintained in [`js/installed-books.js`](js/installed-books.js) and integrated through [`js/readable-catalog.js`](js/readable-catalog.js). EPUB files are stored in [`assets/ebooks/`](assets/ebooks/) and covers in [`assets/covers/`](assets/covers/).

### Catalog and EPUB Verification

On December 8, ten recently added EPUBs were uploaded to the root-level `ebooks/` directory instead of the expected `assets/ebooks/` directory. They were subsequently uploaded to the correct location. Seven older missing files were also restored:

- `alice-wonderland.epub`
- `huckleberry-finn.epub`
- `treasure-island.epub`
- `count-of-monte-cristo.epub`
- `tom-sawyer.epub`
- `hound-of-baskervilles.epub`
- `jungle-book.epub`

The earlier missing `tale-of-two-cities.epub` was restored as well.

| Repository check (December 11, 2026) | Result |
| --- | --- |
| Catalog entries | 40/40 |
| Referenced EPUB files present | 40/40 |
| Referenced cover files present | 40/40 |
| Missing catalog asset paths | 0 |
| Retired demo excluded from active catalog | Yes |
| All 40 books verified in the live Reader | Not independently established by this repository audit |

Legacy demonstration assets may remain in the repository, but they are not part of the active catalog. File presence and successful live EPUB rendering are separate checks.

## Book Metadata

Each local catalog entry includes a stable book ID, title, author, publication year, genre, reference length, language, individual About this book description, cover path, EPUB path, and source information. The Book Details page displays Published, Genre, Length, and Language alongside the book description.

## Book Covers and ReadShelf Edition Design

All 40 ReadShelf Editions have individual custom AI-assisted illustrated book covers. The artwork follows a consistent design featuring literary scenes, readable serif titles, author names, decorative gold borders, portrait proportions, and the ReadShelf Edition header.

Earlier illustrations were improved using AI-assisted reconstruction and image processing. Cover fitting was adjusted to preserve titles, author names, and borders. The Call of the Wild received a specific cropping correction. The five November additions, A Tale of Two Cities, and the ten December additions follow the same visual identity. Some artwork was regenerated or adapted and refined rather than reproduced exactly from earlier illustrations.

Existing book IDs and cover filenames were retained where possible so visual and metadata improvements do not unnecessarily invalidate saved shelf records.

---

## Google Books Reading Availability

ReadShelf checks current Google Books access information and validates external reader links rather than assuming every book is readable.

- `ALL_PAGES` plus a valid Google reader URL: Read on Google Books.
- `PARTIAL` plus a valid Google reader URL: Preview on Google Books.
- `NO_PAGES`, unknown or stale access information, or a missing/invalid link: no full-reading promise; show details or an edition search instead.

Embeddability and region-specific public-domain status are separate signals and do not override missing reading access. Saved metadata snapshots are not proof of current access. If the API fails, reading access remains unconfirmed. Google-only books can still be saved to My Shelf. A matching local edition may be offered after checking its EPUB response.

## EPUB Reader

ReadShelf uses EPUB.js and JSZip to render supported locally hosted EPUB files.

- Previous/Next navigation, keyboard navigation, and Table of Contents.
- Reading percentage and automatic progress saving.
- Exact reading-position restoration using EPUB CFI (Canonical Fragment Identifier).
- Bookmarks, text highlights, multiple highlight colors, and personal notes.
- Adjustable text size, line spacing, serif/sans-serif fonts, and paper, sepia, and night themes.
- Full-screen reading and a fallback CSS focus mode where native full screen is unavailable.
- Escape key handling and full-screen exit controls.
- Single-page and two-page reading layouts, saved layout preferences, and automatic single-page fallback on narrow screens.
- EPUB hover-style correction to prevent unexpected red text when moving the mouse over book content.
- Navigation back to Book Details and My Shelf.

The Reader handles opening pages so that legitimate cover and title pages are preserved while genuinely empty opening pages can be skipped. Returning readers can resume from a saved location.

Full-screen functionality is implemented in `js/reader-fullscreen.js` and `css/reader-fullscreen.css`. Page layout and EPUB hover handling are implemented in `js/reader-layout.js` and integrated into `reader.html`.

## Reading Progress Synchronization

For authenticated users, reading progress is stored under `users/{uid}/library/{bookId}`. Relevant fields include `progressPercent`, `status`, `lastReadAt`, `updatedAt`, and `completedAt`. The implementation saves progress during reading and restores it after reload or future sign-in. Reaching 100% marks a book as finished. Exact reading locations are stored using EPUB CFI.

## Reader State and Annotations

Detailed EPUB reading state is stored under `users/{uid}/readingSessions/{bookId}`. It includes book identifiers, saved CFI locations, progress, highlights, bookmarks, associated notes, and timestamps as applicable. Guest reading data may be stored locally in the browser; cloud synchronization requires authentication.

## Reading History

After a successful local EPUB opening, authenticated users' reading history is recorded under `users/{uid}/readingSessions/{bookId}`. Fields include `bookId`, `lastOpenedAt` (server timestamp), and `openCount` (atomic increment). Updates merge with existing reading state and preserve annotations.

My Shelf displays up to 20 recently opened titles. The prototype records the latest opening and total opening count for each book rather than every page or a complete chronological event log. Failed EPUB openings and guest reading do not create successful cloud-history records. External Google Books reading is not tracked as completed local reading.

## Rule-Based Recommendations

The homepage includes a recommendation prototype that suggests up to three available local titles. Rules use favorite genres (+5), distinct books with reading activity or progress in a genre (+3), and distinct saved unread books (+1). Already saved, started, finished, or opened titles, external-only books, and the retired demonstration title are excluded. Ties are sorted by title and availability is checked before recommendations are displayed.

If there are insufficient preference signals, neutral suggestions are labeled Explore a classic. This is a transparent rule-based prototype, not a machine-learning model. No external AI service receives private reading history or profile information.

The main implementation files are `js/reading-history.js`, `js/reading-discovery.js`, `js/recommendation-rules.js`, and `js/access-policy.js`. See [implementation details](docs/READING_ACTIVITY_AND_TESTING.md).

---

## Authentication

Firebase Authentication supports registration, Email/Password sign-in, Google Sign-In, password reset, persistent sessions, and sign-out. Password handling is delegated to Firebase; plaintext passwords are not stored in Firestore.

## Cloud Firestore

Cloud Firestore stores profiles, saved books, metadata snapshots, reading progress, reader locations, annotations, and reading history. Each account is identified by its Firebase Authentication UID.

### Firestore Structure

```text
users/{uid}
├── displayName
├── email
├── photoURL
├── bio
├── favoriteGenres
├── authProviders
├── createdAt
├── updatedAt
├── library/{bookId}
│   ├── bookId
│   ├── source
│   ├── googleVolumeId
│   ├── titleSnapshot
│   ├── authorSnapshot
│   ├── thumbnailSnapshot
│   ├── genreSnapshot
│   ├── publishedYearSnapshot
│   ├── pagesSnapshot
│   ├── languageSnapshot
│   ├── descriptionSnapshot
│   ├── status
│   ├── favorite
│   ├── progressPercent
│   ├── savedAt
│   ├── updatedAt
│   ├── lastReadAt
│   └── completedAt
└── readingSessions/{bookId}
    ├── bookId
    ├── cfi
    ├── progress
    ├── highlights
    ├── bookmarks
    ├── lastOpenedAt
    ├── openCount
    └── updatedAt
```

The schema describes user-specific records and intended fields; not every field is required in every document. See [`docs/FIREBASE_DATABASE_DESIGN.md`](docs/FIREBASE_DATABASE_DESIGN.md).

### Firestore Security

Rules in [`firebase/firestore.rules`](firebase/firestore.rules) restrict profile, library, and reading-session access to the authenticated owner. Library writes validate the book identifier and require progress to be between 0 and 100. Optional public metadata collections are read-only to browser clients. Deployed rules and cross-account isolation should be verified independently of repository inspection.

## My Shelf

Authenticated users can save and remove books, mark favorites, view reading status and progress, and retrieve saved records across sessions. Firestore stores book metadata snapshots with user-specific fields. For local titles, the current installed catalog remains the metadata source of truth so older saved snapshots do not override updated descriptions, publication years, lengths, languages, or covers. Reading history provides convenient access to recently opened books.

## User Profile

Profile information includes display name, email, photo URL, bio, favorite genres, authentication providers, and timestamps. Users can edit their display name, bio, and favorite genres. Reading statistics include saved books, reading and finished counts, and average progress. Private profile information is intended to be accessible only to its owner.

---

## Technologies

| Technology | Purpose |
| --- | --- |
| HTML, CSS, JavaScript | Frontend implementation and responsive interface. |
| Firebase Authentication | Account registration and sign-in. |
| Cloud Firestore | Cloud storage for profile, shelf, progress, annotations, and reading history. |
| Google Books API | Live book discovery, metadata, and external reading availability. |
| Project Gutenberg | Public-domain EPUB editions for the curated collection. |
| EPUB.js | EPUB rendering inside the browser. |
| JSZip | EPUB archive processing. |
| Node.js test runner | Automated access-policy and recommendation-rule tests. |
| GitHub and GitHub Projects | Source control, documentation, issue tracking, and project planning. |
| Vercel | Website deployment and hosting. |
| AI-assisted tools | Research, debugging, code review, documentation, and custom cover illustration. |

## Why These Technologies Were Chosen

HTML, CSS, and JavaScript provide direct control over the interface without a large frontend framework. Firebase Authentication avoids direct password management, while Firestore provides flexible storage for private account-specific records. Google Books supports discovery at a larger scale than a manually maintained catalog. Project Gutenberg supports complete local reading. EPUB.js and JSZip render books inside the browser. GitHub provides version control and development planning, and Vercel supports deployment from the repository.

## Architecture

```text
ReadShelf frontend (HTML / CSS / JavaScript)
├── Google Books API → live search, metadata, external reading availability
│   └── Access policy → full view / preview / unavailable
├── Local catalog → 40 EPUB files → EPUB.js Reader
│   ├── Local cover artwork → 40 custom illustrated covers
│   └── Reader controls → full screen, layout, themes, annotations
├── Firebase Authentication → account identity (UID)
├── Cloud Firestore → profiles, shelf, progress, sessions and reading history
└── Rule-based recommendations → preferences + activity + available local titles

GitHub repository → Vercel deployment → live website
```

The final implementation retains the two-source architecture without a separate recommendation database or external machine-learning service.

## Project Structure

```text
online-library-reading-platform/
├── index.html
├── browse.html
├── book.html
├── reader.html
├── shelf.html
├── signin.html
├── profile.html
├── assets/
│   ├── covers/
│   ├── ebooks/
│   └── logo.svg
├── css/
│   ├── styles.css
│   ├── readshelf-updates.css
│   ├── epub-reader.css
│   ├── reader-fullscreen.css
│   ├── gutenberg.css
│   └── task-updates.css
├── js/
│   ├── app.js
│   ├── data.js
│   ├── home.js
│   ├── browse.js
│   ├── book.js
│   ├── reader.js
│   ├── shelf.js
│   ├── signin.js
│   ├── profile.js
│   ├── installed-books.js
│   ├── readable-catalog.js
│   ├── reading-store.js
│   ├── reading-history.js
│   ├── reading-discovery.js
│   ├── recommendation-rules.js
│   ├── access-policy.js
│   ├── reader-fullscreen.js
│   ├── reader-layout.js
│   ├── gutenberg-page.js
│   ├── reader-links.js
│   ├── book-enhancements.js
│   ├── book-reader-buttons.js
│   ├── cover-fallback.js
│   ├── firebase-config.js
│   ├── firebase-client.js
│   ├── google-books-config.js
│   └── google-books.js
├── firebase/
│   └── firestore.rules
├── docs/
│   ├── BACKEND_ARCHITECTURE.md
│   ├── FEATURES.md
│   ├── FIREBASE_DATABASE_DESIGN.md
│   ├── NEXT_TECH_PLAN.md
│   ├── GOOGLE_BOOKS_FIRESTORE_SETUP.md
│   ├── READING_ACTIVITY_AND_TESTING.md
│   ├── AUTOMATED-TEST-RESULTS.txt
│   └── RESPONSIVE-FIXTURE-RESULTS.txt
├── tests/
│   └── reading-activity.test.cjs
├── firebase.json
└── README.md
```

This tree highlights principal application files and documentation rather than every asset or experimental file.

## Adding More Books

1. Select a suitable public-domain edition from Project Gutenberg and review rights and license notices.
2. Save the EPUB to `assets/ebooks/` using a unique filename.
3. Create a matching cover and save it to `assets/covers/`.
4. Add a unique catalog entry to `js/installed-books.js` with complete metadata, source information, and correct asset paths.
5. Preserve existing book IDs when editing metadata or covers.
6. Commit the files to GitHub and allow Vercel to deploy.
7. Verify Browse, Book Details, Reader, My Shelf, and saved reading state.

Do not promise complete reading access for a new entry before its EPUB is available and can be opened.

---

## Book Sources and Copyright

ReadShelf separates discovery from permission to display complete book content. Google Books provides metadata and access information. Local EPUB editions come from Project Gutenberg. Public-domain status can vary by country and edition. Applicable Project Gutenberg notices, redistribution and trademark terms must be respected. ReadShelf should not distribute copyrighted full-text content without appropriate permission. Cover artwork, metadata, previews, libraries, and external APIs may have separate terms.

## Privacy and Security

ReadShelf collects the account and reading information necessary for its functionality, including display name, email, profile fields, saved books, progress, reading history, locations, bookmarks, highlights, notes, and preferences. Private account data is stored under the authenticated user's UID. Firebase handles passwords.

Security practices include owner-only Firestore rules, authentication domains, validation of progress and external reading URLs, separation of public and private data, and keeping administrator credentials and private keys out of GitHub. Firebase browser configuration values are needed by the frontend; private administrator credentials must not be committed.

## Accessibility

ReadShelf aims to provide readable interfaces through clear hierarchy, contrast, responsive layouts, labeled controls, keyboard navigation, error/status messages, adjustable fonts and line spacing, reading themes, and screen-width-aware layouts. Recent responsive updates address long-title wrapping, smaller grid columns, touch targets, stacked panels, mobile navigation, and visible Reader controls. Full accessibility compliance is not claimed without independent testing.

## AI-Assisted Development

AI-assisted tools supported research, brainstorming, code development and review, debugging, interface design, testing, documentation, and the creation of individual illustrated covers for all 40 ReadShelf books. Earlier artwork was refined to improve quality and unify ReadShelf Edition branding. Generated material is reviewed before integration. AI is a development aid; the website's recommendation prototype uses explicit rules rather than a generative AI model.

---

## Development Progress

### Foundation and Project Management

- Defined project goals, user requirements, functional requirements, and use cases.
- Researched library platforms, APIs, public-domain books, authentication, and database technologies.
- Created wireframes, GitHub repository, project board, time log, and project presentations.
- Built the homepage, Browse, Book Details, My Shelf, Reader, authentication, and profile pages.
- Connected GitHub and Vercel and deployed the website.

### Authentication and Cloud Data

- Integrated Firebase Authentication, Email/Password, Google Sign-In, and password reset.
- Implemented Firestore profiles, saved books, progress, favorites, completion status, and reader-state storage.
- Added user-specific security rules, profile editing, and reading statistics.
- Improved restoration of saved reading and profile information after reload or sign-in.
- Corrected older Firestore metadata overriding the local catalog.

### Book Discovery and Reading

- Integrated live Google Books search, metadata, covers, and reading-availability handling.
- Established the two-source approach with Project Gutenberg for complete local reading.
- Implemented EPUB navigation, Table of Contents, bookmarks, highlights, notes, fonts, themes, and text settings.
- Corrected blank opening-page behavior while retaining valid cover and title pages.
- Added individual book descriptions and detailed metadata.

### November — Collection Expansion and Cover Improvements

- Established the initial 25-book collection and expanded it to 30 titles.
- Replaced the original demonstration book with A Tale of Two Cities.
- Created matching cover illustrations, upgraded older covers, standardized ReadShelf Edition branding, and fixed cover cropping.

### December — Final Functionality and Catalog Expansion

- Added reading history, rule-based recommendations, improved access checks, and responsive layout refinements.
- Added full-screen and single-page/two-page Reader layouts and corrected EPUB hover text colors.
- Refined book-source filtering, Project Gutenberg attribution, and Google Books result-count display.
- Expanded the local collection from 30 to 40, created ten matching covers, and added complete metadata.
- Corrected EPUB upload paths and restored missing book files.
- Prepared the final presentation draft and final demo video; reviewed project-board tasks and updated documentation.

## Testing and Verification

Implementation, source inspection, automated tests, offline fixtures, and live website testing are distinct activities.

| Check | Result | Scope |
| --- | --- | --- |
| Catalog reconciliation | 40/40 EPUBs and 40/40 covers present | Main branch, December 11, 2026 |
| Automated access and recommendation tests | 12/12 passed | Recorded Node.js test run |
| Responsive layout fixtures | 30/30 passed | Six representative pages at five viewport sizes, archived HTML/CSS and sample content |
| Source patch anchor compatibility | 30/30 matched | Recorded source inspection, not live browser testing |
| Complete live production regression | Not independently established | Live browser, EPUB rendering, APIs, Firebase, and devices |

### Running Automated Tests

From the repository root:

```bash
node --test tests/reading-activity.test.cjs
```

No external packages are required for these tests. They cover full and partial Google Books access, unavailable and unknown access, stale metadata, invalid links, public-domain and embedding flags, recommendation ranking, exclusions, and fallback behavior.

The recorded responsive checks cover the homepage, Browse, Book Details, Profile, My Shelf, and Reader at 375×667, 390×844, 768×1024, 820×1180, and 1024×768. These offline fixtures check representative layout behavior and controls; they do not establish live EPUB rendering, API, or Firebase correctness. Recorded tests were not rerun during this README update.

See [Automated Test Results](docs/AUTOMATED-TEST-RESULTS.txt), [Responsive Fixture Results](docs/RESPONSIVE-FIXTURE-RESULTS.txt), and [Reading Activity and Testing](docs/READING_ACTIVITY_AND_TESTING.md).

### Final Regression Checklist

The following checks document recommended verification rather than outstanding required implementation features:

- Open all 40 EPUB books on the deployed website and verify covers, metadata, navigation, and readable content.
- Check full-screen mode, layout switching, reading themes, text hover behavior, annotations, and saved reading locations.
- Check Google Books search, pagination, source filters, access messages, and external reading links.
- Verify registration, Google Sign-In, password reset, profile editing, shelf and progress persistence, and reading history with test accounts.
- Verify recommendations and cross-account Firestore isolation.
- Verify desktop, mobile, and tablet layouts, accessibility, and error handling.
- Confirm that the retired demonstration title is excluded from active discovery and recommendations.

## Project Deliverables

- Deployed ReadShelf website.
- GitHub source repository and technical documentation.
- GitHub Projects backlog and project time log.
- Final project presentation draft.
- Final project demonstration video.

These deliverables document the project requirements, architecture, implementation, development progress, demonstration, and limitations.

## Future Features

The core senior-project implementation is complete. Possible future improvements include expanding the public-domain collection, improving recommendation ranking and reading statistics, adding Apple Sign-In, favorite authors, reading goals and ratings, improving accessibility, and maintaining third-party API compatibility. Further cross-browser and account regression testing can support continued maintenance.

## Professional and Ethical Considerations

ReadShelf is developed with consideration for privacy, security, accessibility, copyright, appropriate API usage, private user data, and responsible AI-assisted development. It aims to provide useful reading functionality while respecting content creators and protecting private account information.

## Project Status

**Final CISC 4900 project version.** ReadShelf is deployed on Vercel and includes a 40-title local catalog, 40 custom illustrated covers, live Google Books discovery, authenticated account features, cloud-backed shelf and reader state, integrated EPUB reading, full-screen and page-layout controls, reading history, and rule-based recommendations. All referenced EPUB and cover paths were confirmed in the repository. The recorded automated and offline layout checks passed; complete live end-to-end regression coverage is not claimed.

## License

ReadShelf is developed for educational purposes as part of CISC 4900. A final software license may be selected separately. EPUB books, Project Gutenberg notices, Google Books data, cover artwork, libraries, and external resources may have separate copyright, license, and attribution requirements.

## Author

Victoria Palubiatka
