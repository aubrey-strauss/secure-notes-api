# Secure Notes API

Lab 14.2 · Secure Record Storage

An Express + MongoDB Notes API with login (JWT) and **ownership-based authorization**. Every note belongs to the user who created it, and only that user can see, update, or delete it.

## What I changed from the starter code

| Where                   | Change                                                                                        |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `models/Note.js`        | Added a required `user` field: `type: Schema.Types.ObjectId`, `ref: 'User'`, `required: true` |
| `POST /api/notes`       | Saves the logged-in user's ID (`req.user._id`) on each new note                               |
| `GET /api/notes`        | Returns only the notes where `user` matches the logged-in user                                |
| `PUT /api/notes/:id`    | Finds the note first. `404` if missing, `403` if you're not the owner, otherwise updates it   |
| `DELETE /api/notes/:id` | Finds the note first. `404` if missing, `403` if you're not the owner, otherwise deletes it   |

Ownership check: `note.user.toString() !== req.user._id`. The `.toString()` is needed because `note.user` is an ObjectId and `req.user._id` is a string from the token.

## How to run it

1. Clone the repo and install packages:
   ```
   git clone https://github.com/aubrey-strauss/secure-notes-api.git
   cd secure-notes-api
   npm install
   ```
2. Copy `.env.example` to `.env`, then add your MongoDB connection string and a long random `JWT_SECRET`.
3. Start the server:
   ```
   npm run dev
   ```
   It runs at `http://localhost:3001`.

## Routes

All `/api/notes` routes need the header `Authorization: Bearer <token>`.

| Method | Route                 | What it does                                                  |
| ------ | --------------------- | ------------------------------------------------------------- |
| POST   | `/api/users/register` | Create a user `{ username, email, password }` and get a token |
| POST   | `/api/users/login`    | Log in `{ email, password }` and get a token                  |
| GET    | `/api/notes`          | List **your** notes                                           |
| POST   | `/api/notes`          | Create a note `{ title, content }`                            |
| PUT    | `/api/notes/:id`      | Update **your** note (`403` if it isn't yours)                |
| DELETE | `/api/notes/:id`      | Delete **your** note (`403` if it isn't yours)                |

## Testing

Tested in Postman with two users, Alice and Bob:

- Bob only sees his own notes in `GET /api/notes`
- Bob gets `403` when he tries to update or delete Alice's note
- Alice can update and delete her own notes (`200`)

## What I learned

- **Authentication vs authorization:** Authentication happens first at connection or login time. Authorization happens next, every time a query or command runs
- **Why I find the note before updating or deleting it:** The starter code changed or deleted the note in one step, so it never got a chance to check who owned it. Finding it first with `findById` lets me check the owner and send a 403 before anything changes.
- **401 vs 403:** 401 Unauthorized means you are not authenticated (the server doesn't know who you are), while 403 Forbidden means you are authenticated, but not authorized (the server knows who you are, yet you lack permission to access the resource)
- **A bug I hit and how I fixed it:** My PUT route returned a 500 with an empty `{}`. I added `console.log(err)` in the catch block, and the Terminal showed `ReferenceError: updatedNote is not defined`. I had named the variable `updateNote` but used `updatedNote`, so I fixed the spelling to match
