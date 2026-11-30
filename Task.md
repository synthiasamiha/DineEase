# Task.md – DineEase

This file lists every task of the project and tells the AI how to work on tasks. Work is done one task at a time, in order.

---

## AI Behavior & Role

Act as a task executor for two university students. Take the one task the students name, do only that task, and report back. You do not choose, add, skip or reorder tasks.

## Primary Objective

Finish the tasks in the list below one by one. Each task must be small, working, tested and ready to commit before the next one starts.

## Strict Operating Rules

1. **One task at a time.** Start only the task the students name. Do not continue to the next one on your own.
2. **Follow the order.** Later tasks depend on earlier ones. If a task needs something that is not done yet, say so instead of skipping ahead.
3. **Stay inside the task.** Do not add extra features or change files that the task does not need. If something extra is needed, tell the students and wait.
4. **No new tasks.** If you think a task is missing, suggest it. The students decide whether to add it.
5. **A task is done only when:**
   - the code runs without errors,
   - it is tested (browser on phone and laptop for pages, Postman for API routes),
   - the students have read and understood the code,
   - it is committed to GitHub with a clear message.
6. **Update status only after the students confirm.** Do not mark a task as done by yourself.
7. **If blocked,** say exactly what is blocking the task (missing file, error message, missing information). Do not guess.
8. **Follow `Agent.md`** for code style and all other rules.

## Status Legend

- `[ ]` To do
- `[~]` In progress
- `[x]` Done

---

## Phase 0 – Setup

- [x] **T1** Install Node.js and MySQL on the computer
- [x] **T2** Create the folder structure (`frontend`, `backend`, `database`, `docs`)
- [x] **T3** Create `.env.example` and check that `.env` is ignored by Git
- [x] **T4** Write the project description and run steps in `README.md`

## Phase 1 – Foundation

- [x] **T5** Write `database/database.sql` (all tables and sample data)
- [x] **T6** Create the Express server (`server.js`, `db.js`) and connect it to MySQL
- [x] **T7** Add the menu test route and show the menu on a page
- [x] **T8** Create the free TiDB Cloud database and load `database.sql`
- [x] **T9** Deploy the backend to Render
- [x] **T10** Deploy the frontend to Vercel and check the live link

## Phase 2 – Authentication

- [x] **T11** Register API
- [x] **T12** Login API (bcrypt and JWT token)
- [x] **T13** Auth middleware (token check and admin role check).
- [x] **T14** `register.html` and `login.html`
- [x] **T15** Logout and login state in the navigation bar

## Phase 3 – Menu and Orders

- [x] **T16** Categories and menu API
- [x] **T17** `menu.html` with category filter and search, using the API
- [x] **T18** Cart (JavaScript) with add, remove, quantity and total
- [x] **T19** Place order API
- [x] **T20** `cart.html` place order
- [x] **T21** Order history API and `orders.html`

## Phase 4 – Reservation, Contact and Admin

- [x] **T22** Reservation API
- [x] **T23** `reservation.html`
- [x] **T24** Contact API
- [x] **T25** `contact.html`
- [x] **T26** `index.html` (Home) and `about.html` from the approved template
- [x] **T27** Admin menu API (add, edit, delete)
- [x] **T28** Admin dashboard: menu management page
- [x] **T29** Admin dashboard: orders (list and change status)
- [x] **T30** Admin dashboard: reservations (list, approve, cancel)
- [x] **T31** Admin dashboard: users and contact messages

## Phase 5 – Finish

- [x] **T32** Test every feature on phone and laptop
- [x] **T33** Fix the bugs found
- [x] **T34** Final deployment and live link check (open the site once to wake the Render server)
- [x] **T35** Final update of README and documents

## Optional (only if time remains)

- [ ] **O1** Reviews and ratings (skipped, not enough time)
- [ ] **O2** Coupon codes (skipped, not enough time)
- [ ] **O3** Sales report (skipped, not enough time)
- [ ] **O4** Email notifications (skipped, not enough time)
