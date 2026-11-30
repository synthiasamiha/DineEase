# DineEase

Restaurant Management and Online Ordering System

DineEase is a web application for a restaurant. Customers can browse the menu, order food online and reserve tables. The admin can manage the menu, orders, reservations, users and messages from one dashboard.

## Live Demo

- Website: https://dineease-frontend-eczg.vercel.app
- Backend API: https://dineease-api.onrender.com

The backend runs on a free server that goes to sleep when nobody uses it. The first request after a break can take about one minute. Please open the website once and wait before using it.

## Team

**Team Code Spice**

- Mst Samiha Tasnim Synthia (251-112-002)
- Sadia Akter (251-112-007)

Course: Web Programming Lab (Batch 36, Evening)
Instructor: Abu Jafar Md Jakaria
Department of Computer Science and Engineering, Metropolitan University, Sylhet

## Features

**Customer**
- Register and login (password is hashed, login uses a token)
- Browse the menu with categories, search and food pictures
- Shopping cart (kept in the browser)
- Place an order and see the order history with status
- Book a table and see the reservation status
- Send a message from the contact form

**Admin**
- Add, edit, hide and delete menu items
- See all orders and change their status
- See all reservations and approve or cancel them
- See all users and contact messages

## Technology

| Part | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript (no frameworks) |
| Backend | Node.js with Express |
| Database | MySQL |
| Login | bcryptjs (password hash) and jsonwebtoken (JWT) |
| Version control | Git and GitHub |
| Hosting | Vercel (frontend), Render (backend), TiDB Cloud (database) |

## Project Structure

```
DineEase/
├── frontend/          Pages (HTML + JavaScript)
│   └── css/style.css  All CSS
├── backend/           Node.js and Express server
│   ├── server.js
│   ├── db.js
│   ├── middleware/    Login and admin checks
│   └── routes/        auth, menu, orders, reservations, contact, admin
├── database/
│   └── database.sql   Tables and sample data
├── .env.example       Names of the secret settings
└── README.md
```

## Run on Your Computer

You need Node.js and MySQL (for example XAMPP).

1. Download the project: `git clone https://github.com/synthiasamiha/DineEase.git`
2. Start MySQL. In phpMyAdmin, import `database/database.sql`. This creates the `dineease` database with all tables and sample menu items.
3. In the `backend` folder, create a file named `.env`. Copy the lines from `.env.example` and fill in your MySQL settings. Change `JWT_SECRET` to your own secret text.
4. Open a terminal in the `backend` folder and run:
   ```
   npm install
   node server.js
   ```
   You should see `Server running on port 5000` and `Database connected`.
5. Open `frontend/index.html` in the browser.

When the page is opened from your computer, it talks to the local server (`http://localhost:5000`). When it is opened from the internet, it talks to the live server.

## Create an Admin

Nobody can make themselves an admin from the website. Register a normal account first, then change its role in the database:

```
UPDATE users SET role = 'admin' WHERE email = 'your-email';
```

Logout and login again. The login page will then open the admin dashboard.

## Online Database and Hosting

- Frontend: Vercel serves the `frontend` folder.
- Backend: Render runs `node server.js` from the `backend` folder. The settings from `.env` are added as environment variables, with one extra: `DB_SSL=true` (online databases need a secure connection).
- Database: TiDB Cloud Starter (free, MySQL-compatible). `database/database.sql` was run there once.

## Documents

- [Plan.md](Plan.md)
- [Architecture.md](Architecture.md)
- [AI-workflow.md](AI-workflow.md)
- [Agent.md](Agent.md)
- [Task.md](Task.md)

## Use of AI

We used an AI assistant (Claude by Anthropic) during development for code suggestions and debugging. We reviewed the code and we can explain all of it.
