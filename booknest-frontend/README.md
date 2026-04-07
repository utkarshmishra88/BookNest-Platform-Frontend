# BookNest Frontend

A professional, fully reactive React frontend for the BookNest e-commerce bookstore platform.

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI framework |
| Vite 5 | Build tool & dev server |
| React Router v6 | Client-side routing |
| TanStack Query v5 | Server state management & caching |
| Zustand | Client state (auth, cart count) |
| React Hook Form | Form validation |
| Tailwind CSS v3 | Styling |
| Framer Motion | Animations |
| Axios | HTTP client with interceptors |
| React Hot Toast | Notifications |
| Lucide React | Icons |

## Design System

- **Theme**: Luxury dark — deep navy (`#0a0a0f`) with warm amber accents (`#c8a45a`)
- **Fonts**: Playfair Display (headings) + Crimson Pro (body) + DM Sans (UI)
- **Aesthetic**: Editorial bookstore — sophisticated, readable, content-first

## Setup

### Prerequisites
- Node.js 18+
- BookNest Spring Boot backend running on `http://localhost:8081`

### Install & Run

```bash
cd booknest-frontend
npm install
npm run dev
```

The app will be available at `http://localhost:3000`.

### Environment Variables (optional)

Create a `.env` file in the root:

```env
VITE_RAZORPAY_KEY=rzp_test_your_key_here
```

If you don't set this, the Razorpay checkout will use a placeholder key.

## Pages & Routes

| Route | Page | Auth |
|-------|------|------|
| `/` | Home — hero, featured books, categories | Public |
| `/shop` | Catalogue — search, filter, paginate | Public |
| `/books/:id` | Book detail — info, reviews | Public |
| `/login` | Sign in | Redirects if logged in |
| `/register` | Create account | Redirects if logged in |
| `/cart` | Cart + multi-step checkout | Required |
| `/orders` | Order history + admin fulfillment | Required |
| `/wallet` | Balance, deposit, statements | Required |
| `/wishlist` | Saved books | Required |
| `/profile` | Account info, addresses, password | Required |
| `/notifications` | In-app inbox | Required |
| `/admin` | Dashboard, books, categories, orders | Admin only |

## Features

- **Auth**: Email/password + GitHub OAuth2 login, JWT stored in localStorage via Zustand persist
- **Catalogue**: Paginated grid/list view, keyword search, category filter, sort by price/title
- **Cart**: Add/remove items, quantity upsert, running total
- **Checkout**: 3-step flow (cart → address → payment), COD + Razorpay integration
- **Wallet**: Balance display, quick top-up amounts, full transaction ledger
- **Wishlist**: Save books, move to cart, data replication (no extra API calls)
- **Reviews**: Star ratings, text comments, edit/delete your own
- **Notifications**: Unread badge, mark read/all read, type-colored entries
- **Admin**: Stats dashboard, add/delete books & categories, order status management

## API Proxy

The Vite dev server proxies all `/api/*` and `/auth/*` requests to `http://localhost:8081`, so there are no CORS issues during development.

## Project Structure

```
src/
├── App.jsx              # Routes + layout
├── main.jsx             # Entry point
├── index.css            # Global styles + design system
├── context/
│   └── store.js         # Zustand stores (auth, cart)
├── services/
│   └── api.js           # All API calls + axios interceptors
├── components/
│   ├── ui/index.jsx     # Shared UI: buttons, modals, skeletons, etc.
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   └── Footer.jsx
│   └── catalog/
│       └── BookCard.jsx
└── pages/
    ├── HomePage.jsx
    ├── ShopPage.jsx
    ├── BookDetailPage.jsx
    ├── CartPage.jsx
    ├── OrdersPage.jsx
    ├── WalletPage.jsx
    ├── WishlistPage.jsx
    ├── ProfilePage.jsx
    ├── NotificationsPage.jsx
    ├── AdminPage.jsx
    └── AuthPages.jsx    # Login + Register
```

## Backend Connection

Make sure your Spring Boot backend has CORS configured or use the Vite proxy. The following endpoints are consumed:

- `POST /auth/register` / `POST /auth/login`
- `GET /auth/profile`, `PUT /auth/profile`, `PUT /auth/password`
- `GET/POST /auth/addresses`
- `GET /api/categories`, `POST /api/categories`
- `GET /api/books/public`, `GET /api/books/public/search`, `GET /api/books/public/:id`
- `POST /api/books/category/:id`, `DELETE /api/books/:id`
- `GET/POST/DELETE /api/cart`
- `POST /api/orders/checkout/:addressId`, `GET /api/orders/history`
- `GET/PUT /api/orders/admin/*`
- `GET/POST /api/wallet`, `GET /api/wallet/statements`
- `POST /api/payment/checkout`, `POST /api/payment/verify`
- `GET/POST/PUT/DELETE /api/reviews/*`
- `GET/POST/DELETE /api/wishlist/*`
- `GET/PUT/DELETE /api/notifications/*`
