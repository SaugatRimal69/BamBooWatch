# Bamboo Watch

A full-stack online watch store for the Nepali market.

- **Frontend:** React (Vite) + Tailwind CSS + React Router
- **Backend:** Node.js + Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT + bcrypt
- **Payments:** Cash on Delivery (a documented structure is included for adding an online gateway)

Prices are in NPR. All product data in the seed is **sample data**.

---

## 1. What is implemented

**Storefront**
- Homepage with 12 sections (announcement bar, navbar, hero, collections, best sellers, new arrivals, promo banner, brands, why choose us, testimonials, newsletter, footer)
- Shop: search by name/brand, filters (category, brand, price, rating), sorting (price, newest, popularity), pagination
- Product page: gallery, specs, stock, quantity, Add to Cart, Buy Now, reviews, related watches
- Cart (saved in localStorage), checkout, order confirmation, order history, order cancellation
- Wishlist, profile editing, Collections / About / Contact pages, 404 page
- Toast notifications, loading / empty / error states, mobile navigation, fallback for broken images

**Accounts and security**
- Registration and login with bcrypt-hashed passwords and JWT
- Protected routes (frontend) and protected endpoints (backend); role-based admin access
- Server-side validation on all write endpoints, centralised error handling
- Prices, discounts, shipping and totals are always calculated **on the server**; stock is reserved atomically
- Rate limiting on login/register, newsletter and contact endpoints; helmet security headers

**Admin dashboard (`/admin`)**
- Statistics, low-stock list
- Products: add / edit / delete, edit stock inline, upload or link images
- Categories, orders (status and payment status), users (roles, delete), reviews, contact messages

## 2. What is NOT implemented (be honest with customers)

- **No online payment.** Only Cash on Delivery. Orders stay `pending` until an admin marks them paid.
- **No emails** (order confirmations, newsletter sending, contact replies). Newsletter signups and contact messages are only stored in the database.
- **No product comparison page.**
- **No automated tests.**
- The cart is stored in the browser only (not synced between devices).
- Uploaded images are saved on the server's disk (see Deployment).

---

## 3. Project structure

```
bamboo-watch/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── server.js            app setup and route mounting
│       ├── config/              db connection, constants, uploads folder
│       ├── models/              User, Product, Category, Order, Review, Wishlist, Subscriber, Message
│       ├── middleware/          auth, validation, errors, image upload
│       ├── controllers/         business logic
│       ├── routes/              one file per resource
│       ├── payments/            payment providers (COD + gateway example)
│       ├── utils/               helpers
│       └── seed/seed.js         sample data
└── frontend/
    ├── .env.example
    ├── package.json, vite.config.js, tailwind.config.js
    └── src/
        ├── api/                 axios client
        ├── context/             auth, cart, wishlist, toast
        ├── components/          shared UI (+ home/, shop/, admin/)
        └── pages/               storefront pages (+ admin/)
```

---

## 4. Setup

### Prerequisites
- Node.js 18 or newer (https://nodejs.org)
- A MongoDB database: **MongoDB Atlas (free)** or a local MongoDB Community install

### 4.1 MongoDB Atlas (recommended)
1. Create a free account at https://www.mongodb.com/atlas and create a free **M0** cluster.
2. **Database Access** -> *Add New Database User* -> choose a username and password (avoid special characters such as `@ # /`, or URL-encode them). Give it "Read and write to any database".
3. **Network Access** -> *Add IP Address* -> *Add Current IP Address*.
   Your home IP can change. If the backend later says it "could not connect to any servers", add your new IP here again.
4. **Database** -> *Connect* -> *Drivers* -> copy the connection string and add the database name:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/chronolux?retryWrites=true&w=majority`

*Local MongoDB instead:* install MongoDB Community Server and use `MONGO_URI=mongodb://127.0.0.1:27017/chronolux`.

### 4.2 Backend
```bash
cd backend
npm install
cp .env.example .env      # on Windows PowerShell: copy .env.example .env
```
Edit `backend/.env`:

| Variable | Meaning |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | Your MongoDB connection string |
| `JWT_SECRET` | A long random string (at least 32 characters in production) |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `CLIENT_URL` | Frontend address allowed by CORS, e.g. `http://localhost:5173` |
| `NODE_ENV` | `development` or `production` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used by the seed script to create the admin account |

Generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Seed the database (creates the admin, 6 categories, 18 sample watches, demo customers and sample reviews):
```bash
npm run seed
```
**Warning:** the seed script deletes all products, categories, orders, reviews and wishlists. Never run it on a database holding real data.

Start the API:
```bash
npm run dev
```
Check http://localhost:5000/api/health -> `{"status":"ok"}`.

### 4.3 Frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**. In development, Vite forwards `/api` and `/uploads` to the backend on port 5000, so the frontend `.env` is not needed. Restart `npm run dev` if you change `vite.config.js`.

### 4.4 Accounts
- **Admin:** the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you set in `backend/.env`. Open `/admin` after logging in.
- **Demo customers** (seed only): `aarav@example.com`, `sita@example.com`, `bikash@example.com`, password `DemoPass12345`. **Delete them before going live** (Admin -> Users).

---

## 5. API overview (all under `/api`)

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET/PUT /auth/me` |
| Products | `GET /products` (q, category, brand, minPrice, maxPrice, rating, sort, page, limit), `GET /products/brands`, `GET /products/:idOrSlug`; admin: `POST`, `PUT /:id`, `DELETE /:id` |
| Reviews | `GET/POST /products/:id/reviews` (only after delivery), `GET /reviews/latest`, `DELETE /reviews/:id` |
| Categories | `GET /categories`; admin: `POST`, `PUT /:id`, `DELETE /:id` |
| Orders | `POST /orders`, `GET /orders/mine`, `GET /orders/:id`, `PUT /orders/:id/cancel` |
| Wishlist | `GET /wishlist`, `POST /wishlist/:productId` (toggle) |
| Payments | `GET /payments/methods` |
| Newsletter / Contact | `POST /newsletter`, `POST /contact` |
| Admin | `GET /admin/stats`, `/admin/orders` (+ `PUT /:id`), `/admin/users` (+ role, delete), `/admin/reviews`, `/admin/messages`, `POST /admin/upload` |

---

## 6. Business rules to know
- Shipping is NPR 300, free from NPR 50,000. Change it in **both** `backend/src/config/constants.js` and `frontend/src/utils/constants.js`.
- Customers can review a watch only after an order containing it has been marked **delivered** (an admin does this in Admin -> Orders).
- Cancelling an order (customer while it is still "placed", or admin) returns the items to stock.
- The homepage promo banner shows the real highest discount among displayed watches. Set `PROMO_ENDS_ON` in `frontend/src/utils/constants.js` to show an end date and hide the banner afterwards.

## 7. Adding a real payment gateway (Khalti, eSewa, ...)
External gateways need your own merchant account, so none is wired up. The structure is ready:
1. Read `backend/src/payments/gateway.example.js`; it lists the steps.
2. Put credentials in `backend/.env` only (never in frontend code).
3. Register your provider in `backend/src/payments/index.js` and add its id to the `paymentMethod` enum in `models/Order.js`.
4. Add server routes to start the payment and to **verify it with the gateway's API**.
5. Only set `paymentStatus` to `paid` after the server has verified the payment. Never trust a "success" value coming from the browser.

## 8. Deployment notes
1. Frontend: set `VITE_API_URL=https://your-api-domain/api` in `frontend/.env`, run `npm run build`, and host the `dist` folder (Netlify, Vercel, any static host). Configure the host to serve `index.html` for all routes.
2. Backend: set `NODE_ENV=production`, a strong `JWT_SECRET`, `MONGO_URI`, and `CLIENT_URL` to your real frontend URL. Run `npm start`.
3. Atlas: allow only your server's IP in Network Access; remove any `0.0.0.0/0` entry.
4. Uploaded images live in `backend/uploads`. Many hosts wipe the disk on redeploy, so use persistent storage or a cloud image service (Cloudinary, S3) for a real store.
5. Use HTTPS everywhere. Remove the demo customers and sample reviews, and replace sample contact details and placeholder images with real ones.
6. Brand names (Casio, Seiko, Citizen, Tissot) appear in the sample data only for demonstration. Sell those brands only if you are an authorised seller.

## 9. Troubleshooting
| Problem | Fix |
|---|---|
| `'nodemon' is not recognized` | Run `npm install` inside `backend` |
| Backend: "Missing JWT_SECRET or MONGO_URI" | Create `backend/.env` from `.env.example` |
| Backend: "Could not connect to any servers" | Your IP changed. Add it in Atlas -> Network Access |
| Site shows "Cannot reach the server" | The backend is not running or crashed; check its terminal |
| White page | Open the browser console (F12) and read the red error |
| Changed `vite.config.js` or `package.json` | Restart `npm run dev` and re-run `npm install` |
| Review rejected | The customer's order must be marked delivered first |
#   B a m B o o W a t c h  
 