# Architecture.md – DineEase

This document explains how DineEase is organized and how its parts talk to each other. It describes the finished project.

---

## 1. Project Level

**DineEase is a mid-level project.**

- It is **not high-level**. We do not use microservices, message queues, payment gateways, caching layers or complex cloud setups.
- It is **not low-level**. It is not a single static page. It has user accounts, roles, a real database, a REST API and a live deployment.

In short: a complete full-stack website with a clear structure, built with simple tools that two students can understand and explain.

## 2. Strategy

| Area | Strategy |
|---|---|
| Structure | Client-server. A frontend talks to one backend, and the backend talks to one database |
| Backend | One Node.js + Express application (a single backend, not many small services) |
| Communication | REST API with JSON |
| Build order | Foundation first (database, server, live deploy), then login, then customer features, then the admin dashboard |
| Tools | Simple and well known: HTML, CSS, JavaScript, Node.js, Express, MySQL |
| Hosting | Fully free: Vercel, Render, TiDB Cloud |
| Delivery | Small tasks, one commit per finished task, deploy early and often |
| Security | Hashed passwords, token login, role checks, secrets in `.env` |

## 3. Repo Boundary

One GitHub repository holds the whole project. Each folder has one clear job, and code does not cross these boundaries.

```
DineEase/
├── frontend/              Everything the browser runs
│   ├── index.html         Home
│   ├── menu.html          Menu
│   ├── about.html         About Us
│   ├── reservation.html   Reservation
│   ├── contact.html       Contact
│   ├── login.html         Login
│   ├── register.html      Register
│   ├── cart.html          Cart
│   ├── orders.html        My orders
│   ├── admin.html         Admin dashboard
│   └── css/
│       └── style.css      All CSS (separate file)
├── backend/               Everything the server runs
│   ├── server.js          Starts the app and connects the routes
│   ├── db.js              MySQL connection
│   ├── middleware/
│   │   └── auth.js        Login check and admin check
│   ├── routes/
│   │   ├── auth.js        Register, login, who am I
│   │   ├── menu.js        Menu for customers
│   │   ├── orders.js      Place order, my orders
│   │   ├── reservations.js  Book a table, my reservations
│   │   ├── contact.js     Contact messages
│   │   └── admin.js       Everything for the admin
│   └── package.json
├── database/
│   └── database.sql       Tables and sample data
├── .env.example           Names of secrets (no real values)
├── .gitignore
└── README.md
```

| Folder | Allowed | Not allowed |
|---|---|---|
| `frontend/` | HTML, JavaScript, CSS, calls to the API | SQL, database passwords, server code |
| `backend/` | Express routes, SQL queries, login checks | Page design, CSS |
| `database/` | Table definitions and sample data | Application logic |

**Never in the repository:** `.env`, `node_modules/`, real passwords or keys.

## 4. System Diagram

```
   User's Browser
        |
        v
+------------------+      HTTP requests (JSON)      +----------------------+
|     FRONTEND     | -----------------------------> |       BACKEND        |
|  HTML + CSS + JS |                                |  Node.js + Express   |
|  (Vercel)        | <----------------------------- |  REST API (Render)   |
+------------------+      JSON responses            +----------+-----------+
                                                               |
                                                               | SQL queries
                                                               v
                                                    +----------------------+
                                                    |       DATABASE       |
                                                    |        MySQL         |
                                                    |  (TiDB Cloud / local)|
                                                    +----------------------+
```

The frontend never talks to the database directly.

## 5. Frontend

**Technology:** HTML, CSS, JavaScript (no frameworks). HTML and JavaScript are in the `.html` pages. CSS is in `css/style.css`.

**Pages**

| Page | File | Who can use it |
|---|---|---|
| Home | `index.html` | Everyone |
| Menu | `menu.html` | Everyone (adding to the cart needs no login) |
| About Us | `about.html` | Everyone |
| Contact | `contact.html` | Everyone |
| Login / Register | `login.html`, `register.html` | Everyone |
| Cart | `cart.html` | Everyone can fill it, placing an order needs login |
| My Orders | `orders.html` | Logged-in customer |
| Reservation | `reservation.html` | Everyone can open it, booking needs login |
| Admin Dashboard | `admin.html` | Admin only |

**What the frontend does**
- Shows pages and takes user input.
- Checks simple input mistakes (empty fields, wrong phone number, wrong password match).
- Calls the backend with `fetch` and shows the result.
- Keeps the **cart**, the **login token** and the **user's name** in the browser (`localStorage`).
- Chooses the server address by itself: the local server when the page is opened on the same computer, the live server on the internet.
- Shows a picture for each food in the menu by looking at the food name (for example "burger" gets a burger picture). It uses emoji pictures, so no image files are needed.

**Design:** white background, green buttons, mobile-first, same layout on phone and laptop.

## 6. Backend

**Technology:** Node.js with Express.

| File | Job |
|---|---|
| `server.js` | Starts the app, adds CORS and JSON support, connects the routes |
| `db.js` | Connects to MySQL (adds a secure connection when `DB_SSL=true`) |
| `middleware/auth.js` | `requireLogin` checks the token. `requireAdmin` checks that the role is admin |
| `routes/auth.js` | Register, login, who is logged in |
| `routes/menu.js` | Menu items with their category |
| `routes/orders.js` | Place an order, list my orders |
| `routes/reservations.js` | Book a table, list my reservations |
| `routes/contact.js` | Save a contact message |
| `routes/admin.js` | Menu management, orders, reservations, users and messages |

**API endpoints** (all start with `/api`)

| Method | Route | Who | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Everyone | Create an account |
| POST | `/auth/login` | Everyone | Log in and get a token |
| GET | `/auth/me` | Logged in | Show the logged-in user |
| GET | `/menu` | Everyone | List available menu items |
| POST | `/orders` | Logged in | Place an order |
| GET | `/orders/my` | Logged in | See own orders |
| POST | `/reservations` | Logged in | Book a table |
| GET | `/reservations/my` | Logged in | See own reservations |
| POST | `/contact` | Everyone | Send a message |
| GET | `/admin/categories` | Admin | List categories |
| GET | `/admin/menu` | Admin | List all items, also hidden ones |
| POST | `/admin/menu` | Admin | Add a menu item |
| PUT | `/admin/menu/:id` | Admin | Edit a menu item |
| DELETE | `/admin/menu/:id` | Admin | Delete a menu item (hides it if it is in old orders) |
| GET | `/admin/orders` | Admin | See all orders |
| PUT | `/admin/orders/:id/status` | Admin | Change an order status |
| GET | `/admin/reservations` | Admin | See all reservations |
| PUT | `/admin/reservations/:id/status` | Admin | Approve or cancel a reservation |
| GET | `/admin/users` | Admin | List users |
| GET | `/admin/messages` | Admin | Read contact messages |

**What the backend does**
- Checks all input again, even if the frontend already checked it.
- Checks who the user is and what they are allowed to do.
- Reads prices from the database when an order is placed. The browser only sends item ids and quantities.
- Runs parameterized SQL queries.
- Sends JSON responses with clear messages.

## 7. Data and Services

### Data (MySQL)

**users**: `id`, `name`, `email` (unique), `phone`, `password_hash`, `role` (`customer` or `admin`), `created_at`

**categories**: `id`, `name`

**menu_items**: `id`, `category_id`, `name`, `description`, `price`, `image`, `is_available`

**orders**: `id`, `user_id`, `total`, `status`, `address`, `phone`, `created_at`
Status: `pending`, `preparing`, `ready`, `delivered`, `cancelled`

**order_items**: `id`, `order_id`, `menu_item_id`, `quantity`, `price`

**reservations**: `id`, `user_id`, `reservation_date`, `reservation_time`, `guests`, `status`
Status: `pending`, `approved`, `cancelled`

**contact_messages**: `id`, `name`, `email`, `message`, `created_at`

**Relationships**

```
categories 1 ---- * menu_items
users      1 ---- * orders
orders     1 ---- * order_items
menu_items 1 ---- * order_items
users      1 ---- * reservations
```

All tables and sample data are created by `database/database.sql`.

### Services

| Service | Used for | Cost |
|---|---|---|
| Vercel | Hosting the frontend | Free |
| Render | Hosting the Node.js backend | Free (sleeps when idle, the first request can take about a minute) |
| TiDB Cloud Starter | Hosting the MySQL-compatible database | Free |
| GitHub | Code storage and version history | Free |

No third-party APIs are used (no payment, no maps, no email service). Secrets such as the database password and the token secret are stored in environment variables, never in code.

## 8. How a Request Flows

**Customer places an order**

1. The customer adds foods to the cart on `menu.html`. The cart is saved in the browser.
2. On `cart.html` the customer enters an address and a phone number and clicks **Place Order**.
3. JavaScript sends `POST /api/orders` with the item ids, quantities, address, phone and the login token.
4. `middleware/auth.js` checks the token.
5. `routes/orders.js` reads the prices from the database, works out the total, and saves rows in `orders` and `order_items` together (if one fails, none is saved).
6. The backend sends back the order id. The cart is cleared and the page opens `orders.html`.

**Login**

1. The user submits `login.html`.
2. `POST /api/auth/login` compares the password with the stored hash.
3. If correct, the backend returns a token (valid for 7 days) and the user's name and role.
4. The browser keeps them and sends the token with later requests. An admin is sent to `admin.html`.

**Admin changes an order status**

1. The admin picks a new status in the drop-down on `admin.html`.
2. `PUT /api/admin/orders/:id/status` is sent with the admin token.
3. `requireLogin` and `requireAdmin` check the token and the role.
4. The status is saved. The customer sees it on `orders.html`.

## 9. Security

- Passwords are hashed with bcrypt.
- Login uses a JWT token, checked on every protected route.
- Admin routes also check that the role is `admin`. A user can become an admin only by changing the role in the database.
- SQL queries are parameterized.
- Order prices are never taken from the browser.
- Secrets are in `.env`, which is listed in `.gitignore`.
- CORS is open to all websites. This keeps the setup simple for the project.

## 10. Deployment

- Frontend runs on Vercel and serves the `frontend` folder. Vercel updates by itself after every `git push`.
- Backend runs on Render from the `backend` folder. After a backend change, a **Manual Deploy** is needed.
- Database runs on TiDB Cloud. Its connection details and `DB_SSL=true` are set in Render's environment variables.
- During development, everything runs on the local computer with a local MySQL.

## 11. Main Decisions

| Decision | Reason |
|---|---|
| HTML, CSS, JavaScript without frameworks | Course requirement and easier to explain |
| Separate CSS file | Course requirement and cleaner pages |
| One Express backend | Simple, right size for a mid-level project |
| MySQL | Our data is connected (users, orders, items) |
| JWT login | Works well with a separate frontend and backend |
| Cart kept in the browser | No cart table is needed, the server only sees the final order |
| Admin routes under `/admin` | One place for all admin rules |
| Emoji pictures chosen by food name | No image files to find or host, works on every device |
| Free services only | The project has no budget |
