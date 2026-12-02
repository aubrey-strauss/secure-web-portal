# Secure Web Portal (SBA 14)

Express API for Innovate Inc.: register and log in with email/password or GitHub, get a JWT, and manage private bookmarks that only their owner can see, edit or delete.

## Time to complete

About **10 hours** of work over **3 days** (Nov 30 – Dec 2, 2026).

| Phase           | What I built                                                | When           |
| --------------- | ----------------------------------------------------------- | -------------- |
| 1. Setup        | Repo, packages, `.env`, GitHub OAuth app                    | Nov 30 – Dec 1 |
| 2. Foundation   | MongoDB connection, User model, server, route map           | Dec 1          |
| 3. Local login  | `signToken` + `authMiddleware`, register, login             | Dec 1          |
| 4. GitHub login | Passport GitHub strategy, OAuth routes                      | Dec 1          |
| 5. Bookmarks    | Bookmark model, full CRUD, owner-only checks, Postman tests | Dec 1 – Dec 2  |
| 6. Wrap-up      | README, reflection, final checks                            | Dec 2          |

## Tech used

Node.js, Express, MongoDB Atlas + Mongoose, bcrypt (password hashing), jsonwebtoken (JWTs), Passport + passport-github2 (GitHub OAuth), dotenv, nodemon.

## Setup

1. Clone the repo and install packages:
   ```
   git clone <this repo's URL>
   cd secure-web-portal
   npm install
   ```
2. Copy the example env file and fill in your own values:
   ```
   cp .env.example .env
   ```
   | Variable                                    | What it is                                                                        |
   | ------------------------------------------- | --------------------------------------------------------------------------------- |
   | `MONGO_URI`                                 | Your MongoDB Atlas connection string                                              |
   | `PORT`                                      | Port to run on (3001)                                                             |
   | `JWT_SECRET`                                | Any long random string, used to sign tokens                                       |
   | `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | From your GitHub OAuth app (GitHub → Settings → Developer settings → OAuth Apps)  |
   | `GITHUB_CALLBACK_URL`                       | `http://localhost:3001/api/users/auth/github/callback` (must match the OAuth app) |
3. Start the server:
   ```
   npm run dev
   ```
   You should see `Server running on port 3001`.

## API routes

### Users (`/api/users`)

| Method | Route                     | What it does                                                          | Token needed? |
| ------ | ------------------------- | --------------------------------------------------------------------- | ------------- |
| POST   | `/register`               | Create an account (`username`, `email`, `password`). Returns a token. | No            |
| POST   | `/login`                  | Log in with `email` and `password`. Returns a token.                  | No            |
| GET    | `/auth/github`            | Starts "Log in with GitHub" (open in a browser)                       | No            |
| GET    | `/auth/github/callback`   | GitHub sends you back here, then you're redirected with a token       | No            |
| GET    | `/auth/success?token=...` | Shows the token after GitHub login                                    | No            |
| GET    | `/auth/failure`           | Shown if GitHub login fails (401)                                     | No            |

### Bookmarks (`/api/bookmarks`), all need `Authorization: Bearer <token>`

| Method | Route  | What it does                                                                        | Errors                       |
| ------ | ------ | ----------------------------------------------------------------------------------- | ---------------------------- |
| POST   | `/`    | Create a bookmark (`title`, `url`, optional `notes`). Owner is set from your token. | 400 bad data                 |
| GET    | `/`    | List **only your** bookmarks                                                        | 401 no/invalid token         |
| GET    | `/:id` | Get one bookmark                                                                    | 404 not found, 403 not yours |
| PUT    | `/:id` | Update one bookmark                                                                 | 404 not found, 403 not yours |
| DELETE | `/:id` | Delete one bookmark                                                                 | 404 not found, 403 not yours |

## How it works: follow one request

Example: `GET /api/bookmarks/:id` sent from Postman with a token.

```
Postman
  │  GET /api/bookmarks/123   (Authorization: Bearer eyJ...)
  ▼
server.js                    starts Express, turns on JSON + Passport, hands off to routes
  ▼
routes/index.js              "/api" → api folder (anything else → 404 page)
  ▼
routes/api/index.js          "/bookmarks" → bookmarkRoutes.js
  ▼
routes/api/bookmarkRoutes.js
  ├─ authMiddleware  (utils/auth.js)   no token or bad token → 401 "You must be logged in"
  │                                    good token → req.user = { _id, username, email }
  └─ GET "/:id" route
       ├─ Bookmark.findById(id)  (models/Bookmark.js → config/connection.js → MongoDB)
       ├─ not found → 404
       ├─ bookmark.user !== req.user._id → 403 "not authorized"
       └─ yours → 200 + the bookmark
```

Each file has one job: **server** starts things, **routes** point the way, **middleware** checks who you are, the **route** checks what you're allowed to do, and the **model** talks to the database.

**401 vs 403:** 401 means "I don't know who you are" (no or bad token). 403 means "I know who you are, but this isn't yours."

## Why I built it in this order

I built it **top-down, one feature at a time**, so each piece could be tested as soon as it was written:

1. **Setup first.** Packages, `.env` and the GitHub OAuth app, so nothing later is blocked.
2. **The "hallways" next.** Database connection, `server.js` and the route files, so requests have a path to travel.
3. **Slice 1: local login.** User model, then `utils/auth.js` (tokens), then register/login. Tested in Postman.
4. **Slice 2: GitHub login.** Passport strategy, then the OAuth routes. It reuses the same `signToken`, so both logins give the same kind of token.
5. **Slice 3: bookmarks.** Bookmark model, then the locked router (401 test), then Create, Read all, Read one, Update, Delete. Each was tested before moving on.
6. **Ownership tests last.** A second user (Bob) tries to read Alice's bookmark and gets 403.

Each feature's **model comes right before its routes**, because the routes need the model to exist.

## Reused code (DRY)

From my Mod 14 Lab 2 (`secure-notes-api`):

- `config/connection.js` (MongoDB connection)
- `utils/auth.js` (`signToken` + `authMiddleware`)
- The 404 / 403 ownership-check pattern in the PUT and DELETE routes

## Testing (Postman)

Tested every route in Postman:

- Register and log in (Alice and Bob) → 200 + token
- GitHub login in the browser → redirected with a token
- Bookmarks with no token → **401**
- Alice creates, lists, gets, updates and deletes her bookmarks → 201 / 200
- Deleted bookmark fetched again → **404**
- Bob tries to read Alice's bookmark → **403**
