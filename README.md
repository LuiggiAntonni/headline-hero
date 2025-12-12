# Headline Hero

Enterprise-grade A/B testing platform for headlines and content optimization.

## Features

- **Multi-tenant Architecture**: Each user has isolated experiments, variations, and analytics
- **Real-time Tracking**: Lightweight JavaScript snippet for minimal page impact
- **Type-safe API**: Built with tRPC for end-to-end type safety
- **Advanced Analytics**: Track impressions, conversions, and conversion rates
- **Secure Authentication**: NextAuth.js with credential-based auth
- **Modern UI**: Clean, responsive dashboard built with Tailwind CSS
- **PostgreSQL Database**: Reliable data storage with Prisma ORM

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL (Supabase)
- **ORM**: Prisma 6
- **API**: tRPC
- **Auth**: NextAuth.js v5
- **Styling**: Tailwind CSS v4
- **State Management**: TanStack Query (React Query)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- PostgreSQL database (or Supabase account)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd headline-hero
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your actual credentials:
- `DATABASE_URL`: Your PostgreSQL connection string
- `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
- `NEXTAUTH_URL`: `http://localhost:3000` for development

4. Run database migrations:
```bash
npx prisma migrate dev
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Creating an Experiment

1. Sign up and log in to your account
2. Click "New Experiment" on the dashboard
3. Enter experiment details:
   - Name (e.g., "Homepage Hero Test")
   - Description (optional)
4. Add variations:
   - Control (original headline)
   - Variant A, B, C... (alternative headlines)
5. Click "Create Experiment"

### Installing the Tracking Snippet

1. Open your experiment details
2. Click "Get Code"
3. Copy the snippet and paste it in your website's `<head>` section
4. Add `data-headline-hero` attribute to the element you want to test:
   ```html
   <h1 data-headline-hero>Loading...</h1>
   ```
5. Track conversions with:
   ```html
   <button onclick="window.HeadlineHero.convert()">Sign Up</button>
   ```

### Viewing Analytics

1. Navigate to your experiment
2. View real-time metrics:
   - Total impressions
   - Total conversions
   - Conversion rate by variation
   - Winning variation

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth routes (login, signup)
│   ├── api/               # API routes
│   │   ├── auth/          # NextAuth endpoints
│   │   ├── track/         # Event tracking endpoint
│   │   └── trpc/          # tRPC endpoint
│   └── dashboard/         # Protected dashboard routes
├── lib/                   # Utilities
│   ├── auth.ts            # NextAuth configuration
│   ├── db.ts              # Prisma client
│   └── trpc/              # tRPC client setup
├── server/                # Server-side code
│   ├── routers/           # tRPC routers
│   └── trpc.ts            # tRPC setup
└── shared/                # Shared types and utilities

prisma/
├── schema.prisma          # Database schema
└── migrations/            # Database migrations

public/
└── snippet.js             # Client-side tracking snippet
```

## Database Schema

### User
- User authentication and profile

### ApiToken
- Unique tokens for each experiment for secure tracking

### Experiment
- A/B test configuration
- Status: draft, running, paused, completed

### Variation
- Different headline versions
- Traffic allocation (weight)
- Control vs variant flag

### Event
- Tracking events (impressions, conversions)
- Session and user IDs
- Metadata for additional context

## API Routes

- `POST /api/auth/signup` - Create new account
- `POST /api/auth/signin` - Login
- `POST /api/track` - Track impression/conversion events
- `/api/trpc/*` - tRPC API endpoints

## Security Features

- Bcrypt password hashing
- JWT session tokens
- API token validation
- Row-level security through user ID filtering
- SQL injection protection via Prisma
- CORS headers for tracking endpoint

## Performance Optimizations

- Lightweight tracking snippet (<2KB gzipped)
- `sendBeacon` API for reliable event tracking
- Session-based variation assignment
- Efficient database queries with Prisma
- Type-safe API calls with tRPC

## Future Enhancements

- [ ] Stripe integration for paid plans
- [ ] Advanced statistical significance testing
- [ ] Multi-variant testing (MVT)
- [ ] Geographic segmentation
- [ ] Device/browser targeting
- [ ] Export analytics to CSV
- [ ] Webhook integrations
- [ ] Team collaboration features
- [ ] Custom event tracking
- [ ] Redis caching layer

## Contributing

This is a private project. If you have access, please follow these guidelines:

1. Create a feature branch
2. Make your changes
3. Run tests (when available)
4. Submit a pull request

## License

Proprietary - All rights reserved

## Support

For questions or issues, please open a GitHub issue.
