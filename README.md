# React-Firebase-FullStack-Project
## 🐛BookWorm (book review and store app)

1. Users can authenticate using different social media accounts, or signup using email address.
2. Users can search and review the details of the book, API connect with public Books website. The book details encompass elements such as book cover, summary, authors, publication year, and more.
3. Users can review books and store the favorite books in their profile. CRUD operations are available for the books stored in the profile.
4. In book search page, there is Like 🧡 selection beside each book, user can click like if they recommend the book.

## 📚Tech Stack
- Create React App
- Tailwind CSS
- Theme Context (Dark/light Mode)
- Routes (React Router Dom)
- Navbar Component
- API (Public Books API)
- Footer and Header Components
- Sign Up and Sign In Pages
- Account Page
- Firebase Authentication
- Auth Context for Authentication and Firestore Database
- Protected Route (Must be signed in to see account page)


In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

---

<div align="center">

# AI Book Library (React + Firebase)

An AI-assisted book discovery and personal library web app. Search books, view rich details, save to your shelf, chat about a book with an AI helper, and discuss in a real-time reading room — all powered by React, Tailwind CSS, and Firebase.

</div>

## 1. Overview

AI Book Library helps readers explore titles and manage a personal shelf:

- Search and paginate through curated books from a public dataset.
- Open a book detail page with cover, authors, rating, genres, description, and a social sharing section.
- Save books to your account’s read list (Firestore) and view them in a 3D-style Shelf and a chronological Trail.
- Chat with an AI-like helper widget about a book to get price, rating, page count, quick summary, and suitability guidance.
- Join a real-time Reading Room per book to post short messages (Firestore) with automatic scroll and ordering.
- Track a reading streak and unlock small badges as you save books.

> Note: The “AI help” widget (`src/components/AIHelpChat.jsx`) is a smart client-side assistant that surfaces information from the dataset and optionally checks prices via Google Books API (no key required for basic lookups). It does not send your messages to a paid LLM service.

## 2. Key Features

- Search and Collections
  - `src/components/BookSearch.jsx` with ambient visuals and pagination.
  - `src/routes/Collections.jsx` provides smart groupings (cozy, short, highly-rated).
- Personal Library
  - Save books to Firestore via `src/components/BookItem.jsx` and manage them in `src/components/SaveBook.jsx`.
  - View a 3D-inspired `Shelf` (`src/routes/Shelf.jsx`) and a chronological `Trail` (`src/routes/Trail.jsx`).
- Book Details
  - `src/routes/BookPage.jsx` shows rich metadata and a “Create Poster” utility.
  - Per-book `ReadingRoom` (`src/components/ReadingRoom.jsx`) using Firestore collections for real-time chat.
- AI Help Widget
  - `src/components/AIHelpChat.jsx` answers common questions (price, rating, authors, pages, suitability) and mood-based recs from the loaded dataset.
- Authentication & Account
  - Firebase Auth (email/password and Google) via `src/context/AuthContext.jsx`.
  - Account page displays user info and saved books (`src/routes/Account.jsx`).
- Command Palette
  - Quick open by Ctrl/Cmd + K to jump to a book (`src/components/CommandPalette.jsx`).
- Theming
  - Dark/Light theme with localStorage preference via `src/context/ThemeContext.jsx`.

## 3. Tech Stack

- React (CRA)
- Tailwind CSS
- React Router v6
- Firebase (Auth, Firestore, Analytics)
- Axios
- React Icons, React Paginate

## 4. Project Structure

```
project-root/
├─ public/
├─ src/
│  ├─ components/
│  │  ├─ AIHelpChat.jsx
│  │  ├─ BookItem.jsx
│  │  ├─ BookSearch.jsx
│  │  ├─ CommandPalette.jsx
│  │  ├─ Footer.jsx, Navbar.jsx, Pagination.jsx, ReadingRoom.jsx, SaveBook.jsx, StreakBadge.jsx, ThemeToggle.jsx
│  ├─ context/
│  │  ├─ AuthContext.jsx
│  │  └─ ThemeContext.jsx
│  ├─ routes/
│  │  ├─ Account.jsx, BookPage.jsx, Home.jsx, Signin.jsx, Signup.jsx, Shelf.jsx, Collections.jsx, Trail.jsx
│  ├─ App.js, index.js, index.css, firebase.js
│  └─ dataconnect-generated/
├─ package.json, tailwind.config.js, postcss.config.js
├─ firebase.json, storage.rules, database.rules.json
└─ README.md
```

## 5. Getting Started

### 5.1 Prerequisites

- Node.js 16+
- A Firebase project (Web App) with Firestore and Authentication enabled.

### 5.2 Configure Firebase

Update `src/firebase.js` with your Firebase web config. For web apps, the Firebase `apiKey` is not a secret, but you should still restrict usage in the Firebase console.

### 5.3 Install and Run

```
npm install
npm start
```

The app runs at http://localhost:3000.

### 5.4 Build

```
npm run build
```

Outputs a production build in `build/`.

## 6. Usage Notes

- Sign up/in via email/password or Google, then save books to your shelf.
- Use Ctrl/Cmd + K to open the Command Palette and jump to titles.
- On a book page, try the “Create Poster” button to export a shareable PNG.
- Open the Reading Room on the same page to chat in real-time (per book).
- The AI Help widget floats at the bottom-right; toggle it to ask about the current book.

## 7. Environment & Security

- Firebase Config
  - Web config can live client-side. Consider domain restrictions in Firebase settings.
- Third-Party APIs
  - Google Books price lookup uses a public endpoint without a key for basic usage; subject to rate limits.
- Sensitive Data
  - Do not place private keys or service account JSONs in the frontend. They are not required for this app.

## 8. Deployment

- Any static host (e.g., Firebase Hosting, Netlify, Vercel) can serve the built assets.
- For Firebase Hosting:
  1. `npm run build`
  2. `firebase login`
  3. `firebase init` (select Hosting and existing project)
  4. `firebase deploy`

Ensure your authorized domains in Firebase Auth include your production URL.

## 9. Credits & License

- Based on a React + Firebase learning project, extended with AI-like helper UX and real-time features.
- Icons by `react-icons`.
- Dataset from Draftbit example books API for demo purposes.

License: MIT
