<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/wordmark-white.svg">
    <img src="docs/media/wordmark-color.svg" alt="AppointMe" width="420">
  </picture>
</p>
<p align="center">A booking platform where customers describe their problem, get matched to the right kind of provider, and book a time that is really free.</p>
<p align="center"><a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a></p>

<p align="center"><img src="docs/media/book.png" alt="The Book page: the AI specialist finder above a list of providers with their ratings and next free times" width="100%"></p>

## Contents

- [Why I Built It](#why-i-built-it)
- [The Problem It Solves](#the-problem-it-solves)
- [Quick Start](#quick-start)
- [Features](#features)
- [Technical Decisions](#technical-decisions)
- [Architecture](#architecture)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Roadmap](#roadmap)
- [License](#license)

## Why I Built It

I wanted to build something that works like a real product, not a tutorial exercise. A booking platform was a good fit because it's a problem people deal with every day, and it has two kinds of users (providers and customers) who need different things from the same app.

### What I set out to get better at

- **Software architecture:** Organizing a growing codebase so each feature (booking, profiles, availability) lives in its own place and can change without breaking the others.
- **Database design:** Modeling providers, clients, working hours and appointments so the data stays consistent and the scheduling rules are enforced properly.
- **TypeScript:** Writing the whole app in strict TypeScript, from the database to the UI, so many mistakes are caught before the code ever runs.

The goal was to take an idea from a blank page to a working application and to make, and be able to explain, the technical decisions along the way.

## The Problem It Solves

Almost everyone has been through a bad booking experience: calling a business three times with no answer, trading messages for a day to find a free slot, or showing up only to learn the appointment was never written down.

It happens because many people who offer a service, from barbers and personal trainers to tutors, therapists and freelancers, still take bookings by phone, text message or DM. That causes the same problems over and over:

- **Time lost on back-and-forth:** Owners spend part of their day answering "are you free on Tuesday?" instead of doing the work they're paid for.
- **Double bookings and no-shows:** Without one shared schedule, two customers can end up with the same time slot, and nobody gets a reminder.
- **Hard to find the right provider:** Customers have no easy way to compare providers, see what they offer, and check when they're actually available.

AppointMe puts all of this in one place. Providers set their working hours once, and customers can only pick times that are really free. Customers who don't know what kind of professional they need can describe the problem in a sentence and get a suggestion. Both sides get emails when a booking changes, and any questions before or after a booking happen in a built-in chat instead of scattered texts and DMs.

---

## Quick Start

### Prerequisites

- Node.js 24 and npm
- A PostgreSQL database: any normal Postgres works, and production uses Neon
- An Upstash Redis database for sessions
- An AWS S3 bucket for provider logos and covers (only needed for provider accounts)
- A Resend API key for email
- A Google Gemini API key for the specialist finder (optional)

### Run it locally

```bash
git clone https://github.com/ChrApostolidis/appointment-app.git
cd appointment-app
npm install            # install dependencies
cp .env.example .env   # create your settings file (Windows: copy .env.example .env)
```

Fill in `.env`. [`.env.example`](.env.example) explains every variable: what it is for, where to get it and what stops working without it. The database, Redis and Resend values are required. S3 is needed for provider accounts, and the rest is optional.

No Postgres at hand? With Docker you can start one on your machine. The `DATABASE_URL` in `.env.example` already points to it:

```bash
docker run --name appointme-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=appointme -p 5432:5432 -d postgres:17
```

Then create the tables and start the app:

```bash
npm run db:migrate   # create the tables
npm run dev          # start Next.js on http://localhost:3000
```

The app picks the driver from the host in `DATABASE_URL`: Neon's HTTP driver for `neon.tech` hosts, and a regular Postgres connection for everything else.

<details>
<summary>Other scripts</summary>

```bash
npm run build        # production build
npm run start        # serve the production build
npm run lint         # ESLint
npm run db:generate  # generate a migration from drizzle/schema.ts
npm run db:push      # push the schema straight to the database (development)
npm run db:studio    # browse the data in Drizzle Studio
npm run email        # preview the email templates
```

</details>

## Features

### For customers

- **AI specialist finder:** Describe a problem in plain words ("my kitchen pipes are leaking") and Gemini suggests 1 to 3 kinds of professional, each with a one-line reason. The provider list is filtered to match. If the text is too vague, it asks a follow-up question instead of guessing.
- **Find a provider:** Filter by profession and preferred date. Each card shows the provider's next free time.
- **Book a time:** Pick a service (prices in euros), a date and a free one-hour slot. Only times inside the provider's working hours that nobody has booked are shown. Clicking the next free time on a provider page opens the booking window with it already filled in.
- **My appointments:** Every booking in one list, with tabs for Pending, Upcoming, Completed and Cancelled. Upcoming and pending bookings can be rescheduled or cancelled, with an optional reason. Confirmed ones can be changed until 24 hours before they start. A cancelled time becomes free for others right away.
- **Chat:** Message a provider from their page. An unread badge on the account button shows replies waiting.

### For providers

- **Dashboard:** Total, upcoming and pending bookings, revenue from completed ones, and a status breakdown.
- **Calendar:** Month, week and day views of every booking, coloured by status, with a guide to the colours underneath.
- **Confirm bookings:** New and rescheduled bookings arrive as Pending until the provider confirms them. Pending bookings that are never confirmed are cancelled with an email once their time passes. Confirmed bookings can be cancelled too, and the customer sees the reason.
- **Services and hours:** Add services with prices, set working hours per weekday, and close specific dates.
- **Logo and cover:** Upload both straight to S3. The logo shows on the provider's cards, page and account button, and the optional cover sits at the top of their page.

### For everyone

- **Notifications:** A bell in the header shows new, rescheduled, confirmed and cancelled bookings, new reviews and replies. The unread count updates every 30 seconds, and each notification opens the right page.
- **Emails:** Welcome, booking, reschedule and cancellation emails built with React Email and sent through Resend.
- **Settings:** Light and dark theme, and account deletion. Before deleting, the dialog lists the upcoming bookings that will be cancelled, with a button to message each person. Everyone affected gets a cancellation email, and an uploaded logo is removed from S3.
- **Accounts:** Sign up as a customer or a provider and finish a short profile form. Passwords are hashed with scrypt and a salt per user.

## Technical Decisions

- **Sessions in Redis, not in a JWT.** Each sign-in creates a random 512-bit session id. The cookie holds only that id, and the session data lives in Upstash Redis for 7 days. The app's `proxy.ts` extends the session on each request with one Redis call. Signing out deletes the key, so a session ends right away, which a JWT can't do without a block list. The tradeoff is one Redis round trip per request, which Upstash's HTTP API keeps cheap on serverless hosting.
- **Gemini only picks from a fixed list.** The prompt gives Gemini the app's own list of professions and asks for strict JSON. The reply is checked with Zod, and any category that isn't on the list is dropped, so the model can never send customers to a profession the app doesn't have. A vague or off-topic message gets a clarifying question back instead of a guess.
- **Polling over WebSockets.** The serverless stack (Neon's HTTP driver, Upstash's REST API) can't hold open connections, so the chat polls: every 3 s for the open conversation, fetching only newer messages, and every 10 s for the conversation list. Polling pauses while the tab is hidden. Sending is optimistic.
- **One conversation per customer and provider.** A unique index enforces it. Unread counts come from a "last read" time on each side instead of a flag on every message, so marking a chat as read is a single update.
- **The server never trusts a user id from the client.** Chat actions read the user from the session and check that they belong to the conversation before reading or writing anything. Account deletion works the same way and also asks for the password again.

## Architecture

```mermaid
flowchart LR
  Browser --> App["Next.js app on Vercel<br/>pages, server actions, API routes"]
  App -->|Drizzle| DB[(Postgres on Neon)]
  App -->|sessions| Redis[(Upstash Redis)]
  App -->|emails| Resend
  App -->|specialist finder| Gemini
  App -->|pre-signed URL| S3[(AWS S3)]
  Browser -->|logo and cover upload| S3
```

## Screenshots

These use made-up demo data from a local database, in the dark theme.

### AI specialist finder

The customer describes the problem, and the app suggests the kinds of professional who can help.

<p align="center"><img src="docs/media/ai-match.png" alt="The specialist finder suggesting a personal trainer, a fitness coach and a nutritionist" width="100%"></p>

### Provider page

Services in euros, the next free time (click it to book it) and a button to message the provider.

<p align="center"><img src="docs/media/provider-booking.png" alt="A provider page with three services and prices" width="100%"></p>

### Chat

Customers and providers talk in a panel that slides in from the side.

<p align="center"><img src="docs/media/chat.png" alt="The messages panel open over a provider page" width="100%"></p>

### My appointments

Every booking with its status.

<p align="center"><img src="docs/media/my-appointments.png" alt="My appointments with completed, cancelled, upcoming and pending bookings" width="100%"></p>

### Notifications

The bell tells providers and customers what changed.

<p align="center"><img src="docs/media/notifications.png" alt="The notifications list with the logo of each provider, open over the book page" width="100%"></p>

### Provider dashboard

Bookings, revenue and a status breakdown at a glance.

<p align="center"><img src="docs/media/dashboard.png" alt="The provider dashboard with booking counts, revenue and recent appointments" width="100%"></p>

### Calendar

The colours show the status of each booking.

<p align="center"><img src="docs/media/calendar.png" alt="The provider calendar in month view with bookings by status" width="100%"></p>

### Light mode

Every screen also has a light theme, picked in Settings.

<p align="center"><img src="docs/media/light-mode.png" alt="A provider page in the light theme" width="100%"></p>

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org) (App Router), [React 19](https://react.dev), [TypeScript](https://www.typescriptlang.org)
- **UI:** [Tailwind CSS 4](https://tailwindcss.com), [Framer Motion](https://motion.dev), [FullCalendar](https://fullcalendar.io), [React Day Picker](https://daypicker.dev), [next-themes](https://github.com/pacocoursey/next-themes), [Lucide](https://lucide.dev) icons
- **Forms and validation:** [React Hook Form](https://react-hook-form.com), [Zod](https://zod.dev)
- **Data:** [Drizzle ORM](https://orm.drizzle.team), [Neon](https://neon.tech) Postgres, [Upstash Redis](https://upstash.com)
- **Services:** [Resend](https://resend.com) with [React Email](https://react.email), [AWS S3](https://aws.amazon.com/s3/), [Google Gemini](https://ai.google.dev)
- **Hosting:** [Vercel](https://vercel.com), with a cron on the 1st and 16th of each month that keeps the free Redis database from being archived and deletes old notifications

## Project Structure

```
app/
  (app)/            signed-in pages: book, myAppointments, dashboard, calendar,
                    providerServices, profile, settings
  api/              booking, reschedule, emails, the specialist finder and the cron
  authPage/         sign in and sign up
  registerForms/    the profile forms customers and providers finish after sign up
  messages/         the chat panel and its server actions
  notifications/    the bell, its list and its server actions
  emails/           React Email templates
  components/       the shared UI kit and the app shell
  admin/            the admin area
auth/               sessions, password hashing, the current user, account deletion
drizzle/            database schema and migrations
redis/              the Upstash client
proxy.ts            refreshes sessions and guards protected routes
```

## Roadmap

- [x] Ratings and reviews from customers after a completed booking
- [ ] Live chat delivery instead of polling

## License

Released under the [MIT License](LICENSE).
