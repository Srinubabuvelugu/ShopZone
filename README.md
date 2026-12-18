# ShopZone

A full-stack e-commerce website with a React frontend, a Flask REST API and a PostgreSQL database on Supabase. It deploys to Render as one web service. Customers can browse products, place orders and download invoices. Admins can manage products and orders.

## Features

**Customer**
- Browse, search, filter and sort products without logging in
- Register and log in
- Add products to the cart and change quantities, with stock checks
- Pay by cash on delivery, or online with Razorpay
- Track each order from ordered to delivered
- Download a PDF invoice for every order

**Admin**
- Dashboard with order value, latest orders and low stock
- Add and edit products, including the image
- View all orders and update their status (cancelling puts the items back in stock)
- View all users

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, Lucide icons |
| Backend | Python, Flask, Flask-CORS, bcrypt, ReportLab (PDF) |
| Database | PostgreSQL on Supabase |
| Product images | Supabase Storage |
| Hosting | Render |
| Payments | Razorpay |

## Project structure

```
Ecommerce/
├── backend/
│   ├── app.py              # All API routes
│   ├── invoice.py          # Creates the PDF invoice
│   ├── utils.py            # Password hashing
│   ├── database/
│   │   ├── connection.py   # PostgreSQL connection
│   │   ├── tables.py       # Creates the tables
│   │   ├── authDB.py       # Login and register queries
│   │   ├── adminDB.py      # Product queries
│   │   ├── userDB.py       # Cart queries
│   │   └── orderDB.py      # Order, user and dashboard queries
│   ├── storage.py          # Product images in Supabase Storage
│   ├── site/               # Built website, served by Flask
│   ├── requirements.txt
│   └── .env.example        # Copy this to .env
└── frontend/
    ├── vite.config.js      # Sends /api requests to Flask
    └── src/
        ├── App.jsx         # Page routes
        ├── index.css       # All styles
        ├── components/     # Layouts and shared parts
        ├── context/        # Logged in user and cart count
        ├── pages/          # Login and register
        │   ├── user/       # Shop pages
        │   └── admin/      # Admin pages
        ├── services/       # API calls
        └── utils/          # Price and date format, Razorpay script
```

## Setup

You need Python 3.10 or newer, Node.js 24 (or 22.13+), and a free [Supabase](https://supabase.com) account.

### 1. Create the Supabase project

1. In Supabase, create a new project and note the database password you choose.
2. Click **Connect** and choose **Session pooler**. Note the host, port, database and user.
3. Open **Project Settings > API** and note the project URL and the `service_role` key.

The tables and the image bucket are created automatically, so there is nothing else to set up in Supabase.

### 2. Start the backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS or Linux: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env         # macOS or Linux: cp .env.example .env
```

Fill in `backend/.env`:

| Name | Value |
|---|---|
| `HOST` | Session pooler host, like `aws-0-ap-south-1.pooler.supabase.com` |
| `DB_PORT` | `5432` |
| `USER` | Session pooler user, like `postgres.abcdefghijkl` |
| `PASSWORD` | Your Supabase database password |
| `DATABASE` | `postgres` |
| `SUPABASE_URL` | Project URL, like `https://abcdefghijkl.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | The `service_role` key (keep it secret) |
| `SUPABASE_STORAGE_BUCKET` | `product-images` |
| `secretekey` | Any long random text, used to sign login sessions (keep this exact spelling) |
| `razorpayid` | Razorpay test key id, starts with `rzp_test_` (optional) |
| `razorpaykey` | Razorpay test key secret (optional) |

Then run:

```bash
python app.py
```

It prints `All tables created successfully!` when the database details are right. The API runs at http://127.0.0.1:5000.

### 3. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

### 4. Create an admin

Every new account is a normal user. Register on the website, then run this in the Supabase **SQL Editor** with your email:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

Log out and log in again to open the admin dashboard. Add some products there, because a new shop is empty.

## Deploy on Render

Fork this repository, then use your own Supabase project. The original author's database details are not in the repository, so a fork cannot work until you add your own.

1. In Render, click **New > Web Service** and pick your fork.
2. Enter these settings:

| Field | Value |
|---|---|
| Language | Python 3 |
| Root Directory | `backend` |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `gunicorn app:app` |

3. Under **Environment Variables**, add every name from the table in step 2 of Setup, with one change: name the database user `DB_USER`, not `USER`. Render already has its own `USER` variable.
4. Click **Deploy**. When the log says "Your service is live", open the Render link to see the shop.
5. Register on the live site and make yourself an admin (step 4 of Setup).

If the deploy fails or the site shows an error:

| What you see | Cause |
|---|---|
| Build fails: `Could not open requirements file` | Root Directory is not `backend` |
| Build is fine, start fails: `No module named 'app'` | Root Directory is not `backend`, or the Start Command is wrong |
| Log shows `Error creating tables` | A database variable is wrong or missing. Check `HOST`, `DB_USER`, `PASSWORD` |
| Log shows `password authentication failed` | Wrong `PASSWORD`, or `DB_USER` is missing the `postgres.` project part |
| Site opens but pages say "Something went wrong" | Database variables are missing |
| Adding a product fails | `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` is wrong or missing |

The free Render plan sleeps after 15 minutes without visitors, so the first visit after a pause takes up to a minute.

After changing anything in `frontend`, run `npm run build` in the `frontend` folder and commit the result. The build writes the website into `backend/site`, which is what Render serves.

## Razorpay test mode

1. In the Razorpay Dashboard, switch to **Test** mode.
2. Go to **Account & Settings > API Keys > Generate Key**. The secret is shown only once.
3. Put the key id and secret in `backend/.env` and restart the backend.

Without these keys, "Pay online" is disabled and cash on delivery still works.

Use these details to test a payment. No real money is taken.

| Method | Value |
|---|---|
| UPI, succeeds | `success@razorpay` |
| UPI, fails | `failure@razorpay` |
| Visa card | `4100 2800 0000 1007`, any future expiry date, any CVV, any OTP of 4 to 10 digits |

## API

Login uses a session cookie. In the Access column, "User" means any logged in account.

### Account

| Method | Path | Access | Use |
|---|---|---|---|
| POST | `/register` | Public | Create an account |
| POST | `/login` | Public | Log in |
| POST | `/logout` | Public | Log out |
| GET | `/auth/me` | User | Get the logged in user |

### Products and cart

| Method | Path | Access | Use |
|---|---|---|---|
| GET | `/products` | Public | All products |
| GET | `/products/<id>` | Public | One product |
| GET | `/images/products/<filename>` | Public | Product image |
| POST | `/products/<id>/add-to-cart` | User | Add to cart |
| GET | `/cart` | User | View the cart |
| PATCH | `/cart/<cartid>` | User | Change the quantity |
| DELETE | `/cart/<cartid>` | User | Remove an item |

### Checkout and orders

| Method | Path | Access | Use |
|---|---|---|---|
| GET | `/checkout` | User | Cart items and total |
| GET | `/checkout/payment-methods` | User | Check if online payment is available |
| POST | `/checkout/cash` | User | Place a cash on delivery order |
| POST | `/checkout/online/create` | User | Start a Razorpay payment |
| POST | `/checkout/online/verify` | User | Verify the payment and place the order |
| GET | `/orders` | User | My orders |
| GET | `/orders/<id>` | User | One of my orders |
| GET | `/orders/<id>/invoice` | User | Download the invoice (admin can download any) |

### Admin

| Method | Path | Use |
|---|---|---|
| GET | `/admin/stats` | Dashboard numbers |
| GET | `/admin/products` | All products |
| GET | `/admin/products/<id>` | One product |
| POST | `/admin/products/add-product` | Add a product (form data with an image) |
| PATCH | `/admin/products/<id>/update` | Edit a product (form data) |
| GET | `/admin/orders` | All orders |
| GET | `/admin/orders/<id>` | One order |
| PATCH | `/admin/orders/<id>/status` | Change the order status |
| GET | `/admin/users` | All users |

## Known limits

- `POST /checkout/place-order` is an older route that does not work: it saves `cod`, but the database allows only `cash` or `online`. The website uses `/checkout/cash` and `/checkout/online/...` instead.
- `GET /admin/dashboard` returns sample numbers. The website uses `/admin/stats`.
- Cancelling an order that was paid online does not refund the money. Refund it from the Razorpay Dashboard.
- The invoice has no GST details.
- Frontend changes go live only after `npm run build` and a commit of `backend/site`.

## Common problems

| Problem | Fix |
|---|---|
| `Found another Vite dev process` | The frontend is already running. Use that one, or stop it with `Ctrl+C` in its terminal. |
| `Server error (500). Check that Flask is running.` | Start the backend, then look at its terminal for the error. |
| `Error creating tables` when the backend starts | Check the Supabase database details in `.env`. |
| "Pay online" is disabled | Add the Razorpay keys to `.env` and restart the backend. |

## Security

Never commit `backend/.env`. It holds your database password, Supabase service role key and Razorpay secret.
