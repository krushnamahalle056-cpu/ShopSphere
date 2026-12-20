# ShopSphere

ShopSphere is a portfolio e-commerce application planned as a secure, responsive
modular monolith. It uses a React/Vite storefront and admin interface, an
Express REST API, and MongoDB through Mongoose. Payment processing will use
Razorpay test mode; product media will use Cloudinary.

> **Development status:** Phase 1 (project and Git initialization) is complete.
> No application features, integrations, or deployment are complete yet. The
> implementation will proceed phase by phase and will be tested before a phase
> is called complete.

## Architecture

The frontend and backend are separate applications in `client/` and `server/`.
They form one deployable modular monolith on the backend, organized by
responsibility rather than split into network services.

- **Client:** React pages and reusable components render customer and admin
  experiences. React Router handles navigation; Context API holds shared
  client state such as the authenticated user and cart. Axios services call the
  versioned API. The client never decides prices, stock, permissions, or payment
  outcomes.
- **API:** Express routes under `/api/v1` apply authentication, authorization,
  request validation, and rate limits before controllers call domain services.
  Services own business rules and Mongoose persistence. A centralized error
  handler produces consistent safe JSON errors.
- **Data:** MongoDB collections hold users, products, categories, carts, orders,
  reviews, coupons, and payment references. Product and category references
  support catalog queries; orders retain purchase-time item and address
  snapshots so later catalog/profile edits do not rewrite order history.
- **External services:** Razorpay handles test-mode payment orders and
  signature verification; Cloudinary stores validated product images;
  Nodemailer sends account/order email through configured credentials.
- **Security boundary:** The server derives prices and totals from database
  records, checks stock and coupon rules, and enforces roles on every admin API.
  Payment card details are never stored. Secrets are supplied only through
  environment variables.

### Request and payment flows

1. The browser requests catalog data from `/api/v1/products`; the API validates
   filters/pagination, queries MongoDB, and returns a consistent JSON response.
2. The browser submits login or registration data over HTTPS. The API validates
   it, hashes new passwords, and issues authentication credentials. Protected
   routes verify credentials; admin routes additionally check the database
   user's role, never a role sent by the browser.
3. Cart changes are sent to the API. The server verifies product availability
   and calculates all prices, discounts, and totals; browser-supplied totals are
   not trusted.
4. Checkout creates an order from validated address/cart/coupon data and a
   Razorpay test payment order on the server. The server verifies the
   Razorpay signature and amount before marking an order paid. Repeated
   callbacks must be idempotent. Only provider references and payment status
   are stored.
5. Order confirmation is returned by the API; email notification is sent by a
   backend service. The UI displays loading, success, empty, and actionable
   error states for each flow.

### Database relationships

| Collection | Design and relationships |
| --- | --- |
| `User` | Unique normalized email; role (`customer` or `admin`); password hash; profile/address data; wishlist product references; password-reset and refresh-token metadata. A user owns one cart and can have many orders and reviews. |
| `Category` | Unique slug and display metadata. One category can reference many products. |
| `Product` | Unique slug; category reference; INR amounts stored as integer paise; images, attributes, stock, and publication state. Indexed for category/price filtering and text search. |
| `Cart` | One cart per user (unique user reference); product references and quantities only. Prices are re-read from products when totals are calculated. |
| `Order` | User reference; immutable item, shipping, and coupon snapshots; integer-paise subtotal/discount/total; fulfillment and payment state. A user can have many orders. |
| `Review` | User and product references; rating, text, and moderation state. A compound unique index allows at most one review per user/product; purchase history determines verified-purchase status. |
| `Coupon` | Unique normalized code; discount rules, validity window, usage limits, and enabled state. The order service validates and records the applied discount snapshot. |
| `Payment` | Order reference, provider IDs, integer-paise amount, currency, and status. Provider payment IDs are uniquely indexed when present. No card number, CVV, or other card credentials are stored. |

Schema validation and indexes will be implemented alongside each model. Stock
updates and payment/order state transitions will be performed by backend
services with duplicate-request protection.

## Planned folder structure

```text
ShopSphere/
  client/
    public/
    src/
      assets/
      components/
      pages/
      layouts/
      context/
      hooks/
      services/
      utils/
      App.jsx
      main.jsx
  server/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
      utils/
      validators/
      app.js
      server.js
  README.md
  .gitignore
```

`server.js` will load configuration and start the HTTP server; `app.js` will
compose Express middleware and routes. Routes map URLs to controllers,
controllers translate HTTP input/output, services contain business rules, and
models define persisted data. On the client, `main.jsx` mounts React, `App.jsx`
defines routes, layouts provide separate customer/admin shells, and service
modules isolate API calls from UI components.

## Technology and dependency plan

**Frontend:** React, React DOM, Vite, JavaScript, Tailwind CSS, React Router
DOM, Axios, and Context API. Development/test tooling: ESLint, Vitest,
React Testing Library, and a DOM test environment.

**Backend:** Node.js, Express, Mongoose, MongoDB, bcryptjs, JSON Web Token
support, Zod request validation, CORS, Helmet, rate limiting, and dotenv.
Feature integrations: Razorpay, Cloudinary SDK/Multer storage, and Nodemailer.
Development/test tooling: Nodemon, Vitest, Supertest, and an isolated MongoDB
test database.

Dependencies will be added to the relevant application manifest when that
phase begins. External credentials will be represented only by ignored local
environment files and documented variable names; no real payment mode will be
used.

## Development roadmap

| Phase | Scope | Exit check |
| --- | --- | --- |
| 1 | Initialize project and isolated Git repository; document architecture and setup. | Project has its own Git root, safe ignore rules, and committed-ready baseline documentation. |
| 2 | Backend app structure, environment validation, MongoDB connection, health endpoint, error handling. | API starts with configured database and reports health; invalid configuration fails clearly. |
| 3 | Registration, login/logout, password reset, profile, protected routes, and role authorization. | Auth integration tests pass; admin access is denied to ordinary users. |
| 4 | Product/category models and catalog/admin APIs with search, filters, sorting, and pagination. | Validation, query behavior, and authorization tests pass. |
| 5 | Vite/React setup, Tailwind, router, shared UI and API foundation. | Client builds and responsive layout foundation renders. |
| 6 | Home page, catalog, product details, search/filter/sort states. | Product browsing works against the API on desktop and mobile layouts. |
| 7 | Persistent server-side cart and wishlist experiences. | Cart totals come from server data; cart/wishlist operations are tested. |
| 8 | Address and coupon checkout, order history/details/tracking/cancellation. | Order lifecycle and stock rules pass integration tests. |
| 9 | Admin dashboard, catalog/category/inventory/order/customer/review/coupon management. | Every admin operation is role-guarded and tested. |
| 10 | Razorpay test-mode payment verification and email notifications. | Signature, amount, failure, and duplicate-callback scenarios are tested. |
| 11 | Security hardening, broader tests, accessibility/performance review. | Relevant automated suites and production build pass; no secrets are exposed. |
| 12 | API/Postman and project-report documentation; Vercel/Render/Atlas deployment preparation. | Deployment configuration and health checks are documented and verified. |

## Phase 1: project initialization

This repository is initialized locally on the `main` branch. The parent
directory also has a Git repository, so ShopSphere intentionally has its own
repository root to keep project changes isolated.

Run Git commands from `C:\Users\Krushna Mahalle\ShopSphere` in Windows
PowerShell:

```powershell
git status
git add README.md .gitignore
git commit -m "Initialize ShopSphere project"
```

No commit is created automatically. Review the files and commit when ready.
Review this baseline before moving on to backend implementation.

## Later setup and usage

Application-specific installation, environment variables, API examples,
Postman collection, screenshots, and deployment instructions will be added as
those features are implemented and verified. Do not copy real credentials into
source control.
