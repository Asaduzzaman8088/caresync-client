# CareSync — Next-Gen Telehealth & Specialist Care Booking Platform (Client)

Frontend for **CareSync**, a telehealth appointment booking platform where patients find verified specialists, reserve consultation slots, pay securely through Stripe, receive digital prescriptions, and manage their care history. Doctors manage their profile, availability, patient queue, and earnings, while administrators verify doctors and manage users, departments, clinics, and transactions.

This repository is the Next.js client. The Express + MongoDB API lives in the sibling repository [`caresync-server`](../caresync-server).

## Tech Stack

- **Framework**: Next.js 16.5.3 (App Router, Turbopack) with React 19.3.1 and React Compiler
- **Language**: TypeScript (strict)
- **Styling**: Tailwind CSS 4.3.3 (`@tailwindcss/turbopack`) with custom `navy` / `brand` / `mint` design tokens
- **Components**: ShadCN-style primitives built on Radix UI (`dialog`, `avatar`, `label`, `slot`, `tabs`, `dropdown-menu`, `select`)
- **Data fetching**: SWR with a typed `fetch` wrapper that handles access-token refresh
- **Charts**: Recharts 3.11.3 (revenue trend and appointment status charts)
- **Animation / feedback**: Motion, Sonner toasts, lucide-react icons
- **Auth**: Google Identity Services button plus email/password forms. The client stores the access JWT in `localStorage`, and the API handles the rotating httpOnly refresh cookie.

## Key Features

### Public experience
- **Home** (`/`): animated hero search, featured verified doctors, departments, partner clinics, four booking steps, live directory metrics, and a clearly labeled interactive demo testimonial carousel.
- **Contact** (`/contact`): support ticket form, emergency notice, and a selectable clinic location map. Configure `NEXT_PUBLIC_SUPPORT_PHONE` to publish a real support number.
- **Find doctors** (`/doctors`): search and filter by department, location, fee range, and sort order with paginated results and shareable URL query parameters.
- **Doctor profile** (`/doctors/[id]`): verified profile details, bio, qualifications, languages, clinics, reviews, and booking entry points.
- **Clinics & departments** (`/clinics`): browse departments and partner clinics, filter associated doctors, and jump to filtered doctor search.
- **How it works** (`/how-it-works`): patient and doctor journeys, safety notes, FAQ, and calls to action.
- **AI health assistant** (`/ai-assistant`): authenticated conversational symptom guide powered by the server-side Gemini integration, with structured urgency, possible conditions, red flags, recommended specialties/departments, self-care tips, and a medical disclaimer. Conversation history is sent as context (last 10 messages).
- **Authentication**: `/login`, `/register`, `/forgot-password`, `/reset-password`, plus Google sign-in when configured.
- **Payment result pages**: `/payment/success` polls the server to verify the Stripe Checkout session (never trusting the redirect alone), `/payment/cancel`, and `/payment/failed`.

### Patient dashboard (`/dashboard/patient`)
- **Overview**: upcoming consultation, appointment/payment/prescription/saved-doctor summaries, and quick actions.
- **Appointments**: filter/paginate bookings, track status with automatic refresh, join clinician-provided video consultations, complete pending payments, cancel, view prescriptions, and review completed consultations.
- **Payment history**: transaction list with details dialog, Stripe receipt link, and PDF receipt download/print including the appointment and doctor registration details.
- **Prescriptions**: issued prescriptions with detail dialog, download, and print.
- **Saved specialists**: wishlist management and quick booking links.
- **Profile settings**: update account details, password, and avatar.

### Doctor (Operator) dashboard (`/dashboard/operator`)
- **Overview**: verification banner, earnings/appointment stats, appointment status chart, upcoming consultations, recent reviews, and quick actions.
- **Schedule**: create consultation slots from the doctor's assigned clinics, edit or delete available slots, and filter/paginate existing slots.
- **Patient queue**: transition appointment statuses according to the allowed workflow (Pending → Confirmed → In-Progress → Completed), cancel with refund handling, and issue/view/print/download digital prescriptions.
- **Earnings**: totals, 12-month revenue trend, appointment status chart, and paginated transactions with Stripe receipt links.
- **Doctor profile**: create or update the clinical profile (specialization, department, qualifications, experience, license number/document, fee, clinics, location, languages, active state) with clear re-verification notices when license details change.

### Admin dashboard (`/dashboard/admin`)
- **Overview**: platform totals (users, patients, verified/pending doctors, appointments, completed/cancelled, revenue/refunded), pending-verification alert, revenue trend and status charts, popular departments, top doctors, and recent appointments.
- **Doctors**: pending verification queue with license document preview, approve/reject decisions (rejection reason required), searchable list of all doctor profiles, and activate/deactivate controls.
- **Users**: search by name/email/phone, filter by role/status, paginate, change account roles, and suspend/reactivate accounts with self-account protection.
- **Departments**: create/edit departments (slug, description, icon, image URL, active state), deactivate/reactivate, and hide inactive entries from public data while retaining history.
- **Clinics**: create/edit clinics (address, location, phone, description, image URL, optional latitude/longitude pair, active state), deactivate/reactivate.
- **Transactions**: search by transaction/session/PaymentIntent ID, filter by payment status, and inspect linked appointment details with receipt download/print.
- **Support**: read messages submitted through `/contact` and reply using the submitter's email address.

### Cross-cutting
- Role-protected routes via `AuthGuard`; dashboards use `?tab=` sections with Suspense boundaries for Next.js 16 requirements.
- Same-origin `/api` proxy with single-flight refresh on `401` and SWR cache revalidation on login/logout, avoiding cross-site refresh cookie restrictions.
- Ownership and role checks are enforced server-side; UI only reflects permitted actions.
- No `alert` / `confirm` / `prompt`; confirmations use accessible dialogs and Sonner toasts.
- Money is displayed with `formatCurrency` from integer minor units; doctor fee inputs convert dollars to minor units.

## Live URL & Repository

- **Live URL**: [https://caresync-client-peach.vercel.app](https://caresync-client-peach.vercel.app)
- **Live API URL**: [https://caresync-server-delta.vercel.app/api](https://caresync-server-delta.vercel.app/api)
- **Client repository URL**: [https://github.com/Asaduzzaman8088/caresync-client](https://github.com/Asaduzzaman8088/caresync-client)
- **Server repository**: [`caresync-server`](https://github.com/Asaduzzaman8088/caresync-server) (see its README for API architecture, database structure, and endpoint documentation).

## Screenshots

Screenshots will be added after the first deployed build. To capture them locally, run the app with `npm run dev` and screenshot the home page, doctor search, doctor profile/booking, AI assistant, and each role dashboard.

## Getting Started

### Prerequisites

- Node.js 20+ (developed with Node 24) and npm
- Running `caresync-server` API (default `http://localhost:4000/api`) with MongoDB
- Optional: Stripe test keys/webhook forwarding for paid bookings, Google OAuth client for Google sign-in, Gemini key for the AI assistant (all configured **server-side**)

### Installation

```bash
npm install
cp .env.example .env.local
# edit .env.local with your values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint (Next.js Core Web Vitals + TypeScript rules) |
| `npm run typecheck` | Run `tsc --noEmit` |

### Server setup (summary)

From `../caresync-server`:

```bash
npm install
npm run ensure-indexes
npm run seed                # add ALLOW_DEMO_SEED=true in server .env for demo accounts/data
npm run create-admin        # uses ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev                 # http://localhost:4000
```

See the server README for full environment setup, API routes, Stripe webhook forwarding, Gemini configuration, and database details.

## Environment Configuration

Copy `.env.example` to `.env.local` (never commit `.env.local` or real secrets).

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Upstream API URL for the Next.js `/api` rewrite, default `http://localhost:4000/api` |
| `NEXT_PUBLIC_SUPPORT_PHONE` | No | Real support phone number with country code, displayed when configured |
| `NEXT_PUBLIC_SITE_URL` | No | Public site URL used for metadata/links, default `http://localhost:3000` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | For Google sign-in | Google OAuth Web Client ID; must match the server's `GOOGLE_CLIENT_ID` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Reserved | Present in the example env for future embedded Stripe flows; current checkout redirects to server-created Stripe Checkout sessions, so no secret or publishable client key is required |

Only `NEXT_PUBLIC_*` values are exposed to the browser. Stripe secret keys, webhook signing secrets, Gemini keys, ImgBB keys, JWT secrets, and MongoDB credentials must remain in the server environment only.

## Stripe Test Mode

Paid appointments create a server-side Stripe Checkout Session and redirect the browser to Stripe. Payment is confirmed only by the server's verified webhook or server-side session status lookup; the success page then shows the verified result.

1. Use Stripe **Test mode** keys in the server `.env`.
2. Forward webhooks locally from the server directory:

   ```bash
   stripe login
   stripe listen --forward-to localhost:4000/api/payments/webhook
   ```

3. Copy the printed `whsec_...` secret into the server's `STRIPE_WEBHOOK_SECRET`.
4. Recommended server URLs:
   - `STRIPE_SUCCESS_URL=http://localhost:3000/payment/success?session_id={CHECKOUT_SESSION_ID}`
   - `STRIPE_CANCEL_URL=http://localhost:3000/payment/cancel`

Use official Stripe test cards from https://docs.stripe.com/testing:

| Scenario | Card number |
| --- | --- |
| Successful payment | `4242 4242 4242 4242` |
| Declined payment | `4000 0000 0000 0002` |

Use any future expiry date, any CVC, and any postal code.

## Google Sign-In

1. Create an OAuth 2.0 **Web application** client in Google Cloud Console.
2. Add `http://localhost:3000` and the deployed frontend origin under **Authorized JavaScript origins**. The button uses a JavaScript callback and needs only the client ID.
3. Set the same ID in the client's `NEXT_PUBLIC_GOOGLE_CLIENT_ID` and the server's `GOOGLE_CLIENT_ID`. Set both values in the deployment environment, rebuild the client, and restart or redeploy the API. Add the frontend origin to the API CORS allowlist if it differs from `CLIENT_URL`.
4. New users who sign up through Google get a Patient account. Existing patients, doctors, and admins can sign in with their CareSync password, connect the matching Google account in **Profile settings**, and then use Google on subsequent visits.

## Test Credentials

The live assignment sandbox contains clearly labeled fictional specialists and clinic data. It is intended for evaluation only. Demo accounts use password `Demo@12345`:

| Role | Email | Dashboard |
| --- | --- | --- |
| Patient | `patient@caresync.test` | `/dashboard/patient` |
| Doctor 1 | `doctor1@caresync.test` | `/dashboard/operator` |
| Doctor 2 | `doctor2@caresync.test` | `/dashboard/operator` |
| Admin | `admin@caresync.test` (password supplied privately to evaluators or created locally with `npm run create-admin`) | `/dashboard/admin` |

For local development, seed the fixtures with `ALLOW_DEMO_SEED=true` in your local server environment and run `npm run seed`. For a reproducible **local-only** administrator, set `ADMIN_EMAIL=admin@caresync.test` and `ADMIN_PASSWORD=LocalAdmin@12345` in the local test database environment, then run `npm run create-admin`. The live administrator password is shared privately with assessors. Never use demo accounts or fictional clinicians in a real healthcare environment.

## Route Map

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Home page and search |
| `/doctors` | Public | Search/filter verified doctors |
| `/doctors/[id]` | Public | Doctor profile and reviews |
| `/doctors/[id]/book` | Patient | Slot selection and booking |
| `/clinics` | Public | Departments and partner clinics |
| `/how-it-works` | Public | Patient/doctor journey and FAQ |
| `/ai-assistant` | Authenticated | Gemini-powered symptom guide |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Public | Authentication |
| `/profile` | Authenticated | Account settings |
| `/payment/success`, `/payment/cancel`, `/payment/failed` | Authenticated/public | Stripe result handling |
| `/dashboard` | Authenticated | Redirects to the role dashboard |
| `/dashboard/patient` | Patient | Patient workspace (`overview`, `appointments`, `payments`, `prescriptions`, `saved`, `profile`) |
| `/dashboard/operator` | Doctor (`Operator`) | Doctor workspace (`overview`, `schedule`, `patients`, `earnings`, `profile`) |
| `/dashboard/admin` | Admin | Admin workspace (`overview`, `doctors`, `users`, `departments`, `clinics`, `transactions`) |

## Manual Test Plan

1. **Auth**: register a patient, log in/out, refresh the page (session restores via refresh cookie), test forgot/reset password, and verify each role is redirected to its own dashboard.
2. **Directory**: search/filter doctors by department, location, fee and sort; open a profile; verify reviews and clinic details.
3. **Booking**: as a patient, book a free or paid slot; confirm double-booking a reserved/booked slot is rejected; complete Stripe test checkout and confirm `/payment/success` verifies the session; test cancel flow and refund warning.
4. **Doctor workflow**: create/update doctor profile, create/edit/delete slots, confirm pending appointment (after payment), start and complete consultation, cancel with reason, issue prescription, review patient queue.
5. **Patient records**: view appointment statuses, download/print prescription and receipt, submit a review for a completed visit, manage saved specialists, update profile/password/avatar.
6. **Admin**: approve/reject pending doctor (rejection requires a reason), search/suspend/reactivate users (self-suspension blocked), create/edit/deactivate/reactivate departments and clinics, search/filter transactions and inspect linked appointment + receipt.
7. **AI assistant**: submit symptoms, receive structured guidance with disclaimer, send a follow-up, reset conversation; verify unauthenticated access is blocked and rate limit errors are shown gracefully.
8. **Quality checks**: run `npm run lint`, `npm run typecheck`, and `npm run build` before opening a PR.

## Project Structure

```
src/
  app/
    (public)/             public pages, auth, payment result, AI assistant, profile
    (dashboard)/          role dashboards under /dashboard
    globals.css           theme tokens, animations, print utilities
  components/
    auth/                 AuthGuard, Google sign-in button
    dashboard/admin/      admin overview, doctors, users, departments, clinics, transactions
    dashboard/operator/   operator overview, schedule, patients, earnings, profile
    dashboard/patient/    patient overview, appointments, payments, prescriptions, saved
    layout/               navbar, footer, logo, dashboard shell
    shared/               doctor card, empty state, pagination, rating stars, status badge
    ui/                   button, card, badge, field, dialog, skeleton, avatar, toaster
  lib/
    api.ts                API base URL, token storage, refresh single-flight, helpers
    hooks.ts              SWR fetcher and debounce hook
    documents.ts          prescription/receipt print and download helpers
    icons.ts / utils.ts   formatting, labels, icon mapping
  providers/
    auth-provider.tsx     auth state and SWR cache revalidation
  types/
    index.ts              domain and API response types
```

## Notes & Limitations

- The API does not expose a delete endpoint for clearing an existing department/clinic image; submitting a new URL replaces it and leaving the field blank keeps the current image.
- Doctor/clinic statistics on marketing pages are illustrative demonstrations until backed by real historical data; dashboards use live API analytics.
- Image URLs entered by admins/doctors are rendered with plain `<img>` elements because they can come from arbitrary external hosts.
- The forgot-password API returns a reset token in non-production responses for local testing; production must use a real delivery channel and never expose tokens.
